import React, { useEffect, useState, useCallback } from "react";

import MenuHorizontal from "../components/MenuHorizontal";
import CarruselCategorias from "../components/componentesRecetas/CarruselCategorias";
import ListaReceta from "../components/componentesRecetas/ListaReceta";
import FormularioReceta from "../components/componentesRecetas/FormularioReceta";
import FormularioConsejo from "../components/componentesRecetas/FormularioConsejo";
import ListaConsejos from "../components/componentesRecetas/ListaConsejos";
import ModalContacto from "../components/componentesRecetas/ModalContacto"; 
import Footer from "../components/Footer";

import "../styles/recetas.css"; // CSS separado para esta página

// URLs de backend
const BACKEND_BASES = ["http://localhost:3001", "http://127.0.0.1:3001"];
const ENDPOINT_PATHS = ["/recetas", "/api/recetas", "/recipes"];

// Normaliza los nombres de campos
function normalize(arr = []) {
  return arr.map((r) => {
    const cat = (r.categoria || r.category || r.categoriaNombre || "").toString();
    const title = r.titulo || r.title || r.nombre || r.name || "";
    return { ...r, titulo: title, categoria: cat };
  });
}

// Fetch con varios intentos
async function fetchFromBackend({ categoria = null, signal = null } = {}) {
  const tries = [];
  for (const base of BACKEND_BASES) {
    for (const ep of ENDPOINT_PATHS) {
      if (!categoria) {
        tries.push(`${base}${ep}`);
      } else {
        const q = encodeURIComponent(categoria);
        tries.push(`${base}${ep}?categoria=${q}`);
        tries.push(`${base}${ep}?category=${q}`);
        tries.push(`${base}${ep}/categoria/${q}`);
        tries.push(`${base}${ep}/category/${q}`);
      }
    }
  }

  for (const url of tries) {
    try {
      const res = await fetch(url, { signal });
      if (!res || !res.ok) continue;
      const data = await res.json();
      const arr = Array.isArray(data) ? data : (data && data.recetas) ? data.recetas : [];
      if (Array.isArray(arr)) return arr;
    } catch (err) {
      if (err && err.name === "AbortError") throw err;
    }
  }

  // Si falla, devuelve arreglo vacío
  return [];
}

export default function RecetasPage({ usuarioId = null }) {
  const [recetas, setRecetas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async (signal = null) => {
    setLoading(true);
    setError(null);
    try {
      const arr = await fetchFromBackend({ categoria: null, signal });
      const normalized = normalize(arr);
      setRecetas(normalized);

      const cats = Array.from(new Set(normalized.map((r) => r.categoria || "Sin categoría"))).filter(Boolean);
      setCategorias(cats);

      if (normalized.length === 0) {
        // Mock data si backend no responde
        const mockRecetas = [
          { id: 1, titulo: "Pan sin gluten", categoria: "Panadería" },
          { id: 2, titulo: "Galletas de avena", categoria: "Postres" },
        ];
        setRecetas(mockRecetas);
        setCategorias(["Panadería", "Postres"]);
      }

    } catch (err) {
      setError("No se pudo cargar recetas. Revisá el backend.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const reloadAll = useCallback(() => {
    loadAll().catch(console.error);
  }, [loadAll]);

  useEffect(() => {
    const controller = new AbortController();
    loadAll(controller.signal);

    return () => controller.abort();
  }, [loadAll]);

  const handleCategoriaSelect = async (cat) => {
    if (categoriaSeleccionada === cat || !cat) {
      setCategoriaSeleccionada(null);
      reloadAll();
      return;
    }

    setCategoriaSeleccionada(cat);
    setLoading(true);

    try {
      const arr = await fetchFromBackend({ categoria: cat });
      const normalized = normalize(arr);
      setRecetas(normalized);
    } catch (err) {
      setRecetas([]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecetaAgregada = (nuevaReceta) => {
    if (!nuevaReceta) return;
    const cat = nuevaReceta.categoria || nuevaReceta.category || "";
    const normalized = { ...nuevaReceta, titulo: nuevaReceta.titulo || nuevaReceta.title || "", categoria: cat };
    setRecetas((prev) => [normalized, ...prev]);
    if (cat && !categorias.includes(cat)) {
      setCategorias((prev) => [cat, ...prev]);
    }
  };

  return (
    <div className="recetas-contenedor">
      <MenuHorizontal />

      <main className="main-content">
        <section className="hero">
          <h1>CeliRadar - Recetas sin TACC</h1>
        </section>

        <section>
          <CarruselCategorias
            categorias={categorias}
            categoriaSeleccionada={categoriaSeleccionada}
            onSelect={handleCategoriaSelect}
          />
        </section>

        <section>
          <h2>Recetas {categoriaSeleccionada ? `— ${categoriaSeleccionada}` : ""}</h2>

          {loading && <p>Cargando recetas...</p>}
          {error && <p style={{ color: "red" }}>{error}</p>}

          <ListaReceta recetas={recetas} usuarioId={usuarioId} cargando={loading} />
        </section>

        <section>
          <h2>Agregar receta</h2>
          <FormularioReceta usuarioId={usuarioId} onRecetaAgregada={handleRecetaAgregada} onRecetaGuardada={reloadAll} />
        </section>

        <section>
          <h2>Consejos de cocina</h2>
          <FormularioConsejo setConsejos={() => {}} />
          <ListaConsejos consejos={[]} />
        </section>

        <ModalContacto />
        <Footer />
      </main>
    </div>
  );
}
