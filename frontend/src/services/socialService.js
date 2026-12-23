import { apiRequest } from "./api";

export function getEngagement(token) {
  return apiRequest("/api/social/engagement", {
    token,
  });
}

export function likeJournal(journalId, token) {
  return apiRequest(`/api/social/${journalId}/like`, {
    method: "PUT",
    token,
  });
}

export function unlikeJournal(journalId, token) {
  return apiRequest(`/api/social/${journalId}/like`, {
    method: "DELETE",
    token,
  });
}

export function bookmarkJournal(journalId, token) {
  return apiRequest(`/api/social/${journalId}/bookmark`, {
    method: "PUT",
    token,
  });
}

export function removeBookmark(journalId, token) {
  return apiRequest(`/api/social/${journalId}/bookmark`, {
    method: "DELETE",
    token,
  });
}