import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import MenuInicio from "../components/componentesInicio/MenuInicio";
import SeccionInicio from "../components/componentesInicio/SeccionInicio";
import Footer from "../components/Footer";

import IniciarSesion from "./IniciarSesion";
import Registrarse from "./Registrarse";

import "/src/styles/Inicio.css";

export default function InicioPage() {
  const navigate = useNavigate();
  const { usuario } = useAuth(); // usuario real desde contexto

  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [mostrarRegistro, setMostrarRegistro] = useState(false);

  // Función segura para ir a recetas
  const irARecetas = () => {
    if (usuario) {
      navigate("/recetas");
    } else {
      alert(
        "Debes iniciar sesión o registrarte para ver las recetas."
      );
      setMostrarLogin(true); // opcional: abrir modal de login
    }
  };

  return (
    <div className="contenedor">

      <MenuInicio
        usuario={usuario}
        abrirLogin={() => setMostrarLogin(true)}
        abrirRegistro={() => setMostrarRegistro(true)}
        irAlMapa={() => navigate("/mapa")}
        irARecetas={irARecetas}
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
