import React, { useState, useEffect } from "react";
import styles from "./CarruselCategorias.module.css";
import { ChevronLeft, ChevronRight } from "lucide-react";

const categorias = [
  { nombre: "Panes", imagen: "/assets/Panes.jpg" },
  { nombre: "Pastas", imagen: "/assets/PASTAS.jpg" },
  { nombre: "Tortas y dulces", imagen: "/assets/dulces.jpg" },
  { nombre: "Masas", imagen: "/assets/Masas.jpg" },
];

export default function CarruselCategorias({ setCategoria }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const prevSlide = () => {
    setIndex((prev) => (prev === 0 ? categorias.length - 2 : prev - 1));
  };

  const nextSlide = () => {
    setIndex((prev) => (prev >= categorias.length - 2 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [index, paused]);

  const visible = categorias.slice(index, index + 2);
  if (visible.length < 2) visible.push(categorias[0]);

  return (
    <div
      className={styles.carouselContainer}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <button className={`${styles.arrow} ${styles.arrowLeft}`} onClick={prevSlide}>
        <ChevronLeft size={40} />
      </button>

      <div className={styles.carouselInner}>
        {visible.map((cat, i) => (
          <div
            key={i}
            className={styles.card}
            onClick={() => setCategoria(cat.nombre)}
          >
            <img src={cat.imagen} alt={cat.nombre} className={styles.image} />
          </div>
        ))}
      </div>

      <button className={`${styles.arrow} ${styles.arrowRight}`} onClick={nextSlide}>
        <ChevronRight size={40} />
      </button>
    </div>
  );
}














