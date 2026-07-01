/** Ruta privada que protege las páginas que requieren autenticación. */

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function PrivateRoute() {
    const { usuario, loading } = useAuth();

    if (loading) {
        return <div className="flex min-h-screen items-center justify-center">Cargando...</div>;
    }

    if (!usuario) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default PrivateRoute;