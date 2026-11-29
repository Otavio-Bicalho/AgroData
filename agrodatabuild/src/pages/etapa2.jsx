import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../assets/css/Index.css";
import "../assets/css/Sidebar.css";
import "../assets/css/etapa2.css";
import { ufs } from "../components/data";

function Solicitacao() {
    const navigate = useNavigate();

    const dadosSalvos = JSON.parse(
        sessionStorage.getItem("agrodata_analise") || "{}"
    );

    const usuario = JSON.parse(
        sessionStorage.getItem("usuario") || "null"
    );

    const idUsuario = usuario?.id_usuario;
    if (idUsuario == null) {
        return console.log("Usuário não autenticado");
    }

    const [finalidade, setFinalidade] = useState(dadosSalvos.finalidade || "CUSTEIO");
    const [valorPretendido, setValorPretendido] = useState(dadosSalvos.valorPretendido || "");
    const [prazoDesejado, setPrazoDesejado] = useState(dadosSalvos.prazoDesejado || "");
    const [carencia, setCarencia] = useState(dadosSalvos.carencia || "");
    const [objetivo, setObjetivo] = useState(dadosSalvos.objetivo || "");
    const [cultura, setCultura] = useState(dadosSalvos.cultura || "");
    const [safra, setSafra] = useState(dadosSalvos.safra || "");
    const [estado, setEstado] = useState(dadosSalvos.estado || "");
    const [municipio, setMunicipio] = useState(dadosSalvos.municipioNecessidade || "");
    const [areaRelacionada, setAreaRelacionada] = useState(dadosSalvos.areaRelacionada || "");

    function continuar(e) {
        e.preventDefault();

        const dados = {
            ...dadosSalvos,
            finalidade,
            valorPretendido,
            prazoDesejado,
            carencia,
            objetivo,
            cultura,
            safra,
            estado,
            municipioNecessidade: municipio,
            areaRelacionada
        };

        sessionStorage.setItem(
            "agrodata_analise",
            JSON.stringify(dados)
        );

        navigate(`/homeuser/etapa3`);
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

                    <div className="nova-analise-step nova-analise-step-active">
                        <span className="nova-analise-step-number">2</span>
                        <div>
                            <strong>Solicitação</strong>
                            <small>Finalidade e valor</small>
                        </div>
                    </div>

                    <div className="nova-analise-step">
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

                <form className="solicitacao-form" onSubmit={continuar}>

                    <section className="solicitacao-section">
                        <h2 className="solicitacao-section-title">
                            Finalidade do crédito
                        </h2>

                        <div className="solicitacao-finalidades">

                            <button
                                type="button"
                                aria-pressed={finalidade === "CUSTEIO"}
                                className={`solicitacao-finalidade ${finalidade === "CUSTEIO" ? "solicitacao-finalidade-active" : ""}`}
                                onClick={() => setFinalidade("CUSTEIO")}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 21v-9" />
                                    <path d="M12 14C5 14 3 9 3 4c7 0 9 4 9 10Z" />
                                    <path d="M12 12c0-6 3-9 9-9 0 6-3 9-9 9Z" />
                                </svg>
                                <strong>Custeio</strong>
                                <small>Despesas da safra e operação</small>
                            </button>

                            <button
                                type="button"
                                aria-pressed={finalidade === "INVESTIMENTO"}
                                className={`solicitacao-finalidade ${finalidade === "INVESTIMENTO" ? "solicitacao-finalidade-active" : ""}`}
                                onClick={() => setFinalidade("INVESTIMENTO")}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="7" cy="18" r="2" />
                                    <circle cx="18" cy="18" r="2" />
                                    <path d="M3 18V10h10l3 4h4v4M5 10V6h7v4M12 14H4" />
                                </svg>
                                <strong>Investimento</strong>
                                <small>Máquinas, infraestrutura e expansão</small>
                            </button>

                            <button
                                type="button"
                                aria-pressed={finalidade === "COMERCIALIZACAO"}
                                className={`solicitacao-finalidade ${finalidade === "COMERCIALIZACAO" ? "solicitacao-finalidade-active" : ""}`}
                                onClick={() => setFinalidade("COMERCIALIZACAO")}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 21V9l9-6 9 6v12H3Z" />
                                    <path d="M7 21v-9h10v9M3 9l9-6 9 6" />
                                    <path d="M11 12v9M7 16h10" />
                                </svg>
                                <strong>Comercialização</strong>
                                <small>Armazenamento e venda da produção</small>
                            </button>

                            <button
                                type="button"
                                aria-pressed={finalidade === "INDUSTRIALIZACAO"}
                                className={`solicitacao-finalidade ${finalidade === "INDUSTRIALIZACAO" ? "solicitacao-finalidade-active" : ""}`}
                                onClick={() => setFinalidade("INDUSTRIALIZACAO")}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 21V11l6 4v-4l6 4V7h6v14H3Z" />
                                    <path d="M17 7V3h3v4M7 19h2M12 19h2M17 19h2" />
                                </svg>
                                <strong>Industrialização</strong>
                                <small>Agroindústria e beneficiamento</small>
                            </button>

                        </div>

                        <div className="solicitacao-grid solicitacao-grid-three">

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="valorPretendido">
                                    Valor pretendido (R$)
                                </label>
                                <input
                                    id="valorPretendido"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    className="ag-input"
                                    placeholder="Ex.: 80000,00"
                                    value={valorPretendido}
                                    onChange={(e) => setValorPretendido(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="prazoDesejado">
                                    Prazo desejado (anos)
                                </label>
                                <select
                                    id="prazoDesejado"
                                    className="ag-select"
                                    value={prazoDesejado}
                                    onChange={(e) => setPrazoDesejado(e.target.value)}
                                    required
                                >
                                    <option value="">Selecione</option>
                                    {Array.from({ length: 20 }, (_, i) => i + 1).map(ano => (
                                        <option key={ano} value={ano}>{ano} ano(s)</option>
                                    ))}
                                </select>
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="carencia">
                                    Carência (anos)
                                </label>
                                <select
                                    id="carencia"
                                    className="ag-select"
                                    value={carencia}
                                    onChange={(e) => setCarencia(e.target.value)}
                                    required
                                >
                                    <option value="">Selecione</option>
                                    <option value="0">Sem carência</option>
                                    <option value="1">1 ano</option>
                                    <option value="2">2 anos</option>
                                    <option value="3">3 anos</option>
                                    <option value="4">4 anos</option>
                                    <option value="5">5 anos</option>
                                </select>
                            </div>
                        </div>

                        <div className="ag-field solicitacao-objetivo">
                            <label className="ag-label" htmlFor="objetivo">
                                Objetivo do financiamento
                            </label>
                            <textarea
                                id="objetivo"
                                className="ag-textarea"
                                maxLength={500}
                                placeholder="Descreva o objetivo, a cultura, insumos, operações ou melhorias que pretende realizar..."
                                value={objetivo}
                                onChange={(e) => setObjetivo(e.target.value)}
                                required
                            />
                            <span className="solicitacao-contador">
                                {objetivo.length}/500
                            </span>
                        </div>
                    </section>

                    <section className="solicitacao-section">
                        <h2 className="solicitacao-section-title">
                            Cultura/atividade principal
                        </h2>

                        <div className="solicitacao-grid solicitacao-grid-cultura">
                            <div className="ag-field">
                                <label className="ag-label" htmlFor="cultura">
                                    Cultura ou atividade
                                </label>
                                <select
                                    id="cultura"
                                    className="ag-select"
                                    value={cultura}
                                    onChange={(e) => setCultura(e.target.value)}
                                    required
                                >
                                    <option value="">Selecione a cultura ou atividade</option>
                                    <option value="CAFEICULTURA">Cafeicultura</option>
                                    <option value="SOJICULTURA">Sojicultura</option>
                                    <option value="MILHOCULTURA">Milho</option>
                                    <option value="ARROZ">Arroz</option>
                                    <option value="BOVINOCULTURA">Bovinocultura</option>
                                    <option value="AVICULTURA">Avicultura</option>
                                    <option value="OUTRA">Outra atividade</option>
                                </select>
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="safra">
                                    Safra de referência
                                </label>
                                <select
                                    id="safra"
                                    className="ag-select"
                                    value={safra}
                                    onChange={(e) => setSafra(e.target.value)}
                                >
                                    <option disabled value="">Selecione</option>
                                    <option value="2026/2027">2026/2027</option>
                                    <option value="NAO_APLICA">Não se aplica</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <section className="solicitacao-section">
                        <h2 className="solicitacao-section-title">
                            Localização da necessidade
                        </h2>

                        <div className="solicitacao-grid solicitacao-grid-three">
                            <div className="ag-field">
                                <label className="ag-label" htmlFor="estado">
                                    Estado
                                </label>
                                <select
                                    id="estado"
                                    className="ag-select"
                                    value={estado}
                                    onChange={(e) => setEstado(e.target.value)}
                                    required
                                >
                                    <option disabled value="" >Selecione a UF</option>

                                    {ufs.map(uf => (
                                        <option key={uf} value={uf}>
                                            {uf}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="municipio">
                                    Município
                                </label>
                                <input
                                    id="municipio"
                                    className="ag-input"
                                    placeholder="Informe o município"
                                    value={municipio}
                                    onChange={(e) => setMunicipio(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="areaRelacionada">
                                    Área relacionada (ha)
                                </label>
                                <input
                                    id="areaRelacionada"
                                    type="number"
                                    min="0"
                                    step="any"
                                    className="ag-input"
                                    placeholder="Ex.: 50"
                                    value={areaRelacionada}
                                    onChange={(e) => setAreaRelacionada(e.target.value)}
                                />
                            </div>
                        </div>
                    </section>

                    <div className="nova-analise-actions">
                        <button
                            type="button"
                            className="ag-btn ag-btn--secondary nova-analise-back"
                            onClick={() => navigate(`/homeuser/etapa1`)}
                        >
                            <span>←</span>
                            Voltar
                        </button>

                        <button
                            type="submit"
                            className="ag-btn ag-btn--primary nova-analise-next"
                        >
                            <span>→</span>
                            Continuar
                        </button>
                    </div>

                </form>
            </main>
        </div>
    );
}

export default Solicitacao;
