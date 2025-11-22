import React, { useState } from "react";
import Swal from "sweetalert2";
import styles from "./FormularioReceta.module.css";

export default function RecipeForm({ setRecetas }) {
  const [form, setForm] = useState({
    nombre: "",
    categoria: "panes",
    ingredientes: "",
    pasos: "",
    autor: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validación
    if (!form.nombre.trim() || !form.ingredientes.trim()) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Por favor completá el nombre y los ingredientes de la receta.",
      });
      return;
    }

    // Guardamos la receta
    setRecetas((prev) => [...prev, form]);

    // Mensaje de éxito
    Swal.fire({
      icon: "success",
      title: "¡Receta guardada!",
      text: `La receta "${form.nombre}" se ha agregado correctamente.`,
      timer: 2000,
      showConfirmButton: false,
    });

    // Limpiar formulario
    setForm({
      nombre: "",
      categoria: "panes",
      ingredientes: "",
      pasos: "",
      autor: "",
    });
  };

  return (
    <form className={styles.recipeForm} onSubmit={handleSubmit}>
      <h2>Agregar nueva receta</h2>

      <input
        type="text"
        name="nombre"
        placeholder="Nombre de la receta"
        value={form.nombre}
        onChange={handleChange}
        required
      />

      <select name="categoria" value={form.categoria} onChange={handleChange}>
        <option value="panes">Panes</option>
        <option value="pastas">Pastas</option>
        <option value="tortas">Tortas</option>
        <option value="masas">Masas</option>
      </select>

      <textarea
        name="ingredientes"
        placeholder="Ingredientes"
        value={form.ingredientes}
        onChange={handleChange}
        required
      />

      <textarea
        name="pasos"
        placeholder="Pasos"
        value={form.pasos}
        onChange={handleChange}
      />

      <input
        type="text"
        name="autor"
        placeholder="Tu nombre"
        value={form.autor}
        onChange={handleChange}
      />

      <button type="submit">Guardar receta</button>
    </form>
  );
}

