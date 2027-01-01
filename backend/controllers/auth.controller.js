const Users = require("../models/Users");
const Leaderboard = require("../models/Leaderboard");
const Projects = require("../models/Projects");
const Reviews = require("../models/Review");
const Notification = require("../models/Notification");
const OTP = require("../models/OTP");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const generateToken = require("../utils/generateToken");
const { OAuth2Client } = require("google-auth-library");
const { ensureLeaderboard, addRankingPoints } = require("../services/rankingService");
const { validateEmail, validatePassword, validateProjectUrl } = require("../utils/validate");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


const signUp = async (req, res) => {

    try {
        const {
            name,
            username,
            email,
            password,
        } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({ message: "Name is required" });
        }

        if (typeof username !== "string" || !username.trim()) {
            return res.status(400).json({ message: "Username is required" });
        }

        const emailError = validateEmail(email);
        if (emailError) {
            return res.status(400).json({ message: emailError });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const passwordError = validatePassword(password);
        if (passwordError) {
            return res.status(400).json({ message: passwordError });
        }

        const trimmedName = name.trim();
        const trimmedUsername = username.trim().toLowerCase();
        if (!/^[a-z0-9_]{3,30}$/.test(trimmedUsername)) {
            return res.status(400).json({
                message: "Username must be 3-30 characters and contain only lowercase letters, numbers, and underscores",
            });
        }

        const existingUser = await Users.findOne({
            $or: [
                { email: normalizedEmail }, { username: trimmedUsername }
            ]
        })

        if (existingUser) {
            if (!existingUser.isVerified && existingUser.authProvider === "local" && existingUser.email === normalizedEmail) {
                const otp = crypto.randomInt(100000, 999999).toString();
                const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
                await OTP.deleteMany({ email: normalizedEmail, type: "VERIFY_EMAIL" });
                await OTP.create({ email: normalizedEmail, otp, expiresAt, type: "VERIFY_EMAIL" });
                await sendEmail(normalizedEmail, otp);
                return res.status(200).json({
                    message: "OTP resent successfully",
                    success: true,
                });
            }
            return res.status(400).json({
                message: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await Users.create({
            name: trimmedName,
            username: trimmedUsername,
            email: normalizedEmail,
            password: hashedPassword
        });


        if (!user) {
            return res.status(400).json({
                message: "User registration failed"
            })
        }

        await ensureLeaderboard(user._id);

        const otp = crypto.randomInt(100000, 999999).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000)

        await OTP.create({
            email: normalizedEmail,
            otp,
            expiresAt,
            type: "VERIFY_EMAIL"
        })

        try {
            await sendEmail(normalizedEmail, otp);
        } catch (emailError) {
            await Promise.all([
                Users.deleteOne({ _id: user._id }),
                Leaderboard.deleteOne({ user: user._id }),
                OTP.deleteMany({ email: normalizedEmail, type: "VERIFY_EMAIL" }),
            ]);
            throw emailError;
        }

        return res.status(200).json({
            message: "OTP sent successfully",
            success: true
        })


    } catch (error) {
        console.error("Signup error:", error);
        if (error.code === 11000) {
            return res.status(400).json({
                message: "User already exists"
            });
        }
        return res.status(500).json({
            message: "Something went wrong. Please try again later."
        });
    }
}

const verifyOTP = async (req, res) => {

    try {
        const { email, otp } = req.body;

        const emailError = validateEmail(email);
        if (emailError) {
            return res.status(400).json({ message: emailError });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const otpRecord = await OTP.findOne({ email: normalizedEmail, type: "VERIFY_EMAIL" });

        if (!otpRecord) {
            return res.status(400).json({
                message: "OTP not found or expired"
            })
        }

        if (typeof otp !== "string") {
            return res.status(400).json({
                message: "Invalid OTP"
            })
        }
        const expectedOtpBuf = Buffer.from(otpRecord.otp);
        const actualOtpBuf = Buffer.from(otp);
        if (
            expectedOtpBuf.length !== actualOtpBuf.length ||
            !crypto.timingSafeEqual(expectedOtpBuf, actualOtpBuf)
        ) {
            const nextAttempts = (otpRecord.attempts || 0) + 1;
            if (nextAttempts >= 5) {
                await OTP.deleteOne({ _id: otpRecord._id });
                return res.status(429).json({
                    message: "Too many failed OTP attempts. Please request a new OTP."
                });
            }
            await OTP.updateOne({ _id: otpRecord._id }, { $inc: { attempts: 1 } });
            return res.status(400).json({
                message: "Invalid OTP"
            })
        }

        if (otpRecord.expiresAt < new Date()) {
            return res.status(400).json({
                message: "OTP Expired"
            })
        }

        await Users.findOneAndUpdate(
            { email: normalizedEmail },
            { isVerified: true }
        )

        await OTP.deleteOne({ email: normalizedEmail, type: "VERIFY_EMAIL" });

        return res.status(200).json({
            message: "Email verified successfully",
            success: true
        });

    } catch (error) {
        console.error("Verify OTP error:", error);
        return res.status(500).json({
            message: "Something went wrong. Please try again later."
        });
    }

}


const login = async (req, res) => {
    try {
        const { email, password, rememberMe } = req.body;

        const emailError = validateEmail(email);
        if (emailError) {
            return res.status(400).json({ message: emailError });
        }

        if (typeof password !== "string" || !password.length) {
            return res.status(400).json({ message: "Password is required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await Users.findOne({ email: normalizedEmail }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: "Please verify your email first"
            });
        }

        if (!user.password) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatched = await bcrypt.compare(password, user.password);

        if (!isMatched) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user._id, Boolean(user.isAdmin), user.tokenVersion ?? 0);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            ...(rememberMe === false ? {} : { maxAge: 7 * 24 * 60 * 60 * 1000 }),
        });
        return res.status(200).json({
            message: "Login successful",
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                username: user.username,
                role: user.role,
                profileImage: user.profileImage,
            }
        })
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later.",
        });

    }

}

const googleAuth = async (req, res) => {
    try {
        const { credential, rememberMe } = req.body;

        if (typeof credential !== "string" || !credential.trim()) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required"
            });
        }

        let ticket;
        try {
            ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
        } catch {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired Google credential"
            });
        }

        const payload = ticket.getPayload();
        const { sub: googleId, email: rawGoogleEmail, name, picture, email_verified } = payload;

        if (!email_verified || !rawGoogleEmail) {
            return res.status(400).json({
                message: "Google email is not verified"
            });
        }
        const email = rawGoogleEmail.trim().toLowerCase();

        let user = await Users.findOne({ $or: [{ googleId }, { email }] });

        if (!user) {
            let base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "");
            if (base.length < 3) base = `${base}user`.slice(0, 4);
            base = base.slice(0, 20);

            let finalUsername = base;
            let suffix = 0;

            for (let attempt = 0; attempt < 5; attempt += 1) {
                while (await Users.findOne({ username: finalUsername })) {
                    suffix += 1;
                    finalUsername = `${base}${suffix}`.slice(0, 30);
                }
                try {
                    user = await Users.create({
                        name,
                        username: finalUsername,
                        email,
                        googleId,
                        authProvider: "google",
                        profileImage: picture || "",
                        isVerified: true,
                    });
                    break;
                } catch (createErr) {
                    if (createErr?.code === 11000 && createErr?.keyPattern?.username && attempt < 4) {
                        suffix += 1;
                        finalUsername = `${base}${suffix}_${crypto.randomInt(10, 99)}`.slice(0, 30);
                        continue;
                    }
                    throw createErr;
                }
            }

            await ensureLeaderboard(user._id);
        } else if (!user.googleId) {
            if (!user.isVerified) {
                user.password = undefined;
                user.authProvider = "google";
            }
            user.googleId = googleId;
            if (!user.profileImage && picture) user.profileImage = picture;
            user.isVerified = true;
            await user.save();
        }

        const token = generateToken(user._id, Boolean(user.isAdmin), user.tokenVersion ?? 0);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            ...(rememberMe === false ? {} : { maxAge: 7 * 24 * 60 * 60 * 1000 }),
        });

        return res.status(200).json({
            message: "Google sign-in successful",
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                username: user.username,
                role: user.role,
                profileImage: user.profileImage,
            }
        });
    } catch (error) {
        console.error("Google auth error:", error);
        return res.status(500).json({
            success: false,
            message: "Google sign-in failed. Please try again."
        });
    }
}

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const emailError = validateEmail(email);
        if (emailError) {
            return res.status(400).json({ message: emailError });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const user = await Users.findOne({ email: normalizedEmail });

        if (user && user.authProvider === "local") {
            const otp = crypto.randomInt(100000, 999999).toString();
            const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

            await OTP.deleteMany({
                email: normalizedEmail,
                type: "RESET_PASSWORD",
            });

            await OTP.create({
                email: normalizedEmail,
                otp,
                expiresAt,
                type: "RESET_PASSWORD"
            })

            await sendEmail(normalizedEmail, otp);
        }

        return res.status(200).json({
            message: "If an account exists for this email, a reset OTP has been sent.",
            success: true,
        })
    } catch (error) {
        console.error("Forgot password error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later.",
        });
    }

}

const resetPassword = async (req, res) => {

    try {
        const {
            email,
            otp,
            newpassword
        } = req.body;

        const emailError = validateEmail(email);
        if (emailError) {
            return res.status(400).json({ message: emailError });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const passwordError = validatePassword(newpassword);
        if (passwordError) {
            return res.status(400).json({ message: passwordError });
        }

        if (typeof otp !== "string") {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        const otpRecord = await OTP.findOne({
            email: normalizedEmail,
            type: "RESET_PASSWORD"
        })

        if (!otpRecord) {
            return res.status(400).json({
                message: "OTP Not Found Or Invalid OTP"
            })
        }

        const expectedResetOtpBuf = Buffer.from(otpRecord.otp);
        const actualResetOtpBuf = Buffer.from(otp);
        if (
            expectedResetOtpBuf.length !== actualResetOtpBuf.length ||
            !crypto.timingSafeEqual(expectedResetOtpBuf, actualResetOtpBuf)
        ) {
            return res.status(400).json({
                message: "OTP Not Found Or Invalid OTP"
            });
        }

        if (otpRecord.expiresAt < new Date()) {
            return res.status(400).json({
                message: "OTP expired"
            })
        }

        const hashedPassword = await bcrypt.hash(newpassword, 10);

        const updatedUser = await Users.findOneAndUpdate(
            { email: normalizedEmail, authProvider: "local" },
            { password: hashedPassword, isVerified: true, $inc: { tokenVersion: 1 } },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(400).json({
                message: "Password reset is only available for email and password accounts",
                success: false,
            });
        }

        await OTP.findOneAndDelete({
            email: normalizedEmail,
            type: "RESET_PASSWORD"
        })

        return res.status(200).json({
            message: "Password reset successfully",
            success: true
        })
    } catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later.",
        });
    }

}

const getMe = async (req, res) => {
    try {
        if (!req.user?.id) {
            return res.status(200).json({
                success: true,
                user: null,
            });
        }
        const userId = req.user.id;

        const user = await Users.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }

        return res.status(200).json({
            success: true,
            user,
        })
    } catch (error) {
        console.error("GetMe error:", error);
        return res.status(500).json({
            message: "Server error"
        })
    }
}

const logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({
            message: "Server error"
        });

    }
}

const updateMe = async (req, res) => {
    try {
        const userId = req.user.id;
        const allowedFields = [
            "name",
            "username",
            "role",
            "bio",
            "skills",
            "profileImage",
            "githubUrl",
            "portfolioUrl",
            "notificationPreferences"
        ]

        const updates = {};

        allowedFields.forEach((field) => {
            if (field !== "notificationPreferences" && req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (req.body.notificationPreferences !== undefined) {
            const rawPrefs = req.body.notificationPreferences;
            if (typeof rawPrefs !== "object" || rawPrefs === null || Array.isArray(rawPrefs)) {
                return res.status(400).json({
                    success: false,
                    message: "notificationPreferences must be an object",
                });
            }
            const allowedPrefKeys = ["reviewAlerts", "likeAlerts", "followAlerts", "weeklyDigest"];
            for (const key of allowedPrefKeys) {
                if (rawPrefs[key] !== undefined) {
                    if (typeof rawPrefs[key] !== "boolean") {
                        return res.status(400).json({
                            success: false,
                            message: `${key} must be a boolean`,
                        });
                    }
                    updates[`notificationPreferences.${key}`] = rawPrefs[key];
                }
            }
        }

        if (updates.name !== undefined) {
            if (typeof updates.name !== "string" || !updates.name.trim()) {
                return res.status(400).json({ success: false, message: "Name cannot be empty" });
            }
            updates.name = updates.name.trim();
            if (updates.name.length > 80) {
                return res.status(400).json({ success: false, message: "Name must be 80 characters or fewer" });
            }
        }

        if (updates.bio !== undefined) {
            if (typeof updates.bio !== "string") {
                return res.status(400).json({ success: false, message: "Bio must be a string" });
            }
            updates.bio = updates.bio.trim();
            if (updates.bio.length > 500) {
                return res.status(400).json({ success: false, message: "Bio must be 500 characters or fewer" });
            }
        }

        if (updates.username !== undefined) {
            if (typeof updates.username !== "string" || !updates.username.trim()) {
                return res.status(400).json({ success: false, message: "Username cannot be empty" });
            }
            updates.username = updates.username.trim().toLowerCase();
            if (!/^[a-z0-9_]{3,30}$/.test(updates.username)) {
                return res.status(400).json({
                    success: false,
                    message: "Username must be 3-30 characters (letters, numbers, underscores only)",
                });
            }
        }

        if (updates.role !== undefined) {
            if (typeof updates.role !== "string") {
                return res.status(400).json({ success: false, message: "Role must be a string" });
            }
            updates.role = updates.role.trim().slice(0, 80);
        }

        if (updates.skills !== undefined) {
            if (!Array.isArray(updates.skills)) {
                return res.status(400).json({ success: false, message: "Skills must be an array" });
            }
            if (updates.skills.length > 25) {
                return res.status(400).json({ success: false, message: "Maximum 25 skills allowed" });
            }
            const sanitizedSkills = [];
            for (const skill of updates.skills) {
                if (typeof skill !== "string" || !skill.trim()) {
                    return res.status(400).json({ success: false, message: "Each skill must be a non-empty string" });
                }
                if (skill.trim().length > 50) {
                    return res.status(400).json({ success: false, message: "Each skill must be 50 characters or fewer" });
                }
                sanitizedSkills.push(skill.trim());
            }
            updates.skills = sanitizedSkills;
        }

        if (updates.profileImage) {
            const profileImageErr = validateProjectUrl(updates.profileImage, "Profile image URL");
            if (profileImageErr) {
                return res.status(400).json({ success: false, message: profileImageErr });
            }
        }

        if (updates.githubUrl) {
            const githubErr = validateProjectUrl(updates.githubUrl, "GitHub URL");
            if (githubErr) {
                return res.status(400).json({ success: false, message: githubErr });
            }
        }

        if (updates.portfolioUrl) {
            const portfolioErr = validateProjectUrl(updates.portfolioUrl, "Portfolio URL");
            if (portfolioErr) {
                return res.status(400).json({ success: false, message: portfolioErr });
            }
        }

        const currentUser = await Users.findById(userId).select("bio skills githubUrl portfolioUrl awardedMilestones");
        if (!currentUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const updateUser = await Users.findByIdAndUpdate(
            userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        if (updates.bio && typeof updates.bio === "string" && updates.bio.trim() && !currentUser.awardedMilestones?.includes("PROFILE_COMPLETED")) {
            const claimed = await Users.findOneAndUpdate(
                { _id: userId, awardedMilestones: { $ne: "PROFILE_COMPLETED" } },
                { $addToSet: { awardedMilestones: "PROFILE_COMPLETED" } }
            );
            if (claimed) await addRankingPoints(userId, "PROFILE_COMPLETED");
        }

        if (updates.githubUrl && typeof updates.githubUrl === "string" && updates.githubUrl.trim() && !currentUser.awardedMilestones?.includes("GITHUB_ADDED")) {
            const claimed = await Users.findOneAndUpdate(
                { _id: userId, awardedMilestones: { $ne: "GITHUB_ADDED" } },
                { $addToSet: { awardedMilestones: "GITHUB_ADDED" } }
            );
            if (claimed) await addRankingPoints(userId, "GITHUB_ADDED");
        }

        if (updates.portfolioUrl && typeof updates.portfolioUrl === "string" && updates.portfolioUrl.trim() && !currentUser.awardedMilestones?.includes("LIVE_DEMO_ADDED")) {
            const claimed = await Users.findOneAndUpdate(
                { _id: userId, awardedMilestones: { $ne: "LIVE_DEMO_ADDED" } },
                { $addToSet: { awardedMilestones: "LIVE_DEMO_ADDED" } }
            );
            if (claimed) await addRankingPoints(userId, "LIVE_DEMO_ADDED");
        }

        return res.status(200).json({
            message: "User Updated Successfully",
            success: true,
            user: updateUser
        })
    } catch (error) {
        console.error("UpdateMe error:", error);
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Username is already taken"
            });
        }
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: error.name === "CastError" ? "Invalid data format" : "Validation failed"
            });
        }
        return res.status(500).json({
            message: "Server error"
        });
    }
}

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || typeof currentPassword !== "string") {
            return res.status(400).json({ success: false, message: "Current password is required" });
        }

        const passwordError = validatePassword(newPassword);
        if (passwordError) {
            return res.status(400).json({ success: false, message: passwordError });
        }

        const user = await Users.findById(req.user.id).select("+password authProvider");
        if (!user || !user.password) {
            return res.status(400).json({ success: false, message: "Password changes are only available for accounts with a password" });
        }

        const matches = await bcrypt.compare(currentPassword, user.password);
        if (!matches) return res.status(400).json({ success: false, message: "Current password is incorrect" });

        user.password = await bcrypt.hash(newPassword, 10);
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;
        await user.save();
        return res.status(200).json({ success: true, message: "Password updated successfully" });
    } catch (error) {
        console.error("Change password error:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        const emailError = validateEmail(email);
        if (emailError) {
            return res.status(400).json({ success: false, message: emailError });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const user = await Users.findOne({ email: normalizedEmail });
        if (user && !user.isVerified && user.authProvider === "local") {
            const otp = crypto.randomInt(100000, 999999).toString();
            const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
            await OTP.deleteMany({ email: normalizedEmail, type: "VERIFY_EMAIL" });
            await OTP.create({ email: normalizedEmail, otp, expiresAt, type: "VERIFY_EMAIL" });
            await sendEmail(normalizedEmail, otp);
        }

        return res.status(200).json({
            success: true,
            message: "If an unverified account exists for this email, a new OTP has been sent.",
        });
    } catch (error) {
        console.error("Resend OTP error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to resend OTP. Please try again later.",
        });
    }
};

const deleteMe = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await Users.findById(userId).select("+password authProvider");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        if (user.authProvider === "local" && user.password) {
            const { password } = req.body;
            if (typeof password !== "string" || !password) {
                return res.status(400).json({ success: false, message: "Password is required to delete account" });
            }
            const ok = await bcrypt.compare(password, user.password);
            if (!ok) {
                return res.status(401).json({ success: false, message: "Incorrect password" });
            }
        }
        const userProjects = await Projects.find({ owner: userId }).select("_id");
        const projectIds = userProjects.map((p) => p._id);
        await Promise.all([
            Projects.deleteMany({ owner: userId }),
            Reviews.deleteMany({ $or: [{ user: userId }, { project: { $in: projectIds } }] }),
            Notification.deleteMany({ $or: [{ recipient: userId }, { sender: userId }, { project: { $in: projectIds } }] }),
            Leaderboard.deleteOne({ user: userId }),
            Users.updateMany({}, { $pull: { followers: userId, following: userId, savedProjects: { $in: projectIds } } }),
            Users.deleteOne({ _id: userId }),
        ]);
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        });
        return res.status(200).json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
        console.error("Delete account error:", error);
        return res.status(500).json({ success: false, message: "Failed to delete account" });
    }
};

const requestEmailChange = async (req, res) => {
    try {
        const { newEmail } = req.body;
        const emailError = validateEmail(newEmail);
        if (emailError) {
            return res.status(400).json({ success: false, message: emailError });
        }
        const normalizedEmail = newEmail.trim().toLowerCase();
        const existing = await Users.findOne({ email: normalizedEmail }).select("_id");
        if (existing) {
            return res.status(409).json({ success: false, message: "Email is already in use" });
        }
        const otp = crypto.randomInt(100000, 999999).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        await OTP.deleteMany({ email: normalizedEmail, type: "CHANGE_EMAIL" });
        await OTP.create({ email: normalizedEmail, otp, expiresAt, type: "CHANGE_EMAIL" });
        await sendEmail(normalizedEmail, otp);
        return res.status(200).json({ success: true, message: "Verification OTP sent to new email" });
    } catch (error) {
        console.error("Request email change error:", error);
        return res.status(500).json({ success: false, message: "Failed to initiate email change" });
    }
};

const verifyEmailChange = async (req, res) => {
    try {
        const { newEmail, otp } = req.body;
        const emailError = validateEmail(newEmail);
        if (emailError) {
            return res.status(400).json({ success: false, message: emailError });
        }
        const normalizedEmail = newEmail.trim().toLowerCase();
        if (typeof otp !== "string") {
            return res.status(400).json({ success: false, message: "Invalid OTP" });
        }
        const otpRecord = await OTP.findOne({ email: normalizedEmail, type: "CHANGE_EMAIL" });
        if (!otpRecord || otpRecord.expiresAt < new Date()) {
            return res.status(400).json({ success: false, message: "OTP not found or expired" });
        }
        const a = Buffer.from(otpRecord.otp);
        const b = Buffer.from(otp);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
            return res.status(400).json({ success: false, message: "Invalid OTP" });
        }
        await Users.findByIdAndUpdate(req.user.id, {
            $set: { email: normalizedEmail, isVerified: true },
            $inc: { tokenVersion: 1 },
        });
        await OTP.deleteOne({ _id: otpRecord._id });
        return res.status(200).json({ success: true, message: "Email updated successfully" });
    } catch (error) {
        console.error("Verify email change error:", error);
        return res.status(500).json({ success: false, message: "Failed to verify email change" });
    }
};

module.exports = { signUp, login, googleAuth, verifyOTP, resendOTP, forgotPassword, resetPassword, getMe, logout, updateMe, changePassword, deleteMe, requestEmailChange, verifyEmailChange }
