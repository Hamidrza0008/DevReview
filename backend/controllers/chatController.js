const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Users = require("../models/Users");

const sendMessage = async (req, res) => {
    try {
        const { receiverId, text } = req.body;
        const senderId = req.user.id;

        if (!receiverId) {
            return res.status(400).json({
                success: false,
                message: "Receiver is required",
            });
        }

        if (!mongoose.Types.ObjectId.isValid(receiverId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid receiver ID",
            });
        }

        if (typeof text !== "string" || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message text is required",
            });
        }

        if (text.trim().length > 5000) {
            return res.status(400).json({
                success: false,
                message: "Message cannot exceed 5000 characters",
            });
        }

        if (String(receiverId).toLowerCase() === String(senderId).toLowerCase()) {
            return res.status(400).json({
                success: false,
                message: "Cannot send a message to yourself",
            });
        }

        const receiver = await Users.findById(receiverId).select("_id");
        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found",
            });
        }

        const sortedParticipants = [senderId, receiverId].map((id) => String(id).toLowerCase()).sort();
        const participantsKey = sortedParticipants.join(":");

        let conversation = await Conversation.findOne({
            $or: [
                { participantsKey },
                {
                    participants: { $all: sortedParticipants },
                    $expr: { $eq: [{ $size: "$participants" }, 2] },
                },
            ],
        });

        if (!conversation) {
            try {
                conversation = await Conversation.findOneAndUpdate(
                    { participantsKey },
                    {
                        $setOnInsert: {
                            participants: sortedParticipants,
                            participantsKey,
                        },
                    },
                    { upsert: true, new: true }
                );
            } catch (err) {
                if (err?.code === 11000) {
                    conversation = await Conversation.findOne({ participantsKey });
                } else {
                    throw err;
                }
            }
        }

        const message = await Message.create({
            conversationId: conversation._id,
            sender: senderId,
            text: text.trim(),
        });

        await Conversation.findByIdAndUpdate(conversation._id, {
            $set: {
                lastMessage: text.trim(),
                lastMessageSender: senderId,
                lastMessageAt: message.createdAt || new Date(),
            },
        });

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: {
                message,
                conversationId: conversation._id,
            },
        });
    } catch (error) {
        console.error("Send message error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const getConversations = async (req, res) => {
    try {
        const userId = req.user.id;
        const { limit: limitStr, before } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const matchStage = { participants: new mongoose.Types.ObjectId(userId) };
        if (before) {
            const [datePart, idPart] = String(before).split("_");
            const beforeDate = new Date(datePart);
            if (Number.isNaN(beforeDate.getTime())) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            if (idPart && mongoose.Types.ObjectId.isValid(idPart)) {
                matchStage.$or = [
                    { lastMessageAt: { $lt: beforeDate } },
                    { lastMessageAt: beforeDate, _id: { $lt: new mongoose.Types.ObjectId(idPart) } },
                ];
            } else {
                matchStage.lastMessageAt = { $lt: beforeDate };
            }
        }

        const conversations = await Conversation.aggregate([
            { $match: matchStage },
            { $sort: { lastMessageAt: -1, _id: -1 } },
            { $limit: limit + 1 },
            {
                $lookup: {
                    from: "messages",
                    let: { convId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$conversationId", "$$convId"] },
                                        { $eq: ["$isRead", false] },
                                        { $ne: ["$sender", new mongoose.Types.ObjectId(userId)] },
                                    ],
                                },
                            },
                        },
                        { $count: "count" },
                    ],
                    as: "unreadDocs",
                },
            },
            {
                $addFields: {
                    unreadCount: {
                        $ifNull: [{ $arrayElemAt: ["$unreadDocs.count", 0] }, 0],
                    },
                },
            },
            { $unset: "unreadDocs" },
            {
                $lookup: {
                    from: "users",
                    localField: "participants",
                    foreignField: "_id",
                    as: "participants",
                    pipeline: [
                        { $project: { username: 1, name: 1, profileImage: 1 } },
                    ],
                },
            },
        ]);

        const hasMore = conversations.length > limit;
        if (hasMore) conversations.pop();
        const lastConv = hasMore && conversations.length > 0 ? conversations[conversations.length - 1] : null;
        const nextCursor = lastConv?.lastMessageAt
            ? `${lastConv.lastMessageAt.toISOString()}_${lastConv._id}`
            : null;

        return res.status(200).json({
            success: true,
            data: conversations,
            hasMore,
            nextCursor,
        });
    } catch (error) {
        console.error("Get conversations error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { limit: limitStr, before } = req.query;

        if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID",
            });
        }

        const conversation = await Conversation.findById(conversationId).select("participants");

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found",
            });
        }

        const isParticipant = conversation.participants.some(
            (id) => id.toString() === req.user.id
        );

        if (!isParticipant) {
            return res.status(403).json({
                success: false,
                message: "You are not a participant in this conversation",
            });
        }

        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 30, 1), 50);

        const query = { conversationId };
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid cursor",
                });
            }
            query._id = { $lt: new mongoose.Types.ObjectId(before) };
        }

        const messages = await Message.find(query)
            .populate("sender", "username name profileImage")
            .sort({ createdAt: -1 })
            .limit(limit + 1);

        const hasMore = messages.length > limit;
        const sliced = hasMore ? messages.slice(0, limit) : messages;

        sliced.reverse();

        const nextCursor = hasMore && sliced.length > 0 ? sliced[0]._id.toString() : null;

        return res.status(200).json({
            success: true,
            data: {
                messages: sliced,
                hasMore,
                nextCursor,
            },
        });
    } catch (error) {
        console.error("Get messages error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const conversations = await Conversation.find({
            participants: userId,
        }).select("_id");

        const convIds = conversations.map((c) => c._id);
        const totalUnread = convIds.length
            ? await Message.countDocuments({
                conversationId: { $in: convIds },
                isRead: false,
                sender: { $ne: userId },
            })
            : 0;

        return res.status(200).json({
            success: true,
            data: { totalUnread },
        });
    } catch (error) {
        console.error("Get unread count error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const markAsRead = async (req, res) => {
    try {
        const { conversationId } = req.params;

        if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID",
            });
        }

        const conversation = await Conversation.findById(conversationId).select("participants");

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found",
            });
        }

        const isParticipant = conversation.participants.some(
            (id) => id.toString() === req.user.id
        );

        if (!isParticipant) {
            return res.status(403).json({
                success: false,
                message: "You are not a participant in this conversation",
            });
        }

        const result = await Message.updateMany(
            {
                conversationId: conversationId,
                sender: { $ne: new mongoose.Types.ObjectId(req.user.id) },
                isRead: false,
            },
            { $set: { isRead: true } }
        );

        return res.status(200).json({
            success: true,
            data: { modifiedCount: result.modifiedCount },
        });
    } catch (error) {
        console.error("Mark as read error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const user = await Users.findById(userId).select("name username profileImage");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        console.error("Get user by ID error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const editMessage = async (req, res) => {
    try {
        const { messageId } = req.params;
        const { text } = req.body;
        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return res.status(400).json({ success: false, message: "Invalid message ID" });
        }
        if (typeof text !== "string" || !text.trim() || text.trim().length > 5000) {
            return res.status(400).json({ success: false, message: "Message text must be 1-5000 characters" });
        }
        const message = await Message.findOneAndUpdate(
            { _id: messageId, sender: req.user.id },
            { $set: { text: text.trim(), isEdited: true } },
            { new: true }
        );
        if (!message) {
            return res.status(404).json({ success: false, message: "Message not found or unauthorized" });
        }
        const latest = await Message.findOne({ conversationId: message.conversationId }).sort({ createdAt: -1 });
        if (latest && latest._id.toString() === message._id.toString()) {
            await Conversation.findByIdAndUpdate(message.conversationId, {
                $set: { lastMessage: message.text },
            });
        }
        return res.status(200).json({ success: true, data: message });
    } catch (error) {
        console.error("Edit message error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const deleteMessage = async (req, res) => {
    try {
        const { messageId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return res.status(400).json({ success: false, message: "Invalid message ID" });
        }
        const deleted = await Message.findOneAndDelete({ _id: messageId, sender: req.user.id });
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Message not found or unauthorized" });
        }
        const latest = await Message.findOne({ conversationId: deleted.conversationId }).sort({ createdAt: -1 });
        await Conversation.findByIdAndUpdate(deleted.conversationId, {
            $set: {
                lastMessage: latest ? latest.text : "",
                lastMessageSender: latest ? latest.sender : null,
                lastMessageAt: latest ? latest.createdAt : deleted.createdAt,
            },
        });
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Delete message error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

module.exports = {
    sendMessage,
    getConversations,
    getMessages,
    getUnreadCount,
    markAsRead,
    getUserById,
    editMessage,
    deleteMessage,
};
