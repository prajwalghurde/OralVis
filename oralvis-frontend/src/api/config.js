export const API_BASE_URL =
  process.env.REACT_APP_API_URL?.replace(/\/+$/, "") || "http://localhost:5000";

export const resolveAssetUrl = (path) => {
  if (!path) return "";
  return new URL(path, `${API_BASE_URL}/`).toString();
};
