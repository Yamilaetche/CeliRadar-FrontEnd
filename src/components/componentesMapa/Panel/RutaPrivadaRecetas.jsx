import { Navigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";



export default function RutaPrivadaRecetas({ children }) {
  const { usuario } = useAuth();

  if (!usuario) {
    alert("Debes iniciar sesión o suscribirte para acceder");
    return <Navigate to="/" />;
  }

  return children;
}
