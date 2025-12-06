import React from "react";
import styles from "./AccionesLugar.module.css";
import { FaHeart, FaCommentDots } from "react-icons/fa";

export default function AccionesLugar({
  onAgregarFavorito,
  onAbrirFormularioComentario,
  labels = { favorito: "⭐ Agregar a favoritos", comentar: "💬 Comentar" },
}) {
  return (
    <div className={styles.accionesContainer}>
      {/* Botón Favoritos */}
      <button className={styles.botonFavorito} onClick={onAgregarFavorito}>
        <FaHeart className={styles.icono} /> {labels.favorito}
      </button>

      {/* Botón Comentarios */}
      <button className={styles.botonComentario} onClick={onAbrirFormularioComentario}>
        <FaCommentDots className={styles.icono} /> {labels.comentar}
      </button>
    </div>
  );
}

