
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export async function apiRequest(
  endpoint,
  options = {}
) {
  const {
    method = "GET",
    body,
    token
  } = options;

  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined
    });
  } catch {
    throw new Error(
      "Unable to connect to the backend. Please check if the server is running."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";

    if (typeof data?.detail === "string") {
      message = data.detail;
    } else if (Array.isArray(data?.detail)) {
      message = "Please check your entered details.";
    }

    const error = new Error(message);
    error.status = response.status;

    throw error;
  }

  return data;
}
