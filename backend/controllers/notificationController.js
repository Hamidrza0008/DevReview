const mongoose = require("mongoose");
const Notification = require("../models/Notification");

const getNotifications = async(req, res) => {
    try {
        const userId = req.user.id;
        const { limit: limitStr, before, unreadOnly, type } = req.query;

        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const query = { recipient: userId };
        if (unreadOnly === "true") query.isRead = false;
        if (typeof type === "string" && ["like", "review", "follow"].includes(type)) {
            query.type = type;
        }
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid cursor",
                });
            }
            query._id = { $lt: new mongoose.Types.ObjectId(before) };
        }

        const notifications = await Notification.find(query)
            .populate("sender", "name username profileImage")
            .populate("project", "title")
            .sort({ createdAt: -1 })
            .limit(limit + 1);

        const hasMore = notifications.length > limit;
        if (hasMore) notifications.pop();

        const nextCursor = hasMore && notifications.length > 0
            ? notifications[notifications.length - 1]._id.toString()
            : null;

        return res.status(200).json({
            success: true,
            notifications,
            hasMore,
            nextCursor,
        })


    } catch (error) {
        console.error("Get notifications error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}

const markNotificationRead = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid notification ID" });
        }
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, recipient: req.user.id },
            { $set: { isRead: true } },
            { new: true }
        );
        if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
        return res.status(200).json({ success: true, notification });
    } catch (error) {
        console.error("Mark notification read error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const markAllNotificationsRead = async (req, res) => {
    try {
        await Notification.updateMany({ recipient: req.user.id, isRead: false }, { $set: { isRead: true } });
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Mark all notifications read error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getUnreadNotificationCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({ recipient: req.user.id, isRead: false });
        return res.status(200).json({
            success: true,
            data: { unreadCount: count },
        });
    } catch (error) {
        console.error("Get unread notification count error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const deleteNotification = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid notification ID" });
        }
        const deleted = await Notification.findOneAndDelete({
            _id: req.params.id,
            recipient: req.user.id,
        });
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Notification not found" });
        }
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Delete notification error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const clearNotifications = async (req, res) => {
    try {
        const query = { recipient: req.user.id };
        if (req.query.readOnly === "true") query.isRead = true;
        await Notification.deleteMany(query);
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Clear notifications error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { getNotifications, markNotificationRead, markAllNotificationsRead, getUnreadNotificationCount, deleteNotification, clearNotifications }
