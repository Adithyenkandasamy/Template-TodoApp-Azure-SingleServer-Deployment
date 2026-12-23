import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

export const todoApi = {
  async listTodos(status = "all") {
    const response = await apiClient.get("/todos", {
      params: { status },
    });
    return response.data;
  },

  async getTodo(todoId) {
    const response = await apiClient.get(`/todos/${todoId}`);
    return response.data;
  },

  async createTodo(payload) {
    const response = await apiClient.post("/todos", payload);
    return response.data;
  },

  async updateTodo(todoId, payload) {
    const response = await apiClient.put(`/todos/${todoId}`, payload);
    return response.data;
  },

  async toggleComplete(todoId, isCompleted = true) {
    const response = await apiClient.patch(`/todos/${todoId}/complete`, {
      is_completed: isCompleted,
    });
    return response.data;
  },

  async deleteTodo(todoId) {
    await apiClient.delete(`/todos/${todoId}`);
  },
};
