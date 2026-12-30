import api from "./api";

const getMedicos = async () => {
    const response = await api.get("/medicos");
    return response.data;
};

const getAsignadosPaciente = async () => {
    const response = await api.get("/medicos/mis-medicos");
    return response.data;
};

const getPacientesAsignados = async (medicoId) => {
    const response = await api.get(`/asignaciones/${medicoId}/pacientes`);
    return response.data;
};

const getMisPacientes = async () => {
    const response = await api.get("/asignaciones/mis-pacientes");
    return response.data;
};

const medicoService = {
    getMedicos,
    getAsignadosPaciente,
    getPacientesAsignados,
    getMisPacientes
};

export default medicoService;