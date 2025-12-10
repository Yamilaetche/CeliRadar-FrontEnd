import React, { useState } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import styles from "./FormularioConsejo.module.css";
import { API_URL } from "../../config"; // unificado con config.js

async function tryCreateConsejo(payload, apiBase = null) {
  const baseUrl = (apiBase || API_URL).replace(/\/$/, "");
  const endpoints = ["/consejos", "/api/consejos", "/tips", "/api/tips"];
  let lastErr = null;

  for (const ep of endpoints) {
    const url = `${baseUrl}${ep}`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const text = await res.text().catch(() => "");
      let body;
      try {
        body = text ? JSON.parse(text) : {};
      } catch {
        body = text;
      }

      if (res.ok) return { url, body };
      const msg = (body && (body.message || body.error)) || `HTTP ${res.status}`;
      lastErr = new Error(`No-ok ${url} -> ${msg}`);
    } catch (err) {
      lastErr = err;
      continue;
    }
  }

  throw lastErr ?? new Error("No se pudo conectar con el backend (POST consejos).");
}

export default function FormularioConsejo({ setConsejos = null, apiBase = null, usuario = null }) {
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!texto || !texto.trim()) return "El consejo no puede estar vacío.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const vErr = validate();
    if (vErr) {
      await Swal.fire({ icon: "error", title: "Error", text: vErr });
      return;
    }

    const payload = {
      titulo: titulo?.trim() || "Consejo de usuario",
      texto: texto.trim(),
    };

    if (usuario && typeof usuario === "object") {
      payload.usuarioId = usuario.id ?? usuario._id ?? null;
      payload.nombreUsuario = usuario.nombre ?? usuario.name ?? usuario.email ?? null;
      payload.emailUsuario = usuario.email ?? null;
    }

    setLoading(true);
    try {
      const created = await tryCreateConsejo(payload, apiBase);
      const body = created?.body ?? created ?? {};
      const serverObj = typeof body === "object" ? body : payload;
      serverObj.__createdFromServer = true;

      const autorFromServer = serverObj?.autor ?? serverObj?.usuario ?? serverObj?.user ?? null;
      const autorFinal =
        autorFromServer && typeof autorFromServer === "object"
          ? {
              id: autorFromServer?.id ?? autorFromServer?._id ?? autorFromServer?.usuarioId ?? null,
              nombre:
                autorFromServer?.nombre ??
                autorFromServer?.name ??
                autorFromServer?.nombreUsuario ??
                autorFromServer?.email ??
                null,
              email:
                autorFromServer?.email ?? autorFromServer?.correo ?? autorFromServer?.emailUsuario ?? null,
              raw: autorFromServer,
            }
          : usuario
          ? {
              id: usuario.id ?? usuario._id ?? null,
              nombre: usuario.nombre ?? usuario.name ?? usuario.email ?? null,
              email: usuario.email ?? null,
            }
          : null;

      const consejoFinal = {
        id: serverObj?.id_consejo ?? serverObj?._id ?? serverObj?.id ?? Date.now(),
        titulo: serverObj?.titulo ?? payload.titulo,
        texto: serverObj?.texto ?? payload.texto,
        autor: autorFinal,
        raw: serverObj,
      };

      if (typeof setConsejos === "function") {
        setConsejos((prev = []) => [...prev, consejoFinal]);
      }

      window.dispatchEvent(
        new CustomEvent("celiradar.consejoCreado", { detail: { ...serverObj, autor: autorFinal } })
      );

      await Swal.fire({
        icon: "success",
        title: "Consejo publicado",
        text: "Gracias por compartir tu consejo.",
        timer: 1200,
        showConfirmButton: false,
      });

      setTitulo("");
      setTexto("");
    } catch (err) {
      console.error("Error creando consejo:", err);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text:
          err?.message && typeof err.message === "string"
            ? `No se pudo enviar el consejo: ${err.message}`
            : "No se pudo enviar el consejo. Revisá la consola.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles?.consejoForm ?? ""} onSubmit={handleSubmit}>
      <input
        placeholder="Título (opcional)"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        className={styles?.input ?? ""}
      />
      <textarea
        placeholder="Escribí un consejo que quieras compartir..."
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        className={styles?.textarea ?? ""}
      />
      <button type="submit" disabled={loading} className={styles?.button ?? ""}>
        {loading ? "Enviando..." : "Publicar consejo"}
      </button>
    </form>
  );
}

FormularioConsejo.propTypes = {
  setConsejos: PropTypes.func,
  apiBase: PropTypes.string,
  usuario: PropTypes.object,
};
