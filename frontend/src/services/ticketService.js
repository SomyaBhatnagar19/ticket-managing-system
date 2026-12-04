import api from "./api";

export const getTickets = async (params = {}) => {
    const response = await api.get("tickets/", { params });
    return response.data;
};

export const getTicket = async (id) => {
    const response = await api.get(`tickets/${id}/`);
    return response.data;
};

export const createTicket = async (data) => {
    const response = await api.post("tickets/", data);
    return response.data;
};

export const assignWorker = async (id, workerId) => {
    const response = await api.post(
        `tickets/${id}/assign_worker/`,
        { worker_id: workerId }
    );
    return response.data;
};

export const submitAssessment = async (id, assessment) => {
    const response = await api.post(
        `tickets/${id}/assessment/`,
        { assessment }
    );
    return response.data;
};

export const resolveTicket = async (id) => {
    const response = await api.post(`tickets/${id}/resolve/`);
    return response.data;
};

export const addComment = async (id, comment) => {
    const response = await api.post(
        `tickets/${id}/comments/`,
        { comment }
    );
    return response.data;
};

export const changeDepartment = async (id, data) => {
    const response = await api.post(
        `tickets/${id}/change_department/`,
        data
    );
    return response.data;
};

export const getQuickIssues = async (clientId) => {
    const response = await api.get("tickets/quick_issues/", {
        params: { client: clientId }
    });
    return response.data;
};

async function tryGet(paths, params = {}) {
    let lastError;
    for (const path of paths) {
        try {
            const response = await api.get(path, { params });
            return response.data;
        } catch (err) {
            lastError = err;
        }
    }
    throw lastError;
}

export const getDepartments = async () => {
    return tryGet([
        "accounts/departments/",
        "departments/"
    ]);
};

export const getDepartmentUsers = async () => {
    const response = await api.get("accounts/workers/");
    return response.data;
};

export const getClients = async () => {
    return tryGet([
        "accounts/clients/",
        "clients/"
    ]);
};

export const getProperties = async (clientId) => {
    return tryGet(
        [
            "accounts/properties/",
            "properties/"
        ],
        clientId ? { client: clientId } : {}
    );
};