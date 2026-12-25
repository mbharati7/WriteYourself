import {
  apiRequest,
  startSession,
  refreshSession,
  endSession
} from "./api";


export function registerUser(userData) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: userData
  });
}


export function loginUser(credentials) {
  return startSession(credentials);
}


export function getCurrentUser(token) {
  return apiRequest("/api/auth/me", {
    method: "GET",
    token
  });
}


export async function restoreUserSession() {
  try {
    return await refreshSession();

  } catch (error) {
    if (error.status === 401) {
      return null;
    }

    throw error;
  }
}


export function logoutUser() {
  return endSession();
}