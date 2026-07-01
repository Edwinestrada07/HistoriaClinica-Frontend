/** Componente para realizar las peticiones a la API del backend, utilizando Axios y configurando 
    la URL base y los encabezados necesarios. Cada vez que React haga una petición: api.get("/usuarios")
    automáticamente enviará: Authorization: Bearer eyJhbGc... No tendrás que agregar el token manualmente.
**/

import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
    message: "Token agregado a la solicitud"
});

export default api;