import { useState } from "react";
import Swal from "sweetalert2";
import { useAuth } from "../context/AuthContext";

export default function IniciarSesion({ cerrar }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { iniciarSesion } = useAuth();

  const enviar = async (e) => {
    e.preventDefault();

    // --- Validaciones ---
    if (!email.trim() || !password.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campos incompletos",
        text: "Por favor completá todos los campos.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    // Validación básica de email
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: "error",
        title: "Email inválido",
        text: "Ingresá un correo electrónico válido.",
        confirmButtonColor: "#d33",
      });
      return;
    }

    setLoading(true);

    try {
      await iniciarSesion(email, password);

      Swal.fire({
        icon: "success",
        title: "Bienvenido",
        text: "Has iniciado sesión correctamente.",
        confirmButtonColor: "#28a745",
        timer: 1500,
        showConfirmButton: false,
      });

      cerrar(); // Cerrar modal después del login
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al iniciar sesión",
        text: error.message || "Ocurrió un problema.",
        confirmButtonColor: "#d33",
      });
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
