import React from "react";
import styles from "./ListaReceta.module.css";

export default function RecipeList({ recetas }) {
  if (recetas.length === 0) {
    return <p className={styles.mensaje}>No hay recetas en esta categoría.</p>;
  }

  return (
    <div className={styles.recipeList}>
      {recetas.map((r, i) => (
        <div key={i} className={styles.recipeCard}>
          <h3>{r.nombre}</h3>
          <p>
            <strong>Categoría:</strong> {r.categoria}
          </p>
          <p>
            <strong>Ingredientes:</strong> {r.ingredientes}
          </p>
          <p>
            <strong>Pasos:</strong> {r.pasos}
          </p>
          <p className={styles.autor}>👩‍🍳 Subido por: {r.autor || "Anónimo"}</p>
        </div>
      ))}
    </div>
  );
}
