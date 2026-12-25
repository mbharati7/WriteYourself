const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

let session = null;
let sessionVersion = 0;
let refreshPromise = null;

let authQueue = Promise.resolve();

const sessionTokens = new Set();
const listeners = new Set();


export function getSession() {
  return session;
}


export function subscribeToSession(listener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}


function publishSession(nextSession) {
  session = nextSession;

  listeners.forEach(listener => listener());
}


function clearSession() {
  sessionVersion++;

  sessionTokens.clear();

  publishSession(null);
}


function saveSession(data, newSession = false) {
  if (!data?.access_token || !data?.user?.id) {
    throw new Error("Invalid authentication response.");
  }

  if (newSession) {
    sessionVersion++;
    sessionTokens.clear();
  }

  sessionTokens.add(data.access_token);

  publishSession({
    token: data.access_token,
    user: {
      ...(newSession ? {} : session?.user),
      ...data.user
    }
  });

  return session;
}


export function mergeSessionUser(
  updatedUser,
  expectedToken
) {
  if (
    !session ||
    !sessionTokens.has(expectedToken) ||
    updatedUser.id !== session.user.id
  ) {
    return;
  }

  publishSession({
    ...session,

    user: {
      ...session.user,
      ...updatedUser
    }
  });
}


// Serialize authentication operations.
function runAuthAction(action) {
  const operation = authQueue.then(() => {
    if (navigator.locks?.request) {
      return navigator.locks.request(
        "writeyourself-auth",
        action
      );
    }

    return action();
  });

  authQueue = operation.catch(() => {});

  return operation;
}


async function request(endpoint, options = {}) {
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
    response = await fetch(
      `${API_URL}${endpoint}`,
      {
        method,
        headers,

        credentials: "include",

        body:
          body !== undefined
            ? JSON.stringify(body)
            : undefined
      }
    );
  } catch {
    throw new Error(
      "Unable to connect to the backend. Please check if the server is running."
    );
  }

  const data = await response.json().catch(
    () => null
  );

  if (!response.ok) {
    let message =
      "Something went wrong. Please try again.";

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


function sessionChangedError() {
  const error = new Error(
    "Your session has changed. Please sign in again if required."
  );

  error.status = 401;

  return error;
}


export function startSession(credentials) {
  return runAuthAction(async () => {
    const data = await request(
      "/api/auth/login",
      {
        method: "POST",
        body: credentials
      }
    );

    saveSession(data, true);

    return data;
  });
}


export function refreshSession(
  expectedToken = null
) {
  if (refreshPromise) {
    return refreshPromise;
  }

  const version = sessionVersion;

  const operation = runAuthAction(async () => {
    if (expectedToken) {
      if (
        !session ||
        version !== sessionVersion ||
        !sessionTokens.has(expectedToken)
      ) {
        throw sessionChangedError();
      }

      // Another request already renewed this token.
      if (session.token !== expectedToken) {
        return session;
      }
    } else if (session) {
      return session;
    }

    try {
      const data = await request(
        "/api/auth/refresh",
        {
          method: "POST"
        }
      );

      // Do not switch accounts during API renewal.
      if (
        expectedToken &&
        data?.user?.id !== session.user.id
      ) {
        clearSession();

        throw sessionChangedError();
      }

      return saveSession(
        data,
        !session
      );

    } catch (error) {
      if (error.status === 401) {
        clearSession();
      }

      throw error;
    }
  });

  refreshPromise = operation.finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}


export function endSession() {
  return runAuthAction(async () => {
    await request(
      "/api/auth/logout",
      {
        method: "POST"
      }
    );

    clearSession();
  });
}


export async function apiRequest(
  endpoint,
  options = {}
) {
  const { token } = options;

  // Public requests do not need token renewal.
  if (!token) {
    return request(endpoint, options);
  }

  if (
    !session ||
    !sessionTokens.has(token)
  ) {
    throw sessionChangedError();
  }

  const version = sessionVersion;

  const usedToken = session.token;

  try {
    const data = await request(
      endpoint,
      {
        ...options,
        token: usedToken
      }
    );

    if (version !== sessionVersion) {
      throw sessionChangedError();
    }

    return data;

  } catch (error) {
    if (
      error.status !== 401 ||
      version !== sessionVersion
    ) {
      throw error;
    }

    // Renew the access token when it expires.
    await refreshSession(usedToken);

    if (
      !session ||
      version !== sessionVersion
    ) {
      throw sessionChangedError();
    }

    // Retry the original request once.
    const data = await request(
      endpoint,
      {
        ...options,
        token: session.token
      }
    );

    if (version !== sessionVersion) {
      throw sessionChangedError();
    }

    return data;
  }
}