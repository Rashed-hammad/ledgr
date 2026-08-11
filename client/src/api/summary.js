import apiClient from "./client";

export function getMonthlySummary({ month, year } = {}) {
  return apiClient.get("/summary/monthly", { params: { month, year } }).then((res) => res.data);
}

export function regenerateMonthlySummary({ month, year } = {}) {
  return apiClient
    .post("/summary/monthly/regenerate", {}, { params: { month, year } })
    .then((res) => res.data);
}
