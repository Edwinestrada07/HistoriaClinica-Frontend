import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import citaService from "../../services/citaService";
import { useAuth } from "../../hooks/useAuth";

const ACCESOS_RAPIDOS = {
    ADMIN: [
        { to: "/pacientes", title: "Directorio de pacientes", description: "Consulta perfiles registrados" },
        { to: "/citas", title: "Agenda de citas", description: "Revisa la programación" }
    ],
    RECEPCIONISTA: [
        { to: "/pacientes", title: "Directorio de pacientes", description: "Consulta perfiles registrados" },
        { to: "/citas", title: "Agenda de citas", description: "Gestiona la atención" }
    ],
    MEDICO: [
        { to: "/pacientes", title: "Mis pacientes", description: "Consulta tus pacientes asignados" },
        { to: "/citas", title: "Mi agenda", description: "Revisa tus próximas citas" }
    ],
    PACIENTE: [
        { to: "/citas", title: "Mis citas", description: "Consulta o agenda una atención" }
    ],
    ENFERMERO: [
        { to: "/pacientes", title: "Pacientes", description: "Consulta el directorio" }
    ]
};

function Dashboard() {
    const { usuario } = useAuth();
    const puedeConsultarAgenda = ["ADMIN", "MEDICO", "RECEPCIONISTA", "PACIENTE"].includes(usuario?.rol);
    const [citas, setCitas] = useState([]);
    const [cargando, setCargando] = useState(puedeConsultarAgenda);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!puedeConsultarAgenda) return undefined;

        let activo = true;

        const consulta = usuario?.rol === "PACIENTE"
            ? citaService.getPorPaciente(usuario.documento)
            : citaService.getProximas();

        consulta
            .then((data) => {
                if (activo) {
                    const ordenadas = Array.isArray(data)
                        ? data
                            .filter((cita) => (
                                new Date(cita.fechaHora) >= new Date()
                                && cita.estado !== "CANCELADA"
                            ))
                            .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora))
                        : [];
                    setCitas(ordenadas);
                }
            })
            .catch((requestError) => {
                if (activo) {
                    setError(requestError.response?.data?.message || "No pudimos cargar las próximas citas.");
                }
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => { activo = false; };
    }, [puedeConsultarAgenda, usuario?.documento, usuario?.rol]);

    const fechaActual = new Intl.DateTimeFormat("es-CO", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date());

    const accesosRapidos = ACCESOS_RAPIDOS[usuario?.rol] || [];
    const citasPendientes = citas.filter((cita) => cita.estado === "PENDIENTE").length;
    const citasConfirmadas = citas.filter((cita) => cita.estado === "CONFIRMADA").length;

    return (
        <div className="dashboard">
            <header className="dashboard__header">
                <div>
                    <p className="dashboard__date">{fechaActual}</p>
                    <h1 className="dashboard__title">Hola, {usuario?.nombres || "bienvenido"}</h1>
                    <p className="dashboard__subtitle">
                        {usuario?.rol === "MEDICO"
                            ? "Resumen de tu agenda y pacientes asignados."
                            : usuario?.rol === "PACIENTE"
                                ? "Consulta tus próximas atenciones y gestiona tus citas."
                                : "Resumen de actividad del centro médico."}
                    </p>
                </div>
                {puedeConsultarAgenda && (
                    <Link to="/citas" className="dashboard__action">
                        <span aria-hidden="true">+</span>
                        Ir a citas
                    </Link>
                )}
            </header>

            {puedeConsultarAgenda && !cargando && !error && (
                <section className="dashboard__overview" aria-label="Resumen de citas próximas">
                    <article className="dashboard__metric">
                        <span className="dashboard__metric-label">Próximas citas</span>
                        <strong className="dashboard__metric-value">{citas.length}</strong>
                        <span className="dashboard__metric-note">Atenciones por realizar</span>
                    </article>
                    <article className="dashboard__metric dashboard__metric--pending">
                        <span className="dashboard__metric-label">Pendientes</span>
                        <strong className="dashboard__metric-value">{citasPendientes}</strong>
                        <span className="dashboard__metric-note">Requieren confirmación</span>
                    </article>
                    <article className="dashboard__metric dashboard__metric--confirmed">
                        <span className="dashboard__metric-label">Confirmadas</span>
                        <strong className="dashboard__metric-value">{citasConfirmadas}</strong>
                        <span className="dashboard__metric-note">Atenciones programadas</span>
                    </article>
                </section>
            )}

            <section className="dashboard__section" aria-labelledby="upcoming-title">
                <div className="dashboard__section-header">
                    <div>
                        <p className="dashboard__eyebrow">Agenda</p>
                        <h2 id="upcoming-title" className="dashboard__section-title">Próximas citas</h2>
                    </div>
                    {puedeConsultarAgenda && !cargando && !error && (
                        <span className="dashboard__count">
                            {citas.length} {citas.length === 1 ? "cita" : "citas"}
                        </span>
                    )}
                </div>

                <div className="appointment-list" aria-live="polite">
                    {!puedeConsultarAgenda && (
                        <p className="appointment-list__message">
                            La agenda no está disponible para este perfil.
                        </p>
                    )}
                    {puedeConsultarAgenda && cargando && <p className="appointment-list__message">Cargando citas...</p>}
                    {puedeConsultarAgenda && !cargando && error && <p role="alert" className="appointment-list__message appointment-list__message--error">{error}</p>}
                    {puedeConsultarAgenda && !cargando && !error && citas.length === 0 && (
                        <div className="appointment-list__message">
                            <p>No hay citas próximas para mostrar.</p>
                            <Link to="/citas" className="appointment-list__empty-link">Consultar citas</Link>
                        </div>
                    )}
                    {puedeConsultarAgenda && !cargando && !error && citas.length > 0 && (
                        <ul className="divide-y divide-[#edf2ee]">
                            {citas.slice(0, 5).map((cita) => {
                                const fechaCita = new Date(cita.fechaHora);
                                const dia = new Intl.DateTimeFormat("es-CO", { day: "2-digit" }).format(fechaCita);
                                const mes = new Intl.DateTimeFormat("es-CO", { month: "short" }).format(fechaCita).replace(".", "");
                                const hora = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" }).format(fechaCita);

                                return (
                                    <li key={cita.id} className="appointment-list__item">
                                        <div className="appointment-list__date" aria-label={hora}>
                                            <span className="appointment-list__day">{dia}</span>
                                            <span className="appointment-list__month">{mes}</span>
                                        </div>
                                        <div className="appointment-list__details">
                                            <p className="appointment-list__reason">{cita.motivo || "Cita médica"}</p>
                                            <p className="appointment-list__time">{hora}</p>
                                        </div>
                                        <span className="appointment-list__status">
                                            {cita.estado === "CONFIRMADA"
                                                ? "Confirmada"
                                                : cita.estado === "PENDIENTE"
                                                    ? "Pendiente"
                                                    : cita.estado || "Pendiente"}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </section>

            {accesosRapidos.length > 0 && (
                <section className="dashboard__section" aria-labelledby="shortcuts-title">
                    <div className="dashboard__section-header">
                        <div>
                            <p className="dashboard__eyebrow">Acceso directo</p>
                            <h2 id="shortcuts-title" className="dashboard__section-title">¿Qué necesitas hacer?</h2>
                        </div>
                    </div>
                    <div className="dashboard__shortcuts">
                        {accesosRapidos.map((acceso) => (
                            <Link key={acceso.to} to={acceso.to} className="dashboard__shortcut">
                                <span>
                                    <strong>{acceso.title}</strong>
                                    <small>{acceso.description}</small>
                                </span>
                                <span className="dashboard__shortcut-arrow" aria-hidden="true">→</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

export default Dashboard;