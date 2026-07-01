import { useAuth } from "../../hooks/useAuth";

function Dashboard() {
    const { usuario } = useAuth();

    return (
        <div className="space-y-6">
            <div className="rounded-xl bg-white p-6 shadow-sm">
                <h1 className="text-3xl font-bold text-slate-800">
                    Bienvenido, {usuario?.nombres || "Usuario"}
                </h1>
                <p className="mt-3 text-slate-600">Rol: {usuario?.rol || "Sin rol"}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl bg-blue-600 p-5 text-white shadow-sm">
                    <p className="text-sm opacity-80">Pacientes</p>
                    <p className="mt-2 text-2xl font-semibold">120</p>
                </div>
                <div className="rounded-xl bg-emerald-600 p-5 text-white shadow-sm">
                    <p className="text-sm opacity-80">Citas hoy</p>
                    <p className="mt-2 text-2xl font-semibold">18</p>
                </div>
                <div className="rounded-xl bg-amber-500 p-5 text-white shadow-sm">
                    <p className="text-sm opacity-80">Historias</p>
                    <p className="mt-2 text-2xl font-semibold">84</p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;