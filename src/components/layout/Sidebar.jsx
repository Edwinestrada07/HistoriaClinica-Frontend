/** Componente de barra lateral que muestra el menú de navegación basado en el rol del usuario autenticado. */

import { NavLink } from "react-router-dom";
import { menuPorRol } from "../../utils/menu";
import { useAuth } from "../../hooks/useAuth";

function Sidebar() {
    const { usuario } = useAuth();
    const menu = menuPorRol[usuario?.rol] || menuPorRol.ADMIN;

    return (
        <aside className="app-sidebar" aria-label="Navegación principal">
            <p className="app-sidebar__heading">Menú principal</p>
            <ul className="app-sidebar__list">
                {menu.map((item) => (
                    <li key={item.ruta}>
                        <NavLink
                            to={item.ruta}
                            className={({ isActive }) =>
                                `app-sidebar__link${isActive ? " app-sidebar__link--active" : ""}`
                            }
                        >
                            <span className="app-sidebar__marker" aria-hidden="true" />
                            <span>{item.nombre}</span>
                        </NavLink>
                    </li>
                ))}
            </ul>
        </aside>
    );
}

export default Sidebar;