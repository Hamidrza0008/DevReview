const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { optionalAuth } = require("../middleware/auth.middleware");
const { authLimiter, otpLimiter } = require("../middleware/rateLimiter.middleware");

const { signUp, verifyOTP, resendOTP, login, googleAuth, forgotPassword, resetPassword , getMe , logout , updateMe, changePassword, deleteMe, requestEmailChange, verifyEmailChange } = require("../controllers/auth.controller");
router.post("/signup", authLimiter, signUp);

router.post("/verify-otp", otpLimiter, verifyOTP);
router.post("/resend-otp", otpLimiter, resendOTP);

router.post("/login", authLimiter, login);

router.post("/google", authLimiter, googleAuth);

router.post("/forgot-password", authLimiter, forgotPassword);

router.post("/reset-password", otpLimiter, resetPassword);

router.get("/me" ,optionalAuth , getMe );
router.patch("/me" ,authMiddleware , updateMe );
router.patch("/me/password", authLimiter, authMiddleware, changePassword);
router.delete("/me", authLimiter, authMiddleware, deleteMe);
router.post("/me/email", otpLimiter, authMiddleware, requestEmailChange);
router.post("/me/email/verify", otpLimiter, authMiddleware, verifyEmailChange);

router.post("/logout", logout);



module.exports = router;
