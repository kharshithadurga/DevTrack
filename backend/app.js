
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const app = express();

const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");

// Allowed frontend origins
const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests without an Origin header
        // This includes tools like Postman and server-to-server requests.
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Limit incoming JSON payload size
app.use(express.json({
    limit: "10kb"
}));

// HTTP request logging
app.use(morgan("dev"));

// Welcome route
app.get("/", function (req, res) {
    res.status(200).json({
        success: true,
        message: "Welcome to DevTrack API"
    });
});

// Health check route
app.get("/api/health", function (req, res) {
    res.status(200).json({
        success: true,
        message: "DevTrack server is healthy"
    });
});

// Project API routes
app.use("/api/projects", projectRoutes);

// Task API routes
app.use("/api/tasks", taskRoutes);

// Handle unknown routes
app.use(function (req, res) {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Centralized error handler
app.use(function (error, req, res, next) {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body is too large"
        });
    }

    console.error("Application error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// Export application
module.exports = app;
