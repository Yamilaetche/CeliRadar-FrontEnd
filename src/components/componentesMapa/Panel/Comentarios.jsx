import React, { useMemo } from "react";
import styles from "./Comentarios.module.css";

export default function Comentarios({ comentarios = [] }) {

  const ordenados = useMemo(() => {
    return [...comentarios].sort((a, b) => {
      const fechaA = new Date(a.fecha || a.createdAt || 0);
      const fechaB = new Date(b.fecha || b.createdAt || 0);
      return fechaB - fechaA;
    });
  }, [comentarios]);

  return (
    <div className={styles.comentarios}>
      <h3>Comentarios</h3>

      {ordenados.length === 0 && <p>No hay comentarios aún.</p>}

      <ul>
        {ordenados.map((c) => {
          const nombreUsuario =
            c.usuario?.nombre ||
            c.usuario?.email ||
            "Anónimo";

          const fecha = c.fecha || c.createdAt;

          return (
            <li key={c.id} className={styles.item}>
              <p className={styles.usuario}>
                <strong>{nombreUsuario}</strong>
              </p>

              <p className={styles.texto}>{c.texto}</p>

              <small className={styles.fecha}>
                {fecha
                  ? new Date(fecha).toLocaleString()
                  : "Fecha desconocida"}
              </small>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
