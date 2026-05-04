const trimTrailingSlash = (value = "") => String(value).replace(/\/+$/, "");

const DEFAULT_API_BASE = "/api";

export const API_BASE = trimTrailingSlash(
  process.env.REACT_APP_API_BASE_URL || DEFAULT_API_BASE
);

export const apiUrl = (path = "") => {
  const normalizedPath = String(path).startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalizedPath}`;
};
