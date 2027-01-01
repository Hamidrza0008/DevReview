const Leaderboard = require("../models/Leaderboard");
const mongoose = require("mongoose");

const POINTS = {
    CREATE_PROJECT: 20,
    RECEIVE_PROJECT_LIKE: 5,
    GIVE_REVIEW: 5,
    RECEIVE_REVIEW: 10,
    RECEIVE_FOLLOWER: 2,
    PROFILE_COMPLETED: 10,
    GITHUB_ADDED: 5,
    LIVE_DEMO_ADDED: 5,
};

const CATEGORY_MAP = {
    CREATE_PROJECT: "projectPoints",
    RECEIVE_PROJECT_LIKE: "likePoints",
    GIVE_REVIEW: "reviewPoints",
    RECEIVE_REVIEW: "reviewPoints",
    RECEIVE_FOLLOWER: "followerPoints",
    PROFILE_COMPLETED: "projectPoints",
    GITHUB_ADDED: "projectPoints",
    LIVE_DEMO_ADDED: "projectPoints",
};

const addRankingPoints = async (userId, action) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(userId)) return;
        const points = POINTS[action];
        if (points === undefined) return;

        const category = CATEGORY_MAP[action];

        const leaderboard = await Leaderboard.findOneAndUpdate(
            { user: userId },
            {
                $inc: {
                    score: points,
                    [category]: points,
                },
            },
            { new: true, upsert: true }
        );

        return leaderboard;
    } catch (error) {
        console.error("addRankingPoints error:", error);
    }
};

const removeRankingPoints = async (userId, action) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(userId)) return;
        const points = POINTS[action];
        if (points === undefined) return;

        const category = CATEGORY_MAP[action];
        const categoryExpr = {
            $max: [0, { $subtract: [{ $ifNull: [`$${category}`, 0] }, points] }],
        };

        const leaderboard = await Leaderboard.findOneAndUpdate(
            { user: userId },
            [
                { $set: { [category]: categoryExpr } },
                {
                    $set: {
                        score: {
                            $add: [
                                { $ifNull: ["$projectPoints", 0] },
                                { $ifNull: ["$reviewPoints", 0] },
                                { $ifNull: ["$likePoints", 0] },
                                { $ifNull: ["$followerPoints", 0] },
                            ],
                        },
                    },
                },
            ],
            { new: true, updatePipeline: true }
        );

        return leaderboard;
    } catch (error) {
        console.error("removeRankingPoints error:", error);
    }
};

const ensureLeaderboard = async (userId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(userId)) return;
        const existing = await Leaderboard.findOne({ user: userId });
        if (existing) return existing;

        return await Leaderboard.create({ user: userId, score: 0 });
    } catch (error) {
        console.error("ensureLeaderboard error:", error);
    }
};

const recalculateScore = async (userId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(userId)) return;
        return await Leaderboard.findOneAndUpdate(
            { user: userId },
            [
                {
                    $set: {
                        score: {
                            $add: [
                                { $ifNull: ["$projectPoints", 0] },
                                { $ifNull: ["$reviewPoints", 0] },
                                { $ifNull: ["$likePoints", 0] },
                                { $ifNull: ["$followerPoints", 0] },
                            ],
                        },
                    },
                },
            ],
            { new: true, updatePipeline: true }
        );
    } catch (error) {
        console.error("recalculateScore error:", error);
    }
};

module.exports = {
    POINTS,
    addRankingPoints,
    removeRankingPoints,
    ensureLeaderboard,
    recalculateScore,
};
