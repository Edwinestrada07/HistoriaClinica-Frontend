import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import citaService from "../../services/citaService";
import medicoService from "../../services/medicoService";

const ROLES_AGENDA = ["ADMIN", "RECEPCIONISTA", "MEDICO", "PACIENTE"];
const ROLES_GESTION = ["ADMIN", "RECEPCIONISTA"];

const FORMULARIO_VACIO = {
    pacienteId: "",
    medicoId: "",
    fechaHora: "",
    motivo: "",
    observaciones: ""
};

const ESTADOS_CITA = {
    PENDIENTE: "Pendiente",
    CONFIRMADA: "Confirmada",
    ATENDIDA: "Atendida",
    CANCELADA: "Cancelada",
    NO_ASISTIO: "No asistió"
};

const CLASE_ESTADO = {
    PENDIENTE: "appointment-status--pending",
    CONFIRMADA: "appointment-status--confirmed",
    ATENDIDA: "appointment-status--completed",
    CANCELADA: "appointment-status--cancelled",
    NO_ASISTIO: "appointment-status--cancelled"
};

function nombreDe(relacion) {
    const usuario = relacion?.usuario;
    const nombre = [usuario?.nombres, usuario?.apellidos].filter(Boolean).join(" ").trim();
    return nombre || (relacion?.documento ? `Documento ${relacion.documento}` : "No disponible");
}

function Citas() {
    const { usuario } = useAuth();
    const rol = usuario?.rol;
    const puedeConsultar = ROLES_AGENDA.includes(rol);
    const puedeGestionar = ROLES_GESTION.includes(rol);
    const puedeAgendar = puedeGestionar || rol === "PACIENTE";
    const esPaciente = rol === "PACIENTE";

    const [citas, setCitas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [intento, setIntento] = useState(0);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
    const [errorFormulario, setErrorFormulario] = useState("");
    const [mensajeExito, setMensajeExito] = useState("");

    const [medicos, setMedicos] = useState([]);
    const [cargandoOpciones, setCargandoOpciones] = useState(false);
    const [errorOpciones, setErrorOpciones] = useState("");
    const [intentoOpciones, setIntentoOpciones] = useState(0);
    const [pacientesAsignados, setPacientesAsignados] = useState([]);
    const [cargandoAsignados, setCargandoAsignados] = useState(false);
    const [errorAsignados, setErrorAsignados] = useState("");

    useEffect(() => {
        if (!puedeConsultar) return undefined;

        let activo = true;
        let consulta;

        if (rol === "PACIENTE") {
            consulta = citaService.getPorPaciente(usuario.documento);
        } else if (rol === "MEDICO") {
            consulta = citaService.getPorMedico(usuario.documento);
        } else {
            consulta = citaService.getTodas();
        }

        consulta
            .then((data) => {
                if (!Array.isArray(data)) {
                    throw new Error("La respuesta de citas no tiene el formato esperado.");
                }
                if (activo) setCitas(data);
            })
            .catch((requestError) => {
                if (!activo) return;
                setError(
                    requestError.response?.data?.message
                    || (requestError instanceof Error && requestError.message.includes("formato")
                        ? requestError.message
                        : "No fue posible cargar las citas. Comprueba tu conexión e intenta de nuevo.")
                );
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [puedeConsultar, rol, usuario?.documento, intento]);

    useEffect(() => {
        if (!mostrarFormulario) return undefined;

        let activo = true;
        const consulta = esPaciente
            ? medicoService.getAsignadosPaciente()
            : medicoService.getMedicos();

        consulta
            .then((data) => {
                if (!Array.isArray(data)) {
                    throw new Error("La respuesta de médicos no tiene el formato esperado.");
                }
                if (activo) setMedicos(data);
            })
            .catch((requestError) => {
                if (!activo) return;
                setErrorOpciones(
                    requestError.response?.data?.message
                    || (requestError instanceof Error && requestError.message.includes("formato")
                        ? requestError.message
                        : "No fue posible cargar los médicos.")
                );
            })
            .finally(() => {
                if (activo) setCargandoOpciones(false);
            });

        return () => {
            activo = false;
        };
    }, [mostrarFormulario, esPaciente, intentoOpciones]);

    useEffect(() => {
        if (!mostrarFormulario || !puedeGestionar || !formulario.medicoId) return undefined;

        let activo = true;
        medicoService.getPacientesAsignados(formulario.medicoId)
            .then((data) => {
                if (!Array.isArray(data)) {
                    throw new Error("La respuesta de pacientes asignados no tiene el formato esperado.");
                }
                if (activo) setPacientesAsignados(data);
            })
            .catch((requestError) => {
                if (!activo) return;
                setErrorAsignados(
                    requestError.response?.data?.message
                    || (requestError instanceof Error && requestError.message.includes("formato")
                        ? requestError.message
                        : "No fue posible cargar los pacientes asignados a este médico.")
                );
            })
            .finally(() => {
                if (activo) setCargandoAsignados(false);
            });

        return () => {
            activo = false;
        };
    }, [mostrarFormulario, puedeGestionar, formulario.medicoId]);

    const abrirFormulario = () => {
        setFormulario(FORMULARIO_VACIO);
        setErrorFormulario("");
        setMensajeExito("");
        setErrorOpciones("");
        setErrorAsignados("");
        setPacientesAsignados([]);
        setCargandoAsignados(false);
        setCargandoOpciones(true);
        setMostrarFormulario(true);
    };

    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setFormulario(FORMULARIO_VACIO);
        setErrorFormulario("");
        setErrorOpciones("");
        setErrorAsignados("");
        setPacientesAsignados([]);
        setCargandoAsignados(false);
    };

    const actualizarCampo = (event) => {
        const { name, value } = event.target;
        setFormulario((actual) => ({
            ...actual,
            [name]: value,
            ...(name === "medicoId" ? { pacienteId: "" } : {})
        }));

        if (name === "medicoId") {
            setPacientesAsignados([]);
            setErrorAsignados("");
            setCargandoAsignados(Boolean(value));
        }
    };

    const guardarCita = async (event) => {
        event.preventDefault();
        setGuardando(true);
        setErrorFormulario("");
        setMensajeExito("");

        const fechaHora = new Date(formulario.fechaHora);
        if (Number.isNaN(fechaHora.getTime()) || fechaHora <= new Date()) {
            setErrorFormulario("Selecciona una fecha y hora futuras para la cita.");
            setGuardando(false);
            return;
        }

        const datos = {
            medicoId: formulario.medicoId,
            fechaHora: fechaHora.toISOString(),
            motivo: formulario.motivo.trim()
        };
        const observaciones = formulario.observaciones.trim();
        if (observaciones) datos.observaciones = observaciones;
        if (puedeGestionar) datos.pacienteId = formulario.pacienteId;

        try {
            await citaService.crear(datos);
            setFormulario(FORMULARIO_VACIO);
            setMostrarFormulario(false);
            setMensajeExito("La cita se registró correctamente.");
            setCargando(true);
            setIntento((actual) => actual + 1);
        } catch (requestError) {
            setErrorFormulario(
                requestError.response?.data?.message
                || "No fue posible registrar la cita. Revisa los datos e intenta de nuevo."
            );
        } finally {
            setGuardando(false);
        }
    };

    const fechaMinima = new Date();
    fechaMinima.setMinutes(fechaMinima.getMinutes() - fechaMinima.getTimezoneOffset());

    if (!puedeConsultar) {
        return (
            <section className="section-placeholder" role="alert">
                <p className="section-placeholder__eyebrow">Acceso restringido</p>
                <h1 className="section-placeholder__title">Agenda de citas</h1>
                <p className="section-placeholder__description">
                    Tu rol no tiene permiso para consultar esta agenda.
                </p>
            </section>
        );
    }

    return (
        <section className="appointments-page" aria-labelledby="appointments-title">
            <header className="patients-page__header">
                <div>
                    <p className="dashboard__eyebrow">Agenda médica</p>
                    <h1 id="appointments-title" className="dashboard__title">
                        {esPaciente ? "Mis citas" : rol === "MEDICO" ? "Mi agenda" : "Citas médicas"}
                    </h1>
                    <p className="dashboard__subtitle">
                        {esPaciente
                            ? "Consulta tus citas y agenda una nueva con un médico asignado."
                            : rol === "MEDICO"
                                ? "Consulta las citas asociadas a tu perfil médico."
                                : "Consulta la agenda y registra citas para pacientes asignados."}
                    </p>
                </div>
                <div className="patients-page__actions">
                    {!cargando && !error && (
                        <span className="dashboard__count">
                            {citas.length} {citas.length === 1 ? "cita" : "citas"}
                        </span>
                    )}
                    {puedeAgendar && (
                        <button
                            type="button"
                            className="patients-add-button"
                            aria-expanded={mostrarFormulario}
                            aria-controls="appointment-form"
                            onClick={mostrarFormulario ? cerrarFormulario : abrirFormulario}
                        >
                            {mostrarFormulario ? "Cerrar formulario" : "Agendar cita"}
                        </button>
                    )}
                </div>
            </header>

            {mensajeExito && (
                <p className="patients-feedback patients-feedback--success" role="status">
                    {mensajeExito}
                </p>
            )}

            {mostrarFormulario && (
                <form id="appointment-form" className="patient-form" onSubmit={guardarCita}>
                    <div className="patient-form__heading">
                        <div>
                            <p className="dashboard__eyebrow">Nueva cita</p>
                            <h2 className="dashboard__section-title">Datos de la consulta</h2>
                        </div>
                        {esPaciente && (
                            <p className="patient-form__note">
                                Solo puedes agendar con médicos asignados a tu perfil.
                            </p>
                        )}
                    </div>

                    {cargandoOpciones && <p className="appointment-list__message">Cargando opciones...</p>}
                    {!cargandoOpciones && errorOpciones && (
                        <div className="patients-feedback patients-feedback--error" role="alert">
                            <p>{errorOpciones}</p>
                            <button
                                type="button"
                                className="patients-row-action mt-2"
                                onClick={() => {
                                    setErrorOpciones("");
                                    setCargandoOpciones(true);
                                    setIntentoOpciones((actual) => actual + 1);
                                }}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}
                    {!cargandoOpciones && !errorOpciones && (
                        <>
                            <div className="appointment-form__fields">
                                <label className="patient-form__field" htmlFor="medico-cita">
                                    Médico
                                    <select
                                        id="medico-cita"
                                        name="medicoId"
                                        required
                                        value={formulario.medicoId}
                                        onChange={actualizarCampo}
                                    >
                                        <option value="">Seleccionar médico</option>
                                        {medicos.map((medico) => (
                                            <option key={medico.documento} value={medico.documento}>
                                                {nombreDe(medico)} · {medico.especialidad}
                                            </option>
                                        ))}
                                    </select>
                                    {!cargandoOpciones && medicos.length === 0 && (
                                        <span className="patient-form__note">
                                            {esPaciente
                                                ? "No hay médicos asignados a tu perfil."
                                                : "No hay médicos registrados para agendar citas."}
                                        </span>
                                    )}
                                </label>
                                {puedeGestionar && (
                                    <label className="patient-form__field" htmlFor="paciente-cita">
                                        Paciente asignado
                                        <select
                                            id="paciente-cita"
                                            name="pacienteId"
                                            required
                                            disabled={!formulario.medicoId || cargandoAsignados || Boolean(errorAsignados)}
                                            value={formulario.pacienteId}
                                            onChange={actualizarCampo}
                                        >
                                            <option value="">
                                                {!formulario.medicoId
                                                    ? "Selecciona primero un médico"
                                                    : cargandoAsignados
                                                        ? "Cargando pacientes asignados..."
                                                        : "Seleccionar paciente"}
                                            </option>
                                            {pacientesAsignados.map((paciente) => (
                                                <option key={paciente.documento} value={paciente.documento}>
                                                    {nombreDe(paciente)} · {paciente.documento}
                                                </option>
                                            ))}
                                        </select>
                                        {errorAsignados && (
                                            <span className="patient-form__error" role="alert">{errorAsignados}</span>
                                        )}
                                        {!cargandoAsignados && !errorAsignados && formulario.medicoId && pacientesAsignados.length === 0 && (
                                            <span className="patient-form__note">
                                                Este médico no tiene pacientes asignados.
                                            </span>
                                        )}
                                    </label>
                                )}
                                <label className="patient-form__field" htmlFor="fecha-hora-cita">
                                    Fecha y hora
                                    <input
                                        id="fecha-hora-cita"
                                        name="fechaHora"
                                        type="datetime-local"
                                        min={fechaMinima.toISOString().slice(0, 16)}
                                        required
                                        value={formulario.fechaHora}
                                        onChange={actualizarCampo}
                                    />
                                </label>
                                <label className="patient-form__field appointment-form__wide" htmlFor="motivo-cita">
                                    Motivo de consulta
                                    <textarea
                                        id="motivo-cita"
                                        name="motivo"
                                        rows="3"
                                        maxLength="2000"
                                        required
                                        value={formulario.motivo}
                                        onChange={actualizarCampo}
                                    />
                                </label>
                                <label className="patient-form__field appointment-form__wide" htmlFor="observaciones-cita">
                                    Observaciones <span>(opcional)</span>
                                    <textarea
                                        id="observaciones-cita"
                                        name="observaciones"
                                        rows="2"
                                        maxLength="2000"
                                        value={formulario.observaciones}
                                        onChange={actualizarCampo}
                                    />
                                </label>
                            </div>
                        </>
                    )}

                    {errorFormulario && (
                        <p className="patients-feedback patients-feedback--error" role="alert">
                            {errorFormulario}
                        </p>
                    )}

                    <div className="patient-form__actions">
                        <button type="button" className="patient-form__cancel" onClick={cerrarFormulario}>
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="patients-add-button"
                            disabled={guardando || cargandoOpciones || cargandoAsignados || Boolean(errorOpciones) || Boolean(errorAsignados)}
                        >
                            {guardando ? "Agendando..." : "Confirmar cita"}
                        </button>
                    </div>
                </form>
            )}

            <div className="patients-table-card appointments-table-card">
                {cargando && <p className="appointment-list__message">Cargando citas...</p>}
                {!cargando && error && (
                    <div className="appointment-list__message appointment-list__message--error" role="alert">
                        <p>{error}</p>
                        <button
                            type="button"
                            className="patients-row-action mt-2"
                            onClick={() => {
                                setError("");
                                setCargando(true);
                                setIntento((actual) => actual + 1);
                            }}
                        >
                            Reintentar
                        </button>
                    </div>
                )}
                {!cargando && !error && citas.length === 0 && (
                    <div className="appointment-list__message">
                        <p>No hay citas para mostrar.</p>
                        {puedeAgendar && (
                            <button type="button" className="appointment-list__empty-link" onClick={abrirFormulario}>
                                Agendar una cita
                            </button>
                        )}
                    </div>
                )}
                {!cargando && !error && citas.length > 0 && (
                    <div className="patients-table-scroll">
                        <table className="patients-table appointments-table">
                            <thead>
                                <tr>
                                    {puedeGestionar && <th scope="col">Paciente</th>}
                                    {esPaciente && <th scope="col">Médico</th>}
                                    {rol === "MEDICO" && <th scope="col">Paciente</th>}
                                    <th scope="col">Fecha y hora</th>
                                    <th scope="col">Motivo</th>
                                    <th scope="col">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {citas.map((cita) => (
                                    <tr key={cita.id}>
                                        {puedeGestionar && <td>{nombreDe(cita.paciente)}</td>}
                                        {(esPaciente || rol === "MEDICO") && (
                                            <td>{nombreDe(esPaciente ? cita.medico : cita.paciente)}</td>
                                        )}
                                        <td>{new Intl.DateTimeFormat("es-CO", {
                                            dateStyle: "medium",
                                            timeStyle: "short"
                                        }).format(new Date(cita.fechaHora))}</td>
                                        <td className="appointments-table__reason">{cita.motivo}</td>
                                        <td>
                                            <span className={`patient-status ${CLASE_ESTADO[cita.estado] || ""}`}>
                                                {ESTADOS_CITA[cita.estado] || "No disponible"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}

export default Citas;
