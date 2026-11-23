import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getAnalises } from "../services/Api.js";
import "../assets/css/Index.css";
import "../assets/css/Homeruser.css";

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

function formatarData(valor) {
    if (!valor) return "—";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) return "—";

    return new Intl.DateTimeFormat("pt-BR", {
        timeZone: "UTC"
    }).format(data);
}


function normalizar(valor) {
    return String(valor || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase();
}



function Homeuser() {
    const navigate = useNavigate();
    const usuario = JSON.parse(sessionStorage.getItem("usuario") || "null");

    const [analises, setAnalises] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [analiseSelecionada, setAnaliseSelecionada] = useState(null);

    useEffect(() => {
        let ativo = true;
        let usuario = null;

        try {
            usuario = JSON.parse(sessionStorage.getItem("usuario") || "null");
        } catch {
            usuario = null;
        }

        if (!usuario?.id_usuario) {
            setErro("Sessão não encontrada. Faça login para continuar.");
            setCarregando(false);
            return;
        }

        async function carregarAnalises() {
            try {
                const resposta = await getAnalises(usuario.id_usuario);

                if (ativo) {
                    setAnalises(resposta);
                }
            } catch (error) {
                if (ativo) {
                    setErro(
                        error.response?.data?.mensagem ||
                        "Não foi possível carregar as análises."
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        carregarAnalises();

        return () => {
            ativo = false;
        };
    }, []);

    const compativeis = analises.filter(
        analise => normalizar(analise.classificacao) === "COMPATIVEL"
    ).length;

    const incompativeis = analises.filter(
        analise => normalizar(analise.classificacao) === "INCOMPATIVEL"
    ).length;

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content analises-page">

                <div className="analises-header">
                    <h1 className="ag-page-title">
                        Análise de Compatibilidade de crédito
                    </h1>

                    <button
                        type="button"
                        className="ag-btn ag-btn--primary analises-new-button"
                        onClick={() => {
                            sessionStorage.removeItem("agrodata_analise");
                            navigate("/homeuser/etapa1");
                        }}
                    >
                        <span className="analises-plus">+</span>
                        Nova Análise
                    </button>
                </div>

                <section
                    className="analises-kpis"
                    aria-label="Resumo das análises"
                >
                    <div className="analises-kpi">
                        <span className="analises-kpi-label">
                            Qtd. Análises
                        </span>
                        <strong className="analises-kpi-value">
                            {analises.length}
                        </strong>
                    </div>

                    <div className="analises-kpi">
                        <span className="analises-kpi-label">
                            Qtd. Análises Compatíveis
                        </span>
                        <strong className="analises-kpi-value">
                            {compativeis}
                        </strong>
                    </div>

                    <div className="analises-kpi">
                        <span className="analises-kpi-label">
                            Qtd. Análises Incompatíveis
                        </span>
                        <strong className="analises-kpi-value">
                            {incompativeis}
                        </strong>
                    </div>
                </section>

                <section
                    className="analises-section"
                    aria-labelledby="analises-titulo"
                >
                    <h2
                        id="analises-titulo"
                        className="ag-section-title"
                    >
                        Análises
                    </h2>

                    {carregando ? (
                        <p className="analises-message">
                            Carregando análises...
                        </p>
                    ) : erro ? (
                        <p className="ag-error analises-message">
                            {erro}
                        </p>
                    ) : analises.length === 0 ? (
                        <p className="analises-message">
                            Nenhuma análise encontrada.
                        </p>
                    ) : (
                        <div className="analises-table-scroll">
                            <table className="analises-table">
                                <thead>
                                    <tr>
                                        <th>Produtor</th>
                                        <th>Data Análise</th>
                                        <th>Valor Solicitado</th>
                                        <th>Ação</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {analises.map(analise => (
                                        <tr key={analise.id_analise}>
                                            <td>{analise.produtor}</td>

                                            <td>
                                                {formatarData(
                                                    analise.data_analise
                                                )}
                                            </td>

                                            <td>
                                                {moeda.format(
                                                    Number(
                                                        analise.valor_pretendido
                                                    ) || 0
                                                )}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="analises-details-button"
                                                    onClick={() =>
                                                        setAnaliseSelecionada(
                                                            analise
                                                        )
                                                    }
                                                >
                                                    Detalhes
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>

            {analiseSelecionada && (
                <div className="analises-modal-backdrop">
                    <section
                        className="analises-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="analises-modal-titulo"
                    >
                        <div className="analises-modal-header">
                            <h2
                                id="analises-modal-titulo"
                                className="ag-section-title"
                            >
                                Detalhes da análise
                            </h2>

                            <button
                                type="button"
                                className="analises-modal-close"
                                aria-label="Fechar detalhes"
                                onClick={() =>
                                    setAnaliseSelecionada(null)
                                }
                            >
                                ×
                            </button>
                        </div>

                        <dl className="analises-modal-info">
                            <dt>Produtor</dt>
                            <dd>{analiseSelecionada.produtor}</dd>

                            <dt>Data da análise</dt>
                            <dd>
                                {formatarData(
                                    analiseSelecionada.data_analise
                                )}
                            </dd>

                            <dt>Valor solicitado</dt>
                            <dd>
                                {moeda.format(
                                    Number(
                                        analiseSelecionada.valor_pretendido
                                    ) || 0
                                )}
                            </dd>

                            <dt>Classificação</dt>
                            <dd>
                                {analiseSelecionada.classificacao ||
                                    "Não informada"}
                            </dd>

                            <dt>Status</dt>
                            <dd>
                                {analiseSelecionada.status_analise ||
                                    "Não informado"}
                            </dd>

                            <dt>Justificativa</dt>
                            <dd>
                                {analiseSelecionada.justificativa ||
                                    "Não informada"}
                            </dd>

                            <dt>Pendências</dt>
                            <dd>
                                {analiseSelecionada.pendencias ||
                                    "Nenhuma informada"}
                            </dd>
                        </dl>
                    </section>
                </div>
            )}
        </div>
    );
}

export default Homeuser;