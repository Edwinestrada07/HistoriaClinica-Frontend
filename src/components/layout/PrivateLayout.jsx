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

        <div className="flex min-h-screen flex-col bg-[#f7faf8]">

            <Navbar/>

            <div className="app-shell flex-1">

                <Sidebar/>

                <main className="app-main">

                    <Outlet/>

                </main>

            </div>

            <Footer/>

        </div>

    );

}

export default PrivateLayout;