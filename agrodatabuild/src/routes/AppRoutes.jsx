import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Homepage";
import Login from "../pages/Login";
import Cadastrar from "../pages/Cadastrar";
import AnaliseInicial from "../pages/Homeuser";
import Indicadoreseconomicos from "../pages/IndicadoresEconomicos";
import PrecoCommodities from "../pages/PrecoCommodities";
import ExportacaoImportaco from "../pages/ExportacaoImportaco";
import Etapa2 from "../pages/etapa2";
import Etapa1 from "../pages/etapa1";
import Etapa3 from "../pages/etapa3";
import Etapa4 from "../pages/etapa4";
import Noticias from "../pages/Noticias";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastrar" element={<Cadastrar />} />
                <Route path="/homeuser" element={<AnaliseInicial />} />
                <Route path="/indicadoreseconomicos" element={<Indicadoreseconomicos />} />
                <Route path="/PrecoCommodities" element={<PrecoCommodities />} />
                <Route path="/ExportacaoImportaco" element={<ExportacaoImportaco />} />
                 <Route path="/agro-noticias" element={<Noticias />} />
                <Route path="/homeuser/etapa1" element={<Etapa1 />} />
                <Route path="/homeuser/etapa2" element={<Etapa2 />} />
                <Route path="/homeuser/etapa3" element={<Etapa3 />} />
                <Route path="/homeuser/etapa4" element={<Etapa4 />} />
            </Routes>
        </BrowserRouter>

    );
}
//  <Route path="/Home" element={<AnaliseInicial />} />

export default AppRoutes;