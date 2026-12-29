const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { createProjects, getMyProjects, getProjectById, getExploreProjects, updateProject, deleteProject, getProjectForEdit, toggleLikes, toggleSaveProject, getSavedProjects} = require("../controllers/projectController.js");
const { addReviews, getReviews, deleteReview, editReview, getCurrentUserReview } = require("../controllers/reviewController.js");
const { projectCreateLimiter, reviewCreateLimiter, likeLimiter } = require("../middleware/rateLimiter.middleware");


router.post("/", projectCreateLimiter, authMiddleware, createProjects);

router.get("/my", authMiddleware, getMyProjects);

router.get("/explore", authMiddleware, getExploreProjects);
router.get("/my-reviews", authMiddleware, getCurrentUserReview);

// NOTE: Specific routes (/saved/me, /my, /explore) MUST remain before /:id to prevent Express route shadowing
router.get("/saved/me", authMiddleware, getSavedProjects);

router.get("/:id/edit", authMiddleware, getProjectForEdit);

router.put("/:id/edit", projectCreateLimiter, authMiddleware, updateProject);

router.get("/:id", authMiddleware, getProjectById);

router.post("/:projectId/save", likeLimiter, authMiddleware, toggleSaveProject);

router.post("/:id/review", reviewCreateLimiter, authMiddleware, addReviews);
router.put("/:id/review", reviewCreateLimiter, authMiddleware, editReview);
router.get("/:id/review", authMiddleware, getReviews);
router.delete("/:id/review", reviewCreateLimiter, authMiddleware, deleteReview);

router.post("/:id/like", likeLimiter, authMiddleware, toggleLikes);

router.delete("/:id", projectCreateLimiter, authMiddleware, deleteProject);



module.exports = router;