import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Homepage";
import Login from "../pages/Login";
import Cadastrar from "../pages/Cadastrar";
import AnaliseInicial from "../pages/Homeuser";
import Indicadoreseconomicos from "../pages/IndicadoresEconomicos";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastrar" element={<Cadastrar />} />
                <Route path="/homeuser" element={<AnaliseInicial />} />
                <Route path="/indicadoreseconomicos" element={<Indicadoreseconomicos />} />
            </Routes>
        </BrowserRouter>

    );
}
//  <Route path="/Home" element={<AnaliseInicial />} />

export default AppRoutes;