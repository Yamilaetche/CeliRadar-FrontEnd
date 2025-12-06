import React, { useState } from "react";
import styles from "./AgregarComentario.module.css";

export default function AgregarComentario({ lugarId, usuario, onEnviar, onCerrar }) {
  const [texto, setTexto] = useState("");

  const handleSubmit = async () => {
    if (!texto.trim()) {
      alert("Escribe un comentario antes de enviarlo.");
      return;
    }

    try {
      const res = await fetch(`http://localhost:3001/api/lugares/${lugarId}/comentarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId: usuario.id,
          texto,
        }),
      });

      if (!res.ok) throw new Error("Error en la respuesta del servidor");

      const nuevoComentario = await res.json();

      // 🔥 Añadir manualmente el usuario al comentario creado
      nuevoComentario.usuario = {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
      };

      setTexto("");
      onEnviar && onEnviar(nuevoComentario);

      // 🔥 Cerrar el formulario luego de enviar
      onCerrar && onCerrar();

    } catch (err) {
      console.error("Error al enviar comentario:", err);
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
