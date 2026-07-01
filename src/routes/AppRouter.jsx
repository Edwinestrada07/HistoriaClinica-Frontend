/** Componente de enrutamiento principal de la aplicación que define las rutas públicas y privadas. */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import PrivateRoute from "./PrivateRoute";
import PrivateLayout from "../components/layout/PrivateLayout";

function PagePlaceholder({ title }) {
    return (
        <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-800">{title}</h2>
            <p className="mt-2 text-slate-600">Contenido de la sección en desarrollo.</p>
        </div>
    );
}

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />

                <Route element={<PrivateRoute />}>
                    <Route element={<PrivateLayout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/usuarios" element={<PagePlaceholder title="Usuarios" />} />
                        <Route path="/pacientes" element={<PagePlaceholder title="Pacientes" />} />
                        <Route path="/medicos" element={<PagePlaceholder title="Médicos" />} />
                        <Route path="/asignaciones" element={<PagePlaceholder title="Asignaciones" />} />
                        <Route path="/historias" element={<PagePlaceholder title="Historias Clínicas" />} />
                        <Route path="/citas" element={<PagePlaceholder title="Citas" />} />
                        <Route path="/profile" element={<PagePlaceholder title="Perfil" />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;