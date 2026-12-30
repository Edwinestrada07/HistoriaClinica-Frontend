import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import authService from "../../services/authService";
import MedicalBrand from "../../components/ui/MedicalBrand";

function Signup() {
    const navigate = useNavigate();
    const [datos, setDatos] = useState({
        documento: "",
        nombres: "",
        apellidos: "",
        correo: "",
        password: ""
    });
    const [enviando, setEnviando] = useState(false);

    const actualizarCampo = (event) => {
        setDatos((actuales) => ({ ...actuales, [event.target.name]: event.target.value }));
    };

    const registrar = async (event) => {
        event.preventDefault();
        setEnviando(true);

        try {
            await authService.register({ ...datos, rol: "PACIENTE" });
            await Swal.fire({
                icon: "success",
                title: "Cuenta creada",
                text: "Ya puedes ingresar a tu espacio de atención."
            });
            navigate("/");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "No pudimos crear tu cuenta",
                text: error.response?.data?.message || "Revisa tus datos e intenta de nuevo."
            });
        } finally {
            setEnviando(false);
        }
    };

    return (
        <main className="auth-page">
            <aside className="auth-aside">
                <Link to="/" aria-label="Volver al inicio" className="w-fit text-inherit no-underline">
                    <MedicalBrand />
                </Link>
                <div className="auth-aside__content">
                    <p className="auth-aside__eyebrow">Registro de paciente</p>
                    <h1 className="auth-aside__title">Empieza por aquí.</h1>
                    <p className="auth-aside__description">
                        Crea tu cuenta para acceder a tu espacio de atención y gestionar tus citas.
                    </p>
                </div>
                <p className="auth-aside__note">Registro disponible para pacientes.</p>
            </aside>
            <section className="auth-panel">
                <form onSubmit={registrar} className="auth-card auth-card--wide">
                    <p className="auth-card__eyebrow">Datos personales</p>
                    <h2 className="auth-card__title">Crear cuenta</h2>
                    <p className="auth-card__description">Completa tus datos para acceder al portal.</p>

                    <div className="mt-7 grid gap-4 sm:grid-cols-2">
                        <FormField label="Documento" name="documento" value={datos.documento} onChange={actualizarCampo} autoComplete="off" inputMode="numeric" />
                        <FormField label="Correo electrónico" name="correo" type="email" value={datos.correo} onChange={actualizarCampo} autoComplete="email" />
                        <FormField label="Nombres" name="nombres" value={datos.nombres} onChange={actualizarCampo} autoComplete="given-name" />
                        <FormField label="Apellidos" name="apellidos" value={datos.apellidos} onChange={actualizarCampo} autoComplete="family-name" />
                        <div className="sm:col-span-2">
                            <FormField label="Contraseña" name="password" type="password" value={datos.password} onChange={actualizarCampo} autoComplete="new-password" />
                        </div>
                    </div>

                    <p className="mt-4 text-xs text-slate-500">El registro crea una cuenta con perfil de paciente.</p>
                    <button type="submit" disabled={enviando} className="auth-submit mt-5">
                        {enviando ? "Creando cuenta..." : "Crear cuenta"}
                    </button>
                    <p className="auth-card__footer">¿Ya tienes cuenta? <Link to="/">Iniciar sesión</Link></p>
                </form>
            </section>
        </main>
    );
}

function FormField({ label, name, type = "text", value, onChange, autoComplete, inputMode }) {
    return (
        <label className="auth-field" htmlFor={name}>
            {label}
            <input id={name} name={name} type={type} autoComplete={autoComplete} inputMode={inputMode} required value={value} onChange={onChange} />
        </label>
    );
}

export default Signup;