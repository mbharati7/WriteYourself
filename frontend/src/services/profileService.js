import { apiRequest } from "./api";

export function getProfile(token) {
  return apiRequest("/api/profile", {
    token,
  });
}

export function updateProfile(
  profileData,
  token
) {
  return apiRequest("/api/profile", {
    method: "PUT",
    body: profileData,
    token,
  });
}