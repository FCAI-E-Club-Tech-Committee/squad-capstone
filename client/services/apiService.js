const BASE_URL = "/api";
const TOKEN_KEY = "accessToken";


export class ApiError extends Error {
    constructor(message, status, code = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }
}

export async function request(path, options = {}) {
    const token = localStorage.getItem(TOKEN_KEY);
    const isFormData =
        typeof FormData !== "undefined" &&
        options.body instanceof FormData;

    const headers = {
        Accept: "application/json",
        ...options.headers
    };

    if (options.body && !isFormData) {
        headers["Content-Type"] = "application/json";
    }

    if (isFormData) {
        delete headers["Content-Type"];
        delete headers["content-type"];
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    const url = `${BASE_URL}${path}`;
    let response;

    try {
        response = await fetch(url, {
            ...options,
            headers
        });
    } catch (error) {
        if (error instanceof TypeError) {
            throw new ApiError(
                "Network error. Check your connection.",
                null,
                "NETWORK_ERROR"
            );
        }
        throw error;
    }

    if (!response.ok) {
        let errorMessage = `Request failed with status ${response.status}`;
        let errorCode = null;
        try {
            const errorData = await response.json();
            if (errorData.error) {
                errorMessage = errorData.error.message || errorMessage;
                errorCode = errorData.error.code || null;
            }
        } catch (error) {
            // If parsing fails, we can ignore it and use the default error message
        }
        throw new ApiError(
            errorMessage,
            response.status,
            errorCode
        );
    }
    if (response.status === 204) {
        return null;
    }
    return await response.json();
}

export async function registerUser(data) {
    return request("/auth/register", {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export async function loginUser(data) {
    const response = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify(data)
    });
    if (response?.accessToken) {
        localStorage.setItem(
            TOKEN_KEY,
            response.accessToken
        );
    }
    return response;
}

export async function getCurrentUser() {
    return request("/users/me", {
        method: "GET"
    });
}

export function logoutUser() {

    localStorage.removeItem(TOKEN_KEY);
}

export async function getProjects() {
    return request("/projects", {
        method: "GET"
    });
}

export async function getProjectById(id) {
    return request(`/projects/${id}`, {
        method: "GET"
    });
}

export async function createProject(data) {
    return request("/projects", {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export async function updateProject(id, data) {
    return request(`/projects/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data)
    });
}

export async function deleteProject(id) {
    return request(`/projects/${id}`, {
        method: "DELETE"
    });
}

export async function joinProject(joinCode) {
    return request("/projects/join", {
        method: "POST",
        body: JSON.stringify({ joinCode })
    });
}

export async function getProjectMembers(projectId) {
    return request(`/projects/${projectId}/members`, {
        method: "GET"
    });
}

export async function addProjectMember(projectId, data) {
    return request(`/projects/${projectId}/members`, {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export async function removeProjectMember(projectId, memberId) {
    return request(
        `/projects/${projectId}/members/${memberId}`,
        {
            method: "DELETE"
        }
    );
}

export async function createTask(projectId, data) {
    return request(
        `/projects/${projectId}/tasks`,
        {
            method: "POST",
            body: JSON.stringify(data)
        }
    );
}

export async function getProjectTasks(projectId, filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) {
        params.append("status", filters.status);
    }
    if (filters.assignedTo !== undefined &&
        filters.assignedTo !== null) {
        params.append("assignedTo", filters.assignedTo);
    }
    const queryString = params.toString();
    const path =
        `/projects/${projectId}/tasks` +
        (queryString ? `?${queryString}` : "");
    return request(path, {
        method: "GET"
    });
}

export async function getTaskById(id) {
    return request(`/tasks/${id}`, {
        method: "GET"
    });
}

export async function updateTask(id, data) {
    return request(`/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data)
    });
}

export async function deleteTask(id) {
    return request(`/tasks/${id}`, {
        method: "DELETE"
    });
}

export async function submitEvidence(taskId, data) {
    return request(
        `/tasks/${taskId}/evidence`,
        {
            method: "POST",
            body: data instanceof FormData
                ? data
                : JSON.stringify(data)
        }
    );
}

export async function getTaskEvidence(taskId) {
    return request(
        `/tasks/${taskId}/evidence`,
        {
            method: "GET"
        }
    );
}

export async function createReview(evidenceId, data) {
    return request(
        `/evidence/${evidenceId}/reviews`,
        {
            method: "POST",
            body: JSON.stringify(data)
        }
    );
}

export async function getEvidenceReviews(evidenceId) {
    return request(
        `/evidence/${evidenceId}/reviews`,
        {
            method: "GET"
        }
    );
}

export async function getProjectContributions(projectId, userId) {
    const params = new URLSearchParams();
    if (userId !== undefined && userId !== null) {
        params.append("userId", userId);
    }
    const queryString = params.toString();
    const path =
        `/projects/${projectId}/contributions` +
        (queryString ? `?${queryString}` : "");
    return request(path, {
        method: "GET"
    });
}