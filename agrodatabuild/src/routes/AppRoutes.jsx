import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Homepage";
import Login from "../pages/Login";
import Cadastrar from "../pages/Cadastrar";
import IndicadoresEconomicos from "../pages/IndicadoresEconomicos";
//import AnaliseInicial from "../pages/Homeuser";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastrar" element={<Cadastrar />} />
                <Route path="/indicadores-economicos" element={<IndicadoresEconomicos />} />
            </Routes>
        </BrowserRouter>

    );
}
//  <Route path="/Home" element={<AnaliseInicial />} />

export default AppRoutes;
