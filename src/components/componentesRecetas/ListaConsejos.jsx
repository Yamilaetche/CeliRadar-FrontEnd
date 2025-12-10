import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import styles from "./ListaConsejos.module.css";
import { API_URL } from "../../config"; // URL global de backend

const CONSEJOS_BASE = [
  { titulo: "✅ Evitá la contaminación cruzada", texto: "Usá utensilios y superficies exclusivas o bien lavadas." },
  { titulo: "✅ Usá ingredientes certificados", texto: "Elegí productos con el símbolo \"sin TACC\"." },
  { titulo: "✅ Leé siempre las etiquetas", texto: "Prestá atención a los aditivos y almidones." },
];

// Normalizar consejo
function normalizeConsejo(raw) {
  if (!raw) return null;
  return {
    id: raw.id ?? raw._id ?? raw.id_consejo ?? Date.now(),
    titulo: raw.titulo ?? raw.title ?? "",
    texto: raw.texto ?? raw.text ?? "",
    usuario: raw.usuario ?? raw.author ?? raw.user ?? null,
    raw,
  };
}

export default function ListaConsejos({ apiBase = null }) {
  const [consejosServer, setConsejosServer] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const base = (apiBase || API_URL || "").replace(/\/$/, "");
      if (!base) {
        setErrorMsg("API_URL no está definida.");
        return;
      }

      try {
        const res = await fetch(`${base}/consejos`, { credentials: "include" });

        // Verificamos que la respuesta sea correcta
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        // Protección contra JSON inválido o vacío
        const text = await res.text().catch(() => "");
        let data;
        try {
          data = text ? JSON.parse(text) : [];
        } catch {
          data = [];
        }

        const normalizados = Array.isArray(data)
          ? data.map(normalizeConsejo).filter(Boolean)
          : [];
        setConsejosServer(normalizados);

      } catch (error) {
        console.error("Error al cargar consejos:", error);
        setErrorMsg("No se pudieron cargar los consejos del servidor.");
      }
    };

    fetchData();
  }, [apiBase]);

  const listaFinal = [...CONSEJOS_BASE, ...consejosServer];

  return (
    <section className={styles?.consejosSection ?? ""}>
      <div className={styles?.consejosContent ?? ""}>
        <h2 className={styles?.consejosTitle ?? ""}>Consejos clave para cocinar sin TACC</h2>

        {errorMsg && <p className={styles.error}>{errorMsg}</p>}

        <div className={styles?.consejosBloques ?? ""}>
          {listaFinal.map((c, i) => (
            <div key={c.id ?? i} className={styles?.bloque ?? ""}>
              {c.titulo && <h3>{c.titulo}</h3>}

              {c.usuario && (
                <p className={styles.uploader}>
                  <small>Por: {typeof c.usuario === "string" ? c.usuario : c.usuario?.email}</small>
                </p>
              )}

              <p>{c.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

ListaConsejos.propTypes = {
  apiBase: PropTypes.string,
};
