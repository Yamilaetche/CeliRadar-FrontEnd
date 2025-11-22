import React from "react";
import styles from "./MenuHorizontal.module.css";

export default function MenuHorizontal() {
  return (
    <header className={styles.menuHorizontal}>
      
      {/* IZQUIERDA — navegación */}
      <nav className={styles.navLinks}>
        <a href="/">Inicio</a>
        <a href="/mapa">Mapa</a>
        <a href="/recetas">Recetas</a>
      </nav>

      {/* DERECHA — logo + texto */}
      <div className={styles.logoContenedor}>
        <img src="/img/Logo.png" alt="Logo CeliRadar" className={styles.logoImg} />
        <span className={styles.logoTexto}>CeliRadar</span>
      </div>

    </header>
  );
}
