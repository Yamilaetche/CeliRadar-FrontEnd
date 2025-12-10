import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(
    JSON.parse(localStorage.getItem("usuario")) || null
  );
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  // URL automática según entorno
  const API_URL =
    window.location.hostname === "localhost"
      ? "http://localhost:3001"
      : "https://celiradar-backend.onrender.com";

  // ---- LOGIN ----
  const iniciarSesion = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/usuarios/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        data = { message: "Respuesta inválida del servidor" };
      }

      if (!res.ok) throw new Error(data.message || "Error al iniciar sesión");

      setUsuario(data.usuario);
      setToken(data.token);

      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      localStorage.setItem("token", data.token);

      return data.usuario;
    } catch (error) {
      if (error.message === "Failed to fetch") {
        throw new Error("No se pudo conectar al servidor.");
      }
      throw error;
    }
  };

  // ---- REGISTRO ----
  const registrarse = async (nombre, email, password) => {
    try {
      const res = await fetch(`${API_URL}/usuarios/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, password }),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        data = { message: "Respuesta inválida del servidor" };
      }

      if (!res.ok) throw new Error(data.message || "Error al registrarse");

      return data;
    } catch (error) {
      if (error.message === "Failed to fetch") {
        throw new Error("No se pudo conectar al servidor.");
      }
      throw error;
    }
  };

  // ---- LOGOUT ----
  const cerrarSesion = () => {
    setUsuario(null);
    setToken(null);
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{ usuario, token, iniciarSesion, registrarse, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
