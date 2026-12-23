import { apiRequest } from "./api";

export function discoverUsers(
  token,
  search = "",
  limit = 20,
  offset = 0
) {
  const params = new URLSearchParams({
    q: search,
    limit: String(limit),
    offset: String(offset),
  });

  return apiRequest(`/api/users?${params}`, {
    token,
  });
}

export function getPublicProfile(userId, token) {
  return apiRequest(`/api/users/${userId}`, {
    token,
  });
}

export function followUser(userId, token) {
  return apiRequest(`/api/users/${userId}/follow`, {
    method: "PUT",
    token,
  });
}

export function unfollowUser(userId, token) {
  return apiRequest(`/api/users/${userId}/follow`, {
    method: "DELETE",
    token,
  });
}