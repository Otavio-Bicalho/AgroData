import { useEffect, useState } from "react";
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
import { getIndicadoresEconomicos } from "../services/Api";
import "../assets/css/IndicadoresEconomicos.css";

const metricas = {
    selic: {
        titulo: "Evolução da Taxa Selic",
        nome: "Taxa Selic",
        unidade: "% a.a.",
        casas: 2,
    },
    cambio: {
        titulo: "Evolução da Taxa de Câmbio",
        nome: "Taxa de Câmbio",
        unidade: "R$/US$",
        prefixo: "R$",
        casas: 2,
    },
    alimentos: {
        titulo: "Inflação dos Alimentos",
        nome: "Inflação dos Alimentos",
        unidade: "% no mês",
        casas: 2,
    },
    pibAgro: {
        titulo: "Evolução do PIB Agropecuário",
        nome: "PIB do Agro",
        unidade: "R$ bilhões",
        prefixo: "R$",
        casas: 1,
    },
    ipca: {
        titulo: "Evolução do IPCA",
        nome: "IPCA",
        unidade: "% no mês",
        casas: 2,
    },
    igpm: {
        titulo: "Evolução do IGP-M",
        nome: "IGP-M",
        unidade: "% no mês",
        casas: 2,
    },
};

const formatar = (valor, casas = 2) => {
    if (
        valor === null ||
        valor === undefined ||
        !Number.isFinite(Number(valor))
    ) {
        return "—";
    }

    return Number(valor).toLocaleString("pt-BR", {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
    });
};

function TooltipGrafico({ active, payload, label, metrica }) {
    if (!active || !payload?.length) {
        return null;
    }

    return (
        <div className="indicadores-tooltip">
            <span>{label}</span>
            <strong>
                {metrica.prefixo ? `${metrica.prefixo} ` : ""}
                {formatar(payload[0].value, metrica.casas)} {metrica.unidade}
            </strong>
        </div>
    );
}

export default function IndicadoresEconomicos() {
    const [dados, setDados] = useState(null);
    const [periodo, setPeriodo] = useState(12);
    const [indicador, setIndicador] = useState("selic");
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");
    const [recarregar, setRecarregar] = useState(0);

    useEffect(() => {
        setLoading(true);
        setErro("");

        getIndicadoresEconomicos(periodo).then((resposta) => setDados(resposta))
            .catch((error) => {
                console.error("Erro ao carregar indicadores econômicos:", error);
                setErro(
                    "Não foi possível carregar os indicadores. Verifique sua conexão e tente novamente."
                );
            })
            .finally(() => setLoading(false));
    }, [periodo, recarregar]);

    const metricaAtual = metricas[indicador];
    const pontos = dados?.series?.[indicador] || [];

    const cards = [
        {
            key: "cambio",
            titulo: "Taxa de Câmbio",
            dado: dados?.indicadores?.cambio,
            unidade: "USD/BRL",
            prefixo: "R$",
            casas: 2,
        },
        {
            key: "alimentos",
            titulo: "Inflação dos Alimentos",
            dado: dados?.indicadores?.alimentos,
            unidade: "IPCA · mensal",
            casas: 2,
            sufixo: "%",
        },
        {
            key: "selic",
            titulo: "Taxa Selic",
            dado: dados?.indicadores?.selic,
            unidade: "",
            casas: 2,
            sufixo: "%",
        },
        {
            key: "pibAgro",
            titulo: "PIB do Agro",
            dado: dados?.indicadores?.pibAgro,
            unidade: "Último trimestre - R$ bi",
            prefixo: "R$",
            casas: 1,
        },
        {
            key: "ipca",
            titulo: "IPCA",
            dado: dados?.indicadores?.ipca,
            unidade: "Variação mensal",
            casas: 2,
            sufixo: "%",
        },
        {
            key: "igpm",
            titulo: "IGP-M",
            dado: dados?.indicadores?.igpm,
            unidade: "Variação mensal",
            casas: 2,
            sufixo: "%",
        },
    ];

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content indicadores-content">

                <div className="indicadores-heading">
                    <h1 className="ag-page-title">


                        Indicadores Econômicos</h1>

                </div>
                <div>
                    <div className="indicadores-filtros">
                        <label>
                            <span>Período:</span>
                            <select
                                value={periodo}
                                onChange={(event) =>
                                    setPeriodo(Number(event.target.value))
                                }
                                aria-label="Período do gráfico"
                            >
                                <option value={6}>Últimos 6 meses</option>
                                <option value={12}>Últimos 12 meses</option>
                                <option value={24}>Últimos 24 meses</option>
                            </select>
                        </label>


                    </div>
                </div>

                {erro && (
                    <div className="indicadores-error" role="alert">
                        {erro}
                        <button onClick={() => setRecarregar(recarregar + 1)}>
                            Tentar novamente
                        </button>
                    </div>
                )}

                <section
                    className="indicadores-cards-grid"
                    aria-label="Resumo dos indicadores"
                >
                    {cards.map((card) => (
                        <article className="indicadores-card" key={card.key}>
                            <h2>{card.titulo}</h2>

                            <div className="indicadores-card-reading">
                                <strong>
                                    {card.prefixo && <span>{card.prefixo}</span>}
                                    {loading && !dados
                                        ? "—"
                                        : formatar(card.dado?.valor, card.casas)}
                                    {card.sufixo && <span>{card.sufixo}</span>}
                                </strong>
                            </div>

                            <div className="indicadores-card-footer">
                                <span>{card.unidade}</span>
                                {card.dado?.referencia && (
                                    <small>Ref. {card.dado.referencia}</small>
                                )}
                            </div>
                        </article>
                    ))}
                </section>

                <section className="indicadores-chart-panel">
                    <div className="indicadores-chart-heading">
                        <div>
                            <h2>{metricaAtual.titulo}</h2>
                            {loading && (
                                <span className="indicadores-updating">
                                    Atualizando dados…
                                </span>
                            )}
                        </div>

                        <label className="indicadores-chart-select-wrap">
                            <span className="sr-only">Indicador exibido no gráfico</span>
                            <select
                                value={indicador}
                                onChange={(event) => setIndicador(event.target.value)}
                            >
                                {Object.entries(metricas).map(([key, metrica]) => (
                                    <option key={key} value={key}>
                                        {metrica.nome}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="indicadores-chart">
                        {pontos.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={pontos}
                                    margin={{ top: 18, right: 8, bottom: 0, left: 8 }}
                                >
                                    <CartesianGrid
                                        vertical={true}
                                        horizontal={false}
                                        stroke="#f0eef0"
                                    />

                                    <XAxis
                                        dataKey="label"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: "#9b9b9b", fontSize: 11 }}
                                        dy={10}
                                        minTickGap={20}
                                    />

                                    <YAxis
                                        hide
                                        domain={["dataMin - 0.5", "dataMax + 0.5"]}
                                    />

                                    <Tooltip
                                        content={<TooltipGrafico metrica={metricaAtual} />}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="valor"
                                        stroke="#ff4b0b"
                                        strokeWidth={1.7}
                                        dot={{
                                            r: 2.5,
                                            fill: "#fff",
                                            stroke: "#111",
                                            strokeWidth: 1.5,
                                        }}
                                        activeDot={{
                                            r: 4,
                                            fill: "#ff4b0b",
                                            stroke: "#fff",
                                            strokeWidth: 2,
                                        }}
                                        connectNulls
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="indicadores-chart-empty">
                                {loading
                                    ? "Buscando série histórica…"
                                    : "Não há histórico disponível para este indicador."}
                            </div>
                        )}
                    </div>

                    <div className="indicadores-chart-source">
                        Fontes: Banco Central do Brasil e IBGE · atualização ao abrir ou
                        alterar o período
                    </div>
                </section>
            </main>
        </div >
    );
}