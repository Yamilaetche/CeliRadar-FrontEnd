import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import styles from "./ListaConsejos.module.css";

const CONSEJOS_BASE = [
  { titulo: "✅ Evitá la contaminación cruzada", texto: "Usá utensilios y superficies exclusivas o bien lavadas." },
  { titulo: "✅ Usá ingredientes certificados", texto: "Elegí productos con el símbolo \"sin TACC\"." },
  { titulo: "✅ Leé siempre las etiquetas", texto: "Prestá atención a los aditivos y almidones." },
];

const API_URL = "https://celiradar-backend.onrender.com" || "http://localhost:3001";

// Normalizar consejo
function normalizeConsejo(raw) {
  if (!raw) return null;
  return {
    id: raw.id ?? raw._id ?? raw.id_consejo ?? null,
    titulo: raw.titulo ?? raw.title ?? "",
    texto: raw.texto ?? raw.text ?? "",
    usuario: raw.usuario ?? raw.author ?? raw.user ?? null,
    raw
  };
}

export default function ListaConsejos() {
  const [consejosServer, setConsejosServer] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);

  // Cargar consejos desde Clever Cloud
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_URL}/consejos`);
        const data = await res.json();
        const normalizados = data.map(normalizeConsejo).filter(Boolean);
        setConsejosServer(normalizados);
      } catch (error) {
        console.error("Error al cargar consejos:", error);
        setErrorMsg("No se pudieron cargar los consejos del servidor.");
      }
    };

    fetchData();
  }, []);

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
  consejos: PropTypes.array,
  apiBase: PropTypes.string,
};

