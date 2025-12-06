import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import InicioPage from "./pages/InicioPage";
import MapaPage from "./pages/MapaPage";
import RecetasPage from "./pages/RecetasPage";

import IniciarSesion from "./pages/IniciarSesion";
import Registrarse from "./pages/Registrarse";
import RutaPrivadaRecetas from "./components/componentesMapa/Panel/RutaPrivadaRecetas";

export default function App() {
  return (
    <Router>
      <Routes>

        {/* Públicas */}
        <Route path="/" element={<InicioPage />} />
        <Route path="/iniciar-sesion" element={<IniciarSesion />} />
        <Route path="/registrarse" element={<Registrarse />} />

        {/* Mapa → debe ser pública */}
        <Route path="/mapa" element={<MapaPage />} />

        {/* Recetas → protegida */}
        <Route 
          path="/recetas" 
          element={
            <RutaPrivadaRecetas>
              <RecetasPage />
            </RutaPrivadaRecetas>
          } 
        />

      </Routes>
    </Router>
  );
}

