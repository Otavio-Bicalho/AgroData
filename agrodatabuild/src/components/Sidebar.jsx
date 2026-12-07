import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/img/logo_agrodata.png";
import "../assets/css/Sidebar.css";
import "../assets/css/Index.css";

function Sidebar() {
  const [menuAberto, setMenuAberto] = useState(false);

  let usuario = null;
  let classeSidebar;
  const navigate = useNavigate();

  if (menuAberto) {
    classeSidebar = "sidebar sidebar--open";
  } else {
    classeSidebar = "sidebar";
  }

  try {
    usuario = JSON.parse(
      sessionStorage.getItem("usuario") || "null"
    );
  } catch {
    usuario = null;
  }

  function logout() {
    sessionStorage.removeItem("usuario");
    navigate("/login", { replace: true });
  }




  return (
    <aside className={classeSidebar}>
      <div className="sidebar-header">
        <NavLink to={`/homeuser?id=${usuario?.id_usuario}`}>
          <img
            src={logo}
            alt="AgroData"
            className="sidebar-logo"
          />
        </NavLink>

        <button
          className="sidebar-toggle"
          type="button"
          onClick={() => setMenuAberto(!menuAberto)}
          aria-label="Abrir ou fechar menu"
          aria-expanded={menuAberto}
        >
          ☰
        </button>
      </div>

      <nav className="sidebar-nav">

        <NavLink
          to={`/homeuser?id=${usuario?.id_usuario}`}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
          }
        >
          Aná. Compatibilidade
        </NavLink>

        <div className="sidebar-group">

          <div className="sidebar-group-title">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M11 2a10 10 0 1 0 11 11H11V2Zm2 0v9h9A10 10 0 0 0 13 2Z" />
            </svg>

            <span>Dashboards</span>
          </div>

          <div className="sidebar-submenu">
            <NavLink to={`/indicadoreseconomicos?id=${usuario?.id_usuario}`}>
              Indicadores Econômicos
            </NavLink>

            <NavLink to={`/PrecoCommodities?id=${usuario?.id_usuario}`}>
              Preço e Commodities
            </NavLink>

            <NavLink to={`/ExportacaoImportaco?id=${usuario?.id_usuario}`}>
              Exportação e Importação
            </NavLink>


          </div>
          <div></div>
          <div className="sidebar-group">
            <NavLink to={`/agro-noticias?id=${usuario?.id_usuario}`}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}
            >
              Notícias
            </NavLink>
          </div>

        </div>

      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-avatar"></div>

        <span className="sidebar-username">
          {usuario?.nome || "Username"}
        </span>

        <button type="button" className="sidebar-logout" onClick={logout} title="Sair da conta" aria-label="Sair da conta">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5" />
            <path d="M21 12H9" />
          </svg>
        </button>
      </div>

    </aside >
  );
}

export default Sidebar;