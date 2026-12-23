
import { apiRequest } from "./api";

export function registerUser(userData) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: userData
  });
}

export function loginUser(credentials) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: credentials
  });
}

export function getCurrentUser(token) {
  return apiRequest("/api/auth/me", {
    method: "GET",
    token
  });
}
