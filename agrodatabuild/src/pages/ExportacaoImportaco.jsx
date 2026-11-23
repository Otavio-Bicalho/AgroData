import { useCallback, useEffect, useState } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import Sidebar from "../components/Sidebar";
import { getExportacaoImportacao } from "../services/Api";
import "../assets/css/ExportacaoImportacao.css";

const PERIODOS = [
    { valor: "12", rotulo: "Últimos 12 meses" },
    { valor: "6", rotulo: "Últimos 6 meses" },
    { valor: "3", rotulo: "Últimos 3 meses" },
];

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});

function formatarMoeda(valor) {
    if (
        valor == null ||
        !Number.isFinite(Number(valor))
    ) {
        return "—";
    }

    return moeda.format(Number(valor));
}

function formatarData(valor) {
    if (!valor) {
        return "—";
    }

    const partes = String(valor).slice(0, 10).split("-");

    if (partes.length !== 3) {
        return valor;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function abreviarValor(valor) {
    if (valor >= 1_000_000_000) {
        return `${(valor / 1_000_000_000).toLocaleString(
            "pt-BR",
            { maximumFractionDigits: 1 }
        )} bi`;
    }

    if (valor >= 1_000_000) {
        return `${(valor / 1_000_000).toLocaleString(
            "pt-BR",
            { maximumFractionDigits: 1 }
        )} mi`;
    }

    return valor.toLocaleString("pt-BR");
}

export default function ExportacaoImportacao() {
    const [periodo, setPeriodo] = useState("12");
    const [dados, setDados] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const carregarDados = useCallback(async () => {
        setCarregando(true);
        setErro("");

        try {
            const resposta = await getExportacaoImportacao(
                Number(periodo)
            );

            setDados(resposta);
        } catch (erroResposta) {
            console.error(
                "Erro ao carregar dados do Comex Stat:",
                erroResposta
            );

            setErro(
                "Não foi possível carregar os dados de comércio exterior. Tente novamente."
            );
        } finally {
            setCarregando(false);
        }
    }, [periodo]);

    useEffect(() => {
        carregarDados();
    }, [carregarDados]);

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content analises-page">

           
                <div className="export-header">
                    <div className="export-title">
                        <h1>Exportação e Importação</h1>
                    </div>

                    <div className="export-filters">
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
                </div>

                <p className="export-update">
                    Data de atualização:{" "}
                    {formatarData(dados?.atualizadoEm)}
                </p>

                {erro && (
                    <div className="export-error" role="alert">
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
                    <div className="export-loading" role="status">
                        Carregando dados do Comex Stat...
                    </div>
                ) : (
                    <>
                        <section
                            className="export-cards"
                            aria-label="Resumo do comércio exterior"
                        >
                            <article className="export-card">
                                <h2>Exportação</h2>
                                <strong>
                                    {formatarMoeda(dados?.totais.exportacao)}
                                </strong>
                                <span>Valor US$ FOB</span>
                            </article>

                            <article className="export-card">
                                <h2>Importação</h2>
                                <strong>
                                    {formatarMoeda(dados?.totais.importacao)}
                                </strong>
                                <span>Valor US$ FOB</span>
                            </article>

                            <article className="export-card">
                                <h2>Saldo Comercial</h2>
                                <strong
                                    className={
                                        dados?.totais.saldo < 0
                                            ? "export-negative"
                                            : ""
                                    }
                                >
                                    {formatarMoeda(dados?.totais.saldo)}
                                </strong>
                                <span>Exportação − Importação</span>
                            </article>
                        </section>

                        <section className="export-highlights">
                            <article className="export-destinations">
                                <h2>Principais destinos</h2>

                                <div className="export-table-scroll">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Destino</th>
                                                <th>Principal grupo</th>
                                                <th>Valor US$ FOB</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {dados?.destinos?.length ? (
                                                dados.destinos.map((item) => (
                                                    <tr key={item.destino}>
                                                        <td>{item.destino}</td>
                                                        <td>{item.produto}</td>
                                                        <td>{formatarMoeda(item.valor)}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="3">
                                                        Sem dados para este período.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </article>

                            <article className="export-products-card">
                                <h2>Produtos mais exportados</h2>
                                <p className="export-products-note">
                                    Participação entre os grupos exibidos
                                </p>

                                <div className="export-products-list">
                                    {(dados?.produtos || []).map((item) => (
                                        <div
                                            className="export-product"
                                            key={item.nome}
                                        >
                                            <div className="export-product-label">
                                                <span>{item.nome}</span>
                                                <span>
                                                    {item.percentual.toLocaleString(
                                                        "pt-BR",
                                                        { maximumFractionDigits: 0 }
                                                    )}
                                                    %
                                                </span>
                                            </div>

                                            <div className="export-product-track">
                                                <div
                                                    className="export-product-bar"
                                                    style={{
                                                        width: `${item.percentual}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </article>
                        </section>

                        <section className="export-chart-card">
                            <h2>
                                Exportações x importações por período
                            </h2>

                            {dados?.serieMensal?.length ? (
                                <div className="export-chart">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <BarChart
                                            data={dados.serieMensal}
                                            margin={{
                                                top: 12,
                                                right: 12,
                                                bottom: 0,
                                                left: 8,
                                            }}
                                            barGap={5}
                                        >
                                            <CartesianGrid
                                                vertical={false}
                                                stroke="#eceff1"
                                                strokeDasharray="3 4"
                                            />

                                            <XAxis
                                                dataKey="mes"
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{
                                                    fill: "#777",
                                                    fontSize: 10,
                                                }}
                                            />

                                            <YAxis
                                                tickFormatter={abreviarValor}
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{
                                                    fill: "#8b9299",
                                                    fontSize: 9,
                                                }}
                                                width={48}
                                            />

                                            <Tooltip
                                                formatter={(valor) => [
                                                    formatarMoeda(valor),
                                                    "",
                                                ]}
                                                labelFormatter={(label, itensTooltip) =>
                                                    itensTooltip?.[0]?.payload?.referencia ||
                                                    label
                                                }
                                                contentStyle={{
                                                    borderRadius: 9,
                                                    borderColor: "#e7e7e7",
                                                    fontSize: 11,
                                                }}
                                            />

                                            <Bar
                                                dataKey="exportacao"
                                                name="Exportação"
                                                fill="#f26522"
                                                radius={[3, 3, 0, 0]}
                                                maxBarSize={18}
                                            />

                                            <Bar
                                                dataKey="importacao"
                                                name="Importação"
                                                fill="#82acba"
                                                radius={[3, 3, 0, 0]}
                                                maxBarSize={18}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="export-empty-chart">
                                    Não há dados mensais para o período selecionado.
                                </div>
                            )}

                            <div className="export-chart-legend">
                                <span>
                                    <i className="legend-export" />
                                    Exportação
                                </span>

                                <span>
                                    <i className="legend-import" />
                                    Importação
                                </span>

                                <span>
                                    Fonte: Comex Stat / MDIC · Valores US$ FOB
                                </span>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}