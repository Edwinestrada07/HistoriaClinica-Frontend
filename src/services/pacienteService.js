import api from "./api";

const getPacientes = async () => {
    const response = await api.get("/pacientes");
    return response.data;
};

const crearPaciente = async (datos) => {
    const response = await api.post("/pacientes", datos);
    return response.data;
};

const actualizarPaciente = async (documento, datos) => {
    const response = await api.put(`/pacientes/${documento}`, datos);
    return response.data;
};

const pacienteService = {
    getPacientes,
    crearPaciente,
    actualizarPaciente
};

export default pacienteService;