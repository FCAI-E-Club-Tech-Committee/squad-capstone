const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Custom Request Logger
app.use((req, res, next) => {
    console.log(
        `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`
    );

    next();
});

// Health Endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "SynQ backend is running"
    });
});
// Project Routes
app.use("/api/projects", projectRoutes);
app.use("/api", taskRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        error: {
            code: "NOT_FOUND",
            message: "Route not found."
        }
    });
});

// Global error handler
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: {
                code: "VALIDATION_ERROR",
                message: "Invalid JSON body."
            }
        });
    }

    console.error(err);

    return res.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred."
        }
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});