import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import MenuInicio from "../components/componentesInicio/MenuInicio";
import SeccionInicio from "../components/componentesInicio/SeccionInicio";
import Footer from "../components/Footer";

import IniciarSesion from "../pages/IniciarSesion";
import Registrarse from "../pages/Registrarse";

import "/src/styles/Inicio.css";

export default function InicioPage() {
  const navigate = useNavigate();
  const { usuario } = useAuth();  // <<--- USUARIO REAL DESDE CONTEXTO

  // Estados de modales
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [mostrarRegistro, setMostrarRegistro] = useState(false);

  return (
    <div className="contenedor">

      <MenuInicio
        usuario={usuario}
        abrirLogin={() => setMostrarLogin(true)}
        abrirRegistro={() => setMostrarRegistro(true)}
        irAlMapa={() => navigate("/mapa")}
        irARecetas={() =>
          usuario
            ? navigate("/recetas")
            : alert("Debes iniciar sesión o suscribirte para ver las recetas.")
        }
      />

      <main className="main">
        <SeccionInicio />
      </main>

      <Footer />

      {/* MODAL LOGIN */}
      {mostrarLogin && (
        <div className="overlay" onClick={() => setMostrarLogin(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="cerrar-modal"
              onClick={() => setMostrarLogin(false)}
            >
              ×
            </button>
            <IniciarSesion cerrar={() => setMostrarLogin(false)} />
          </div>
        </div>
      )}

      {/* MODAL REGISTRO */}
      {mostrarRegistro && (
        <div className="overlay" onClick={() => setMostrarRegistro(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="cerrar-modal"
              onClick={() => setMostrarRegistro(false)}
            >
              ×
            </button>
            <Registrarse cerrar={() => setMostrarRegistro(false)} />
          </div>
        </div>
      )}

    </div>
  );
}
