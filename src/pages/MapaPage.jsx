import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext"; // import del context
import { useNavigate } from "react-router-dom";   // import de navegación

import MenuHorizontal from "../components/MenuHorizontal";
import BarraSuperior from "../components/BarraSuperior";
import Mapa from "../components/componentesMapa/Mapa/Mapa";
import PanelInfo from "../components/componentesMapa/Panel/PanelInfo";
import Footer from "../components/Footer";

import "../styles/Mapa.css";

export default function MapaPage() {
  const { usuario } = useAuth(); // ✅ usuario logueado
  const navigate = useNavigate(); // ✅ para navegar a /recetas

  const [lugarSeleccionado, setLugarSeleccionado] = useState(null);
  const [filtro, setFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [lugares, setLugares] = useState([]);

  // Cargar lugares desde backend
  useEffect(() => {
    fetch("http://localhost:3001/api/lugares")
      .then((res) => res.json())
      .then((data) => {
        const mapped = data.map((l) => ({
          ...l,
          lat: parseFloat(l.lat),
          lng: parseFloat(l.lng),
        }));
        setLugares(mapped);
      })
      .catch(console.error);
  }, []);

  // ------------------------------
  // 🔒 FUNCIÓN PARA IR A RECETAS
  // ------------------------------
  const irARecetas = () => {
    if (!usuario) {
      alert("Debes iniciar sesión o suscribirte para acceder a las recetas");
      return;
    }
    navigate("/recetas");
  };

  // Aplicar filtros + búsqueda
  const lugaresFiltrados = lugares.filter((l) => {
    const coincideFiltro = filtro === "todos" || l.tipo === filtro;
    const coincideBusqueda =
      l.nombre.toLowerCase().includes(busqueda.toLowerCase());
    return coincideFiltro && coincideBusqueda;
  });

  return (
    <div className="mapa-contenedor">
      <MenuHorizontal irARecetas={irARecetas} />

      <BarraSuperior setFiltro={setFiltro} setBusqueda={setBusqueda} />

      <div className="contenido-principal">
        <Mapa
          lugares={lugaresFiltrados}
          onSelectLugar={(l) => setLugarSeleccionado(l)}
        />

        <PanelInfo
          lugarSeleccionado={lugarSeleccionado}
          onAgregarFavorito={() => console.log("Favorito!")}
          onCerrar={() => setLugarSeleccionado(null)}
          usuario={usuario}
        />
      </div>

      <Footer />
    </div>
  );
}

