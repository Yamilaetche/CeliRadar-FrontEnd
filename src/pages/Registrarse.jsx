import { useState } from "react";

export default function Registrarse({ cerrar }) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const enviar = async (e) => {
    e.preventDefault();

    try {
      const respuesta = await fetch("http://localhost:3001/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, password }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        alert(data.error || "Error al registrarse");
        return;
      }

      alert("Registro exitoso, ahora inicia sesión");
      cerrar();
    } catch (error) {
      console.error("Error:", error);
      alert("No se pudo conectar al servidor");
    }
  };

  return (
    <div className="form-container">
      <h2>Registrarse</h2>

      <form onSubmit={enviar}>
        <label>Nombre</label>
        <input 
          value={nombre} 
          onChange={(e) => setNombre(e.target.value)} 
        />

        <label>Email</label>
        <input 
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Crear Cuenta</button>
      </form>
    </div>
  );
}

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