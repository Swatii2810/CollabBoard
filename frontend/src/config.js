export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.REACT_APP_BACKEND_URL ||
  "http://localhost:5000";

export const WS_URL =
  import.meta.env.VITE_WS_URL ||
  import.meta.env.REACT_APP_WS_URL ||
  BACKEND_URL.replace(/^http/, "ws");
