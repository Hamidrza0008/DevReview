const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: function () {
            return this.authProvider === "local";
        },
        select: false,
    },
    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local",
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true,
    },
    role: {
        type: String,
        trim: true,
        default: "",
    },
    isAdmin: {
        type: Boolean,
        default: false,
    },
    profileImage: {
        type: String,
        default: ""
    },
    bio: {
        type: String,
        default: "",
        maxlength: 500
    },
    skills: {
        type: [String],
        default: []
    },
    githubUrl: {
        type: String,
        default: ""
    },
    portfolioUrl: {
        type: String,
        default: ""
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    tokenVersion: {
        type: Number,
        default: 0
    },
    savedProjects: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "projects",
        },
    ],
    followers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },
    ],
    following: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },
    ],
    notificationPreferences: {
        reviewAlerts: { type: Boolean, default: true },
        likeAlerts: { type: Boolean, default: true },
        followAlerts: { type: Boolean, default: true },
        weeklyDigest: { type: Boolean, default: true },
    },
    awardedMilestones: {
        type: [String],
        default: [],
    },
    },
    {
        timestamps: true
    }
)

userSchema.index({ savedProjects: 1 });

module.exports = mongoose.model("Users", userSchema, "users");
