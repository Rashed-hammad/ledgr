import apiClient from "./client";

export function listBudgets({ month, year } = {}) {
  return apiClient.get("/budgets", { params: { month, year } }).then((res) => res.data);
}

export function createBudget({ category, monthlyLimit, month, year }) {
  return apiClient
    .post("/budgets", { category, monthlyLimit, month, year })
    .then((res) => res.data);
}

export function updateBudget(id, { category, monthlyLimit, month, year }) {
  return apiClient
    .put(`/budgets/${id}`, { category, monthlyLimit, month, year })
    .then((res) => res.data);
}

export function deleteBudget(id) {
  return apiClient.delete(`/budgets/${id}`).then((res) => res.data);
}
