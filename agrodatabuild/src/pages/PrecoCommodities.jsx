import { useCallback, useEffect, useState } from "react";
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import Sidebar from "../components/Sidebar";
import { getCommodities } from "../services/Api";
import "../assets/css/PrecoCommodities.css";

const PERIODOS = [
    { valor: "12m", rotulo: "Últimos 12 meses" },
    { valor: "90d", rotulo: "Últimos 90 dias" },
    { valor: "30d", rotulo: "Últimos 30 dias" },
];

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
});

function formatarMoeda(valor) {
    if (
        valor == null ||
        valor === "" ||
        !Number.isFinite(Number(valor))
    ) {
        return "—";
    }

    return moeda.format(Number(valor));
}

function percentual(valor) {
    if (!Number.isFinite(valor)) {
        return "—";
    }

    const sinal = valor > 0 ? "+" : "";

    return `${sinal}${valor.toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    })}%`;
}

function dataPonto(valor) {
    const [dia, mes, ano] = valor.split("/").map(Number);
    return new Date(Date.UTC(ano, mes - 1, dia));
}

function variacaoEntre(pontos, dias) {
    if (pontos.length < 2) {
        return null;
    }

    const ultimo = pontos[pontos.length - 1];
    const dataAlvo =
        dataPonto(ultimo.data).getTime() -
        dias * 86400000;

    const anterior =
        [...pontos]
            .reverse()
            .find(
                (ponto) =>
                    dataPonto(ponto.data).getTime() <= dataAlvo
            ) || pontos[0];

    if (!anterior.valor) {
        return null;
    }

    return (
        ((ultimo.valor - anterior.valor) / anterior.valor) *
        100
    );
}

function dataCurta(valor) {
    if (!valor) {
        return "";
    }

    return dataPonto(valor).toLocaleDateString("pt-BR", {
        month: "short",
        timeZone: "UTC",
    });
}

function prepararDadosDoGrafico(historico) {
    return historico.map((ponto) => ({
        ...ponto,
        dataCurta: dataCurta(ponto.data),
    }));
}

function prepararMiniGrafico(historico) {
    if (!historico?.length) {
        return [];
    }

    const intervalo = Math.max(
        1,
        Math.floor(historico.length / 12)
    );

    return historico.filter(
        (_, indice) =>
            indice % intervalo === 0 ||
            indice === historico.length - 1
    );
}

export default function PrecoCommodities() {
    const [dados, setDados] = useState(null);
    const [periodo, setPeriodo] = useState("12m");
    const [commoditySelecionada, setCommoditySelecionada] =
        useState("soja");
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const carregarDados = useCallback(async () => {
        setCarregando(true);
        setErro("");

        try {
            const resposta = await getCommodities();
            setDados(resposta);
        } catch (erroResposta) {
            console.error(
                "Erro ao carregar preços de commodities:",
                erroResposta
            );

            setErro(
                "Não foi possível carregar as cotações. Tente novamente."
            );
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        carregarDados();
    }, [carregarDados]);

    let itens = [];

    if (dados?.snapshot) {
        const diasDoPeriodo = {
            "30d": 30,
            "90d": 90,
            "12m": 365,
        }[periodo];

        const limite = new Date();
        limite.setDate(limite.getDate() - diasDoPeriodo);

        const produtos = [
            {
                key: "soja",
                nome: "Soja",
                detalhe: "Referência internacional",
            },
            {
                key: "milho",
                nome: "Milho",
                detalhe: "Referência internacional",
            },
            {
                key: "cafe-arabica",
                nome: "Café",
                detalhe: "Arábica internacional",
            },
        ];

        itens = produtos.map((produto) => {
            const atual = dados.snapshot.itens.find(
                (item) => item.key === produto.key
            );

            const historicoCompleto =
                dados.series?.[produto.key] || [];

            const historico = historicoCompleto
                .filter(
                    (ponto) =>
                        dataPonto(ponto.data_ref) >= limite
                )
                .map((ponto) => ({
                    data: ponto.data_ref,
                    valor: Number(ponto.valor),
                }));

            return {
                ...produto,
                moeda: atual?.moeda || "USD",
                unidade:
                    atual?.unidade || "unidade não informada",
                valor: Number(atual?.valor),
                dataReferencia: atual?.data_ref,
                historico,
            };
        });
    }

    const selecionada =
        itens.find(
            (item) => item.key === commoditySelecionada
        ) || itens[0];

    const serieSelecionada = prepararDadosDoGrafico(
        selecionada?.historico || []
    );

    const datas = itens
        .flatMap((item) => item.historico || [])
        .map((ponto) => dataPonto(ponto.data));

    let cobertura = "";

    if (datas.length) {
        const primeira = new Date(Math.min(...datas));
        const ultima = new Date(Math.max(...datas));

        const formatarData = (data) =>
            data.toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
            });

        cobertura = `Série disponível: ${formatarData(
            primeira
        )} a ${formatarData(ultima)}`;
    }

    function calcularResumo(item) {
        const valores =
            item?.historico
                ?.map((ponto) => ponto.valor)
                .filter(Number.isFinite) || [];

        if (!valores.length) {
            return {
                media: null,
                minima: null,
                maxima: null,
            };
        }

        return {
            media:
                valores.reduce((total, valor) => total + valor, 0) /
                valores.length,
            minima: Math.min(...valores),
            maxima: Math.max(...valores),
        };
    }

    const edicao = dados?.snapshot?.gerado_em;

    const dataEdicao = edicao
        ? new Date(`${edicao}T00:00:00Z`).toLocaleDateString(
            "pt-BR"
        )
        : "";

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content analises-page">

                <div className="analises-header">
                    <h1>Preço e Commodities</h1>


                </div>

                <div className="commodities-filters">
                    <label>
                        <strong>Período:</strong>

                        <select
                            value={periodo}
                            onChange={(evento) =>
                                setPeriodo(evento.target.value)
                            }
                        >
                            {PERIODOS.map((opcao) => (
                                <option
                                    key={opcao.valor}
                                    value={opcao.valor}
                                >
                                    {opcao.rotulo}
                                </option>
                            ))}
                        </select>
                    </label>

                  
                </div>


                {erro && (
                    <div className="commodities-error" role="alert">
                        <span>{erro}</span>

                        <button
                            type="button"
                            onClick={carregarDados}
                        >
                            Tentar novamente
                        </button>
                    </div>
                )}

                {carregando && !dados ? (
                    <div
                        className="commodities-loading"
                        role="status"
                    >
                        Carregando cotações do mercado...
                    </div>
                ) : (
                    <>
                        <section
                            className="commodity-cards"
                            aria-label="Cotações atuais"
                        >
                            {itens.map((item) => (
                                <article
                                    className="commodity-card"
                                    key={item.key}
                                >
                                    <h2>Preço do {item.nome}</h2>
                                    <strong>
                                        {formatarMoeda(item.valor)}
                                    </strong>
                                    <span>
                                        {item.moeda}/{item.unidade}
                                        {item.detalhe
                                            ? ` · ${item.detalhe}`
                                            : ""}
                                    </span>
                                    <small>
                                        Referência:{" "}
                                        {item.dataReferencia || "—"}
                                    </small>
                                </article>
                            ))}
                        </section>

                        <section className="commodity-middle">
                            <article className="commodity-chart-card">
                                <div className="commodity-panel-heading">
                                    <h2>
                                        Evolução do Preço
                                        {selecionada?.nome
                                            ? ` da ${selecionada.nome}`
                                            : ""}
                                    </h2>

                                    <select
                                        aria-label="Selecionar commodity do gráfico"
                                        value={
                                            selecionada?.key ||
                                            commoditySelecionada
                                        }
                                        onChange={(evento) =>
                                            setCommoditySelecionada(
                                                evento.target.value
                                            )
                                        }
                                    >
                                        {itens.map((item) => (
                                            <option
                                                key={item.key}
                                                value={item.key}
                                            >
                                                {item.nome}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {serieSelecionada.length > 0 ? (
                                    <div className="commodity-line-chart">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <LineChart
                                                data={serieSelecionada}
                                                margin={{
                                                    top: 14,
                                                    right: 8,
                                                    bottom: 2,
                                                    left: 2,
                                                }}
                                            >
                                                <CartesianGrid
                                                    vertical={false}
                                                    stroke="#f0f0f0"
                                                />

                                                <XAxis
                                                    dataKey="dataCurta"
                                                    tickLine={false}
                                                    axisLine={false}
                                                    tick={{
                                                        fill: "#999",
                                                        fontSize: 10,
                                                    }}
                                                    minTickGap={22}
                                                />

                                                <YAxis
                                                    hide
                                                    domain={[
                                                        "dataMin - 10",
                                                        "dataMax + 10",
                                                    ]}
                                                />

                                                <Tooltip
                                                    formatter={(valor) => [
                                                        formatarMoeda(valor),
                                                        "Cotação",
                                                    ]}
                                                    labelFormatter={(label) =>
                                                        `Data: ${label}`
                                                    }
                                                    contentStyle={{
                                                        borderRadius: 10,
                                                        borderColor: "#eee",
                                                        fontSize: 12,
                                                    }}
                                                />

                                                <Line
                                                    type="monotone"
                                                    dataKey="valor"
                                                    stroke="#ff4d0a"
                                                    strokeWidth={2}
                                                    dot={serieSelecionada.length === 1}
                                                    activeDot={{
                                                        r: 4,
                                                        fill: "#ff4d0a",
                                                        stroke: "white",
                                                        strokeWidth: 2,
                                                    }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="commodity-empty-chart">
                                        Não há histórico disponível para este
                                        período.
                                    </div>
                                )}

                                <p className="commodity-coverage">
                                    {cobertura}
                                </p>
                            </article>

                            <article className="commodity-variation">
                                <h2>Variação das Commodities</h2>

                                <div className="commodity-table-scroll">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Commodity</th>
                                                <th>Valr. mês</th>
                                                <th>Valr. período</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {itens.map((item) => {
                                                const variacaoMes = variacaoEntre(
                                                    item.historico || [],
                                                    30
                                                );

                                                const variacaoPeriodo =
                                                    variacaoEntre(
                                                        item.historico || [],
                                                        365
                                                    );

                                                return (
                                                    <tr key={item.key}>
                                                        <td>{item.nome}</td>

                                                        <td
                                                            className={
                                                                variacaoMes == null
                                                                    ? ""
                                                                    : variacaoMes >= 0
                                                                        ? "positive"
                                                                        : "negative"
                                                            }
                                                        >
                                                            {percentual(variacaoMes)}
                                                        </td>

                                                        <td
                                                            className={
                                                                variacaoPeriodo == null
                                                                    ? ""
                                                                    : variacaoPeriodo >= 0
                                                                        ? "positive"
                                                                        : "negative"
                                                            }
                                                        >
                                                            {percentual(variacaoPeriodo)}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                <p className="commodity-coverage">
                                    Variações calculadas com base nos pontos
                                    disponíveis na série.
                                </p>
                            </article>
                        </section>

                        <section className="commodity-summary">
                            <h2>Resumo Cotação</h2>

                            <div className="commodity-table-scroll">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Commodity</th>
                                            <th>
                                                Preço atual
                                                <small>
                                                    (USD; unidade da cotação)
                                                </small>
                                            </th>
                                            <th>Média do período</th>
                                            <th>Mínima do período</th>
                                            <th>Máxima do período</th>
                                            <th>Tendência</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {itens.map((item) => {
                                            const resumo = calcularResumo(item);

                                            return (
                                                <tr key={item.key}>
                                                    <td>
                                                        {item.nome}

                                                        <small className="commodity-unit">
                                                            {item.moeda}/{item.unidade}
                                                        </small>
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {formatarMoeda(item.valor)}
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        {resumo.media == null
                                                            ? "—"
                                                            : formatarMoeda(resumo.media)}
                                                    </td>

                                                    <td>
                                                        {resumo.minima == null
                                                            ? "—"
                                                            : formatarMoeda(resumo.minima)}
                                                    </td>

                                                    <td>
                                                        {resumo.maxima == null
                                                            ? "—"
                                                            : formatarMoeda(resumo.maxima)}
                                                    </td>

                                                    <td className="commodity-spark-cell">
                                                        <ResponsiveContainer
                                                            width="100%"
                                                            height={32}
                                                        >
                                                            <LineChart
                                                                data={prepararMiniGrafico(
                                                                    item.historico
                                                                )}
                                                            >
                                                                <Line
                                                                    type="monotone"
                                                                    dataKey="valor"
                                                                    stroke="#ff4d0a"
                                                                    strokeWidth={1.4}
                                                                    dot={false}
                                                                />
                                                            </LineChart>
                                                        </ResponsiveContainer>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <footer className="commodity-source">
                                <span>
                                    World Bank Pink Sheet
                                    {dataEdicao
                                        ? ` · Edição ${dataEdicao}`
                                        : ""}
                                </span>

                                <span>
                                    Cotações internacionais mensais · Licença{" "}
                                    {dados?.snapshot?.licenca || "CC BY 4.0"}
                                </span>

                                <a
                                    href="https://commodityorigins.com/developers/"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Consultar fonte
                                </a>
                            </footer>
                        </section>
                    </>
                )}
            </main>
        </div >
    );
}