import React, { useState } from "react";
import styles from "./AgregarComentario.module.css";

// 🔹 Importaciones corregidas
import { useAuth } from "../../../context/AuthContext";
import { API_URL } from "../../../config";

export default function AgregarComentario({ lugarId, onEnviar, onCerrar }) {
  const [texto, setTexto] = useState("");
  const { usuario, token } = useAuth();

  const handleSubmit = async () => {
    if (!usuario || !token) {
      alert("Debes iniciar sesión para enviar un comentario.");
      return;
    }

    if (!texto.trim()) {
      alert("Escribe un comentario antes de enviarlo.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/lugares/${lugarId}/comentarios`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ texto }),
      });

      if (!res.ok) throw new Error("Error en la respuesta del servidor");

      const nuevoComentario = await res.json();

      // Añadir manualmente info del usuario
      nuevoComentario.usuario = {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
      };

      setTexto("");
      onEnviar && onEnviar(nuevoComentario);
      onCerrar && onCerrar();
    } catch (err) {
      console.error("Error al enviar comentario:", err);
      alert("No se pudo enviar el comentario.");
    }
  };

  return (
    <div className={styles.formulario}>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Tu comentario"
      />
      <button onClick={handleSubmit}>Enviar</button>
    </div>
  );
}
