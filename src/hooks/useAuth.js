/** Componente de hook personalizado para acceder al contexto de autenticación. Permite a los 
    componentes hijos obtener información sobre el usuario autenticado y las funciones de autenticación.
    - useContext: Hook de React que permite acceder al contexto de autenticación.
    - AuthContext: Contexto de autenticación que proporciona información sobre el usuario y las funciones
      de autenticación.
**/

import { useContext } from "react";

import AuthContext from "../context/authContextValue";

export function useAuth() {

    return useContext(AuthContext);

}