/** Componente de barra de navegación que muestra el nombre de la aplicación y la información del usuario autenticado. */

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import MedicalBrand from "../ui/MedicalBrand";

function Navbar() {
    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    const cerrarSesion = () => {
        logout();
        navigate("/");
    };

    return (
        <header className="app-header">
            <MedicalBrand />

            <div className="app-header__account">
                <div className="hidden text-right sm:block">
                    <p className="app-header__name">{usuario?.nombres || "Usuario"}</p>
                    <small className="app-header__role">{usuario?.rol || "Rol"}</small>
                </div>
                <div className="app-header__avatar" aria-hidden="true">
                    {usuario?.nombres?.charAt(0) || "U"}
                </div>
                <button type="button" onClick={cerrarSesion} className="app-header__logout">Salir</button>
            </div>
        </header>
    );
}

export default Navbar;