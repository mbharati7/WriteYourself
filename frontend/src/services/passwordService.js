import { apiRequest } from "./api";

export function changePassword(passwordData, token) {
  return apiRequest("/api/auth/change-password", {
    method: "POST",
    body: passwordData,
    token
  });
}