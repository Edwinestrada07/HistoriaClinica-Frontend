/** Componente de enrutamiento principal de la aplicación que define las rutas públicas y privadas. */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";
import Dashboard from "../pages/dashboard/Dashboard";
import Pacientes from "../pages/pacientes/Pacientes";
import Citas from "../pages/citas/Citas";
import Historias from "../pages/historias/Historias";
import PrivateRoute from "./PrivateRoute";
import PrivateLayout from "../components/layout/PrivateLayout";

function PagePlaceholder({ title }) {
    return (
        <section className="section-placeholder">
            <p className="section-placeholder__eyebrow">Centro médico</p>
            <h1 className="section-placeholder__title">{title}</h1>
            <p className="section-placeholder__description">Contenido de la sección en desarrollo.</p>
        </section>
    );
}

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route element={<PrivateRoute />}>
                    <Route element={<PrivateLayout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/usuarios" element={<PagePlaceholder title="Usuarios" />} />
                        <Route path="/pacientes" element={<Pacientes />} />
                        <Route path="/medicos" element={<PagePlaceholder title="Médicos" />} />
                        <Route path="/asignaciones" element={<PagePlaceholder title="Asignaciones" />} />
                        <Route path="/historias" element={<Historias />} />
                        <Route path="/citas" element={<Citas />} />
                        <Route path="/profile" element={<PagePlaceholder title="Perfil" />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;