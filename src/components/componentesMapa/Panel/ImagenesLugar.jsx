import React, { useEffect, useState } from "react";
import { API_URL } from "../../../config"; // Ajusta la ruta según tu estructura

export default function ImagenesLugar({ lugarId }) {
  const [imagenes, setImagenes] = useState([]);

  useEffect(() => {
    if (!lugarId) return;

    fetch(`${API_URL}/api/lugares/${lugarId}/imagenes`)
      .then((res) => res.json())
      .then((data) => setImagenes(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error cargando imágenes:", err));
  }, [lugarId]);

  return (
    <div>
      {imagenes.map((img, index) => (
        <img
          key={index}
          src={img.ruta_imagen.startsWith("/")
            ? `${API_URL}${img.ruta_imagen}`
            : `${API_URL}/img/${img.ruta_imagen}`}
          alt="Lugar"
          width="150"
          style={{ margin: "5px" }}
        />
      ))}
    </div>
  );
}
