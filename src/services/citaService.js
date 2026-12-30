import api from "./api";

const getProximas = async () => {
	const response = await api.get("/citas-medicas/proximas");
	return response.data;
};

const getPorPaciente = async (documento) => {
	const response = await api.get(`/citas-medicas/paciente/${documento}`);
	return response.data;
};

const getPorMedico = async (documento) => {
	const response = await api.get(`/citas-medicas/medico/${documento}`);
	return response.data;
};

const getTodas = async () => {
	const response = await api.get("/citas-medicas");
	return response.data;
};

const crear = async (datos) => {
	const response = await api.post("/citas-medicas", datos);
	return response.data;
};

const citaService = {
	getProximas,
	getPorPaciente,
	getPorMedico,
	getTodas,
	crear
};

export default citaService;
