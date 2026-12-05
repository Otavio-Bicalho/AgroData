
import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { executarAnalise } from "../services/Api.js";

import "../assets/css/Index.css";
import "../assets/css/Sidebar.css";
import "../assets/css/etapa1.css";
import "../assets/css/etapa2.css";
import "../assets/css/etapa4.css";

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

const status = {
    COMPATIVEL: {
        nome: "Compatível",
        classe: "compativel",
        icone: "✓"
    },
    POTENCIALMENTE_COMPATIVEL: {
        nome: "Potencialmente compatível",
        classe: "potencial",
        icone: "◕"
    },
    INCOMPATIVEL: {
        nome: "Incompatível",
        classe: "incompativel",
        icone: "⊘"
    },
    DADOS_INSUFICIENTES: {
        nome: "Dados insuficientes",
        classe: "insuficientes",
        icone: "⌂"
    }
};

const finalidades = {
    CUSTEIO: "Custeio",
    INVESTIMENTO: "Investimento",
    COMERCIALIZACAO: "Comercialização",
    INDUSTRIALIZACAO: "Industrialização"
};

function formatarData(valor) {
    if (!valor) return "Não informada";
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return "Não informada";
    return new Intl.DateTimeFormat("pt-BR", {
        timeZone: "UTC"
    }).format(data);
}

function formatarPeriodo(inicio, fim) {
    if (!inicio && !fim) return "Não informado";
    return `${inicio ? formatarData(inicio) : "Sem início cadastrado"} a ${fim ? formatarData(fim) : "Sem término cadastrado"}`;
}

function formatarLimites(oferta) {
    if (oferta.limite_minimo == null && oferta.limite_maximo == null) {
        return "Sem limites cadastrados; confirmar com a instituição";
    }
    const minimo = oferta.limite_minimo == null
        ? "Sem mínimo cadastrado"
        : moeda.format(Number(oferta.limite_minimo));
    const maximo = oferta.limite_maximo == null
        ? "Sem máximo cadastrado"
        : moeda.format(Number(oferta.limite_maximo));
    return `${minimo} a ${maximo} (limites cadastrados)`;
}

const rotulosVerificacao = {
    ATENDE: "Atende",
    NAO_ATENDE: "Não atende",
    NAO_VERIFICADO: "Não avaliado"
};


const nomesCriterios = {
    CLASSIFICACAO: "enquadramento do produtor rural",
    CAF_DAP_VALIDO: "validade do CAF/DAP",
    TIPO_PESSOA: "tipo de pessoa",
    VALOR_PRETENDIDO: "valor solicitado",
    UF_PROPRIEDADE: "estado da propriedade rural",
    UF_DOMICILIO: "estado de domicílio",
    UF_NECESSIDADE: "estado onde o recurso será utilizado",
    ATIVIDADE_RURAL: "atividade rural",
    CULTURA: "cultura agrícola",
    AREA_TOTAL_HA: "área total da propriedade",
    AREA_EXPLORADA_HA: "área explorada"
};


function traduzirMensagem(mensagem) {
    const texto = String(mensagem || "").trim();

    const naoAtendido = texto.match(
        /^Requisito não atendido:\s*([A-Z_]+)\.?$/i
    );

    const semDado = texto.match(
        /^Critério\s+([A-Z_]+)\s+sem dado disponível\.?$/i
    );

    if (naoAtendido) {
        const chave = naoAtendido[1].toUpperCase();

        const nome = nomesCriterios[chave] ||
            chave.toLowerCase().replaceAll("_", " ");

        if (chave === "CLASSIFICACAO") {
            return "O enquadramento informado do produtor não corresponde ao exigido por esta linha de crédito.";
        }

        return `A informação fornecida sobre ${nome} não atende à exigência desta linha de crédito.`;
    }

    if (semDado) {
        const chave = semDado[1].toUpperCase();

        const nome = nomesCriterios[chave] ||
            chave.toLowerCase().replaceAll("_", " ");

        if (chave === "CAF_DAP_VALIDO") {
            return "Não foi possível confirmar a validade do CAF/DAP com as informações fornecidas.";
        }

        return `Não foi possível verificar ${nome}, pois essa informação não foi fornecida.`;
    }

    if (texto === "Requisitos específicos ainda não cadastrados.") {
        return "Esta linha de crédito ainda não possui requisitos de elegibilidade cadastrados para uma avaliação completa.";
    }

    if (texto === "Condições financeiras não cadastradas.") {
        return "Esta oferta ainda não possui condições financeiras cadastradas para uma avaliação completa.";
    }

    return texto;
}


function obterPendencias(pendencias) {
    let lista = [];

    if (Array.isArray(pendencias)) {
        lista = pendencias;

    } else if (
        typeof pendencias === "string" &&
        pendencias.trim()
    ) {
        lista = pendencias.split(";");
    }

   
    return [
        ...new Set(
            lista
                .map(traduzirMensagem)
                .filter(Boolean)
        )
    ];
}

const resumosClassificacao = {
    COMPATIVEL:
        "A oferta atende aos requisitos cadastrados, considerando as informações fornecidas.",

    POTENCIALMENTE_COMPATIVEL:
        "A oferta pode ser compatível, mas existem condições que precisam ser verificadas.",

    INCOMPATIVEL:
        "Esta oferta não atende a uma ou mais condições exigidas. Consulte os motivos abaixo.",

    DADOS_INSUFICIENTES:
        "Não foi possível concluir a avaliação com os dados disponíveis."
};

function obterJustificativa(oferta) {
    const justificativa = String(
        oferta.justificativa || ""
    ).trim();

    let pendenciasOriginais = [];

    if (Array.isArray(oferta.pendencias)) {
        pendenciasOriginais = oferta.pendencias;

    } else if (typeof oferta.pendencias === "string") {
        pendenciasOriginais = oferta.pendencias.split(";");
    }

    const repetida =
        pendenciasOriginais.length > 0 &&
        pendenciasOriginais.every(pendencia =>
            justificativa.includes(String(pendencia).trim())
        );

    if (!justificativa || repetida) {
        return resumosClassificacao[oferta.classificacao] || "";
    }

    return traduzirMensagem(justificativa);
}

function Etapa4() {
    const navigate = useNavigate();

    const usuario = JSON.parse(
        sessionStorage.getItem("usuario") || "null"
    );

    const dados = JSON.parse(
        sessionStorage.getItem("agrodata_analise") || "{}"
    );

    const [resultado, setResultado] = useState(
        dados.resultado || null
    );

    const [analisando, setAnalisando] = useState(false);
    const [erro, setErro] = useState("");

    const [analiseAberta, setAnaliseAberta] = useState(
        dados.resultado?.resultados?.[0]?.id_analise || null
    );

    const [ordenacao, setOrdenacao] = useState("compatibilidade");

    async function analisarCredito() {
        if (analisando || resultado) return;

        setAnalisando(true);
        setErro("");

        try {
            const resposta = await executarAnalise(
                dados,
                usuario.id_usuario
            );

            setResultado(resposta);

            setAnaliseAberta(
                resposta.resultados[0]?.id_analise || null
            );

            sessionStorage.setItem(
                "agrodata_analise",
                JSON.stringify({
                    ...dados,
                    resultado: resposta
                })
            );

        } catch (error) {
            setErro(
                error.response?.data?.mensagem ||
                "Não foi possível processar a análise."
            );

        } finally {
            setAnalisando(false);
        }
    }

    function concluir() {
        sessionStorage.removeItem("agrodata_analise");
        navigate("/homeuser");
    }

    const resumo = resultado?.resumo || {
        compativeis: 0,
        potenciais: 0,
        incompativeis: 0,
        insuficientes: 0
    };

    const prioridades = [
        "COMPATIVEL",
        "POTENCIALMENTE_COMPATIVEL",
        "INCOMPATIVEL",
        "DADOS_INSUFICIENTES"
    ];

    const ofertas = [...(resultado?.resultados || [])];

    if (ordenacao === "compatibilidade") {
        ofertas.sort((a, b) =>
            prioridades.indexOf(a.classificacao) -
            prioridades.indexOf(b.classificacao)
        );

    } else {
        ofertas.sort((a, b) =>
            a.nome_linha.localeCompare(b.nome_linha)
        );
    }

    if (!usuario?.id_usuario) {
        return <Navigate to="/login" replace />;
    }

    if (!dados.nome || !dados.finalidade) {
        return <Navigate to="/homeuser/etapa1" replace />;
    }

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content etapa4-page">

                <div className="etapa4-header">
                    <h1 className="ag-page-title">
                        Análise de Compatibilidade de crédito
                    </h1>

                    <button
                        type="button"
                        className="ag-btn ag-btn--primary etapa4-concluir"
                        onClick={
                            resultado ? concluir : analisarCredito
                        }
                        disabled={analisando}
                    >
                        {resultado
                            ? "Concluir"
                            : analisando
                                ? "Analisando..."
                                : "Analisar crédito"}
                    </button>
                </div>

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

                    <div className="nova-analise-step nova-analise-step-done">
                        <span className="nova-analise-step-number">✓</span>
                        <div>
                            <strong>Validação</strong>
                            <small>Conferência dos dados</small>
                        </div>
                    </div>

                    <div className="nova-analise-step nova-analise-step-active">
                        <span className="nova-analise-step-number">4</span>
                        <div>
                            <strong>Resultados</strong>
                            <small>Alternativas e critérios</small>
                        </div>
                    </div>
                </div>

                <section className="etapa4-indicadores">

                    <div className="etapa4-indicador">
                        <span className="etapa4-indicador-icone compativel">
                            ✓
                        </span>
                        <div>
                            <strong className="etapa4-valor compativel">
                                {resumo.compativeis.toString().padStart(2, "0")}
                            </strong>
                            <small>Compatíveis</small>
                        </div>
                    </div>

                    <div className="etapa4-indicador">
                        <span className="etapa4-indicador-icone potencial">
                            ◕
                        </span>
                        <div>
                            <strong className="etapa4-valor potencial">
                                {resumo.potenciais.toString().padStart(2, "0")}
                            </strong>
                            <small>Potencialmente compatíveis</small>
                        </div>
                    </div>

                    <div className="etapa4-indicador">
                        <span className="etapa4-indicador-icone incompativel">
                            ⊘
                        </span>
                        <div>
                            <strong className="etapa4-valor incompativel">
                                {resumo.incompativeis.toString().padStart(2, "0")}
                            </strong>
                            <small>Incompatíveis</small>
                        </div>
                    </div>

                    <div className="etapa4-indicador">
                        <span className="etapa4-indicador-icone insuficientes">
                            ⌂
                        </span>
                        <div>
                            <strong className="etapa4-valor insuficientes">
                                {resumo.insuficientes.toString().padStart(2, "0")}
                            </strong>
                            <small>Dados insuficientes</small>
                        </div>
                    </div>

                </section>

                <section className="etapa4-ofertas">

                    <div className="etapa4-ofertas-header">
                        <div>
                            <h2>Ofertas de crédito</h2>
                            <p>
                                {resultado
                                    ? `${ofertas.length} alternativa(s) encontrada(s) para a finalidade informada.`
                                    : "Execute a análise para consultar as ofertas de crédito."}
                            </p>
                        </div>

          
                    </div>

                    {resultado && ofertas.length > 0 && (
                        <div className="etapa4-comparacao-scroll">
                            <table className="etapa4-comparacao">
                                <thead>
                                    <tr>
                                        <th>Oferta / instituição</th>
                                        <th>Compatibilidade</th>
                                        <th>Taxa anual</th>
                                        <th>Faixa de valor</th>
                                        <th>Prazo e carência</th>
                                        <th>Vigência</th>
                                        <th>Fonte</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ofertas.map(oferta => (
                                        <tr key={oferta.id_analise}>
                                            <td>
                                                <strong>{oferta.nome_linha}</strong>
                                                <small>{oferta.nome_instituicao}</small>
                                            </td>
                                            <td>{status[oferta.classificacao]?.nome || "Não informada"}</td>
                                            <td>
                                                {oferta.taxa_juros_aa == null
                                                    ? "Não cadastrada; confirmar se negociável"
                                                    : `${Number(oferta.taxa_juros_aa).toLocaleString("pt-BR")} % a.a. (cadastrada)`}
                                            </td>
                                            <td>{formatarLimites(oferta)}</td>
                                            <td>
                                                {oferta.prazo_max_meses == null
                                                    ? "Prazo não informado"
                                                    : `Máximo cadastrado: ${oferta.prazo_max_meses} meses`}
                                                <small>
                                                    {oferta.carencia_max_meses == null
                                                        ? "Carência não informada"
                                                        : `Carência máxima cadastrada: ${oferta.carencia_max_meses} meses`}
                                                </small>
                                            </td>
                                            <td>
                                                <small>Linha: {formatarPeriodo(oferta.vigencia_inicio, oferta.vigencia_fim)}</small>
                                                <small>Condições: {formatarPeriodo(oferta.inicio_vigencia, oferta.fim_vigencia)}</small>
                                            </td>
                                            <td>
                                                {oferta.fontes?.length ? (
                                                    oferta.fontes.map(fonte => (
                                                        <small key={fonte.id_fonte}>
                                                            {fonte.url_referencia
                                                                ? <a href={fonte.url_referencia} target="_blank" rel="noreferrer">{fonte.titulo || fonte.entidade_emissora || "Consultar fonte"}</a>
                                                                : (fonte.titulo || fonte.entidade_emissora || "Fonte cadastrada")}
                                                            {fonte.data_publicacao && ` · ${formatarData(fonte.data_publicacao)}`}
                                                        </small>
                                                    ))
                                                ) : "Não informada no cadastro"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {erro && (
                        <p className="ag-error etapa4-mensagem">
                            {erro}
                        </p>
                    )}

                    {analisando && (
                        <p className="etapa4-mensagem">
                            Salvando a solicitação e verificando os requisitos...
                        </p>
                    )}

                    {!resultado && !analisando && (
                        <p className="etapa4-mensagem">
                            Clique em Analisar crédito para registrar a
                            solicitação e iniciar a análise de compatibilidade.
                        </p>
                    )}

                    {resultado && ofertas.length === 0 && (
                        <p className="etapa4-mensagem">
                            A solicitação foi registrada, mas não existem
                            ofertas cadastradas para a finalidade selecionada.
                        </p>
                    )}

                    <div className="etapa4-lista">

                        {ofertas.map(oferta => {
                            const informacaoStatus =
                                status[oferta.classificacao] ||
                                status.DADOS_INSUFICIENTES;

                            const aberta =
                                analiseAberta === oferta.id_analise;

                     
                            const pendencias = obterPendencias(
                                oferta.pendencias
                            );

                            const justificativa = obterJustificativa(
                                oferta
                            );

                            return (
                                <article
                                    key={oferta.id_analise}
                                    className={`etapa4-oferta ${aberta ? "etapa4-oferta-aberta" : ""}`}
                                >

                                    <button
                                        type="button"
                                        className="etapa4-oferta-topo"
                                        aria-expanded={aberta}
                                        onClick={() =>
                                            setAnaliseAberta(
                                                aberta
                                                    ? null
                                                    : oferta.id_analise
                                            )
                                        }
                                    >
                                        <span
                                            className={`etapa4-oferta-icone ${informacaoStatus.classe}`}
                                        >
                                            {informacaoStatus.icone}
                                        </span>

                                        <span className="etapa4-oferta-identificacao">
                                            <strong>
                                                {oferta.nome_linha}
                                            </strong>
                                            <small>
                                                {oferta.nome_instituicao}
                                            </small>
                                        </span>

                                        <span
                                            className={`etapa4-oferta-status ${informacaoStatus.classe}`}
                                        >
                                            {informacaoStatus.nome}
                                        </span>

                                        <span className="etapa4-oferta-detalhes">
                                            {aberta
                                                ? "⌃"
                                                : "Ver detalhes ⌄"}
                                        </span>
                                    </button>

                                    {aberta && (
                                        <div className="etapa4-oferta-conteudo">

                                            <div className="etapa4-informacoes">
                                                <h3>
                                                    Informações consideradas nesta análise
                                                </h3>

                                                <dl className="etapa4-informacoes-grid">
                                                    <div>
                                                        <dt>Valor solicitado</dt>
                                                        <dd>
                                                            {moeda.format(
                                                                Number(
                                                                    dados.valorPretendido
                                                                ) || 0
                                                            )}
                                                        </dd>
                                                    </div>

                                                    <div>
                                                        <dt>Finalidade</dt>
                                                        <dd>
                                                            {finalidades[dados.finalidade] ||
                                                                dados.finalidade}
                                                        </dd>
                                                    </div>

                                                    <div>
                                                        <dt>Atividade principal</dt>
                                                        <dd>
                                                            {dados.cultura ||
                                                                dados.atividade ||
                                                                "Não informada"}
                                                        </dd>
                                                    </div>

                                                    <div>
                                                        <dt>Município / UF</dt>
                                                        <dd>
                                                            {dados.municipioNecessidade ||
                                                                dados.municipio ||
                                                                "Não informado"}
                                                            {" / "}
                                                            {dados.estado ||
                                                                dados.ufPropriedade ||
                                                                "—"}
                                                        </dd>
                                                    </div>

                                                    <div>
                                                        <dt>Safra de referência</dt>
                                                        <dd>
                                                            {dados.safra ||
                                                                "Não informada"}
                                                        </dd>
                                                    </div>

                                                    <div>
                                                        <dt>Objetivo informado</dt>
                                                        <dd>
                                                            {dados.objetivo ||
                                                                "Não informado"}
                                                        </dd>
                                                    </div>
                                                </dl>

                                             
                                            </div>

                                            <div className="etapa4-pendencias">
                                                <h3>
                                                    Pendências e observações
                                                </h3>

                                                {pendencias.length === 0 ? (
                                                    <p>
                                                        Nenhuma pendência
                                                        identificada nas regras
                                                        cadastradas.
                                                    </p>
                                                ) : (
                                                    <ul>
                                                        {pendencias.map(
                                                            (pendencia, i) => (
                                                                <li key={i}>
                                                                    {pendencia}
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                )}

                                                {justificativa && (
                                                    <p className="etapa4-justificativa">
                                                        {justificativa}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="etapa4-criterios">
                                                <h3>Critérios e justificativas</h3>
                                                {oferta.verificacoes?.length ? (
                                                    <ul>
                                                        {oferta.verificacoes.map((verificacao, indice) => (
                                                            <li key={verificacao.id_requisito || indice}>
                                                                <strong>
                                                                    {verificacao.nome_criterio || "Critério"}: {rotulosVerificacao[verificacao.situacao] || "Não avaliado"}
                                                                </strong>
                                                                <span>
                                                                    Observado: {verificacao.observado || "Não informado"}
                                                                    {verificacao.valor_exigido != null && ` · Exigido: ${verificacao.operador || "="} ${verificacao.valor_exigido}`}
                                                                </span>
                                                                <small>{verificacao.justificativa}</small>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <p>Detalhamento de critérios não disponível para este resultado.</p>
                                                )}
                                            </div>

                                        </div>
                                    )}
                                </article>
                            );
                        })}

                    </div>
                </section>

            </main>
        </div>
    );
}

export default Etapa4;
