import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./SeccionInicio.module.css";

export default function SeccionInicio() {
  const navigate = useNavigate();

  return (
    <section className={styles.seccion}>
      <h1 className={styles.titulo}>CeliRadar</h1>

      <p className={styles.subtitulo}>
        La plataforma para encontrar lugares libres de TACC cerca tuyo.
      </p>

      {/* LOGO */}
      <div className={styles.logoContainer}>
        <img
          src="../img/Logo.png"
          alt="Logo CeliRadar"
          className={styles.logo}
        />
      </div>

      {/* IMAGEN DE MAPA + BOTÓN */}
      <div className={styles.mapaContainer}>
        <img
          src="../img/Mapa-Inicio.png"
          alt="Mapa CeliRadar"
          className={styles.mapa}
        />

        <button
          className={styles.botonMapa}
          onClick={() => navigate("/mapa")}
        >
          Ir al mapa
        </button>
      </div>
    </section>
  );
}
