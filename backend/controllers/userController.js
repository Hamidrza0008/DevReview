const Users = require("../models/Users");
const Projects = require("../models/Projects");
const Review = require("../models/Review");
const Notification = require("../models/Notification");
const mongoose = require("mongoose");
const { addRankingPoints, removeRankingPoints } = require("../services/rankingService");

const getUserProfile = async (req, res) => {
    try {
        const normalizedUsername = typeof req.params.username === "string" ? req.params.username.trim().toLowerCase() : "";

        const user = await Users.findOne({ username: normalizedUsername }).select(
            "name username bio profileImage skills githubUrl portfolioUrl role followers following createdAt"
        );
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }
        const projects = await Projects.find({ owner: user._id });
        const totalLikes = projects.reduce((acc, curr) => acc = acc + curr.likes.length, 0);
        const projectIds = projects.map((proj) => proj._id);
        const totalReviews = await Review.countDocuments({
            project: {
                $in: projectIds
            }
        })
        const authoredReviews = await Review.find({ user: user._id })
            .populate("project", "title")
            .sort({ createdAt: -1 })
            .limit(10);
        const recentProjects = projects
            .slice()
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 10);
        const activity = [
            ...recentProjects.map((project) => ({ type: "project", createdAt: project.createdAt, project: { _id: project._id, title: project.title } })),
            ...authoredReviews.map((review) => ({ type: "review", createdAt: review.createdAt, rating: review.rating, project: review.project })),
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 15);

        const isFollowing = req.user
            ? user.followers.some((id) => id.toString() === req.user.id)
            : false;

        const followersCount = user.followers.length;
        const followingCount = user.following.length;
        const { followers, following, ...publicUser } = user.toObject();

        return res.status(200).json({
            success: true,
            user: publicUser,
            totalProjects: projects.length,
            totalLikes,
            totalReviews,
            followersCount,
            followingCount,
            isFollowing,
            activity,
        })
    } catch (error) {
        console.error("Get user profile error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
}

const toggleFollow = async (req, res) => {
    try {
        const normalizedUsername = typeof req.params.username === "string" ? req.params.username.trim().toLowerCase() : "";
        const currentUserId = req.user.id;

        const targetUser = await Users.findOne({ username: normalizedUsername });
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (targetUser._id.toString() === currentUserId) {
            return res.status(400).json({
                success: false,
                message: "You cannot follow yourself",
            });
        }

        const currentUser = await Users.findById(currentUserId);
        if (!currentUser) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const alreadyFollowing = targetUser.followers.some(
            (id) => id.toString() === currentUserId
        );

        let isFollowing = !alreadyFollowing;
        if (alreadyFollowing) {
            const [targetUpdate] = await Promise.all([
                Users.updateOne(
                    { _id: targetUser._id, followers: currentUserId },
                    { $pull: { followers: currentUserId } }
                ),
                Users.updateOne(
                    { _id: currentUserId, following: targetUser._id },
                    { $pull: { following: targetUser._id } }
                ),
            ]);
            if (targetUpdate.modifiedCount === 1) {
                await removeRankingPoints(targetUser._id, "RECEIVE_FOLLOWER");
            }
        } else {
            const [targetUpdate] = await Promise.all([
                Users.updateOne(
                    { _id: targetUser._id, followers: { $ne: currentUserId } },
                    { $addToSet: { followers: currentUserId } }
                ),
                Users.updateOne(
                    { _id: currentUserId, following: { $ne: targetUser._id } },
                    { $addToSet: { following: targetUser._id } }
                ),
            ]);
            if (targetUpdate.modifiedCount === 1) {
                await addRankingPoints(targetUser._id, "RECEIVE_FOLLOWER");

                if (targetUser.notificationPreferences?.followAlerts !== false) {
                    await Notification.create({
                        recipient: targetUser._id,
                        sender: currentUserId,
                        type: "follow",
                    });
                }
            }
        }

        const updatedTarget = await Users.findById(targetUser._id).select("followers");

        return res.status(200).json({
            success: true,
            isFollowing,
            followersCount: updatedTarget?.followers?.length ?? targetUser.followers.length,
        });
    } catch (error) {
        console.error("Toggle follow error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
}

const getFollowers = async (req, res) => {
    try {
        const normalizedUsername = typeof req.params.username === "string" ? req.params.username.trim().toLowerCase() : "";
        const { limit: limitStr, before } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const user = await Users.findOne({ username: normalizedUsername }).select("followers");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        let followerIds = user.followers || [];
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            const beforeIndex = followerIds.findIndex((id) => id.toString() === before);
            if (beforeIndex === -1) {
                return res.status(400).json({ success: false, message: "Invalid or expired cursor" });
            }
            followerIds = followerIds.slice(beforeIndex + 1);
        }

        const pageIds = followerIds.slice(0, limit + 1);
        const hasMore = pageIds.length > limit;
        if (hasMore) pageIds.pop();
        const nextCursor = hasMore && pageIds.length > 0
            ? pageIds[pageIds.length - 1].toString()
            : null;

        const followers = await Users.find({ _id: { $in: pageIds } })
            .select("name username profileImage bio");

        const followerMap = new Map(followers.map((u) => [u._id.toString(), u]));
        const orderedFollowers = pageIds
            .map((id) => followerMap.get(id.toString()))
            .filter(Boolean);

        return res.status(200).json({
            success: true,
            followers: orderedFollowers,
            hasMore,
            nextCursor,
        });
    } catch (error) {
        console.error("Get followers error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
}

const getFollowing = async (req, res) => {
    try {
        const normalizedUsername = typeof req.params.username === "string" ? req.params.username.trim().toLowerCase() : "";
        const { limit: limitStr, before } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const user = await Users.findOne({ username: normalizedUsername }).select("following");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        let followingIds = user.following || [];
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            const beforeIndex = followingIds.findIndex((id) => id.toString() === before);
            if (beforeIndex === -1) {
                return res.status(400).json({ success: false, message: "Invalid or expired cursor" });
            }
            followingIds = followingIds.slice(beforeIndex + 1);
        }

        const pageIds = followingIds.slice(0, limit + 1);
        const hasMore = pageIds.length > limit;
        if (hasMore) pageIds.pop();
        const nextCursor = hasMore && pageIds.length > 0
            ? pageIds[pageIds.length - 1].toString()
            : null;

        const following = await Users.find({ _id: { $in: pageIds } })
            .select("name username profileImage bio");

        const followingMap = new Map(following.map((u) => [u._id.toString(), u]));
        const orderedFollowing = pageIds
            .map((id) => followingMap.get(id.toString()))
            .filter(Boolean);

        return res.status(200).json({
            success: true,
            following: orderedFollowing,
            hasMore,
            nextCursor,
        });
    } catch (error) {
        console.error("Get following error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
}

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getAllUsers = async (req, res) => {

    try {
        const { limit: limitStr, before, search, skill } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const query = { _id: { $ne: req.user.id } };
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            query._id = { $ne: req.user.id, $lt: new mongoose.Types.ObjectId(before) };
        }
        if (typeof search === "string" && search.trim()) {
            const rx = new RegExp(escapeRegex(search.trim()), "i");
            query.$or = [{ name: rx }, { username: rx }, { role: rx }];
        }
        if (typeof skill === "string" && skill.trim()) {
            query.skills = new RegExp(`^${escapeRegex(skill.trim())}$`, "i");
        }

        const users = await Users.find(query)
            .select("name username role bio profileImage skills githubUrl portfolioUrl followers createdAt")
            .sort({ _id: -1 })
            .limit(limit + 1);

        const hasMore = users.length > limit;
        if (hasMore) users.pop();
        const nextCursor = hasMore && users.length > 0
            ? users[users.length - 1]._id.toString()
            : null;

        const userIds = users.map((u) => u._id);

        const [projectsData, reviewsData] = await Promise.all([
            Projects.aggregate([
                { $match: { owner: { $in: userIds } } },
                {
                    $group: {
                        _id: "$owner",
                        totalProjects: { $sum: 1 },
                        totalLikes: { $sum: { $size: "$likes" } },
                    },
                },
            ]),
            Review.aggregate([
                {
                    $lookup: {
                        from: "projects",
                        localField: "project",
                        foreignField: "_id",
                        as: "projectInfo",
                    },
                },
                { $unwind: "$projectInfo" },
                { $match: { "projectInfo.owner": { $in: userIds } } },
                {
                    $group: {
                        _id: "$projectInfo.owner",
                        totalReviews: { $sum: 1 },
                    },
                },
            ]),
        ]);

        const projectsMap = new Map();
        for (const p of projectsData) {
            projectsMap.set(p._id.toString(), {
                totalProjects: p.totalProjects,
                totalLikes: p.totalLikes,
            });
        }

        const reviewsMap = new Map();
        for (const r of reviewsData) {
            reviewsMap.set(r._id.toString(), r.totalReviews);
        }

        const usersWithStats = users.map((user) => {
            const stats = projectsMap.get(user._id.toString()) || {
                totalProjects: 0,
                totalLikes: 0,
            };
            const totalReviews = reviewsMap.get(user._id.toString()) || 0;

            const isFollowing = user.followers.some(
                (id) => id.toString() === req.user.id
            );

            const { followers, ...userObj } = user.toObject();

            return {
                ...userObj,
                totalProjects: stats.totalProjects,
                totalLikes: stats.totalLikes,
                totalReviews,
                followersCount: followers.length,
                isFollowing,
            };
        });

        return res.status(200).json({
            success: true,
            users: usersWithStats,
            hasMore,
            nextCursor,
        });
    } catch (error) {
        console.error("Get all users error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
}

module.exports = { getUserProfile, getAllUsers, toggleFollow, getFollowers, getFollowing }
