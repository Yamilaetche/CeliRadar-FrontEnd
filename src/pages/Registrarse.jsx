import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Registrarse({ cerrar }) {
  const { registrarse } = useAuth();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();

    if (!nombre || !email || !password) {
      alert("Completa todos los campos.");
      return;
    }

    setLoading(true);
    try {
      await registrarse(nombre, email, password);
      alert("Registro exitoso, ahora inicia sesión");
      cerrar();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2>Registrarse</h2>

      <form onSubmit={enviar}>
        <label>Nombre</label>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} />

        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Registrando..." : "Crear Cuenta"}
        </button>
      </form>
    </div>
  );
}
