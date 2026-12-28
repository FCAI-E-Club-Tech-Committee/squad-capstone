const {
    readData,
    writeData,
    generateId
} = require("../data/store");

const statuses = [
    "todo",
    "in-progress",
    "review",
    "done"
];

function sendError(res, status, code, message) {
    return res.status(status).json({
        error: {
            code,
            message
        }
    });
}

function parseId(value) {
    const id = Number(value);

    return /^\d+$/.test(value) &&
        Number.isSafeInteger(id) && id > 0
        ? id
        : null;
}

// Validate task payload
function validateTask(body, partial = false) {
    const requiredFields = [
        "title",
        "description",
        "assignedTo",
        "deadline"
    ];

    const allowedFields = partial
        ? [...requiredFields, "status"]
        : requiredFields;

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

    if (!partial && requiredFields.some(
        field => !Object.hasOwn(body, field)
    )) {
        return "Required task fields are missing.";
    }

    if (Object.hasOwn(body, "title") &&
        (typeof body.title !== "string" ||
         body.title.trim().length < 2 ||
         body.title.length > 150)) {
        return "Title must contain 2-150 characters.";
    }

    if (Object.hasOwn(body, "description") &&
        (typeof body.description !== "string" ||
         body.description.length > 2000)) {
        return "Description must not exceed 2000 characters.";
    }

    if (Object.hasOwn(body, "assignedTo") &&
        (!Number.isSafeInteger(body.assignedTo) ||
         body.assignedTo <= 0)) {
        return "assignedTo must be a positive integer.";
    }

    if (Object.hasOwn(body, "deadline")) {
        if (typeof body.deadline !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(body.deadline)) {
            return "Deadline must use YYYY-MM-DD.";
        }

        const date = new Date(body.deadline);

        if (Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== body.deadline) {
            return "Deadline must be a valid date.";
        }
    }

    if (Object.hasOwn(body, "status") &&
        !statuses.includes(body.status)) {
        return "Invalid task status.";
    }

    return null;
}

// GET /api/projects/:projectId/tasks
function getProjectTasks(req, res) {
    const projectId = parseId(req.params.projectId);

    if (projectId === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid project ID."
        );
    }

    const data = readData();

    if (!data.projects.some(p => p.id === projectId)) {
        return sendError(
            res, 404, "PROJECT_NOT_FOUND",
            "Project not found."
        );
    }

    let tasks = data.tasks.filter(
        task => task.projectId === projectId
    );

    // Optional status filter
    if (req.query.status !== undefined) {
        if (!statuses.includes(req.query.status)) {
            return sendError(
                res, 400, "VALIDATION_ERROR",
                "Invalid task status."
            );
        }

        tasks = tasks.filter(
            task => task.status === req.query.status
        );
    }

    // Optional assigned user filter
    if (req.query.assignedTo !== undefined) {
        const userId = parseId(req.query.assignedTo);

        if (userId === null) {
            return sendError(
                res, 400, "VALIDATION_ERROR",
                "Invalid assignedTo filter."
            );
        }

        tasks = tasks.filter(
            task => task.assignedTo === userId
        );
    }

    return res.status(200).json(tasks);
}

// GET /api/tasks/:id
function getTaskById(req, res) {
    const id = parseId(req.params.id);

    if (id === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid task ID."
        );
    }

    const data = readData();

    const task = data.tasks.find(
        item => item.id === id
    );

    if (!task) {
        return sendError(
            res, 404, "TASK_NOT_FOUND",
            "Task not found."
        );
    }

    return res.status(200).json(task);
}

// POST /api/projects/:projectId/tasks
function createTask(req, res) {
    const projectId = parseId(req.params.projectId);

    if (projectId === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid project ID."
        );
    }

    const data = readData();

    const project = data.projects.find(
        item => item.id === projectId
    );

    if (!project) {
        return sendError(
            res, 404, "PROJECT_NOT_FOUND",
            "Project not found."
        );
    }

    const error = validateTask(req.body);

    if (error) {
        return sendError(
            res, 400, "VALIDATION_ERROR", error
        );
    }

    const isMember = data.members.some(member =>
        member.projectId === projectId &&
        member.userId === req.body.assignedTo
    );

    if (!isMember) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Assigned user must be a project member."
        );
    }

    if (req.body.deadline > project.deadline) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Task deadline cannot exceed project deadline."
        );
    }

    const now = new Date().toISOString();

    const newTask = {
        id: generateId(data.tasks),
        projectId,
        title: req.body.title,
        description: req.body.description,
        assignedTo: req.body.assignedTo,
        createdBy: 1,
        deadline: req.body.deadline,
        status: "todo",
        createdAt: now,
        updatedAt: now
    };

    data.tasks.push(newTask);

    writeData(data);

    return res.status(201).json(newTask);
}

// PATCH /api/tasks/:id
function updateTask(req, res) {
    const id = parseId(req.params.id);

    if (id === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid task ID."
        );
    }

    const data = readData();

    const task = data.tasks.find(
        item => item.id === id
    );

    if (!task) {
        return sendError(
            res, 404, "TASK_NOT_FOUND",
            "Task not found."
        );
    }

    const error = validateTask(req.body, true);

    if (error) {
        return sendError(
            res, 400, "VALIDATION_ERROR", error
        );
    }

    const project = data.projects.find(
        item => item.id === task.projectId
    );

    if (!project) {
        return sendError(
            res, 404, "PROJECT_NOT_FOUND",
            "Project not found."
        );
    }

    if (req.body.assignedTo !== undefined) {
        const isMember = data.members.some(member =>
            member.projectId === task.projectId &&
            member.userId === req.body.assignedTo
        );

        if (!isMember) {
            return sendError(
                res, 400, "VALIDATION_ERROR",
                "Assigned user must be a project member."
            );
        }
    }

    if (req.body.deadline &&
        req.body.deadline > project.deadline) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Task deadline cannot exceed project deadline."
        );
    }

    if (req.body.status !== undefined &&
        req.body.status !== task.status &&
        !(task.status === "todo" &&
          req.body.status === "in-progress")) {
        return sendError(
            res, 409, "CONFLICT",
            "Invalid task status transition."
        );
    }

    Object.assign(task, req.body);

    task.updatedAt = new Date().toISOString();

    writeData(data);

    return res.status(200).json(task);
}

// DELETE /api/tasks/:id
function deleteTask(req, res) {
    const id = parseId(req.params.id);

    if (id === null) {
        return sendError(
            res, 400, "VALIDATION_ERROR",
            "Invalid task ID."
        );
    }

    const data = readData();

    const task = data.tasks.find(
        item => item.id === id
    );

    if (!task) {
        return sendError(
            res, 404, "TASK_NOT_FOUND",
            "Task not found."
        );
    }

    if (data.evidence.some(item => item.taskId === id) ||
        data.contributions.some(item => item.taskId === id)) {
        return sendError(
            res, 409, "CONFLICT",
            "Task contains related records."
        );
    }

    data.tasks = data.tasks.filter(
        item => item.id !== id
    );

    writeData(data);

    return res.status(204).end();
}

module.exports = {
    getProjectTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};