const express = require("express");

const {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
} = require("../controllers/projectController");

const router = express.Router();

router.get("/", getProjects);

router.get("/:id", getProjectById);

router.post("/", createProject);

router.patch("/:id", updateProject);

router.delete("/:id", deleteProject);

module.exports = router;