
import { useNavigate, Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../assets/css/Index.css";
import "../assets/css/Sidebar.css";
import "../assets/css/etapa1.css";
import "../assets/css/etapa2.css";
import "../assets/css/etapa3.css";


function Etapa3() {
    const navigate = useNavigate();

    const usuario = JSON.parse(
        sessionStorage.getItem("usuario") || "null"
    );

    const dados = JSON.parse(
        sessionStorage.getItem("agrodata_analise") || "{}"
    );

    const moeda = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    const tiposPessoa = {
        FISICA: "Pessoa física",
        JURIDICA: "Pessoa jurídica"
    };

    const enquadramentos = {
        AGRICULTURA_FAMILIAR: "Agricultura familiar",
        MEDIO_PRODUTOR: "Médio produtor",
        DEMAIS_PRODUTORES: "Demais produtores"
    };

    const posses = {
        PROPRIETARIO: "Proprietário",
        ARRENDATARIO: "Arrendatário",
        PARCEIRO: "Parceiro",
        POSSEIRO: "Posseiro",
        OUTRO: "Outro"
    };

    const finalidades = {
        CUSTEIO: "Custeio",
        INVESTIMENTO: "Investimento",
        COMERCIALIZACAO: "Comercialização",
        INDUSTRIALIZACAO: "Industrialização"
    };

    if (!usuario?.id_usuario) {
        return <Navigate to="/login" replace />;
    }

    if (!dados.nome || !dados.tipoPessoa) {
        return <Navigate to="/homeuser/etapa1" replace />;
    }

    if (!dados.finalidade || !dados.valorPretendido) {
        return <Navigate to="/homeuser/etapa2" replace />;
    }

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content nova-analise-page">

                <h1 className="ag-page-title nova-analise-title">
                    Análise de Compatibilidade de crédito
                </h1>

                <div className="nova-analise-steps">
                    <div className="nova-analise-step nova-analise-step-done">
                        <span className="nova-analise-step-number">✓</span>
                        <div>
                            <strong>Perfil rural</strong>
                            <small>Produtor e exploração</small>
                        </div>
                    </div>

                    <div className="nova-analise-step nova-analise-step-done">
                        <span className="nova-analise-step-number">✓</span>
                        <div>
                            <strong>Solicitação</strong>
                            <small>Finalidade e valor</small>
                        </div>
                    </div>

                    <div className="nova-analise-step nova-analise-step-active">
                        <span className="nova-analise-step-number">3</span>
                        <div>
                            <strong>Validação</strong>
                            <small>Conferência dos dados</small>
                        </div>
                    </div>

                    <div className="nova-analise-step">
                        <span className="nova-analise-step-number">4</span>
                        <div>
                            <strong>Resultados</strong>
                            <small>Alternativas e critérios</small>
                        </div>
                    </div>
                </div>

                <div className="etapa3-resumo">

                    <section className="etapa3-card">
                        <div className="etapa3-card-header">
                            <div className="etapa3-card-heading">
                                <div className="etapa3-icon">
                                    <svg viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="1.6"
                                        strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="7" r="4" />
                                        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                                    </svg>
                                </div>
                                <h2>Perfil do produtor</h2>
                            </div>

                            <button
                                type="button"
                                className="etapa3-editar"
                                onClick={() => navigate("/homeuser/etapa1")}
                            >
                                ✎ Editar
                            </button>
                        </div>

                        <dl className="etapa3-dados etapa3-dados-produtor">
                            <div>
                                <dt>Nome / Razão social</dt>
                                <dd>{dados.nome}</dd>
                            </div>

                            <div>
                                <dt>CPF / CNPJ</dt>
                                <dd>{dados.cpfCnpj}</dd>
                            </div>

                            <div>
                                <dt>Tipo de pessoa</dt>
                                <dd>{tiposPessoa[dados.tipoPessoa] || dados.tipoPessoa}</dd>
                            </div>

                            <div>
                                <dt>Enquadramento</dt>
                                <dd>{enquadramentos[dados.enquadramento] || "Não informado"}</dd>
                            </div>

                            <div>
                                <dt>UF do domicílio</dt>
                                <dd>{dados.ufDomicilio || "Não informado"}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="etapa3-card">
                        <div className="etapa3-card-header">
                            <div className="etapa3-card-heading">
                                <div className="etapa3-icon">
                                    <svg viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="1.6"
                                        strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 21V9" />
                                        <path d="M12 12C5 12 3 8 3 4c6 0 9 3 9 8Z" />
                                        <path d="M12 12c0-5 3-8 9-8 0 5-3 8-9 8Z" />
                                    </svg>
                                </div>
                                <h2>Propriedade e exploração</h2>
                            </div>

                            <button
                                type="button"
                                className="etapa3-editar"
                                onClick={() => navigate("/homeuser/etapa1")}
                            >
                                ✎ Editar
                            </button>
                        </div>

                        <dl className="etapa3-dados etapa3-dados-propriedade">
                            <div>
                                <dt>Propriedade</dt>
                                <dd>{dados.propriedade}</dd>
                            </div>

                            <div>
                                <dt>Município / UF</dt>
                                <dd>{dados.municipio} / {dados.ufPropriedade}</dd>
                            </div>

                            <div>
                                <dt>Situação de posse</dt>
                                <dd>{posses[dados.situacaoPosse] || "Não informada"}</dd>
                            </div>

                            <div>
                                <dt>Atividade principal</dt>
                                <dd>{dados.atividade || "Não informada"}</dd>
                            </div>

                            <div>
                                <dt>Área total</dt>
                                <dd>{dados.areaTotal ? `${dados.areaTotal} ha` : "Não informada"}</dd>
                            </div>

                            <div>
                                <dt>Área explorada</dt>
                                <dd>{dados.areaExplorada ? `${dados.areaExplorada} ha` : "Não informada"}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="etapa3-card">
                        <div className="etapa3-card-header">
                            <div className="etapa3-card-heading">
                                <div className="etapa3-icon">
                                    <svg viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="1.6"
                                        strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M6 2h9l5 5v15H6V2Z" />
                                        <path d="M15 2v5h5M9 12h8M9 16h8" />
                                    </svg>
                                </div>
                                <h2>Solicitação de crédito</h2>
                            </div>

                            <button
                                type="button"
                                className="etapa3-editar"
                                onClick={() => navigate("/homeuser/etapa2")}
                            >
                                ✎ Editar
                            </button>
                        </div>

                        <dl className="etapa3-dados etapa3-dados-solicitacao">
                            <div>
                                <dt>Finalidade</dt>
                                <dd>{finalidades[dados.finalidade] || dados.finalidade}</dd>
                            </div>

                            <div>
                                <dt>Valor pretendido</dt>
                                <dd>{moeda.format(Number(dados.valorPretendido))}</dd>
                            </div>

                            <div>
                                <dt>Objetivo informado</dt>
                                <dd>{dados.objetivo || "Não informado"}</dd>
                            </div>

                            <div>
                                <dt>Safra de referência</dt>
                                <dd>{dados.safra || "Não informada"}</dd>
                            </div>

                            <div>
                                <dt>Prazo desejado</dt>
                                <dd>{dados.prazoDesejado} ano(s)</dd>
                            </div>

                            <div>
                                <dt>Carência</dt>
                                <dd>{dados.carencia} ano(s)</dd>
                            </div>

                            <div>
                                <dt>Cultura ou atividade</dt>
                                <dd>{dados.cultura || "Não informada"}</dd>
                            </div>

                            <div>
                                <dt>Localização da necessidade</dt>
                                <dd>
                                    {dados.municipioNecessidade || "Não informado"}
                                    {dados.estado ? ` / ${dados.estado}` : ""}
                                </dd>
                            </div>

                            <div>
                                <dt>Área relacionada</dt>
                                <dd>
                                    {dados.areaRelacionada
                                        ? `${dados.areaRelacionada} ha`
                                        : "Não informada"}
                                </dd>
                            </div>
                        </dl>
                    </section>

                </div>

                <div className="nova-analise-actions etapa3-actions">
                    <button
                        type="button"
                        className="ag-btn ag-btn--secondary nova-analise-back"
                        onClick={() => navigate("/homeuser/etapa2")}
                    >
                        <span>←</span>
                        Voltar
                    </button>

                    <button
                        type="button"
                        className="ag-btn ag-btn--primary nova-analise-next"
                        onClick={() => navigate("/homeuser/etapa4")}
                    >
                        <span>→</span>
                        Continuar
                    </button>
                </div>

            </main>
        </div>
    );
}

export default Etapa3;
