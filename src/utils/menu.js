/** Archivo de configuración del menú de navegación basado en el rol del usuario. */

export const menuPorRol = {

    ADMIN: [

        { nombre: "Dashboard", ruta: "/dashboard" },
        { nombre: "Usuarios", ruta: "/usuarios" },
        { nombre: "Pacientes", ruta: "/pacientes" },
        { nombre: "Médicos", ruta: "/medicos" },
        { nombre: "Asignaciones", ruta: "/asignaciones" },
        { nombre: "Historias Clínicas", ruta: "/historias" },
        { nombre: "Citas", ruta: "/citas" },
        { nombre: "Perfil", ruta: "/profile" }

    ],

    MEDICO: [

        { nombre: "Dashboard", ruta: "/dashboard" },

        { nombre: "Mis Pacientes", ruta: "/pacientes" },

        { nombre: "Historias Clínicas", ruta: "/historias" },

        { nombre: "Agenda", ruta: "/citas" },

        { nombre: "Perfil", ruta: "/profile" }

    ],

    ENFERMERO: [

        { nombre: "Dashboard", ruta: "/dashboard" },

        { nombre: "Pacientes", ruta: "/pacientes" },

        { nombre: "Historias Clínicas", ruta: "/historias" },

        { nombre: "Perfil", ruta: "/profile" }

    ],

    RECEPCIONISTA: [

        { nombre: "Dashboard", ruta: "/dashboard" },

        { nombre: "Pacientes", ruta: "/pacientes" },

        { nombre: "Citas", ruta: "/citas" },

        { nombre: "Perfil", ruta: "/profile" }

    ],

    PACIENTE: [

        { nombre: "Dashboard", ruta: "/dashboard" },

        { nombre: "Mi Historia", ruta: "/historias" },

        { nombre: "Mis Citas", ruta: "/citas" },

        { nombre: "Perfil", ruta: "/profile" }

    ]

};