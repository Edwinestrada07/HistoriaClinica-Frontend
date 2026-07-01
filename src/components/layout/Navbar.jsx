/** Componente de barra de navegación que muestra el nombre de la aplicación y la información del usuario autenticado. */

import { useAuth } from "../../hooks/useAuth";

function Navbar() {
    const { usuario } = useAuth();

    return (
        <header className="flex h-16 items-center justify-between bg-blue-700 px-6 text-white shadow">
            <h1 className="text-xl font-bold">Historia Clínica Electrónica</h1>

            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-bold text-blue-700">
                    {usuario?.nombres?.charAt(0) || "U"}
                </div>

                <div>
                    <p className="text-sm font-semibold">{usuario?.nombres || "Usuario"}</p>
                    <small className="text-blue-100">{usuario?.rol || "Rol"}</small>
                </div>
            </div>
        </header>
    );
}

export default Navbar;