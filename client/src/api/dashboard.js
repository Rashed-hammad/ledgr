import apiClient from "./client";

export function getNetWorthHistory({ months = 6 } = {}) {
  return apiClient
    .get("/dashboard/net-worth-history", { params: { months } })
    .then((res) => res.data);
}

export function getCategoryBreakdown({ month, year } = {}) {
  return apiClient
    .get("/dashboard/category-breakdown", { params: { month, year } })
    .then((res) => res.data);
}
