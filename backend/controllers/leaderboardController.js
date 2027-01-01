const Leaderboard = require("../models/Leaderboard");
const Users = require("../models/Users");
const mongoose = require("mongoose");

const getLeaderboard = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50);
        const skip = (page - 1) * limit;

        const total = await Leaderboard.countDocuments();

        const entries = await Leaderboard.find({})
            .populate("user", "name username profileImage")
            .sort({ score: -1, _id: 1 })
            .skip(skip)
            .limit(limit);

        const validEntries = entries.filter((entry) => entry.user !== null);

        const data = validEntries.map((entry, index) => ({
            rank: skip + index + 1,
            user: entry.user,
            score: entry.score,
            projectPoints: entry.projectPoints ?? 0,
            reviewPoints: entry.reviewPoints ?? 0,
            likePoints: entry.likePoints ?? 0,
            followerPoints: entry.followerPoints ?? 0,
        }));

        return res.status(200).json({
            success: true,
            data,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Get leaderboard error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const getMyRanking = async (req, res) => {
    try {
        const userId = req.user.id;

        const leaderboard = await Leaderboard.findOne({ user: userId });

        if (!leaderboard) {
            const total = await Leaderboard.countDocuments();
            return res.status(200).json({
                success: true,
                data: {
                    rank: total + 1,
                    score: 0,
                    projectPoints: 0,
                    reviewPoints: 0,
                    likePoints: 0,
                    followerPoints: 0,
                },
            });
        }

        const rank = await Leaderboard.countDocuments({
            $or: [
                { score: { $gt: leaderboard.score } },
                { score: leaderboard.score, _id: { $lt: leaderboard._id } },
            ],
        }) + 1;

        return res.status(200).json({
            success: true,
            data: {
                rank,
                score: leaderboard.score,
                projectPoints: leaderboard.projectPoints,
                reviewPoints: leaderboard.reviewPoints,
                likePoints: leaderboard.likePoints,
                followerPoints: leaderboard.followerPoints,
            },
        });
    } catch (error) {
        console.error("Get my ranking error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const getUserRanking = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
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

        const leaderboard = await Leaderboard.findOne({ user: userId });

        if (!leaderboard) {
            const total = await Leaderboard.countDocuments();
            return res.status(200).json({
                success: true,
                data: {
                    rank: total + 1,
                    score: 0,
                    projectPoints: 0,
                    reviewPoints: 0,
                    likePoints: 0,
                    followerPoints: 0,
                },
            });
        }

        const rank = await Leaderboard.countDocuments({
            $or: [
                { score: { $gt: leaderboard.score } },
                { score: leaderboard.score, _id: { $lt: leaderboard._id } },
            ],
        }) + 1;

        return res.status(200).json({
            success: true,
            data: {
                user,
                rank,
                score: leaderboard.score,
                projectPoints: leaderboard.projectPoints,
                reviewPoints: leaderboard.reviewPoints,
                likePoints: leaderboard.likePoints,
                followerPoints: leaderboard.followerPoints,
            },
        });
    } catch (error) {
        console.error("Get user ranking error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const initializeMissingLeaderboards = async (req, res) => {
    try {
        const BATCH_SIZE = 500;
        let batch = [];
        let createdCount = 0;

        const flushBatch = async (ids) => {
            if (ids.length === 0) return;
            const ops = ids.map((userId) => ({
                updateOne: {
                    filter: { user: userId },
                    update: {
                        $setOnInsert: {
                            user: userId,
                            score: 0,
                            projectPoints: 0,
                            reviewPoints: 0,
                            likePoints: 0,
                            followerPoints: 0,
                        },
                    },
                    upsert: true,
                },
            }));
            const result = await Leaderboard.bulkWrite(ops, { ordered: false });
            createdCount += result.upsertedCount || 0;
        };

        const cursor = Users.find({}).select("_id").cursor();
        for await (const doc of cursor) {
            batch.push(doc._id);
            if (batch.length >= BATCH_SIZE) {
                await flushBatch(batch);
                batch = [];
            }
        }
        await flushBatch(batch);

        return res.status(200).json({
            success: true,
            message: `Initialized ${createdCount} missing leaderboard records`,
            initialized: createdCount,
        });
    } catch (error) {
        console.error("Initialize missing leaderboards error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

module.exports = {
    getLeaderboard,
    getMyRanking,
    getUserRanking,
    initializeMissingLeaderboards,
};
