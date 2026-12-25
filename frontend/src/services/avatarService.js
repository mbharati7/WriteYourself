import { apiRequest } from "./api";

export function getMyAvatar(token) {
  return apiRequest("/api/avatars/me", {
    method: "GET",
    token
  });
}

export function saveMyAvatar(configuration, token) {
  return apiRequest("/api/avatars/me", {
    method: "POST",
    body: configuration,
    token
  });
}

export function removeMyAvatar(token) {
  return apiRequest("/api/avatars/me", {
    method: "DELETE",
    token
  });
}

export function getAvatar(avatarUrl, token) {

  const validAvatarPath =
    /^\/api\/avatars\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

  if (
    typeof avatarUrl !== "string" ||
    !validAvatarPath.test(avatarUrl)
  ) {
    throw new Error("Invalid avatar reference");
  }

  return apiRequest(avatarUrl, {
    method: "GET",
    token
  });
}