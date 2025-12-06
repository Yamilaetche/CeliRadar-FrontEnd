import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(
    JSON.parse(localStorage.getItem("usuario")) || null
  );

  const API_URL = "http://localhost:3001"; // 🔥 PUERTO UNIFICADO

  // ---- LOGIN REAL ----
  const iniciarSesion = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Error al iniciar sesión");
    }

    // Guardamos usuario en estado y localStorage
    setUsuario(data.usuario);
    localStorage.setItem("usuario", JSON.stringify(data.usuario));

    return data.usuario;
  };

  // ---- REGISTRO ----
  const registrarse = async (nombre, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Error al registrarse");
    }

    return data;
  };

  // ---- LOGOUT ----
  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem("usuario");
  };

  return (
    <AuthContext.Provider
      value={{ usuario, iniciarSesion, registrarse, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook para usar el context fácilmente
export const useAuth = () => useContext(AuthContext);
