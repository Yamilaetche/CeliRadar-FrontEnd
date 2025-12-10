import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function IniciarSesion({ cerrar }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { iniciarSesion } = useAuth();

  const enviar = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Completa todos los campos");
      return;
    }

    setLoading(true);
    try {
      await iniciarSesion(email, password);
      cerrar(); // cerrar modal
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2>Iniciar Sesión</h2>

      <form onSubmit={enviar}>
        <label>Email</label>
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Contraseña</label>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    </div>
  );
}
