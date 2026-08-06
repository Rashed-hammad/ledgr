import apiClient from "./client";

export function sendMessage({ message, history }) {
  return apiClient.post("/chat", { message, history }).then((res) => res.data);
}
