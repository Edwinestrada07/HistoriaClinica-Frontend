/** Componente de inicio de sesión que permite a los usuarios autenticarse en la aplicación.
    Utiliza el servicio de autenticación para enviar las credenciales al backend y manejar la respuesta.
    - useState: Hook de React que permite manejar el estado de los campos de correo y contraseña.
*/

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import authService from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";
import Swal from "sweetalert2";
import MedicalBrand from "../../components/ui/MedicalBrand";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [enviando, setEnviando] = useState(false);

    const iniciarSesion = async (e) => {
        e.preventDefault();
        setEnviando(true);

        try {
            const data = await authService.login({ correo, password });
            login(data);
            navigate("/dashboard");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "No pudimos iniciar sesión",
                text: error.response?.data?.message || "Verifica tu correo y contraseña e intenta de nuevo."
            });
        } finally {
            setEnviando(false);
        }
    };

    return (
        <main className="auth-page">
            <aside className="auth-aside">
                <MedicalBrand />
                <div className="auth-aside__content">
                    <p className="auth-aside__eyebrow">Tu espacio de atención</p>
                    <h1 className="auth-aside__title">Tu salud, más cerca.</h1>
                    <p className="auth-aside__description">
                        Consulta tus citas y mantén tu información de atención organizada en un solo lugar.
                    </p>
                </div>
                <p className="auth-aside__note">Atención clara, cercana y organizada.</p>
            </aside>
            <section className="auth-panel">
                <form onSubmit={iniciarSesion} className="auth-card">
                    <p className="auth-card__eyebrow">Portal de atención</p>
                    <h2 className="auth-card__title">Bienvenido de nuevo</h2>
                    <p className="auth-card__description">Ingresa para consultar y organizar tus citas.</p>

                    <label className="auth-field mt-7" htmlFor="correo">
                        Correo electrónico
                        <input id="correo" type="email" autoComplete="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@correo.com" />
                    </label>

                    <label className="auth-field mt-5" htmlFor="password">
                        Contraseña
                        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Ingresa tu contraseña" />
                    </label>

                    <button type="submit" disabled={enviando} className="auth-submit mt-6">
                        {enviando ? "Ingresando..." : "Ingresar"}
                    </button>
                    <p className="auth-card__footer">¿No tienes una cuenta? <Link to="/signup">Crear cuenta</Link></p>
                </form>
            </section>
        </main>
    );
}

export default Login;