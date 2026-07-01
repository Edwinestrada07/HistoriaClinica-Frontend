/** Componente de contexto de autenticación que proporciona información sobre el usuario autenticado
    y funciones para iniciar y cerrar sesión. Utiliza el almacenamiento local para mantener el estado 
    de autenticación entre sesiones.
    - createContext: Crea un contexto de autenticación que puede ser utilizado por otros componentes para acceder
      a la información del usuario y las funciones de autenticación.
    - useState: Permite manejar el estado del usuario autenticado y el estado de carga.
    - useEffect: Se utiliza para verificar si hay un token y un usuario guardado en el almacenamiento local.
**/

import { createContext, useEffect, useState } from "react";

export const AuthContext = createContext();

export function AuthProvider({ children }) {

    const [usuario, setUsuario] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const token = localStorage.getItem("token");

        const usuarioGuardado =
            localStorage.getItem("usuario");

        if (token && usuarioGuardado) {

            setUsuario(
                JSON.parse(usuarioGuardado)
            );

        }

        setLoading(false);

    }, []);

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
                logout,
                loading
            }}
        >

            {children}

        </AuthContext.Provider>

    );

}