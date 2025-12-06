import React from "react";
import styles from "./BotonesAcceso.module.css";

export default function BotonesAcceso({ suscripto }) {
  return (
    <div className={styles.botones}>
      <button
        className={styles.botonMapa}
        onClick={() => (window.location.href = "/mapa")}
      >
        Ir al mapa
      </button>

      <button
        className={styles.botonRecetas}
        onClick={() => {
          if (!suscripto) {
            alert("Debes suscribirte para acceder a Recetas.");
            return;
          }
          window.location.href = "/recetas";
        }}
      >
        Ver Recetas
      </button>
    </div>
  );
}
