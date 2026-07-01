/** Componente de diseño privado que incluye la barra de navegación, la barra lateral y el pie de página.
    Utiliza el componente Outlet de React Router para renderizar los componentes hijos dentro del diseño.
    - Navbar: Componente de barra de navegación que muestra el nombre de la aplicación y la información 
      del usuario autenticado.
**/

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import { Outlet } from "react-router-dom";

function PrivateLayout(){

    return(

        <div className="min-h-screen flex flex-col">

            <Navbar/>

            <div className="flex flex-1">

                <Sidebar/>

                <main className="flex-1 p-6 bg-slate-100">

                    <Outlet/>

                </main>

            </div>

            <Footer/>

        </div>

    );

}

export default PrivateLayout;