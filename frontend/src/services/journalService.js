
import { apiRequest } from "./api";

export function createJournal(journalData, token) {
  return apiRequest("/api/journals", {
    method: "POST",
    body: journalData,
    token
  });
}

export function getMyJournals(token) {
  return apiRequest("/api/journals/mine", {
    method: "GET",
    token
  });
}

export function getPublicFeed(token) {
  return apiRequest("/api/journals/feed", {
    method: "GET",
    token
  });
}

export function getJournal(id, token) {
  return apiRequest(`/api/journals/${id}`, {
    method: "GET",
    token
  });
}

export function updateJournal(id, journalData, token) {
  return apiRequest(`/api/journals/${id}`, {
    method: "PUT",
    body: journalData,
    token
  });
}

export function deleteJournal(id, token) {
  return apiRequest(`/api/journals/${id}`, {
    method: "DELETE",
    token
  });
}
