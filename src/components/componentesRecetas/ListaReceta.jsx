import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import styles from "./ListaReceta.module.css";
import { API_URL } from "../../config";

const ENDPOINT_PATHS = ["/recetas", "/api/recetas", "/recipes"];

function safeId(obj = {}) {
  if (!obj) return null;
  const rec = obj.receta ?? obj;
  return rec?.id_receta ?? rec?.id ?? rec?._id ?? null;
}

function detectId(obj = {}) {
  if (!obj) return null;
  if (typeof obj === "string" || typeof obj === "number") return String(obj);
  return String(safeId(obj) ?? "");
}

function normalizeOne(r = {}) {
  const rec = r?.receta ?? r ?? {};
  return {
    id: String(safeId(r) ?? Math.random().toString(36).slice(2)),
    titulo: rec.titulo ?? rec.title ?? rec.nombre ?? "Receta sin título",
    categoria: (rec.categoria ?? rec.category ?? "")?.toString() ?? "",
    ingredientes: rec.ingredientes ?? rec.ingredients ?? rec.ingredientesText ?? "",
    pasos: rec.pasos ?? rec.steps ?? rec.instrucciones ?? "",
    raw: rec,
  };
}

function normalizeArray(arr = []) {
  if (!Array.isArray(arr)) return [];
  return arr.map(normalizeOne);
}

function getUploaderName(raw = {}) {
  if (!raw) return null;
  const candidates = [
    raw.usuario, raw.user, raw.autor, raw.author,
    raw.uploader, raw.createdBy, raw.creador, raw.owner,
  ];
  for (const c of candidates) {
    if (!c) continue;
    if (typeof c === "string" && c.trim()) return c.trim();
    if (typeof c === "object") {
      const nameFields = ["nombre","name","username","user","displayName","fullName","nombreCompleto","email"];
      for (const f of nameFields) if (typeof c[f] === "string" && c[f].trim()) return c[f].trim();
    }
  }
  const otherFields = ["nombre_usuario","nombreUsuario","autorNombre","autor_nombre","nombreAutor"];
  for (const v of otherFields) if (typeof raw[v] === "string" && raw[v].trim()) return raw[v].trim();
  return null;
}

function buildUrls(base, id = null) {
  const baseNoSlash = base.replace(/\/$/, "");
  const urls = [];
  for (const ep of ENDPOINT_PATHS) {
    const root = `${baseNoSlash}${ep}`;
    urls.push(root);
    if (id) {
      urls.push(`${root}/${id}`);
      urls.push(`${root}/id/${id}`);
    }
  }
  return urls;
}

async function tryDeleteById(id, apiBase = null) {
  if (!id) throw new Error("No se proporcionó ID");
  const bases = [
    ...(apiBase ? [apiBase.replace(/\/$/, "")] : []),
    API_URL.replace(/\/$/, "")
  ];
  let lastErr = null;
  for (const base of bases) {
    const urls = buildUrls(base, id);
    for (const url of urls) {
      try {
        const res = await fetch(url, { method: "DELETE", credentials: "include" });
        if (res && (res.ok || res.status === 204 || res.status === 202)) return true;
      } catch (err) { lastErr = err; }
    }
  }
  throw lastErr ?? new Error("No se pudo eliminar la receta. Revisá el backend.");
}

export default function ListaReceta({ recetas: recetasProp = null, apiBase = null, cargando: cargandoProp = false, onRecetasChanged = null }) {
  const [recetasInternas, setRecetasInternas] = useState(() => normalizeArray(Array.isArray(recetasProp) ? recetasProp : []));
  const [loading, setLoading] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState(null);

  const mountedRef = useRef(true);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);

  const usingProp = Array.isArray(recetasProp);
  useEffect(() => { if (usingProp) setRecetasInternas(normalizeArray(recetasProp)); }, [recetasProp, usingProp]);

  useEffect(() => {
    if (usingProp) return;
    let controller = new AbortController();
    (async () => {
      setLoading(true);
      setError(null);
      const basesToTry = [...(apiBase ? [apiBase.replace(/\/$/, "")] : []), API_URL.replace(/\/$/, "")];
      let didLoad = false;

      outer: for (const base of basesToTry) {
        for (const ep of ENDPOINT_PATHS) {
          const url = `${base}${ep}`;
          try {
            const res = await fetch(url, { signal: controller.signal, credentials: "include" });
            if (!res || !res.ok) continue;

            const text = await res.text().catch(() => "");
            let data;
            try { data = text ? JSON.parse(text) : []; } catch { data = []; }

            if (!mountedRef.current) return;
            const arr = Array.isArray(data) ? data : Array.isArray(data.recetas) ? data.recetas : Array.isArray(data.data) ? data.data : [];
            setRecetasInternas(normalizeArray(arr));
            didLoad = true;
            break outer;
          } catch (err) { if (err.name === "AbortError") return; continue; }
        }
      }

      if (!didLoad && mountedRef.current) setError("No se pudieron cargar recetas desde la API.");
      if (mountedRef.current) setLoading(false);
    })();
    return () => controller.abort();
  }, [apiBase, usingProp]);

  const handleDelete = async (rec) => {
    setError(null);
    const id = detectId(rec) || detectId(rec?.raw);
    if (!id) {
      await Swal.fire({ icon: "error", title: "Error", text: "No se encontró el ID de la receta." });
      return;
    }

    const confirm = await Swal.fire({ title: "¿Borrar receta?", text: "Esta acción no se puede deshacer.", icon: "warning", showCancelButton: true, confirmButtonText: "Sí, borrar", cancelButtonText: "Cancelar", confirmButtonColor: "#d33" });
    if (!confirm.isConfirmed) return;

    setLoadingId(id);
    try {
      await tryDeleteById(id, apiBase);
      await Swal.fire({ icon: "success", title: "Receta borrada", timer: 1500, showConfirmButton: false });
      if (typeof onRecetasChanged === "function") onRecetasChanged();
      else setRecetasInternas((prev) => prev.filter((r) => String(r.id) !== String(id) && String(detectId(r.raw ?? r)) !== String(id)));
    } catch (err) {
      console.error("Error borrando receta:", err);
      await Swal.fire({ icon: "error", title: "Error", text: "No se pudo borrar la receta. Revisá la consola del navegador." });
    } finally { setLoadingId(null); }
  };

  const handleEdit = (rec) => {
    window.dispatchEvent(new CustomEvent("celiradar.editReceta", { detail: { receta: rec.raw ?? rec } }));
    setTimeout(() => {
      const formEl = document.querySelector("#form-receta, #recetaForm, .form-receta, .receta-form, form[data-role='receta-form']");
      if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth", block: "start" });
        const focusable = formEl.querySelector('input, textarea, select, [tabindex]:not([tabindex="-1"])');
        if (focusable) focusable.focus({ preventScroll: true });
      }
    }, 120);
  };

  const validRecetas = Array.isArray(recetasInternas) ? recetasInternas.filter(r => r && ((r.titulo && r.titulo.trim()) || (r.ingredientes && String(r.ingredientes).trim()) || (r.pasos && String(r.pasos).trim()))) : [];

  if (cargandoProp || loading) return <div className={styles.mensaje}>Cargando recetas...</div>;
  if (error) return <div className={styles.mensajeError}>{error}</div>;
  if (!validRecetas.length) return <div className={styles.mensaje}>No hay recetas para mostrar.</div>;

  return (
    <div className={styles.recipeList}>
      {validRecetas.map((r, i) => {
        const id = r.id ?? `no-id-${i}`;
        const uploader = getUploaderName(r.raw);

        return (
          <article key={id} className={styles.recipeCard} aria-labelledby={`titulo-${id}`}>
            <div className={styles.cardBody}>
              <div className={styles.cardMain}>
                <h3 id={`titulo-${id}`} className={styles.title}>{r.titulo}</h3>
                {uploader && <p className={styles.uploader}><small>Por: {uploader}</small></p>}
                {r.categoria && <p className={styles.category}>{r.categoria}</p>}

                {Array.isArray(r.ingredientes) ? (
                  <div className={styles.section}><strong>Ingredientes:</strong><ul className={styles.list}>{r.ingredientes.map((ing, idx) => <li key={idx}>{ing}</li>)}</ul></div>
                ) : r.ingredientes ? (
                  <div className={styles.section}><strong>Ingredientes:</strong><p className={styles.pre}>{r.ingredientes}</p></div>
                ) : null}

                {Array.isArray(r.pasos) ? (
                  <div className={styles.section}><strong>Pasos:</strong><ol className={styles.list}>{r.pasos.map((p, idx) => <li key={idx}>{p}</li>)}</ol></div>
                ) : r.pasos ? (
                  <div className={styles.section}><strong>Pasos:</strong><p className={styles.pre}>{r.pasos}</p></div>
                ) : null}
              </div>

              <div className={styles.cardActions}>
                <button type="button" className={styles.btn} onClick={() => handleEdit(r)} disabled={!!loadingId}>Editar</button>
                <button type="button" className={styles.btnDanger} onClick={() => handleDelete(r.raw ?? r)} disabled={!!loadingId}>
                  {loadingId && String(loadingId) === String(detectId(r.raw ?? r)) ? "Borrando..." : "Borrar"}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

ListaReceta.propTypes = {
  recetas: PropTypes.array,
  apiBase: PropTypes.string,
  cargando: PropTypes.bool,
  onRecetasChanged: PropTypes.func,
};
