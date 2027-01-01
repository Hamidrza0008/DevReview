const Users = require("../models/Users");
const Reviews = require("../models/Review");
const Projects = require("../models/Projects");

let cachedStats = null;
let cachedAt = 0;
const STATS_TTL_MS = 60 * 1000;

const getStats = async (req, res) => {
    try {
        const now = Date.now();
        if (cachedStats && now - cachedAt < STATS_TTL_MS) {
            return res.status(200).json(cachedStats);
        }

        const [developers, projects, reviews, likesResult] = await Promise.all([
            Users.countDocuments(),
            Projects.countDocuments(),
            Reviews.countDocuments(),
            Projects.aggregate([
                { $project: { count: { $size: "$likes" } } },
                { $group: { _id: null, total: { $sum: "$count" } } },
            ]),
        ])

        const likes = likesResult.length > 0 ? likesResult[0].total : 0;

        const payload = {
            success: true,
            developers,
            projects,
            reviews,
            likes,
        };
        cachedStats = payload;
        cachedAt = now;

        return res.status(200).json(payload);
    } catch (error) {
        console.error("Get stats error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch stats",
        });
    }
}

module.exports = {getStats}