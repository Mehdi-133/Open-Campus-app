import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(
  /\/$/,
  "",
);

const GENERIC_ERROR_MESSAGE = "La requête a échoué.";

export const TOKEN_STORAGE_KEY = "lms.auth.token";

export class ApiError extends Error {
  constructor(message, status = 0, errors = [], config = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    // Kept so the 401 handler can tell a failed login from an expired session.
    this.config = config;
  }
}

// The request interceptor attaches the stored token. This guard only exists to
// fail fast, with a readable message, when there is no session at all.
export function requireSession(
  token,
  message = "Vous devez être connecté pour continuer.",
) {
  if (!token) {
    throw new ApiError(message, 401);
  }
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Storage can be blocked (private mode, quota); the in-memory session still works.
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}

export const instance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

const PUBLIC_ENDPOINTS = ["/auth/login"];

instance.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    const isPublic = PUBLIC_ENDPOINTS.some((path) =>
      config.url?.includes(path),
    );

    if (!isPublic && !config.headers.Authorization && token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export function toApiError(error, fallbackMessage) {
  if (error instanceof ApiError || error?.name === "CanceledError") {
    return error;
  }

  if (error?.response) {
    const { data, status } = error.response;
    return new ApiError(
      data?.message || fallbackMessage,
      status,
      Array.isArray(data?.errors) ? data.errors : [],
      error.config,
    );
  }

  return new ApiError(
    "Connexion impossible. Vérifiez votre connexion et réessayez.",
  );
}

// The transport layer owns the token; the app layer decides where to navigate.
// This callback keeps the interceptor free of React dependencies.
let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error, GENERIC_ERROR_MESSAGE);

    // A 401 on a protected request ends the session. A 401 on /auth/login is a
    // form error and must not purge an unrelated session. A 403 keeps the
    // session: the screens render their own "Accès refusé" state.
    if (
      apiError.status === 401 &&
      !apiError.config?.url?.includes("/auth/login")
    ) {
      clearStoredToken();
      unauthorizedHandler?.();
    }

    return Promise.reject(apiError);
  },
);
