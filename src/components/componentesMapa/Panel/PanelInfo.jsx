import React, { useState, useEffect } from "react";
import styles from "./PanelInfo.module.css";
import AccionesLugar from "./AccionesLugar";
import AgregarComentario from "./AgregarComentario";
import Comentarios from "./Comentarios";
import Favoritos from "./Favoritos";

// 🔹 Importar API_URL y useAuth
import { API_URL } from "../../../config"; // Ajusta según la ubicación de tu config.js
import { useAuth } from "../../../context/AuthContext"; // Ajusta según tu estructura

export default function PanelInfo({ lugarSeleccionado, onAgregarFavorito, onCerrar }) {
  const [lugar, setLugar] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [comentarios, setComentarios] = useState([]);
  const [esFavorito, setEsFavorito] = useState(false);

  const { usuario, token } = useAuth();
  const userId = usuario?.id;

  // ===============================
  // Cargar datos cuando cambia el lugar seleccionado
  // ===============================
  useEffect(() => {
    if (!lugarSeleccionado) return;

    setLugar(null);
    setComentarios([]);
    setMostrarFormulario(false);

    // 🔹 Cargar lugar
    fetch(`${API_URL}/api/lugares/${lugarSeleccionado.id}`)
      .then((res) => res.json())
      .then((data) => setLugar(data))
      .catch((err) => console.error("Error cargando lugar:", err));

    // 🔹 Cargar comentarios
    fetch(`${API_URL}/comentarios/lugar/${lugarSeleccionado.id}`)
      .then((res) => res.json())
      .then((data) => setComentarios(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error cargando comentarios:", err));

    // 🔹 Verificar favorito
    if (userId && token) {
      fetch(`${API_URL}/favoritos/${userId}/${lugarSeleccionado.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => setEsFavorito(Boolean(data.esFavorito)))
        .catch(() => setEsFavorito(false));
    }
  }, [lugarSeleccionado, userId, token]);

  if (!lugar) return null;

  // ===============================
  // Agregar comentario en la interfaz
  // ===============================
  const agregarComentario = (nuevo) => {
    setComentarios((prev) => [nuevo, ...prev]);
  };

  // ===============================
  // Agregar favorito
  // ===============================
  const agregarFavorito = async () => {
    if (!usuario) {
      alert("Debes iniciar sesión para agregar favoritos.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/favoritos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          usuarioId: userId,
          lugarId: lugar.id,
        }),
      });

      const data = await res.json();

      if (data?.id) {
        setEsFavorito(true);
        onAgregarFavorito && onAgregarFavorito(lugar);
      }
    } catch (err) {
      console.error("Error al agregar favorito:", err);
    }
  };

  return (
    <aside className={styles.PanelInfo}>
      <button className={styles.cerrar} onClick={onCerrar}>❌</button>

      <h3>
        {lugar.nombre} {esFavorito && <span style={{ color: "gold" }}>⭐</span>}
      </h3>

      <p>{lugar.direccion}</p>

      {/* Galería */}
      {lugar.imagenes?.length > 0 ? (
        <div className={styles.galeria}>
          {lugar.imagenes.map((img) => (
            <img
              key={img.id}
              src={img.ruta_imagen.startsWith("/") ? img.ruta_imagen : `/img/${img.ruta_imagen}`}
              alt={`Foto de ${lugar.nombre}`}
              className={styles.galeriaImg}
            />
          ))}
        </div>
      ) : (
        <p>No hay imágenes disponibles para este lugar.</p>
      )}

      {/* Acciones */}
      <AccionesLugar
        onAgregarFavorito={agregarFavorito}
        onAbrirFormularioComentario={() => setMostrarFormulario((prev) => !prev)}
        labels={{
          favorito: esFavorito ? "⭐ Ya en favoritos" : "⭐ Agregar a favoritos",
          comentar: mostrarFormulario ? "❌ Cerrar comentario" : "💬 Comentar",
        }}
      />

      {/* Formulario comentario */}
      {mostrarFormulario && (
        <AgregarComentario
          lugarId={lugar.id}
          usuarioId={userId}
          onEnviar={agregarComentario}
          onCerrar={() => setMostrarFormulario(false)}
        />
      )}

      {/* Comentarios */}
      <Comentarios comentarios={comentarios} />

      {/* Lista de favoritos del usuario */}
      {usuario && <Favoritos />}
    </aside>
  );
}
