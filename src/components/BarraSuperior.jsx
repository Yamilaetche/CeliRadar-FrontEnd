import React, { useCallback } from "react";
import styles from "./BarraSuperior.module.css";
import { Search } from "lucide-react";

export default function BarraSuperior({ setFiltro, setBusqueda }) {

  const handleBusqueda = useCallback((e) => {
    setBusqueda(e.target.value);
  }, [setBusqueda]);

  const handleFiltro = useCallback((tipo) => {
    setFiltro(tipo);
  }, [setFiltro]);

  return (
    <div className={styles.barraSuperior}>
      
      <div className={styles.buscadorCont}>
        <Search className={styles.icono} />
        <input
          type="text"
          placeholder="Buscar..."
          onChange={handleBusqueda}
        />
      </div>

      <div className={styles.filtros}>
        <button onClick={() => handleFiltro("todos")}>Todos</button>
        <button onClick={() => handleFiltro("restaurante")}>Restaurantes</button>
        <button onClick={() => handleFiltro("cafe")}>Cafés</button>
        <button onClick={() => handleFiltro("dietetica")}>Dietéticas</button>
        <button onClick={() => handleFiltro("mercado")}>Mercados</button>
      </div>

    </div>
  );
}

