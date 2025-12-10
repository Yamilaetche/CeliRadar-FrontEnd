import { useState } from "react";
import Swal from "sweetalert2";
import { useAuth } from "../context/AuthContext";

export default function Registrarse({ cerrar }) {
  const { registrarse } = useAuth();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();

    // --- Validaciones ---
    if (!nombre.trim() || !email.trim() || !password.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campos incompletos",
        text: "Por favor completá todos los campos.",
      });
      return;
    }

    // nombre mínimo
    if (nombre.length < 3) {
      Swal.fire({
        icon: "error",
        title: "Nombre demasiado corto",
        text: "Tu nombre debe tener al menos 3 caracteres.",
      });
      return;
    }

    // validación básica de email
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: "error",
        title: "Email inválido",
        text: "Ingresá un correo electrónico válido.",
      });
      return;
    }

    // contraseña mínima
    if (password.length < 6) {
      Swal.fire({
        icon: "error",
        title: "Contraseña insegura",
        text: "Debe tener al menos 6 caracteres.",
      });
      return;
    }

    setLoading(true);

    try {
      await registrarse(nombre, email, password);

      Swal.fire({
        icon: "success",
        title: "Registro exitoso",
        text: "Tu cuenta fue creada. Ahora puedes iniciar sesión.",
        timer: 1800,
        showConfirmButton: false,
      });

      cerrar();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al registrarse",
        text: error.message || "Ocurrió un problema.",
      });
    } finally {
      setLoading(false);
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
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Contraseña</label>
        <input
          type="password"
          autoComplete="new-password"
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

