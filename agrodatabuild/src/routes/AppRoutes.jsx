import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Homepage";
import Login from "../pages/Login";
import Cadastrar from "../pages/Cadastrar";
import AnaliseInicial from "../pages/Homeuser";
import Noticias from "../pages/Noticias";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastrar" element={<Cadastrar />} />
                <Route path="/homeuser" element={<AnaliseInicial />} />
                <Route path="/agro-noticias" element={<Noticias />} />
            </Routes>
        </BrowserRouter>

    );
}

export default AppRoutes;
