
import React, { useState, useEffect } from "react";
import MenuLateral from "../components/componentesRecetas/MenuLateral/MenuLateral.jsx";
import CategoryCarousel from "../components/CarruselCategorias.jsx";
import CardRecetas from "../components/CardReceta.jsx";
import RecipeForm from "../components/FormularioReceta";
import RecipeList from "../components/ListaReceta";
import ConsejoForm from "../components/FormularioConsejo";
import ConsejosList from "../components/ListaConsejos";
import ContactModal from "../components/ModalContacto";
import Fotter from "../components/Fotter";
import "../styles/general.css";

const initialRecipes = [

];

export default function Recetas() {
  const [recetas, setRecetas] = useState(() => {
    const saved = localStorage.getItem("recetas");
    return saved ? JSON.parse(saved) : initialRecipes;
  });

  const [consejos, setConsejos] = useState(() => {
    const saved = localStorage.getItem("consejos");
    return saved ? JSON.parse(saved) : [];
  });

  const [categoria, setCategoria] = useState("todas");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");

  useEffect(() => {
    localStorage.setItem("recetas", JSON.stringify(recetas));
  }, [recetas]);

  useEffect(() => {
    localStorage.setItem("consejos", JSON.stringify(consejos));
  }, [consejos]);

  const recetasFiltradas =
    categoria === "todas"
      ? recetas
      : recetas.filter((r) => r.categoria === categoria);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <MenuLateral />

      <main style={{ flex: 1, padding: "20px" }}>
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            🍞 CeliRadar Recetas sin TACC
          </h1>
        </header>

        <section className="mb-12">
          <CategoryCarousel setCategoria={setCategoria} />
          <CardRecetas categoria={categoriaSeleccionada} />
        </section>

        <section className="mb-12">
          <RecipeForm setRecetas={setRecetas} />
          <RecipeList recetas={recetasFiltradas} />
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">
            💬 Consejos de cocina
          </h2>
          <ConsejoForm setConsejos={setConsejos} />
          <ConsejosList consejos={consejos} />
        </section>

        <ContactModal />

        <Fotter />
      </main>
    </div>
  );
}
