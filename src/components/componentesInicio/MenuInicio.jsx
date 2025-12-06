import React from "react";
import { useAuth } from "../../context/AuthContext";
import styles from "./MenuInicio.module.css";

export default function MenuInicio({
  abrirLogin,
  abrirRegistro,
  usuario,
  irAlMapa,
  irARecetas
}) {
  const { cerrarSesion } = useAuth();

  return (
    <nav className={styles.nav}>

      <div className={styles.izquierda}>
        <button className={`${styles.btn} ${styles.btnRecetas}`} onClick={irARecetas}>
          Ver Recetas
        </button>

        <button className={styles.btn} onClick={irAlMapa}>
          Ir al mapa
        </button>
      </div>

      <div className={styles.derecha}>

        {!usuario && (
          <>
            <button className={styles.btn} onClick={abrirLogin}>
              Iniciar Sesión
            </button>

            <button className={styles.btn} onClick={abrirRegistro}>
              Suscribirse
            </button>
          </>
        )}

        {usuario && (
          <button className={styles.btnCerrar} onClick={cerrarSesion}>
            Cerrar Sesión
          </button>
        )}

      </div>
    </nav>
  );
}
