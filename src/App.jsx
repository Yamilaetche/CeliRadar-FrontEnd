import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import InicioPage from "./pages/InicioPage";
import MapaPage from "./pages/MapaPage";
import RecetasPage from "./pages/RecetasPage";

import IniciarSesion from "./pages/IniciarSesion";
import Registrarse from "./pages/Registrarse";

import { useAuth } from "./context/AuthContext";

// 🔹 Componente para rutas privadas
function RutaPrivada({ children }) {
  const { usuario } = useAuth();

  // Si no hay usuario, redirige al inicio
  if (!usuario) {
    alert("Debes iniciar sesión para acceder a esta página.");
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Router>
      <Routes>

        {/* Páginas públicas */}
        <Route path="/" element={<InicioPage />} />
        <Route path="/iniciar-sesion" element={<IniciarSesion />} />
        <Route path="/registrarse" element={<Registrarse />} />
        <Route path="/mapa" element={<MapaPage />} />

        {/* Páginas protegidas */}
        <Route
          path="/recetas"
          element={
            <RutaPrivada>
              <RecetasPage />
            </RutaPrivada>
          }
        />

        {/* Catch-all: redirige a inicio si la ruta no existe */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Router>
  );
}
