import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import historiaClinicaService from "../../services/historiaClinicaService";
import medicoService from "../../services/medicoService";
import pacienteService from "../../services/pacienteService";

const ROLES_CONSULTA = ["ADMIN", "MEDICO", "PACIENTE"];
const ROLES_CREACION = ["ADMIN", "MEDICO", "RECEPCIONISTA"];

function formatearFecha(fecha) {
    const valor = new Date(fecha);
    if (Number.isNaN(valor.getTime())) return "Fecha no disponible";

    return new Intl.DateTimeFormat("es-CO", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    }).format(valor);
}

function nombrePaciente(paciente) {
    const usuario = paciente?.usuario;
    const nombre = [usuario?.nombres, usuario?.apellidos].filter(Boolean).join(" ").trim();
    return nombre || (paciente?.documento ? `Documento ${paciente.documento}` : "Paciente");
}

function Historias() {
    const { usuario } = useAuth();
    const rol = usuario?.rol;
    const puedeConsultar = ROLES_CONSULTA.includes(rol);
    const puedeCrear = ROLES_CREACION.includes(rol);
    const [historias, setHistorias] = useState([]);
    const [cargando, setCargando] = useState(puedeConsultar);
    const [error, setError] = useState("");
    const [intentoHistorias, setIntentoHistorias] = useState(0);
    const [pacientes, setPacientes] = useState([]);
    const [cargandoPacientes, setCargandoPacientes] = useState(puedeCrear);
    const [errorPacientes, setErrorPacientes] = useState("");
    const [intentoPacientes, setIntentoPacientes] = useState(0);
    const [formulario, setFormulario] = useState({ pacienteId: "", resumen: "" });
    const [guardando, setGuardando] = useState(false);
    const [errorFormulario, setErrorFormulario] = useState("");
    const [mensajeExito, setMensajeExito] = useState("");

    useEffect(() => {
        if (!puedeConsultar) return undefined;

        let activo = true;

        historiaClinicaService.getHistorias()
            .then((data) => {
                if (!Array.isArray(data)) {
                    throw new Error("La respuesta de historias clínicas no tiene el formato esperado.");
                }
                if (activo) setHistorias(data);
            })
            .catch((requestError) => {
                if (!activo) return;
                setError(
                    requestError.response?.data?.message
                    || (requestError instanceof Error && requestError.message.includes("formato")
                        ? requestError.message
                        : "No fue posible cargar las historias clínicas. Comprueba tu conexión e intenta de nuevo.")
                );
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [puedeConsultar, intentoHistorias]);

    useEffect(() => {
        if (!puedeCrear) return undefined;

        let activo = true;
        const consulta = rol === "MEDICO"
            ? medicoService.getMisPacientes()
            : pacienteService.getPacientes();

        consulta
            .then((data) => {
                if (!Array.isArray(data)) {
                    throw new Error("La respuesta de pacientes no tiene el formato esperado.");
                }
                if (activo) setPacientes(data);
            })
            .catch((requestError) => {
                if (!activo) return;
                setErrorPacientes(
                    requestError.response?.data?.message
                    || (requestError instanceof Error && requestError.message.includes("formato")
                        ? requestError.message
                        : "No fue posible cargar los pacientes.")
                );
            })
            .finally(() => {
                if (activo) setCargandoPacientes(false);
            });

        return () => {
            activo = false;
        };
    }, [puedeCrear, rol, intentoPacientes]);

    const guardarHistoria = async (event) => {
        event.preventDefault();
        setGuardando(true);
        setErrorFormulario("");
        setMensajeExito("");

        try {
            await historiaClinicaService.crearHistoria({
                pacienteId: formulario.pacienteId,
                resumen: formulario.resumen.trim()
            });
            setFormulario({ pacienteId: "", resumen: "" });
            setMensajeExito("La historia clínica se creó correctamente.");

            if (puedeConsultar) {
                setError("");
                setCargando(true);
                setIntentoHistorias((actual) => actual + 1);
            }
        } catch (requestError) {
            setErrorFormulario(
                requestError.response?.data?.message
                || "No fue posible crear la historia clínica. Comprueba los datos e intenta de nuevo."
            );
        } finally {
            setGuardando(false);
        }
    };

    if (!puedeConsultar && !puedeCrear) {
        return (
            <section className="section-placeholder" role="alert">
                <p className="section-placeholder__eyebrow">Acceso restringido</p>
                <h1 className="section-placeholder__title">Historias clínicas</h1>
                <p className="section-placeholder__description">
                    Tu rol no tiene permiso para consultar historias clínicas.
                </p>
            </section>
        );
    }

    return (
        <section className="clinical-records" aria-labelledby="clinical-records-title">
            <header className="clinical-records__header">
                <div>
                    <p className="dashboard__eyebrow">Información clínica</p>
                    <h1 id="clinical-records-title" className="dashboard__title">
                        {rol === "PACIENTE"
                            ? "Mi historia clínica"
                            : rol === "RECEPCIONISTA"
                                ? "Crear historia clínica"
                                : "Historias clínicas"}
                    </h1>
                    <p className="dashboard__subtitle">
                        {rol === "MEDICO"
                            ? "Solo se muestran historias de pacientes asignados a tu atención."
                            : rol === "PACIENTE"
                                ? "Consulta el resumen de tu historia clínica."
                                : rol === "RECEPCIONISTA"
                                    ? "Registra una historia clínica para un paciente."
                                    : "Consulta y crea historias clínicas de los pacientes registrados."}
                    </p>
                </div>
                {puedeConsultar && !cargando && !error && (
                    <span className="dashboard__count">
                        {historias.length} {historias.length === 1 ? "historia" : "historias"}
                    </span>
                )}
            </header>

            {mensajeExito && (
                <p className="patients-feedback patients-feedback--success" role="status">
                    {mensajeExito}
                </p>
            )}

            {puedeCrear && (
                <form className="patient-form clinical-record-form" onSubmit={guardarHistoria}>
                    <div className="patient-form__heading">
                        <div>
                            <p className="dashboard__eyebrow">Nuevo registro</p>
                            <h2 className="dashboard__section-title">Crear historia clínica</h2>
                        </div>
                        {rol === "RECEPCIONISTA" && (
                            <p className="patient-form__note">
                                Esta función permite crear registros; la consulta de historias no está habilitada para este rol.
                            </p>
                        )}
                    </div>

                    <div className="patient-form__fields">
                        <label className="patient-form__field" htmlFor="historia-paciente">
                            Paciente
                            <select
                                id="historia-paciente"
                                name="pacienteId"
                                required
                                value={formulario.pacienteId}
                                onChange={(event) => setFormulario((actual) => ({
                                    ...actual,
                                    pacienteId: event.target.value
                                }))}
                                disabled={cargandoPacientes || pacientes.length === 0}
                            >
                                <option value="">Selecciona un paciente</option>
                                {pacientes.map((paciente) => (
                                    <option key={paciente.documento} value={paciente.documento}>
                                        {nombrePaciente(paciente)} — {paciente.documento}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="patient-form__field clinical-record-form__summary" htmlFor="historia-resumen">
                            Resumen clínico
                            <textarea
                                id="historia-resumen"
                                name="resumen"
                                required
                                rows={6}
                                value={formulario.resumen}
                                onChange={(event) => setFormulario((actual) => ({
                                    ...actual,
                                    resumen: event.target.value
                                }))}
                            />
                        </label>
                    </div>

                    {cargandoPacientes && (
                        <p className="patient-form__note">Cargando pacientes...</p>
                    )}
                    {!cargandoPacientes && errorPacientes && (
                        <div className="patients-feedback patients-feedback--error" role="alert">
                            <p>{errorPacientes}</p>
                            <button
                                type="button"
                                className="patients-retry"
                                onClick={() => {
                                    setErrorPacientes("");
                                    setCargandoPacientes(true);
                                    setIntentoPacientes((actual) => actual + 1);
                                }}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}
                    {!cargandoPacientes && !errorPacientes && pacientes.length === 0 && (
                        <p className="patient-form__note">
                            {rol === "MEDICO"
                                ? "No tienes pacientes asignados activos."
                                : "No hay pacientes disponibles para registrar."}
                        </p>
                    )}
                    {errorFormulario && (
                        <p className="patients-feedback patients-feedback--error" role="alert">
                            {errorFormulario}
                        </p>
                    )}
                    <div className="patient-form__actions">
                        <button
                            type="submit"
                            className="patients-add-button"
                            disabled={guardando || cargandoPacientes || pacientes.length === 0}
                        >
                            {guardando ? "Guardando..." : "Crear historia clínica"}
                        </button>
                    </div>
                </form>
            )}

            {puedeConsultar && (
                <div className="clinical-records__list" aria-live="polite">
                    {cargando && <p className="appointment-list__message">Cargando historias clínicas...</p>}
                    {!cargando && error && (
                        <div className="appointment-list__message appointment-list__message--error" role="alert">
                            <p>{error}</p>
                            <button
                                type="button"
                                className="patients-retry"
                                onClick={() => {
                                    setError("");
                                    setCargando(true);
                                    setIntentoHistorias((actual) => actual + 1);
                                }}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}
                    {!cargando && !error && historias.length === 0 && (
                        <p className="appointment-list__message">
                            Aún no hay una historia clínica disponible para mostrar.
                        </p>
                    )}
                    {!cargando && !error && historias.length > 0 && historias.map((historia) => (
                        <article className="clinical-record-card" key={historia.id}>
                            <header className="clinical-record-card__header">
                                <div>
                                    <h2>{nombrePaciente(historia.paciente)}</h2>
                                    {historia.paciente?.documento && (
                                        <p>Documento: {historia.paciente.documento}</p>
                                    )}
                                </div>
                                <time dateTime={historia.fechaCreacion}>
                                    {formatearFecha(historia.fechaCreacion)}
                                </time>
                            </header>
                            <div className="clinical-record-card__summary">
                                <h3>Resumen clínico</h3>
                                <p>{historia.resumen}</p>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Historias;
