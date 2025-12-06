import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function IniciarSesion({ cerrar }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { iniciarSesion } = useAuth();

  const enviar = async (e) => {
    e.preventDefault();

    try {
      await iniciarSesion(email, password);
      cerrar(); // cerrar modal
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="form-container">
      <h2>Iniciar Sesión</h2>

      <form onSubmit={enviar}>
        <label>Email</label>
        <input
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

        <button type="submit">Ingresar</button>
      </form>
    </div>
  );
}
