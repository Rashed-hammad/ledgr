import apiClient from "./client";

export function listCategories() {
  return apiClient.get("/categories").then((res) => res.data);
}

export function createCategory({ name, type, icon, color }) {
  return apiClient.post("/categories", { name, type, icon, color }).then((res) => res.data);
}

export function updateCategory(id, { name, type, icon, color }) {
  return apiClient.put(`/categories/${id}`, { name, type, icon, color }).then((res) => res.data);
}

export function deleteCategory(id) {
  return apiClient.delete(`/categories/${id}`).then((res) => res.data);
}
