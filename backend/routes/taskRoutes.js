const express = require("express");

const {
    getProjectTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const router = express.Router();

router.get(
    "/projects/:projectId/tasks",
    getProjectTasks
);

router.post(
    "/projects/:projectId/tasks",
    createTask
);

router.get("/tasks/:id", getTaskById);

router.patch("/tasks/:id", updateTask);

router.delete("/tasks/:id", deleteTask);

module.exports = router;