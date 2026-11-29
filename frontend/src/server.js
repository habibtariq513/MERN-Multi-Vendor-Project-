export const server =
  import.meta.env.VITE_SERVER_URL ||
  import.meta.env.VITE_API_URL ||
  "/api/v2";

const configuredBackendUrl =
  import.meta.env.VITE_BACKEND_URL ||
  (import.meta.env.VITE_SERVER_URL
    ? import.meta.env.VITE_SERVER_URL.replace(/\/api\/v2\/?$/, "")
    : "");

export const backend_url =
  configuredBackendUrl ||
  (import.meta.env.DEV ? "http://localhost:8000/" : "/");
