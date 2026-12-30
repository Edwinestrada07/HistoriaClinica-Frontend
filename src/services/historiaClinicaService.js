import api from "./api";

const getHistorias = async () => {
    const response = await api.get("/historias-clinicas");
    return response.data;
};

const crearHistoria = async (datos) => {
    const response = await api.post("/historias-clinicas", datos);
    return response.data;
};

const historiaClinicaService = {
    getHistorias,
    crearHistoria
};

export default historiaClinicaService;
