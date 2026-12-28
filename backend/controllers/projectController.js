const {
    readData,
    writeData,
    generateId
} = require("../data/store");

const crypto = require("crypto");

// Standard error response
function sendError(res, status, code, message) {
    return res.status(status).json({
        error: {
            code,
            message
        }
    });
}

// Validate project request
function validateProject(body, partial = false) {
    const allowedFields = [
        "name",
        "description",
        "goal",
        "deadline"
    ];

    if (!body || typeof body !== "object" ||
        Array.isArray(body)) {
        return "Request body must be an object.";
    }

    const keys = Object.keys(body);

    if (keys.some(key => !allowedFields.includes(key))) {
        return "Request contains unknown fields.";
    }

    if (partial && keys.length === 0) {
        return "At least one field is required.";
    }

    for (const field of allowedFields) {
        if (!partial || Object.hasOwn(body, field)) {
            if (typeof body[field] !== "string") {
                return `${field} must be a string.`;
            }
        }
    }

    if (body.name !== undefined &&
        (body.name.trim().length < 2 ||
         body.name.length > 100)) {
        return "Name must contain 2-100 characters.";
    }

    if (body.description !== undefined &&
        body.description.length > 1000) {
        return "Description cannot exceed 1000 characters.";
    }

    if (body.goal !== undefined &&
        (body.goal.trim().length < 1 ||
         body.goal.length > 500)) {
        return "Goal must contain 1-500 characters.";
    }

    if (body.deadline !== undefined) {
        const date = new Date(body.deadline);

        if (!/^\d{4}-\d{2}-\d{2}$/.test(body.deadline) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== body.deadline) {
            return "Deadline must be a valid YYYY-MM-DD date.";
        }
    }

    return null;
}

// Hide private join code from public project lists
function publicProject(project) {
    const { joinCode, ...result } = project;
    return result;
}

// Validate resource ID
function parseId(value) {
    const id = Number(value);

    return /^\d+$/.test(value) &&
        Number.isSafeInteger(id) && id > 0
        ? id
        : null;
}

// GET /api/projects
function getProjects(req, res) {
    const data = readData();

    return res.status(200).json(
        data.projects.map(publicProject)
    );
}

// GET /api/projects/:id
function getProjectById(req, res) {
    const id = parseId(req.params.id);

    if (id === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid project ID."
        );
    }

    const data = readData();

    const project = data.projects.find(
        item => item.id === id
    );

    if (!project) {
        return sendError(
            res, 404, "PROJECT_NOT_FOUND",
            "Project not found."
        );
    }

    return res.status(200).json(
        publicProject(project)
    );
}

// POST /api/projects
function createProject(req, res) {
    const error = validateProject(req.body);

    if (error) {
        return sendError(
            res, 400, "VALIDATION_ERROR", error
        );
    }

    const data = readData();

    // Temporary development user
    const ownerId = 1;

    let joinCode;

    do {
        joinCode = crypto.randomBytes(4)
            .toString("hex")
            .toUpperCase();
    } while (
        data.projects.some(p => p.joinCode === joinCode)
    );

    const newProject = {
        id: generateId(data.projects),
        name: req.body.name,
        description: req.body.description,
        goal: req.body.goal,
        ownerId,
        deadline: req.body.deadline,
        joinCode,
        createdAt: new Date().toISOString()
    };

    data.projects.push(newProject);

    data.members.push({
        id: generateId(data.members),
        projectId: newProject.id,
        userId: ownerId,
        role: "leader",
        joinedAt: new Date().toISOString()
    });

    writeData(data);

    return res.status(201).json(newProject);
}

// PATCH /api/projects/:id
function updateProject(req, res) {
    const id = parseId(req.params.id);

    if (id === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid project ID."
        );
    }

    const data = readData();

    const project = data.projects.find(
        item => item.id === id
    );

    if (!project) {
        return sendError(
            res, 404, "PROJECT_NOT_FOUND",
            "Project not found."
        );
    }

    const error = validateProject(req.body, true);

    if (error) {
        return sendError(
            res, 400, "VALIDATION_ERROR", error
        );
    }

    if (req.body.deadline &&
        data.tasks.some(task =>
            task.projectId === id &&
            task.deadline > req.body.deadline
        )) {
        return sendError(
            res, 409, "CONFLICT",
            "Project deadline cannot precede its task deadlines."
        );
    }

    Object.assign(project, req.body);

    writeData(data);

    return res.status(200).json(project);
}

// DELETE /api/projects/:id
function deleteProject(req, res) {
    const id = parseId(req.params.id);

    if (id === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid project ID."
        );
    }

    const data = readData();

    const project = data.projects.find(
        item => item.id === id
    );

    if (!project) {
        return sendError(
            res, 404, "PROJECT_NOT_FOUND",
            "Project not found."
        );
    }

    if (data.tasks.some(task => task.projectId === id) ||
        data.contributions.some(item => item.projectId === id)) {
        return sendError(
            res, 409, "CONFLICT",
            "Project contains related records."
        );
    }

    data.projects = data.projects.filter(
        item => item.id !== id
    );

    data.members = data.members.filter(
        item => item.projectId !== id
    );

    writeData(data);

    return res.status(204).end();
}

module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};