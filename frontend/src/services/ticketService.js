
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
