import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import styles from "./ListaReceta.module.css";

/* ---------------- configuración de endpoints ---------------- */
const ENDPOINT_PATHS = ["/recetas", "/api/recetas", "/recipes"];

/* ---------------- utilidades de normalización / id ---------------- */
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
    ingredientes:
      rec.ingredientes ??
      rec.ingredients ??
      rec.ingredientesText ??
      "",
    pasos: rec.pasos ?? rec.steps ?? rec.instrucciones ?? "",
    raw: rec,
  };
}
function normalizeArray(arr = []) {
  if (!Array.isArray(arr)) return [];
  return arr.map(normalizeOne);
}

/* ---------------- obtener nombre del autor / uploader ---------------- */
function getUploaderName(raw = {}) {
  if (!raw) return null;

  const candidates = [
    raw.usuario,
    raw.user,
    raw.autor,
    raw.author,
    raw.uploader,
    raw.createdBy,
    raw.creador,
    raw.owner,
  ];

  for (const c of candidates) {
    if (!c) continue;
    if (typeof c === "string" && c.trim() !== "") return c.trim();
    if (typeof c === "object") {
      const nameFields = [
        "nombre",
        "name",
        "username",
        "user",
        "displayName",
        "fullName",
        "nombreCompleto",
        "email",
      ];
      for (const f of nameFields) {
        if (typeof c[f] === "string" && c[f].trim() !== "") return c[f].trim();
      }
    }
  }

  const otherFields = [
    raw.nombre_usuario,
    raw.nombreUsuario,
    raw.autorNombre,
    raw.autor_nombre,
    raw.nombreAutor,
  ];
  for (const v of otherFields) {
    if (typeof v === "string" && v.trim() !== "") return v.trim();
  }

  return null;
}

/* ---------------- construir lista de URLs a intentar para una operación ---------------- */
function buildUrlsFor(base, id = null) {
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

/* ---------------- intentar eliminar por id (usa apiBase o env) ---------------- */
async function tryDeleteById(id, apiBase = null) {
  if (!id) throw new Error("No id");
  const envBase = import.meta.env?.VITE_API_URL;
  const fallback = "http://localhost:3001";
  const bases = [
    ...(apiBase ? [apiBase.replace(/\/$/, "")] : []),
    ...(envBase ? [envBase.replace(/\/$/, "")] : []),
    fallback,
  ];

  let lastErr = null;
  for (const b of bases) {
    const urls = buildUrlsFor(b, id);
    for (const url of urls) {
      try {
        const res = await fetch(url, { method: "DELETE", credentials: "include" });
        if (res && (res.ok || res.status === 204 || res.status === 202)) {
          return true;
        }
      } catch (err) {
        lastErr = err;
        // continuar intentando
      }
    }
  }
  throw lastErr ?? new Error("No se pudo eliminar la receta (revisá backend).");
}

/* ---------------- componente principal ---------------- */
export default function ListaReceta({
  recetas: recetasProp = null,
  apiBase = null,
  cargando: cargandoProp = false,
  onRecetasChanged = null,
}) {
  const [recetasInternas, setRecetasInternas] = useState(() =>
    normalizeArray(Array.isArray(recetasProp) ? recetasProp : [])
  );
  const [loading, setLoading] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const usingProp = Array.isArray(recetasProp);

  useEffect(() => {
    if (usingProp) {
      setRecetasInternas(normalizeArray(recetasProp));
    }
  }, [recetasProp, usingProp]);

  useEffect(() => {
    if (usingProp) return;

    let controller = new AbortController();

    (async () => {
      setLoading(true);
      setError(null);
      const envBase = "https://celiradar-backend.onrender.com";
      const fallback = "http://localhost:3001";
      const basesToTry = [
        ...(apiBase ? [apiBase.replace(/\/$/, "")] : []),
        ...(envBase ? [envBase.replace(/\/$/, "")] : []),
        fallback,
      ];

      let did = false;

      outer: for (const baseRaw of basesToTry) {
        for (const ep of ENDPOINT_PATHS) {
          const url = `${baseRaw.replace(/\/$/, "")}${ep}`;
          try {
            const res = await fetch(url, { signal: controller.signal, credentials: "include" });
            if (!res || !res.ok) continue;
            const data = await res.json();
            const arr =
              Array.isArray(data)
                ? data
                : Array.isArray(data.recetas)
                ? data.recetas
                : Array.isArray(data.data)
                ? data.data
                : [];

            if (!mountedRef.current) return;
            setRecetasInternas(normalizeArray(arr));
            did = true;
            break outer;
          } catch (err) {
            if (err.name === "AbortError") return;
            continue;
          }
        }
      }

      if (!did && mountedRef.current) {
        setRecetasInternas([]);
        setError("No se pudieron cargar recetas desde la API.");
      }
      if (mountedRef.current) setLoading(false);
    })();

    return () => controller.abort();
  }, [apiBase, usingProp]);

  /* ---------------- BORRAR RECETA con SweetAlert ---------------- */
  const handleDelete = async (rec) => {
    setError(null);
    const id = detectId(rec) || detectId(rec?.raw);

    if (!id) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se encontró el ID de la receta.",
      });
      return;
    }

    const confirm = await Swal.fire({
      title: "¿Borrar receta?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, borrar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#d33",
    });

    if (!confirm.isConfirmed) return;

    setLoadingId(id);
    try {
      await tryDeleteById(id, apiBase);

      await Swal.fire({
        icon: "success",
        title: "Receta borrada",
        timer: 1500,
        showConfirmButton: false,
      });

      if (typeof onRecetasChanged === "function") {
        onRecetasChanged();
      } else {
        setRecetasInternas((prev) =>
          prev.filter(
            (r) =>
              String(r.id) !== String(id) &&
              String(detectId(r.raw ?? r)) !== String(id)
          )
        );
      }
    } catch (err) {
      console.error("Error borrando receta:", err);

      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo borrar la receta. Revisá la consola del navegador.",
      });
    } finally {
      setLoadingId(null);
    }
  };

  /* ---------------- EDITAR RECETA: dispara evento y scrollea al formulario ---------------- */
  const handleEdit = (rec) => {
    window.dispatchEvent(
      new CustomEvent("celiradar.editReceta", {
        detail: { receta: rec.raw ?? rec },
      })
    );

    const QUERY_CANDIDATES = [
      "#form-receta",
      "#recetaForm",
      ".form-receta",
      ".receta-form",
      'form[data-role="receta-form"]',
      "form.edit-receta",
      "form",
    ];

    setTimeout(() => {
      let target = null;
      for (const sel of QUERY_CANDIDATES) {
        const el = document.querySelector(sel);
        if (el) {
          target = el;
          break;
        }
      }

      if (target) {
        try {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          const focusable =
            target.querySelector('input, textarea, select, [tabindex]:not([tabindex="-1"])');
          if (focusable) {
            focusable.focus({ preventScroll: true });
          }
        } catch (err) {
          console.warn("No se pudo desplazar al formulario de edición:", err);
        }
      }
    }, 120);
  };

  const valid = Array.isArray(recetasInternas)
    ? recetasInternas.filter(
        (r) =>
          r &&
          ((r.titulo && r.titulo.trim() !== "") ||
            (r.ingredientes &&
              (Array.isArray(r.ingredientes)
                ? r.ingredientes.length > 0
                : String(r.ingredientes).trim() !== "")) ||
            (r.pasos &&
              (Array.isArray(r.pasos)
                ? r.pasos.length > 0
                : String(r.pasos).trim() !== "")))
      )
    : [];

  if (cargandoProp || loading)
    return <div className={styles.mensaje}>Cargando recetas...</div>;

  if (error)
    return <div className={styles.mensajeError}>{error}</div>;

  if (!valid.length)
    return <div className={styles.mensaje}>No hay recetas para mostrar.</div>;

  return (
    <div className={styles.recipeList}>
      {valid.map((r, i) => {
        const id = r.id ?? `no-id-${i}`;
        const uploader = getUploaderName(r.raw);

        return (
          <article key={id} className={styles.recipeCard} aria-labelledby={`titulo-${id}`}>
            <div className={styles.cardBody}>
              <div className={styles.cardMain}>
                <h3 id={`titulo-${id}`} className={styles.title}>
                  {r.titulo}
                </h3>

                {uploader ? (
                  <p className={styles.uploader}>
                    <small>Por: {uploader}</small>
                  </p>
                ) : null}

                {r.categoria ? <p className={styles.category}>{r.categoria}</p> : null}

                {Array.isArray(r.ingredientes) ? (
                  <div className={styles.section}>
                    <strong>Ingredientes:</strong>
                    <ul className={styles.list}>
                      {r.ingredientes.map((ing, idx) => (
                        <li key={idx}>{String(ing)}</li>
                      ))}
                    </ul>
                  </div>
                ) : r.ingredientes ? (
                  <div className={styles.section}>
                    <strong>Ingredientes:</strong>
                    <p className={styles.pre}>{String(r.ingredientes)}</p>
                  </div>
                ) : null}

                {Array.isArray(r.pasos) ? (
                  <div className={styles.section}>
                    <strong>Pasos:</strong>
                    <ol className={styles.list}>
                      {r.pasos.map((p, idx) => (
                        <li key={idx}>{String(p)}</li>
                      ))}
                    </ol>
                  </div>
                ) : r.pasos ? (
                  <div className={styles.section}>
                    <strong>Pasos:</strong>
                    <p className={styles.pre}>{String(r.pasos)}</p>
                  </div>
                ) : null}
              </div>

              {/* ACCIONES */}
              <div className={styles.cardActions}>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => handleEdit(r)}
                  disabled={!!loadingId}
                >
                  Editar
                </button>

                <button
                  type="button"
                  className={styles.btnDanger}
                  onClick={() => handleDelete(r.raw ?? r)}
                  disabled={!!loadingId}
                >
                  {loadingId && String(loadingId) === String(detectId(r.raw ?? r))
                    ? "Borrando..."
                    : "Borrar"}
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

