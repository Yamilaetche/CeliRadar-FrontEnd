import React, { useEffect, useState } from "react";
import styles from "./Favoritos.module.css";

export default function Favoritos({ usuarioId = 1 }) {
  const [favoritos, setFavoritos] = useState([]);

  const cargarFavoritos = () => {
    fetch(`http://localhost:3001/favoritos/${usuarioId}`)
      .then((res) => res.json())
      .then((data) => setFavoritos(Array.isArray(data) ? data : []))
      .catch(() => setFavoritos([]));
  };

  useEffect(() => {
    cargarFavoritos();
  }, [usuarioId]);

  return (
    <div className={styles.favoritos}>
      <h4>⭐</h4>
      {favoritos.map((fav) => (
        <p key={fav.id}>{fav.nombre}</p>
      ))}
    </div>
  );
}
