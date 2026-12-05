import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
    return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(data);
}

function formatarPeriodo(inicio, fim) {
    if (!inicio && !fim) return "Não informado";
    return `${inicio ? formatarData(inicio) : "Sem início cadastrado"} a ${fim ? formatarData(fim) : "Sem término cadastrado"}`;
}

function formatarLimites(resultado) {
    if (resultado.limite_minimo == null && resultado.limite_maximo == null) {
        return "Sem limites cadastrados; confirmar com a instituição";
    }
    const minimo = resultado.limite_minimo == null
        ? "Sem mínimo cadastrado"
        : moeda.format(Number(resultado.limite_minimo));
    const maximo = resultado.limite_maximo == null
        ? "Sem máximo cadastrado"
        : moeda.format(Number(resultado.limite_maximo));
    return `${minimo} a ${maximo} (limites cadastrados)`;
}

const rotulosVerificacao = {
    ATENDE: "Atende",
    NAO_ATENDE: "Não atende",
    NAO_VERIFICADO: "Não avaliado"
};

const etapas = [
    { 
        numero: "01", 
        icone: (<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 21v-2c0-4 3-6 7.5-6s7.5 2 7.5 6v2" /></svg>), 
        titulo: "Perfil do produtor", 
        descricao: "Preencha as informações sobre o produtor e sua atividade rural." },
    { 
        numero: "02", 
        icone: (<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 9V5a2 2 0 0 1 2-2h12M17 13h4" /></svg>), 
        titulo: "Necessidade de crédito", 
        descricao: "Informe a finalidade, o valor e as características do financiamento desejado." },
    { 
        numero: "03", 
        icone: (<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v6h5M8 13h7M8 17h7" /></svg>), 
        titulo: "Revisão das informações", 
        descricao: "Confira os dados preenchidos antes de solicitar a análise." },
    { 
        numero: "04", 
        icone: (<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.4" /><path d="m16 16 5 5" /></svg>), 
        titulo: "Alternativas de crédito", 
        descricao: "Consulte as ofertas encontradas, as condições disponíveis." }
];

const recursos = [
    {
        icone: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.4" /><path d="m16 16 5 5" /></svg>), 
        titulo: "Alternativas de financiamento", 
        descricao: "Linhas de crédito relacionadas à sua solicitação." },
    { 
        icone: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 9V5a2 2 0 0 1 2-2h12M17 13h4" /></svg>), 
        titulo: "Condições disponíveis", 
        descricao: "Informações de valores, prazos e taxas quando divulgadas." },
]

function Homeuser() {
    const navigate = useNavigate();
    const [aba, setAba] = useState("inicio");
    const [analises, setAnalises] = useState([]);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [analiseSelecionada, setAnaliseSelecionada] = useState(null);
    const [buscaHistorico, setBuscaHistorico] = useState("");

    function iniciarAnalise() {
        sessionStorage.removeItem("agrodata_analise");
        navigate("/homeuser/etapa1");
    }

  
    useEffect(() => {
        if (aba !== "historico") return;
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

        setCarregando(true);
        setErro("");
        getAnalises(usuario.id_usuario)
            .then((resposta) => {
                if (ativo) setAnalises(Array.isArray(resposta) ? resposta : []);
            })
            .catch((error) => {
                if (ativo) {
                    setErro(error.response?.data?.mensagem || "Não foi possível carregar as análises.");
                }
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => { ativo = false; };
    }, [aba]);

    const compativeis = analises.reduce(
        (total, analise) => total + Number(analise.resumo?.compativeis || 0), 0
    );
    const incompativeis = analises.reduce(
        (total, analise) => total + Number(analise.resumo?.incompativeis || 0), 0
    );
    const termoBusca = buscaHistorico.trim().toLocaleLowerCase("pt-BR");
    const analisesFiltradas = analises.filter(analise => {
        if (!termoBusca) return true;
        const campos = [
            analise.produtor,
            formatarData(analise.data_analise),
            moeda.format(Number(analise.valor_pretendido) || 0),
            ...(analise.resultados || []).flatMap(resultado => [
                resultado.nome_linha,
                resultado.nome_instituicao,
                resultado.classificacao
            ])
        ];
        return campos.some(valor =>
            String(valor || "").toLocaleLowerCase("pt-BR").includes(termoBusca)
        );
    });

    return (
        <div className="agro-layout">
            <Sidebar />
            <main className="agro-content ag-compat-page">
                <div className="ag-compat-topbar">
      
                    <button
                        type="button"
                        className="ag-compat-secondary-button"
                        onClick={() => setAba(aba === "inicio" ? "historico" : "inicio")}
                    >
                        {aba === "inicio" ? (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.7-6.4L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></svg>) : (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12H4" /><path d="m10 18-6-6 6-6" /></svg>)}
                        {aba === "inicio" ? "Minhas análises" : "Voltar à apresentação"}
                    </button>
                </div>

                {aba === "inicio" ? (
                    <>
                       

                        <section className="ag-compat-hero">
                            <div className="ag-compat-hero-copy">
                               
                                <h2>Encontre opções de crédito para a sua atividade rural.</h2>
                                <p className="ag-compat-hero-description">
                                    Informe seu perfil e a necessidade de financiamento. O AgroData consulta as linhas
                                    cadastradas e apresenta alternativas para você conhecer as condições e buscar
                                    mais informações nas instituições financeiras.
                                </p>
                                <button type="button" className="ag-compat-primary-button" onClick={iniciarAnalise}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16" /><path d="m14 6 6 6-6 6" /></svg>
                                    Iniciar nova análise
                                </button>
                            </div>

                            <div className="ag-compat-illustration" aria-label="Resumo visual das quatro etapas">
                                <div className="ag-compat-illustration-header">
                                    <strong>Visão geral da análise</strong>
                               
                                </div>
                                {[
                                    { nome: "Perfil rural", subtitulo: "Dados do produtor", icone: (<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 21v-2c0-4 3-6 7.5-6s7.5 2 7.5 6v2" /></svg>) },
                                    { nome: "Necessidade de crédito", subtitulo: "Finalidade e valor", icone: (<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 9V5a2 2 0 0 1 2-2h12M17 13h4" /></svg>) },
                                    { nome: "Conferência", subtitulo: "Revisão das informações", icone: (<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v6h5M8 13h7M8 17h7" /></svg>) },
                                    { nome: "Alternativas encontradas", subtitulo: "Resultados da consulta", icone: (<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.5 12 5 5 10-10" /></svg>) }
                                ].map((item, indice) => (
                                    <div className={`ag-compat-illustration-row ${indice === 3 ? "ag-compat-illustration-row--active" : ""}`} key={item.nome}>
                                        <span className="ag-compat-illustration-icon">{item.icone}</span>
                                        <span className="ag-compat-illustration-text">
                                            <strong>{item.nome}</strong>
                                            <small>{item.subtitulo}</small>
                                        </span>
                                        <span className="ag-compat-illustration-number">0{indice + 1}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="ag-compat-steps-section" aria-labelledby="ag-compat-steps-title">
                            <header className="ag-compat-section-heading">
                                <h2 id="ag-compat-steps-title">Como funciona?</h2>
                               
                            </header>
                            <div className="ag-compat-steps">
                                {etapas.map((etapa) => (
                                    <article className="ag-compat-step" key={etapa.numero}>
                                        <div className="ag-compat-step-number">ETAPA {etapa.numero}</div>
                                        {etapa.icone}
                                        <h3>{etapa.titulo}</h3>
                                        <p>{etapa.descricao}</p>
                                    </article>
                                ))}
                            </div>
                        </section>

                        <section className="ag-compat-bottom">
                            <div className="ag-compat-outcome">
                                <h2>O que você poderá consultar?</h2>
                                <div className="ag-compat-features">
                                    {recursos.map((recurso) => (
                                        <div className="ag-compat-feature" key={recurso.titulo}>
                                            {recurso.icone}
                                            <strong>{recurso.titulo}</strong>
                                            <span>{recurso.descricao}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <aside className="ag-compat-disclaimer">
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>
                                <div>
                                    <strong>Importante saber</strong>
                                    <p>O AgroData é uma ferramenta informativa. O resultado da análise não garante
                                        aprovação de crédito, que depende da avaliação da instituição financeira.</p>
                                </div>
                            </aside>
                        </section>
                    </>
                ) : (
                    <div className="analises-page ag-compat-history">
                        <div className="analises-header">
                            <h1 className="ag-page-title">Minhas análises</h1>
                            <button type="button" className="ag-btn ag-btn--primary analises-new-button" onClick={iniciarAnalise}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg> Nova análise
                            </button>
                        </div>
                        <section className="analises-kpis" aria-label="Resumo das análises">
                            <div className="analises-kpi"><span className="analises-kpi-label">Qtd. análises</span><strong className="analises-kpi-value">{analises.length}</strong></div>
                            <div className="analises-kpi"><span className="analises-kpi-label">Ofertas compatíveis</span><strong className="analises-kpi-value">{compativeis}</strong></div>
                            <div className="analises-kpi"><span className="analises-kpi-label">Ofertas incompatíveis</span><strong className="analises-kpi-value">{incompativeis}</strong></div>
                        </section>
                        <section className="analises-section" aria-labelledby="analises-titulo">
                            <h2 id="analises-titulo" className="ag-section-title">Análises realizadas</h2>
                            <label className="analises-busca">
                                <span>Buscar por produtor, linha, instituição, data ou classificação</span>
                                <input
                                    type="search"
                                    value={buscaHistorico}
                                    onChange={event => setBuscaHistorico(event.target.value)}
                                    placeholder="Digite para filtrar o histórico"
                                />
                            </label>
                            {carregando ? (
                                <p className="analises-message">Carregando análises...</p>
                            ) : erro ? (
                                <p className="ag-error analises-message">{erro}</p>
                            ) : analisesFiltradas.length === 0 ? (
                                <p className="analises-message">
                                    {analises.length === 0
                                        ? "Nenhuma análise encontrada."
                                        : "Nenhuma análise corresponde à busca."}
                                </p>
                            ) : (
                                <div className="analises-table-scroll">
                                    <table className="analises-table">
                                        <thead><tr><th>Produtor</th><th>Data da análise</th><th>Valor solicitado</th><th>Ação</th></tr></thead>
                                        <tbody>
                                            {analisesFiltradas.map((analise) => (
                                                <tr key={analise.id_solicitacao}>
                                                    <td>{analise.produtor || "—"}</td>
                                                    <td>{formatarData(analise.data_analise)}</td>
                                                    <td>{moeda.format(Number(analise.valor_pretendido) || 0)}</td>
                                                    <td>
                                                        <button type="button" className="analises-details-button" onClick={() => setAnaliseSelecionada(analise)}>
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
                    </div>
                )}
            </main>

            {analiseSelecionada && (
                <div className="analises-modal-backdrop" onClick={(event) => {
                    if (event.target === event.currentTarget) setAnaliseSelecionada(null);
                }}>
                    <section className="analises-modal" role="dialog" aria-modal="true" aria-labelledby="analises-modal-titulo">
                        <div className="analises-modal-header">
                            <h2 id="analises-modal-titulo" className="ag-section-title">Detalhes da análise</h2>
                            <button type="button" className="analises-modal-close" aria-label="Fechar detalhes" onClick={() => setAnaliseSelecionada(null)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
                        </div>
                        <dl className="analises-modal-info">
                            <dt>Produtor</dt><dd>{analiseSelecionada.produtor || "—"}</dd>
                            <dt>Data da análise</dt><dd>{formatarData(analiseSelecionada.data_analise)}</dd>
                            <dt>Valor solicitado</dt><dd>{moeda.format(Number(analiseSelecionada.valor_pretendido) || 0)}</dd>
                            <dt>Ofertas avaliadas</dt><dd>{analiseSelecionada.resultados?.length || 0}</dd>
                            <dt>Ofertas compatíveis</dt><dd>{analiseSelecionada.resumo?.compativeis || 0}</dd>
                            <dt>Ofertas incompatíveis</dt><dd>{analiseSelecionada.resumo?.incompativeis || 0}</dd>
                        </dl>
                        <h3 className="analises-modal-subtitulo">Resultados por linha de crédito</h3>
                        <div className="analises-modal-resultados">
                            {(analiseSelecionada.resultados || []).map((resultado, indice) => (
                                <div className="analises-modal-resultado" key={resultado.id_analise || indice}>
                                    <div className="analises-modal-resultado-cabecalho">
                                        <div><strong>{resultado.nome_linha || "Linha de crédito"}</strong><small>{resultado.nome_instituicao || ""}</small></div>
                                        <span>{String(resultado.classificacao || "Não informada").replaceAll("_", " ")}</span>
                                    </div>
                                    <p>{resultado.justificativa || "Sem justificativa registrada."}</p>
                                    <dl className="analises-modal-condicoes">
                                        <dt>Taxa anual</dt>
                                        <dd>{resultado.taxa_juros_aa == null
                                            ? "Não cadastrada; confirmar com a instituição se negociável"
                                            : `${Number(resultado.taxa_juros_aa).toLocaleString("pt-BR")} % a.a. (cadastrada)`}</dd>
                                        <dt>Faixa de valor</dt><dd>{formatarLimites(resultado)}</dd>
                                        <dt>Prazo máximo</dt><dd>{resultado.prazo_max_meses == null ? "Não informado" : `${resultado.prazo_max_meses} meses`}</dd>
                                        <dt>Carência máxima</dt><dd>{resultado.carencia_max_meses == null ? "Não informada" : `${resultado.carencia_max_meses} meses`}</dd>
                                        <dt>Vigência da linha</dt><dd>{formatarPeriodo(resultado.vigencia_inicio, resultado.vigencia_fim)}</dd>
                                        <dt>Vigência das condições</dt><dd>{formatarPeriodo(resultado.inicio_vigencia, resultado.fim_vigencia)}</dd>
                                        <dt>Fonte</dt>
                                        <dd>
                                            {resultado.fontes?.length ? resultado.fontes.map(fonte => (
                                                <span className="analises-modal-fonte" key={fonte.id_fonte}>
                                                    {fonte.url_referencia
                                                        ? <a href={fonte.url_referencia} target="_blank" rel="noreferrer">{fonte.titulo || fonte.entidade_emissora || "Consultar fonte"}</a>
                                                        : (fonte.titulo || fonte.entidade_emissora || "Fonte cadastrada")}
                                                    {fonte.data_publicacao && ` · ${formatarData(fonte.data_publicacao)}`}
                                                </span>
                                            )) : "Não informada no cadastro atual"}
                                        </dd>
                                    </dl>
                                    {resultado.dados_cadastro_atual && (
                                        <p className="analises-modal-aviso">
                                            Condições e fontes refletem o cadastro atual e podem diferir do que estava vigente na data desta análise.
                                        </p>
                                    )}
                                    <div className="analises-modal-criterios">
                                        <strong>Critérios e justificativas</strong>
                                        {resultado.verificacoes?.length ? (
                                            <ul>
                                                {resultado.verificacoes.map((verificacao, indice) => (
                                                    <li key={`${verificacao.nome_criterio}-${indice}`}>
                                                        <b>{verificacao.nome_criterio || "Critério"}: {rotulosVerificacao[verificacao.situacao] || "Não avaliado"}</b>
                                                        <span>Observado: {verificacao.observado || "Não informado"}
                                                            {verificacao.valor_exigido != null && ` · Exigido: ${verificacao.operador || "="} ${verificacao.valor_exigido}`}</span>
                                                        <small>{verificacao.justificativa}</small>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p>Detalhamento dos critérios não disponível para este resultado.</p>
                                        )}
                                    </div>
                                    {resultado.pendencias && (
                                        <p className="analises-modal-pendencias"><strong>Pendências: </strong>{resultado.pendencias}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default Homeuser;
