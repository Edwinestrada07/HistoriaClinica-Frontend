/** Servicio para gestionar la autenticación de usuarios. Proporciona funciones para iniciar sesión 
    y manejar las credenciales del usuario, interactuando con la API del backend a través del 
    componente api.js.
**/

import api from "./api";

const login = async (credenciales) => {

    const response = await api.post(
        "/auth/login",
        credenciales
    );

    return response.data;

};

const register = async (datosUsuario) => {
    const response = await api.post("/auth/register", datosUsuario);
    return response.data;
};

const authService = {
    login,
    register
};

export default authService;