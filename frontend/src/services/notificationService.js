import { apiRequest } from "./api";

export function getNotifications(
  token,
  limit = 20,
  offset = 0
) {
  return apiRequest(
    `/api/notifications?limit=${limit}&offset=${offset}`,
    {
      token
    }
  );
}

export function markNotificationRead(
  notificationId,
  token
) {
  return apiRequest(
    `/api/notifications/${notificationId}/read`,
    {
      method: "PUT",
      token
    }
  );
}

export function markAllNotificationsRead(token) {
  return apiRequest("/api/notifications/read-all", {
    method: "PUT",
    token
  });
}