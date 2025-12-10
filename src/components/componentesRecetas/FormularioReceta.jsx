import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import styles from "./FormularioReceta.module.css";
import { API_URL } from "../../config"; // usar config.js

const CATEGORIAS_POR_DEFECTO = ["Panes", "Pastas", "Tortas y dulces", "Masas"];
const ENDPOINT_PATHS = ["/recetas", "/api/recetas", "/recipes"];

// detectar id
function detectId(obj) {
  if (!obj) return null;
  return (
    obj._id ?? obj.id ?? obj.id_receta ?? (obj.receta && (obj.receta.id_receta ?? obj.receta.id ?? obj.receta._id)) ?? null
  );
}

// función para enviar datos al backend
async function trySend(data, method = "POST", id = null, apiBase = null) {
  const baseUrl = (apiBase || API_URL).replace(/\/$/, "");
  const tries = [];
  for (const ep of ENDPOINT_PATHS) {
    if (method === "POST") tries.push(`${baseUrl}${ep}`);
    else tries.push(id ? `${baseUrl}${ep}/${id}` : `${baseUrl}${ep}`);
  }

  let lastErr = null;
  for (const url of tries) {
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (res && (res.ok || res.status === 200 || res.status === 201)) {
        const text = await res.text().catch(() => "");
        try {
          return text ? JSON.parse(text) : {};
        } catch {
          return { raw: text, success: true };
        }
      } else {
        const txt = await res.text().catch(() => "");
        let body;
        try { body = txt ? JSON.parse(txt) : {}; } catch { body = txt; }
        lastErr = new Error(`No-ok ${url} -> ${res.status} ${body?.message ?? body?.error ?? txt}`);
      }
    } catch (e) {
      lastErr = e;
    }
  }

  throw lastErr ?? new Error("No se pudo conectar con el backend (POST/PUT recetas).");
}

export default function FormularioReceta({ onRecetaAgregada = null, onRecetaGuardada = null, apiBase = null, usuario = null }) {
  const [form, setForm] = useState({ titulo: "", categoria: "", categoriaOtra: "", ingredientes: "", pasos: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      const rec = e.detail?.receta;
      if (!rec) return;
      setForm({
        titulo: rec.titulo ?? rec.title ?? "",
        ingredientes: Array.isArray(rec.ingredientes) ? rec.ingredientes.join(", ") : rec.ingredientes ?? "",
        categoria: rec.categoria ?? rec.category ?? "",
        categoriaOtra: "",
        pasos: Array.isArray(rec.pasos) ? rec.pasos.join("\n") : rec.pasos ?? "",
      });
      setEditingId(detectId(rec));
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("celiradar.editReceta", handler);
    return () => window.removeEventListener("celiradar.editReceta", handler);
  }, []);

  const update = (k, v) => setForm((s) => ({ ...s, [k]: v }));
  const categoriaSeleccionada = () => (form.categoria === "Otra" ? (form.categoriaOtra || "").trim() : (form.categoria || "").trim()) || "";

  const validate = () => {
    const titulo = (form.titulo || "").trim();
    const ingredientes = (form.ingredientes || "").toString().trim();
    const pasos = (form.pasos || "").toString().trim();
    const cat = categoriaSeleccionada();
    if (!titulo) return "El título es obligatorio.";
    if (!cat) return "Elegí o escribí una categoría.";
    if (!ingredientes) return "Indicá al menos un ingrediente.";
    if (!pasos) return "Indicá los pasos de preparación.";
    return null;
  };

  const resetForm = () => setForm({ titulo: "", categoria: "", categoriaOtra: "", ingredientes: "", pasos: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setError(null);
    const vErr = validate();
    if (vErr) {
      setError(vErr);
      await Swal.fire({ icon: "error", title: "Error de validación", text: vErr });
      return;
    }
    setLoading(true);

    const payload = {
      titulo: form.titulo.trim(),
      categoria: categoriaSeleccionada(),
      ingredientes: form.ingredientes.toString(),
      pasos: form.pasos.toString(),
    };

    if (usuario && typeof usuario === "object") {
      payload.usuarioId = usuario.id ?? usuario._id ?? null;
      payload.nombreUsuario = usuario.nombre ?? usuario.name ?? usuario.email ?? null;
      payload.emailUsuario = usuario.email ?? null;
    }

    try {
      let result;
      if (editingId) {
        result = await trySend(payload, "PUT", editingId, apiBase);
        setMsg("Receta actualizada correctamente.");
      } else {
        result = await trySend(payload, "POST", null, apiBase);
        if (result && result.id_receta && !result._id && !result.id) {
          result._id = result.id_receta;
          result.id = result.id_receta;
        }
        setMsg("Receta creada correctamente.");
      }

      const serverObj = result && typeof result === "object" ? result : payload;
      const autorFromServer = serverObj?.autor ?? serverObj?.usuario ?? serverObj?.user ?? null;

      const autorFinal =
        autorFromServer && typeof autorFromServer === "object"
          ? {
              id: autorFromServer?.id ?? autorFromServer?._id ?? autorFromServer?.usuarioId ?? null,
              nombre: autorFromServer?.nombre ?? autorFromServer?.name ?? autorFromServer?.nombreUsuario ?? autorFromServer?.email ?? null,
              email: autorFromServer?.email ?? autorFromServer?.correo ?? autorFromServer?.emailUsuario ?? null,
              raw: autorFromServer,
            }
          : usuario
          ? {
              id: usuario.id ?? usuario._id ?? null,
              nombre: usuario.nombre ?? usuario.name ?? usuario.email ?? null,
              email: usuario.email ?? null,
            }
          : null;

      const recetaFinal = {
        id: serverObj?.id_receta ?? serverObj?._id ?? serverObj?.id ?? Date.now(),
        titulo: serverObj?.titulo ?? payload.titulo,
        categoria: serverObj?.categoria ?? payload.categoria,
        ingredientes: Array.isArray(serverObj?.ingredientes) ? serverObj.ingredientes : (serverObj?.ingredientes ?? payload.ingredientes).toString(),
        pasos: Array.isArray(serverObj?.pasos) ? serverObj.pasos : (serverObj?.pasos ?? payload.pasos).toString(),
        autor: autorFinal,
        raw: serverObj,
      };

      if (typeof onRecetaAgregada === "function" && !editingId) onRecetaAgregada(recetaFinal);
      if (typeof onRecetaGuardada === "function") onRecetaGuardada(recetaFinal);
      if (!editingId) resetForm();
      setEditingId(null);

      await Swal.fire({
        icon: "success",
        title: editingId ? "Guardado" : "Creada",
        text: editingId ? "Receta actualizada correctamente." : "Receta creada correctamente.",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error("FormularioReceta error:", err);
      const errMsg = err?.message ? `Error enviando la receta: ${err.message}` : "Error enviando la receta. Revisá la consola del servidor y CORS.";
      setError(errMsg);
      await Swal.fire({ icon: "error", title: "Error", text: errMsg });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    resetForm();
    setMsg(null);
    setError(null);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h3 className={styles.heading}>{editingId ? "Editar receta" : "Agregar receta"}</h3>
      {usuario && <div style={{ marginBottom: 8, fontStyle: "italic", color: "#333" }}>Publicando como: <strong>{usuario.nombre ?? usuario.name ?? usuario.email}</strong></div>}
      {error && <div className={styles.error}>{error}</div>}
      {msg && <div className={styles.msg}>{msg}</div>}

      <label className={styles.field}>
        <span className={styles.labelText}>Título *</span>
        <input name="titulo" className={styles.input} value={form.titulo} onChange={(e) => update("titulo", e.target.value)} required />
      </label>

      <label className={styles.field}>
        <span className={styles.labelText}>Categoría *</span>
        <select name="categoria" className={styles.select} value={form.categoria} onChange={(e) => update("categoria", e.target.value)}>
          <option value="">-- Seleccionar categoría --</option>
          {CATEGORIAS_POR_DEFECTO.map((c) => (<option key={c} value={c}>{c}</option>))}
          <option value="Otra">Otra</option>
        </select>
      </label>

      {form.categoria === "Otra" && (
        <label className={styles.field}>
          <span className={styles.labelText}>Especificá la categoría</span>
          <input name="categoriaOtra" className={styles.input} value={form.categoriaOtra || ""} onChange={(e) => update("categoriaOtra", e.target.value)} />
        </label>
      )}

      <label className={styles.field}>
        <span className={styles.labelText}>Ingredientes *</span>
        <textarea name="ingredientes" className={styles.textarea} value={form.ingredientes} onChange={(e) => update("ingredientes", e.target.value)} placeholder="Listá los ingredientes (uno por línea o separados por comas)" />
      </label>

      <label className={styles.field}>
        <span className={styles.labelText}>Pasos / Preparación *</span>
        <textarea name="pasos" className={styles.textarea} value={form.pasos} onChange={(e) => update("pasos", e.target.value)} placeholder="Describí los pasos" />
      </label>

      <div className={styles.formActions}>
        <button type="submit" className={styles.button} disabled={loading}>
          {editingId ? "Guardar cambios" : loading ? "Enviando..." : "Agregar receta"}
        </button>
        {editingId && (
          <button type="button" className={styles.buttonSecondary} onClick={handleCancel} disabled={loading} style={{ marginLeft: 8 }}>Cancelar</button>
        )}
      </div>
    </form>
  );
}

FormularioReceta.propTypes = {
  onRecetaAgregada: PropTypes.func,
  onRecetaGuardada: PropTypes.func,
  apiBase: PropTypes.string,
  usuario: PropTypes.object,
};
