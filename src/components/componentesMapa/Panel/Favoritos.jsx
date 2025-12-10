import React, { useEffect, useState } from "react";
import styles from "./Favoritos.module.css";

// 🔹 Importar API_URL
import { API_URL } from "../../../config"; // Ajusta según la ubicación de tu config.js
import { useAuth } from "../../../context/AuthContext"; // Ajusta según tu estructura

export default function Favoritos() {
  const [favoritos, setFavoritos] = useState([]);
  const { usuario, token } = useAuth(); // obtiene usuario logueado
  const usuarioId = usuario?.id;

  const cargarFavoritos = () => {
    if (!usuarioId || !token) return;

    fetch(`${API_URL}/favoritos/${usuarioId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setFavoritos(Array.isArray(data) ? data : []))
      .catch(() => setFavoritos([]));
  };

  useEffect(() => {
    cargarFavoritos();
  }, [usuarioId, token]); // recarga cuando se loguea alguien

  return (
    <div className={styles.favoritos}>
      <h4>⭐ Favoritos</h4>

      {favoritos.length === 0 && <p>No tienes favoritos aún.</p>}

      {favoritos.map((fav) => (
        <p key={fav.id}>{fav.nombre}</p>
      ))}
    </div>
  );
}
