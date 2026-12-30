import { useState } from "react";
import AuthContext from "./authContextValue";

function leerUsuarioGuardado() {
    const token = localStorage.getItem("token");
    const usuarioGuardado = localStorage.getItem("usuario");

    if (!token || !usuarioGuardado) {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        return null;
    }

    try {
        const usuario = JSON.parse(usuarioGuardado);
        if (
            !usuario
            || typeof usuario !== "object"
            || Array.isArray(usuario)
            || !usuario.documento
            || !usuario.rol
        ) {
            throw new Error("Los datos de sesión guardados no tienen el formato esperado.");
        }

        return usuario;
    } catch (error) {
        console.error("No se pudo restaurar la sesión guardada.", error);
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        return null;
    }
}

export function AuthProvider({ children }) {

    const [usuario, setUsuario] = useState(leerUsuarioGuardado);

    const login = (data) => {

        localStorage.setItem(
            "token",
            data.token
        );

        localStorage.setItem(
            "usuario",
            JSON.stringify(data.usuario)
        );

        setUsuario(data.usuario);

    };

    const logout = () => {

        localStorage.removeItem("token");

        localStorage.removeItem("usuario");

        setUsuario(null);

    };

    return (

        <AuthContext.Provider
            value={{
                usuario,
                login,
                logout
            }}
        >

            {children}

        </AuthContext.Provider>

    );

}