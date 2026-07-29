import apiClient from "./client";

export function signup({ name, email, password }) {
  return apiClient.post("/auth/signup", { name, email, password }).then((res) => res.data);
}

export function login({ email, password }) {
  return apiClient.post("/auth/login", { email, password }).then((res) => res.data);
}
