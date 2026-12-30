import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import medicoService from "../../services/medicoService";
import pacienteService from "../../services/pacienteService";

const ROLES_CON_ACCESO = ["ADMIN", "RECEPCIONISTA", "ENFERMERO", "MEDICO"];
const ROLES_PARA_REGISTRAR = ["ADMIN", "RECEPCIONISTA"];

const PERFIL_VACIO = {
    documento: "",
    fechaNacimiento: "",
    direccion: "",
    telefono: ""
};

function formatearFecha(fecha) {
    if (!fecha) return "No disponible";

    const valor = new Date(`${fecha}T00:00:00`);
    if (Number.isNaN(valor.getTime())) return "No disponible";

    return new Intl.DateTimeFormat("es-CO", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(valor);
}

function obtenerNombre(paciente) {
    const usuario = paciente.usuario;
    const nombre = [usuario?.nombres, usuario?.apellidos].filter(Boolean).join(" ").trim();
    return nombre || "Nombre no disponible";
}

function Pacientes() {
    const { usuario } = useAuth();
    const puedeConsultar = ROLES_CON_ACCESO.includes(usuario?.rol);
    const esMedico = usuario?.rol === "MEDICO";
    const puedeRegistrar = ROLES_PARA_REGISTRAR.includes(usuario?.rol);
    const [pacientes, setPacientes] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [intento, setIntento] = useState(0);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [pacienteEdicion, setPacienteEdicion] = useState(null);
    const [datosPerfil, setDatosPerfil] = useState(PERFIL_VACIO);
    const [guardando, setGuardando] = useState(false);
    const [errorFormulario, setErrorFormulario] = useState("");
    const [mensajeExito, setMensajeExito] = useState("");

    const actualizarCampo = (event) => {
        setDatosPerfil((actuales) => ({
            ...actuales,
            [event.target.name]: event.target.value
        }));
    };

    const abrirFormularioNuevo = () => {
        setPacienteEdicion(null);
        setDatosPerfil(PERFIL_VACIO);
        setErrorFormulario("");
        setMensajeExito("");
        setMostrarFormulario(true);
    };

    const abrirFormularioEdicion = (paciente) => {
        setPacienteEdicion(paciente);
        setDatosPerfil({
            documento: String(paciente.documento),
            fechaNacimiento: paciente.fechaNacimiento || "",
            direccion: paciente.direccion || "",
            telefono: paciente.telefono || ""
        });
        setErrorFormulario("");
        setMensajeExito("");
        setMostrarFormulario(true);
    };

    const cancelarFormulario = () => {
        setMostrarFormulario(false);
        setPacienteEdicion(null);
        setDatosPerfil(PERFIL_VACIO);
        setErrorFormulario("");
    };

    const guardarPerfil = async (event) => {
        event.preventDefault();
        setGuardando(true);
        setErrorFormulario("");
        setMensajeExito("");

        const datos = {
            fechaNacimiento: datosPerfil.fechaNacimiento
        };
        const direccion = datosPerfil.direccion.trim();
        const telefono = datosPerfil.telefono.trim();
        if (direccion) datos.direccion = direccion;
        if (telefono) datos.telefono = telefono;

        try {
            if (pacienteEdicion) {
                await pacienteService.actualizarPaciente(pacienteEdicion.documento, datos);
            } else {
                await pacienteService.crearPaciente({
                    ...datos,
                    documento: datosPerfil.documento.trim()
                });
            }

            setDatosPerfil(PERFIL_VACIO);
            setPacienteEdicion(null);
            setMostrarFormulario(false);
            setMensajeExito(pacienteEdicion
                ? "El perfil de paciente se actualizó correctamente."
                : "El perfil de paciente se registró correctamente.");
            setCargando(true);
            setIntento((actual) => actual + 1);
        } catch (requestError) {
            setErrorFormulario(
                requestError.response?.data?.message
                || "No fue posible registrar el perfil. Comprueba que el documento pertenezca a una cuenta PACIENTE e intenta de nuevo."
            );
        } finally {
            setGuardando(false);
        }
    };

    useEffect(() => {
        if (!puedeConsultar) return undefined;

        let activo = true;

        const consulta = esMedico
            ? medicoService.getMisPacientes()
            : pacienteService.getPacientes();

        consulta
            .then((data) => {
                if (!Array.isArray(data)) {
                    throw new Error("La respuesta del servidor no tiene el formato esperado.");
                }
                if (activo) setPacientes(data);
            })
            .catch((requestError) => {
                if (!activo) return;
                setError(
                    requestError.response?.data?.message
                    || (requestError instanceof Error && requestError.message.includes("formato")
                        ? requestError.message
                        : "No fue posible cargar los pacientes. Comprueba tu conexión e intenta de nuevo.")
                );
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [puedeConsultar, esMedico, intento]);

    const pacientesFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLocaleLowerCase("es-CO");
        if (!termino) return pacientes;

        return pacientes.filter((paciente) => {
            const usuarioPaciente = paciente.usuario || {};
            const valores = [
                paciente.documento,
                usuarioPaciente.nombres,
                usuarioPaciente.apellidos,
                paciente.telefono
            ];

            return valores.some((valor) =>
                String(valor || "").toLocaleLowerCase("es-CO").includes(termino)
            );
        });
    }, [busqueda, pacientes]);

    if (!puedeConsultar) {
        return (
            <section className="section-placeholder" role="alert">
                <p className="section-placeholder__eyebrow">Acceso restringido</p>
                <h1 className="section-placeholder__title">Gestión de pacientes</h1>
                <p className="section-placeholder__description">
                    Tu rol no tiene permiso para consultar el directorio de pacientes.
                </p>
            </section>
        );
    }

    return (
        <section className="patients-page" aria-labelledby="patients-title">
            <header className="patients-page__header">
                <div>
                    <p className="dashboard__eyebrow">{esMedico ? "Atención clínica" : "Directorio clínico"}</p>
                    <h1 id="patients-title" className="dashboard__title">{esMedico ? "Mis pacientes" : "Pacientes"}</h1>
                    <p className="dashboard__subtitle">
                        {esMedico
                            ? "Consulta únicamente los pacientes asignados a tu atención."
                            : "Consulta los perfiles registrados en el centro médico."}
                    </p>
                </div>
                <div className="patients-page__actions">
                    {!cargando && !error && (
                        <span className="dashboard__count">
                            {pacientes.length} {pacientes.length === 1 ? "paciente" : "pacientes"}
                        </span>
                    )}
                    {puedeRegistrar && (
                        <button
                            type="button"
                            className="patients-add-button"
                            aria-expanded={mostrarFormulario}
                            aria-controls="patient-profile-form"
                            onClick={mostrarFormulario ? cancelarFormulario : abrirFormularioNuevo}
                        >
                            {mostrarFormulario ? "Cerrar formulario" : "Vincular perfil"}
                        </button>
                    )}
                </div>
            </header>

            {mensajeExito && (
                <p className="patients-feedback patients-feedback--success" role="status">
                    {mensajeExito}
                </p>
            )}

            {mostrarFormulario && puedeRegistrar && (
                <form id="patient-profile-form" className="patient-form" onSubmit={guardarPerfil}>
                    <div className="patient-form__heading">
                        <div>
                            <p className="dashboard__eyebrow">{pacienteEdicion ? "Editar perfil" : "Nuevo perfil"}</p>
                            <h2 className="dashboard__section-title">
                                {pacienteEdicion ? "Actualizar datos del paciente" : "Vincular cuenta de paciente"}
                            </h2>
                        </div>
                        {!pacienteEdicion && (
                            <p className="patient-form__note">
                                La cuenta con rol PACIENTE debe estar creada previamente.
                            </p>
                        )}
                    </div>

                    <div className="patient-form__fields">
                        <label className="patient-form__field" htmlFor="documento-paciente">
                            Documento de la cuenta
                            <input
                                id="documento-paciente"
                                name="documento"
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                pattern="[0-9]{1,19}"
                                maxLength={19}
                                required={!pacienteEdicion}
                                disabled={Boolean(pacienteEdicion)}
                                value={datosPerfil.documento}
                                onChange={actualizarCampo}
                            />
                        </label>
                        <label className="patient-form__field" htmlFor="fecha-nacimiento-paciente">
                            Fecha de nacimiento
                            <input
                                id="fecha-nacimiento-paciente"
                                name="fechaNacimiento"
                                type="date"
                                required
                                value={datosPerfil.fechaNacimiento}
                                onChange={actualizarCampo}
                            />
                        </label>
                        <label className="patient-form__field" htmlFor="direccion-paciente">
                            Dirección <span>(opcional)</span>
                            <input
                                id="direccion-paciente"
                                name="direccion"
                                type="text"
                                autoComplete="street-address"
                                maxLength={255}
                                value={datosPerfil.direccion}
                                onChange={actualizarCampo}
                            />
                        </label>
                        <label className="patient-form__field" htmlFor="telefono-paciente">
                            Teléfono <span>(opcional)</span>
                            <input
                                id="telefono-paciente"
                                name="telefono"
                                type="tel"
                                autoComplete="tel"
                                maxLength={20}
                                value={datosPerfil.telefono}
                                onChange={actualizarCampo}
                            />
                        </label>
                    </div>

                    {errorFormulario && (
                        <p className="patients-feedback patients-feedback--error" role="alert">
                            {errorFormulario}
                        </p>
                    )}

                    <div className="patient-form__actions">
                        <button
                            type="button"
                            className="patient-form__cancel"
                            onClick={cancelarFormulario}
                        >
                            Cancelar
                        </button>
                        <button type="submit" className="patients-add-button" disabled={guardando}>
                            {guardando
                                ? "Guardando..."
                                : pacienteEdicion
                                    ? "Guardar cambios"
                                    : "Registrar perfil"}
                        </button>
                    </div>
                </form>
            )}

            <div className="patients-toolbar">
                <label className="patients-search" htmlFor="buscar-pacientes">
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.6" />
                        <path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <input
                        id="buscar-pacientes"
                        type="search"
                        value={busqueda}
                        onChange={(event) => setBusqueda(event.target.value)}
                        placeholder="Buscar por nombre, documento o teléfono"
                        autoComplete="off"
                    />
                </label>
                {!cargando && !error && (
                    <span className="patients-toolbar__result" aria-live="polite">
                        {pacientesFiltrados.length} resultados
                    </span>
                )}
            </div>

            <div className="patients-table-card">
                {cargando && <p className="appointment-list__message">Cargando pacientes...</p>}
                {!cargando && error && (
                    <div className="appointment-list__message appointment-list__message--error" role="alert">
                        <p>{error}</p>
                        <button
                            type="button"
                            className="patients-retry"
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
                {!cargando && !error && pacientes.length === 0 && (
                    <p className="appointment-list__message">No hay perfiles de pacientes registrados.</p>
                )}
                {!cargando && !error && pacientes.length > 0 && pacientesFiltrados.length === 0 && (
                    <p className="appointment-list__message">No encontramos pacientes que coincidan con la búsqueda.</p>
                )}
                {!cargando && !error && pacientesFiltrados.length > 0 && (
                    <div className="patients-table-scroll">
                        <table className="patients-table">
                            <thead>
                                <tr>
                                    <th scope="col">Documento</th>
                                    <th scope="col">Paciente</th>
                                    <th scope="col">Fecha de nacimiento</th>
                                    <th scope="col">Teléfono</th>
                                    <th scope="col">Estado</th>
                                    {puedeRegistrar && <th scope="col">Acciones</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {pacientesFiltrados.map((paciente) => {
                                    const estado = paciente.usuario?.estado;
                                    const estadoTexto = estado === true
                                        ? "Activo"
                                        : estado === false
                                            ? "Inactivo"
                                            : "No disponible";

                                    return (
                                        <tr key={paciente.documento}>
                                            <td className="patients-table__document">{paciente.documento}</td>
                                            <td>
                                                <span className="patients-table__name">{obtenerNombre(paciente)}</span>
                                            </td>
                                            <td>{formatearFecha(paciente.fechaNacimiento)}</td>
                                            <td>{paciente.telefono || "No disponible"}</td>
                                            <td>
                                                <span className={`patient-status${estado === true ? " patient-status--active" : ""}${estado === false ? " patient-status--inactive" : ""}`}>
                                                    {estadoTexto}
                                                </span>
                                            </td>
                                            {puedeRegistrar && (
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="patients-row-action"
                                                        aria-label={`Editar perfil de ${obtenerNombre(paciente)}`}
                                                        onClick={() => abrirFormularioEdicion(paciente)}
                                                    >
                                                        Editar
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}

export default Pacientes;
