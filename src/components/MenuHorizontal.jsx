import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import styles from "./MenuHorizontal.module.css";

export default function MenuHorizontal({ irARecetas }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const location = useLocation();

  const toggleMenu = () => setMenuAbierto(!menuAbierto);

  // Saber si estoy en la página del mapa
  const enMapa = location.pathname === "/mapa";

  return (
    <header className={styles.menuHorizontal}>
      
      {/* NAV IZQUIERDA */}
      <nav
        className={`${styles.navLinks} ${
          menuAbierto ? styles.active : ""
        }`}
      >
        <Link
          to="/"
          className={location.pathname === "/" ? styles.activo : ""}
          onClick={() => setMenuAbierto(false)}
        >
          Inicio
        </Link>

        <Link
          to="/mapa"
          className={location.pathname === "/mapa" ? styles.activo : ""}
          onClick={() => setMenuAbierto(false)}
        >
          Mapa
        </Link>

        {/* BOTÓN RECETAS DEPENDIENDO DE LA PÁGINA */}
        {enMapa ? (
          <button
            onClick={() => {
              irARecetas && irARecetas();
              setMenuAbierto(false);
            }}
            className={styles.botonMenu}
          >
            Recetas
          </button>
        ) : (
          <Link
            to="/recetas"
            className={`${styles.botonMenu} ${
              location.pathname === "/recetas" ? styles.activo : ""
            }`}
            onClick={() => setMenuAbierto(false)}
          >
            Recetas
          </Link>
        )}
      </nav>

      {/* LOGO DERECHA */}
      <div className={styles.logoContenedor}>
        <img
          src="../img/Logo.png"
          alt="Logo CeliRadar"
          className={styles.logoImg}
        />
        <span className={styles.logoTexto}>CeliRadar</span>
      </div>

      {/* BOTÓN HAMBURGUESA */}
      <div
        className={`${styles.menuToggle} ${
          menuAbierto ? styles.open : ""
        }`}
        onClick={toggleMenu}
      >
        <span></span>
        <span></span>
        <span></span>
      </div>
    </header>
  );
}
