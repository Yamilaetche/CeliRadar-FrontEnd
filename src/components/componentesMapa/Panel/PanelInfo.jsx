import React, { useState, useEffect } from "react";
import styles from "./PanelInfo.module.css";
import AccionesLugar from "./AccionesLugar";
import AgregarComentario from "./AgregarComentario";
import Comentarios from "./Comentarios";
import Favoritos from "./Favoritos";

export default function PanelInfo({
  lugarSeleccionado,
  onAgregarFavorito,
  onCerrar,
  usuario
}) {
  const [lugar, setLugar] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [comentarios, setComentarios] = useState([]);
  const [esFavorito, setEsFavorito] = useState(false);

  // ===============================
  // Cargar datos cuando cambia el lugar seleccionado
  // ===============================
  useEffect(() => {
    if (!lugarSeleccionado) return;

    setLugar(null);
    setComentarios([]);
    setMostrarFormulario(false);

    // 🔹 Cargar lugar
    fetch(`http://localhost:3001/api/lugares/${lugarSeleccionado.id}`)
      .then((res) => res.json())
      .then((data) => setLugar(data))
      .catch((err) => console.error("Error cargando lugar:", err));

    // 🔹 Cargar comentarios
    fetch(`http://localhost:3001/comentarios/lugar/${lugarSeleccionado.id}`)
      .then((res) => res.json())
      .then((data) => setComentarios(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error cargando comentarios:", err));

    // 🔹 Verificar si es favorito
    if (usuario) {
      const userId = usuario.id || usuario._id; // <-- Manejo flexible
      fetch(`http://localhost:3001/favoritos/${userId}/${lugarSeleccionado.id}`)
        .then((res) => res.json())
        .then((data) => setEsFavorito(Boolean(data.esFavorito)))
        .catch(() => setEsFavorito(false));
    }
  }, [lugarSeleccionado, usuario]);

  if (!lugar) return null;

  // ===============================
  // Agregar comentario visualmente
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
      const userId = usuario.id || usuario._id;
      const res = await fetch("http://localhost:3001/favoritos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      {/* Botón cerrar panel */}
      <button className={styles.cerrar} onClick={onCerrar}>❌</button>

      <h3>
        {lugar.nombre} {esFavorito && <span style={{ color: "gold" }}>⭐</span>}
      </h3>

      <p>{lugar.direccion}</p>

      {/* Imágenes del lugar */}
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

      {/* Formulario agregar comentario */}
      {mostrarFormulario && (
        <AgregarComentario
          lugarId={lugar.id}
          usuarioId={usuario?.id || usuario?._id}
          onEnviar={agregarComentario}
          onCerrar={() => setMostrarFormulario(false)}
        />
      )}

      {/* Lista de comentarios */}
      <Comentarios comentarios={comentarios} />

      {/* Favoritos del usuario */}
      {usuario && <Favoritos usuarioId={usuario.id || usuario._id} />}
    </aside>
  );
}
