/** Componente de inicio de sesión que permite a los usuarios autenticarse en la aplicación.
    Utiliza el servicio de autenticación para enviar las credenciales al backend y manejar la respuesta.
    - useState: Hook de React que permite manejar el estado de los campos de correo y contraseña.
*/

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService

from "../../services/authService";

import { useAuth }
from "../../hooks/useAuth";

import Swal from "sweetalert2";

function Login() {

    const navigate = useNavigate();
    const { login } = useAuth();
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");

    const iniciarSesion = async (e) => {

        e.preventDefault();

        try {
            const data =
                await authService.login({
                    correo,
                    password
                });

            login(data);

            Swal.fire({
                icon: "success",
                title: "Bienvenido"
            });

            navigate("/dashboard");
        }

        catch (error) {
            Swal.fire({
                icon: "error",
                title: "Credenciales incorrectas"
            });
        }
    };

    return (
        <div
            className="
            min-h-screen
            flex
            items-center
            justify-center
            bg-slate-100"
        >

            <form
                onSubmit={iniciarSesion}
                className="
                bg-white
                p-10
                rounded-lg
                shadow-lg
                w-96"

            >

                <h2
                    className="
                    text-3xl
                    font-bold
                    mb-6"
                >

                    Iniciar Sesión

                </h2>

                <input

                    className="
                    border
                    p-3
                    w-full
                    mb-4"

                    placeholder="Correo"

                    value={correo}

                    onChange={(e)=>
                        setCorreo(e.target.value)
                    }

                />

                <input

                    type="password"

                    className="
                    border
                    p-3
                    w-full
                    mb-6"

                    placeholder="Contraseña"

                    value={password}

                    onChange={(e)=>
                        setPassword(e.target.value)
                    }

                />

                <button

                    className="
                    w-full
                    bg-blue-700
                    text-white
                    p-3
                    rounded"

                >

                    Ingresar a la aplicación

                </button>

            </form>

        </div>

    );

}

export default Login;