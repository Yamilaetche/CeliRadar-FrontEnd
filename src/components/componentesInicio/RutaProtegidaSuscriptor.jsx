import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RutaProtegidaSuscriptor({ children }) {
  const { usuario } = useAuth();

  if (!usuario) return <Navigate to="/iniciar-sesion" />;

  if (usuario.es_suscriptor !== 1)
    return <Navigate to="/suscribirse" />;

  return children;
}
