import React from "react";
import Swal from "sweetalert2";
import styles from "./BotonesAcceso.module.css";

export default function BotonesAcceso({ suscripto }) {
  const irAlMapa = () => {
    window.location.href = "/mapa";
  };

  const verRecetas = () => {
    if (!suscripto) {
      Swal.fire({
        icon: "warning",
        title: "Acceso restringido",
        text: "Debes suscribirte para acceder a las Recetas.",
        confirmButtonText: "Entendido",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    window.location.href = "/recetas";
  };

  return (
    <div className={styles.botones}>
      <button className={styles.botonMapa} onClick={irAlMapa}>
        Ir al mapa
      </button>

      <button className={styles.botonRecetas} onClick={verRecetas}>
        Ver Recetas
      </button>
    </div>
  );
}
