require("dotenv").config();
const cors = require("cors")
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const express = require("express");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes")
const cookieParser = require("cookie-parser");
const projectRoutes = require("./routes/projectRoutes")
const statsRoute = require("./routes/stats.routes");
const userProjectRoute = require("./routes/userProject.routes")
const uploadRoute = require("./routes/upload.routes")
const notificationsRoute = require("./routes/notifications.routes");
const supportRoutes = require("./routes/support.routes");
const chatRoutes = require("./routes/chatRoutes");
const reviewsRoute = require("./routes/reviews.routes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const landingRoutes = require("./routes/landing.routes");




const helmet = require("helmet");
const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
    origin: [
        "http://localhost:3000",
        "https://dev-re-view.vercel.app"
    ],
    credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use((req, res, next) => {
    if (req.body === undefined) req.body = {};
    next();
});
app.use(cookieParser());

// DB will be awaited before app.listen() at startup;

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use("/api/stats", statsRoute);

app.use("/api/landing", landingRoutes);


app.get("/", (req, res) => {
    res.send("DevReview Backend Running 🚀");
});

app.get("/health", (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
        success: dbReady,
        status: dbReady ? "ok" : "degraded",
        dbState: mongoose.connection.readyState,
    });
});

app.use("/api/projects", projectRoutes);
app.use("/api/user/projects", userProjectRoute);
app.use("/api/upload", uploadRoute);

app.use("/api", notificationsRoute);

app.use("/api/support", supportRoutes);

app.use("/api", reviewsRoute);

app.use("/api/chat", chatRoutes);

app.use("/api/leaderboard", leaderboardRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

app.use((err, req, res, next) => {
    console.error("Unhandled server error:", err);

    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || 500;
    let message = "Internal Server Error";

    if (err.code === "LIMIT_FILE_SIZE") {
        statusCode = 400;
        message = "File size exceeds the 5MB limit";
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID format";
    } else if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation failed";
    } else if (process.env.NODE_ENV !== "production") {
        message = err.message || "Internal Server Error";
    }

    res.status(statusCode).json({
        success: false,
        message,
    });
});

(async () => {
    await connectDB();
    const server = app.listen(PORT, () => { });

    const shutdown = () => {
        server.close(async () => {
            try {
                await mongoose.connection.close();
            } catch {
                // ignore
            }
            process.exit(0);
        });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
})();