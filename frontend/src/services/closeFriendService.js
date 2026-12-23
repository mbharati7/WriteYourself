import { apiRequest } from "./api";

export function getCloseFriends(token) {
  return apiRequest("/api/close-friends", {
    token,
  });
}

export function addCloseFriend(friendId, token) {
  return apiRequest(
    `/api/close-friends/${friendId}`,
    {
      method: "PUT",
      token,
    }
  );
}

export function removeCloseFriend(friendId, token) {
  return apiRequest(
    `/api/close-friends/${friendId}`,
    {
      method: "DELETE",
      token,
    }
  );
}

export function getCloseFriendsFeed(token) {
  return apiRequest(
    "/api/journals/close-friends-feed",
    {
      token,
    }
  );
}