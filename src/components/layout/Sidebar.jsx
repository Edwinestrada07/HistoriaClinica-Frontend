/** Componente de barra lateral que muestra el menú de navegación basado en el rol del usuario autenticado. */

import { NavLink } from "react-router-dom";
import { menuPorRol } from "../../utils/menu";
import { useAuth } from "../../hooks/useAuth";

function Sidebar() {
    const { usuario } = useAuth();
    const menu = menuPorRol[usuario?.rol] || menuPorRol.ADMIN;

    return (
        <aside className="min-h-full w-64 bg-slate-900 text-white">
            <div className="border-b border-slate-800 px-4 py-4">
                <h2 className="text-lg font-semibold">Menú principal</h2>
            </div>

            <ul className="space-y-2 p-4">
                {menu.map((item) => (
                    <li key={item.ruta}>
                        <NavLink
                            to={item.ruta}
                            className={({ isActive }) =>
                                `block rounded-lg px-3 py-2 transition ${
                                    isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                }`
                            }
                        >
                            {item.nombre}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </aside>
    );
}

export default Sidebar;