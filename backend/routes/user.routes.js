const express = require("express");
const router = express.Router();

const {getUserProfile, getAllUsers, toggleFollow, getFollowers, getFollowing} = require("../controllers/userController");
const authMiddleware = require("../middleware/auth.middleware");
const { optionalAuth } = require("../middleware/auth.middleware");
const { likeLimiter, statsLimiter } = require("../middleware/rateLimiter.middleware");


router.get("/:username" , statsLimiter, optionalAuth, getUserProfile);
router.get("/" , statsLimiter, authMiddleware, getAllUsers);

router.post("/:username/follow", likeLimiter, authMiddleware, toggleFollow);
router.get("/:username/followers", statsLimiter, authMiddleware, getFollowers);
router.get("/:username/following", statsLimiter, authMiddleware, getFollowing);


module.exports = router;
