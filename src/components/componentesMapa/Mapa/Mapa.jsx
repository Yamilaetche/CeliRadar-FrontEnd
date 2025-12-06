import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./Mapa.module.css";

// FIX íconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL("leaflet/dist/images/marker-icon-2x.png", import.meta.url),
  iconUrl: new URL("leaflet/dist/images/marker-icon.png", import.meta.url),
  shadowUrl: new URL("leaflet/dist/images/marker-shadow.png", import.meta.url),
});

export default function Mapa({ lugares, onSelectLugar }) {
  return (
    <div className={styles.mapaWrapper}>
      <MapContainer
        center={[-36.892, -60.322]}
        zoom={14}
        scrollWheelZoom={true}
        className={styles.mapa}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {lugares.map((l) => {
          const lat = Number(l.lat);
          const lng = Number(l.lng);

          if (isNaN(lat) || isNaN(lng)) {
            console.error("Coordenadas inválidas:", l);
            return null;
          }

          return (
            <Marker
              key={l.id}
              position={[lat, lng]}
              eventHandlers={{ click: () => onSelectLugar(l) }}
            >
              <Popup>
                <strong>{l.nombre}</strong>
                <br />
                {l.direccion}

                {l.imagenes && l.imagenes.length > 0 && (
                  <div style={{ marginTop: "5px" }}>
                    <img
                      src={l.imagenes[0].ruta_imagen.startsWith("/")
                        ? l.imagenes[0].ruta_imagen
                        : `/img/${l.imagenes[0].ruta_imagen}`}
                      alt={`Foto de ${l.nombre}`}
                      style={{ width: "150px", borderRadius: "5px" }}
                    />
                  </div>
                )}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
