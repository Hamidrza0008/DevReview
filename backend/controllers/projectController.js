const Notification = require("../models/Notification");
const Projects = require("../models/Projects");
const Leaderboard = require("../models/Leaderboard");
const { POINTS } = require("../services/rankingService");
const Reviews = require("../models/Review");
const Users = require("../models/Users")
const mongoose = require("mongoose");
const { addRankingPoints, removeRankingPoints } = require("../services/rankingService");
const { validateProjectPayload } = require("../utils/validate");



const createProjects = async (req, res) => {
    try {
        const userId = req.user.id;

        const validation = validateProjectPayload(req.body, { isUpdate: false });
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const {
            title,
            description,
            thumbnail,
            techStack,
            githubUrl,
            liveUrl
        } = validation.sanitized;

        const project = await Projects.create({
            title,
            description,
            thumbnail,
            techStack,
            githubUrl,
            liveUrl,
            owner: userId,
        });

        await addRankingPoints(userId, "CREATE_PROJECT");

        return res.status(201).json({
            success: true,
            message: "Project Created Successfully",
            project
        });
    } catch (error) {
        console.error("Create project error:", error);
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Validation failed. Please check your project details."
            });
        }
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
}


const getMyProjects = async (req, res) => {
    try {
        const { limit: limitStr, before } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const query = { owner: req.user.id };
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            query._id = { $lt: new mongoose.Types.ObjectId(before) };
        }

        const projects = await Projects.find(query).sort({ createdAt: -1 }).limit(limit + 1);

        const hasMore = projects.length > limit;
        if (hasMore) projects.pop();
        const nextCursor = hasMore && projects.length > 0
            ? projects[projects.length - 1]._id.toString()
            : null;

        const userId = req.user.id;

        const projectIds = projects.map((p) => p._id);

        const reviewsData = await Reviews.aggregate([
            { $match: { project: { $in: projectIds } } },
            {
                $group: {
                    _id: "$project",
                    count: { $sum: 1 },
                    totalRating: { $sum: "$rating" },
                },
            },
        ]);

        const reviewsMap = new Map();
        for (const r of reviewsData) {
            reviewsMap.set(r._id.toString(), {
                reviewsCount: r.count,
                averageRating: Number((r.totalRating / r.count).toFixed(1)),
            });
        }

        const updatedProjects = projects.map((proj) => {
            const likesCount = proj.likes.length;
            const isLiked = proj.likes.some((id) => id.toString() === userId);
            const stats = reviewsMap.get(proj._id.toString()) || { reviewsCount: 0, averageRating: 0 };

            return {
                ...proj.toObject(),
                likesCount,
                isLiked,
                reviewsCount: stats.reviewsCount,
                averageRating: stats.averageRating,
            }
        })

        return res.status(200).json({
            success: true,
            projects: updatedProjects,
            hasMore,
            nextCursor,
        })
    } catch (error) {
        console.error("Get my projects error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}

const getProjectById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID",
            });
        }

        const project = await Projects.findById(id).populate("owner", "username name profileImage");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            })
        }

        const isLiked = project.likes.some((id) => id.toString() === userId);

        const currentUser = await Users.findById(userId).select("savedProjects");
        const isSaved = (currentUser?.savedProjects || []).some(
            (savedId) => savedId.toString() === id.toString()
        );

        const statsResult = await Reviews.aggregate([
            { $match: { project: new mongoose.Types.ObjectId(id) } },
            {
                $group: {
                    _id: null,
                    reviewsCount: { $sum: 1 },
                    totalRating: { $sum: "$rating" },
                },
            },
        ]);

        const stats = statsResult.length > 0
            ? {
                reviewsCount: statsResult[0].reviewsCount,
                averageRating: Number((statsResult[0].totalRating / statsResult[0].reviewsCount).toFixed(1)),
            }
            : { reviewsCount: 0, averageRating: 0 };

        const enrichedProject = {
            ...project.toObject(),
            isLiked,
            isSaved,
            likesCount: project.likes.length,
            averageRating: stats.averageRating,
            reviewsCount: stats.reviewsCount
        };

        return res.status(200).json({
            success: true,
            isLiked,
            isSaved,
            likesCount: project.likes.length,
            project: enrichedProject,
            averageRating: stats.averageRating,
            reviewsCount: stats.reviewsCount
        });
    } catch (error) {
        console.error("Get project by ID error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getExploreProjects = async (req, res) => {
    try {
        const userId = req.user.id;
        const { limit: limitStr, before, search, techStack, sort } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const query = {};
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            query._id = { $lt: new mongoose.Types.ObjectId(before) };
        }
        if (typeof search === "string" && search.trim()) {
            const rx = new RegExp(escapeRegex(search.trim()), "i");
            query.$or = [{ title: rx }, { description: rx }];
        }
        if (typeof techStack === "string" && techStack.trim()) {
            query.techStack = new RegExp(`^${escapeRegex(techStack.trim())}$`, "i");
        }

        const sortStage = sort === "mostLiked" ? { likesCount: -1, createdAt: -1 } : { createdAt: -1 };

        const [projects, currentUser] = await Promise.all([
            Projects.find(query)
                .populate("owner", "username name profileImage")
                .sort(sortStage)
                .limit(limit + 1),
            Users.findById(userId).select("savedProjects"),
        ]);

        const hasMore = projects.length > limit;
        if (hasMore) projects.pop();
        const nextCursor = hasMore && projects.length > 0
            ? projects[projects.length - 1]._id.toString()
            : null;

        const savedProjectIds = new Set(
            (currentUser?.savedProjects || []).map((id) => id.toString())
        );

        const projectIds = projects.map((p) => p._id);

        const reviewsData = await Reviews.aggregate([
            { $match: { project: { $in: projectIds } } },
            {
                $group: {
                    _id: "$project",
                    count: { $sum: 1 },
                    totalRating: { $sum: "$rating" },
                },
            },
        ]);

        const reviewsMap = new Map();
        for (const r of reviewsData) {
            reviewsMap.set(r._id.toString(), {
                reviewsCount: r.count,
                averageRating: Number((r.totalRating / r.count).toFixed(1)),
            });
        }

        const updatedProject = projects.map((proj) => {
            const likesCount = proj.likes.length;
            const isLiked = proj.likes.some((id) => id.toString() === userId);
            const reviewStats = reviewsMap.get(proj._id.toString()) || {
                reviewsCount: 0,
                averageRating: 0,
            };

            return {
                ...proj.toObject(),
                likesCount,
                isLiked,
                isSaved: savedProjectIds.has(proj._id.toString()),
                reviewsCount: reviewStats.reviewsCount,
                averageRating: reviewStats.averageRating,
            };
        });

        return res.status(200).json({
            success: true,
            projects: updatedProject,
            hasMore,
            nextCursor,
        });
    } catch (error) {
        console.error("Get explore projects error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later.",
        });
    }
};

const getProjectForEdit = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID",
            });
        }

        const project = await Projects.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to edit this project."
            });
        }

        return res.status(200).json({
            success: true,
            project,
        });
    } catch (error) {
        console.error("Get project for edit error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
}

const updateProject = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID",
            });
        }

        const validation = validateProjectPayload(req.body, { isUpdate: true });
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const project = await Projects.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project Not Found"
            });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Sorry , Your are not the Owner of this Project",
            });
        }

        const {
            title,
            description,
            thumbnail,
            techStack,
            githubUrl,
            liveUrl
        } = validation.sanitized;

        if (title !== undefined) project.title = title;
        if (description !== undefined) project.description = description;
        if (thumbnail !== undefined) project.thumbnail = thumbnail;
        if (githubUrl !== undefined) project.githubUrl = githubUrl;
        if (liveUrl !== undefined) project.liveUrl = liveUrl;
        if (techStack !== undefined) project.techStack = techStack;

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project updated successfully.",
            project
        });
    } catch (error) {
        console.error("Update project error:", error);
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Validation failed. Please check your project details.",
            });
        }
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid data format provided.",
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
}

const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID",
            });
        }

        const project = await Projects.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Sorry, You are not the owner of this project."
            });
        }

        const projectReviews = await Reviews.find({ project: id }).select("user");
        const likeCount = Array.isArray(project.likes) ? project.likes.length : 0;

        await project.deleteOne();

        const ownerProjectLoss = POINTS.CREATE_PROJECT || 20;
        const ownerLikeLoss = likeCount * (POINTS.RECEIVE_PROJECT_LIKE || 5);
        const ownerReviewLoss = projectReviews.length * (POINTS.RECEIVE_REVIEW || 10);

        const reviewerCounts = new Map();
        for (const rev of projectReviews) {
            if (rev.user) {
                const uid = rev.user.toString();
                reviewerCounts.set(uid, (reviewerCounts.get(uid) || 0) + 1);
            }
        }

        const deductPipeline = (pLoss, rLoss, lLoss) => [
            {
                $set: {
                    projectPoints: { $max: [0, { $subtract: [{ $ifNull: ["$projectPoints", 0] }, pLoss] }] },
                    reviewPoints: { $max: [0, { $subtract: [{ $ifNull: ["$reviewPoints", 0] }, rLoss] }] },
                    likePoints: { $max: [0, { $subtract: [{ $ifNull: ["$likePoints", 0] }, lLoss] }] },
                },
            },
            {
                $set: {
                    score: {
                        $add: [
                            "$projectPoints",
                            "$reviewPoints",
                            "$likePoints",
                            { $ifNull: ["$followerPoints", 0] },
                        ],
                    },
                },
            },
        ];

        await Promise.all([
            Leaderboard.findOneAndUpdate(
                { user: project.owner },
                deductPipeline(ownerProjectLoss, ownerReviewLoss, ownerLikeLoss),
                { updatePipeline: true }
            ),
            ...Array.from(reviewerCounts.entries()).map(([uid, count]) =>
                Leaderboard.findOneAndUpdate(
                    { user: uid },
                    deductPipeline(0, count * (POINTS.GIVE_REVIEW || 15), 0),
                    { updatePipeline: true }
                )
            ),
            Reviews.deleteMany({ project: id }),
            Notification.deleteMany({ project: id }),
            Users.updateMany(
                { savedProjects: id },
                { $pull: { savedProjects: id } }
            ),
        ]);

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully."
        });

    } catch (error) {
        console.error("Delete project error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

const toggleLikes = async (req, res) => {

    try {
        const { id } = req.params;

        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID",
            });
        }

        const unliked = await Projects.findOneAndUpdate(
            { _id: id, owner: { $ne: userId }, likes: userId },
            { $pull: { likes: userId } },
            { new: true }
        );

        if (unliked) {
            await removeRankingPoints(unliked.owner, "RECEIVE_PROJECT_LIKE");
            await Notification.deleteMany({
                recipient: unliked.owner,
                sender: userId,
                type: "like",
                project: unliked._id,
            });
            return res.status(200).json({
                success: true,
                message: "Project unliked successfully",
                isLiked: false,
                likesCount: unliked.likes.length,
            });
        }

        const liked = await Projects.findOneAndUpdate(
            { _id: id, owner: { $ne: userId }, likes: { $ne: userId } },
            { $addToSet: { likes: userId } },
            { new: true }
        );

        if (liked) {
            await addRankingPoints(liked.owner, "RECEIVE_PROJECT_LIKE");

            const owner = await Users.findById(liked.owner).select("notificationPreferences");
            if (owner?.notificationPreferences?.likeAlerts !== false) {
                await Notification.create({
                    recipient: liked.owner,
                    sender: userId,
                    type: "like",
                    project: liked._id,
                });
            }

            return res.status(200).json({
                success: true,
                message: "Project liked successfully",
                isLiked: true,
                likesCount: liked.likes.length,
            });
        }

        const project = await Projects.findById(id).select("owner");
        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.owner.toString() === userId) {
            return res.status(403).json({
                success: false,
                message: "You cannot like your own project"
            });
        }

        return res.status(409).json({
            success: false,
            message: "Like state changed concurrently, please retry"
        });
    } catch (error) {
        console.error("Toggle likes error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}
const getProjectByUsername = async (req, res) => {
    try {
        const { username } = req.params;
        const loggedInUserId = req.user.id;
        const { limit: limitStr, before } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        // Find profile owner
        const user = await Users.findOne({ username }).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        }

        // Get projects of profile owner (paginated)
        const query = { owner: user._id };
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            query._id = { $lt: new mongoose.Types.ObjectId(before) };
        }

        const projects = await Projects.find(query).sort({ createdAt: -1 }).limit(limit + 1);

        const hasMore = projects.length > limit;
        if (hasMore) projects.pop();
        const nextCursor = hasMore && projects.length > 0
            ? projects[projects.length - 1]._id.toString()
            : null;

        const projectIds = projects.map((p) => p._id);

        const reviewsData = await Reviews.aggregate([
            { $match: { project: { $in: projectIds } } },
            {
                $group: {
                    _id: "$project",
                    count: { $sum: 1 },
                    totalRating: { $sum: "$rating" },
                },
            },
        ]);

        const reviewsMap = new Map();
        for (const r of reviewsData) {
            reviewsMap.set(r._id.toString(), {
                reviewsCount: r.count,
                averageRating: Number((r.totalRating / r.count).toFixed(1)),
            });
        }

        const updatedProjects = projects.map((proj) => {
            const likesCount = proj.likes.length;

            const isLiked = proj.likes.some(
                (id) => id.toString() === loggedInUserId
            );

            const stats = reviewsMap.get(proj._id.toString()) || { reviewsCount: 0, averageRating: 0 };

            return {
                ...proj.toObject(),
                likesCount,
                isLiked,
                reviewsCount: stats.reviewsCount,
                averageRating: stats.averageRating,
            };
        });

        return res.status(200).json({
            success: true,
            message: "Projects Retrieved Successfully",
            projects: updatedProjects,
            hasMore,
            nextCursor,
        });
    } catch (error) {
        console.error("Get project by username error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const toggleSaveProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Project ID",
            });
        }

        // Check project exists
        const project = await Projects.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const unsaved = await Users.findOneAndUpdate(
            { _id: userId, savedProjects: projectId },
            { $pull: { savedProjects: projectId } },
            { new: true }
        );

        if (unsaved) {
            return res.status(200).json({
                success: true,
                saved: false,
                message: "Project removed from saved",
            });
        }

        const saved = await Users.findOneAndUpdate(
            { _id: userId, savedProjects: { $ne: projectId } },
            { $addToSet: { savedProjects: projectId } },
            { new: true }
        );

        if (!saved) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            saved: true,
            message: "Project saved successfully",
        });
    } catch (error) {
        console.error("Toggle save project error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const getSavedProjects = async (req, res) => {
    try {
        const userId = req.user.id;
        const { limit: limitStr, before } = req.query;
        const limit = Math.min(Math.max(parseInt(limitStr, 10) || 20, 1), 50);

        const user = await Users.findById(userId).select("savedProjects");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        let savedIds = user.savedProjects || [];
        if (before) {
            if (!mongoose.Types.ObjectId.isValid(before)) {
                return res.status(400).json({ success: false, message: "Invalid cursor" });
            }
            const beforeIndex = savedIds.findIndex((id) => id.toString() === before);
            if (beforeIndex === -1) {
                return res.status(400).json({ success: false, message: "Invalid or expired cursor" });
            }
            savedIds = savedIds.slice(beforeIndex + 1);
        }

        const pageIds = savedIds.slice(0, limit + 1);
        const hasMoreRaw = pageIds.length > limit;
        if (hasMoreRaw) pageIds.pop();

        const projects = await Projects.find({ _id: { $in: pageIds } })
            .populate("owner", "name username profileImage");

        const projectMap = new Map(projects.map((p) => [p._id.toString(), p]));
        const validSavedProjects = pageIds
            .map((id) => projectMap.get(id.toString()))
            .filter((project) => project && project._id);

        const hasMore = hasMoreRaw && validSavedProjects.length > 0;
        const nextCursor = hasMore
            ? validSavedProjects[validSavedProjects.length - 1]._id.toString()
            : null;

        const validIds = validSavedProjects.map((p) => p._id);
        const reviewCounts = validIds.length > 0
            ? await Reviews.aggregate([
                { $match: { project: { $in: validIds } } },
                { $group: { _id: "$project", count: { $sum: 1 } } },
            ])
            : [];
        const reviewCountMap = new Map(
            reviewCounts.map((r) => [r._id.toString(), r.count])
        );

        const enrichedSavedProjects = validSavedProjects.map((project) => ({
            ...project.toObject(),
            likesCount: Array.isArray(project.likes) ? project.likes.length : 0,
            reviewsCount: reviewCountMap.get(project._id.toString()) || 0,
        }));

        return res.status(200).json({
            success: true,
            savedProjects: enrichedSavedProjects,
            hasMore,
            nextCursor,
        });
    } catch (error) {
        console.error("Get saved projects error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const getFeaturedProjects = async (req, res) => {
    try {
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 10);

        const projects = await Projects.find({})
            .populate("owner", "name username profileImage")
            .sort({ createdAt: -1 })
            .limit(limit);

        const projectIds = projects.map((p) => p._id);

        const reviewsData = await Reviews.aggregate([
            { $match: { project: { $in: projectIds } } },
            {
                $group: {
                    _id: "$project",
                    count: { $sum: 1 },
                    totalRating: { $sum: "$rating" },
                },
            },
        ]);

        const reviewsMap = new Map();
        for (const r of reviewsData) {
            reviewsMap.set(r._id.toString(), {
                reviewsCount: r.count,
                averageRating: Number((r.totalRating / r.count).toFixed(1)),
            });
        }

        const featured = projects.map((proj) => {
            const stats = reviewsMap.get(proj._id.toString()) || { reviewsCount: 0, averageRating: 0 };
            return {
                _id: proj._id,
                title: proj.title,
                description: proj.description,
                thumbnail: proj.thumbnail,
                techStack: proj.techStack,
                likesCount: proj.likes.length,
                owner: proj.owner,
                reviewsCount: stats.reviewsCount,
                averageRating: stats.averageRating,
                createdAt: proj.createdAt,
            };
        });

        return res.status(200).json({
            success: true,
            projects: featured,
        });
    } catch (error) {
        console.error("Get featured projects error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

module.exports = { createProjects, getMyProjects, getProjectById, getExploreProjects, updateProject, deleteProject, getProjectForEdit, toggleLikes, getProjectByUsername, toggleSaveProject, getSavedProjects, getFeaturedProjects };