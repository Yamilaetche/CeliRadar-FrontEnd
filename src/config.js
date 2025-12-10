const hostname = typeof window !== "undefined" ? window.location.hostname : "";

export const API_URL =
  hostname === "localhost" || hostname === "127.0.0.1"
    ? "http://localhost:3001" // backend local
    : "https://celiradar-backend.onrender.com"; // backend en Render

