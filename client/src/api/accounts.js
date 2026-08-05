import apiClient from "./client";

export function listAccounts({ includeArchived = false } = {}) {
  return apiClient.get("/accounts", { params: { includeArchived } }).then((res) => res.data);
}

export function createAccount({ name, type, startingBalance }) {
  return apiClient.post("/accounts", { name, type, startingBalance }).then((res) => res.data);
}

export function updateAccount(id, { name, type, startingBalance }) {
  return apiClient
    .put(`/accounts/${id}`, { name, type, startingBalance })
    .then((res) => res.data);
}

export function archiveAccount(id) {
  return apiClient.patch(`/accounts/${id}/archive`).then((res) => res.data);
}

export function unarchiveAccount(id) {
  return apiClient.patch(`/accounts/${id}/unarchive`).then((res) => res.data);
}
