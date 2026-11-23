import React, { useEffect, useState } from "react";
import "../assets/css/IndicadoresEconomicos.css";
import Sidebar from "../components/Sidebar";
import "../assets/css/Index.css";



export default function IndicadoresEconomicos() {
    const [moedas, setMoedas] = useState(null);
    const [historicoDolar, setHistoricoDolar] = useState([]);
    const [selic, setSelic] = useState(null);
    const [ipca, setIpca] = useState([]);
    const [igpm, setIgpm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(null);

    const carregarIndicadores = async () => {
        setLoading(true);
        setErro(null);

        try {
            const [resMoedas, resHistDolar, resSelic, resIpca, resIgpm] =
                await Promise.all([
                    fetch("https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL"),
                    fetch("https://economia.awesomeapi.com.br/json/daily/USD-BRL/10"),
                    fetch(
                        "https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/1?formato=json"
                    ),
                    fetch(
                        "https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados/ultimos/6?formato=json"
                    ),
                    fetch(
                        "https://api.bcb.gov.br/dados/serie/bcdata.sgs.189/dados/ultimos/1?formato=json"
                    ),
                ]);

            if (
                !resMoedas.ok || !resHistDolar.ok || !resSelic.ok || !resIpca.ok || !resIgpm.ok
            ) {
                throw new Error("Falha ao consultar uma ou mais APIs externas.");
            }

            const dadosMoedas = await resMoedas.json();
            const dadosHistDolar = await resHistDolar.json();
            const dadosSelic = await resSelic.json();
            const dadosIpca = await resIpca.json();
            const dadosIgpm = await resIgpm.json();

            setMoedas(dadosMoedas);
            setHistoricoDolar(dadosHistDolar.reverse());
            setSelic(dadosSelic[0]);
            setIpca(dadosIpca);
            setIgpm(dadosIgpm[0]);
        } catch (err) {
            console.error("Erro ao buscar indicadores econômicos:", err);
            setErro(
                "Não foi possível carregar os indicadores econômicos no momento."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        carregarIndicadores();
    }, []);

    const formatarDataTimestamp = (timestamp) => {
        const data = new Date(Number(timestamp) * 1000);
        return data.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
        });
    };

    const valoresDolar = historicoDolar.map((item) => parseFloat(item.bid));
    const minDolar = valoresDolar.length ? Math.min(...valoresDolar) * 0.995 : 0;
    const maxDolar = valoresDolar.length ? Math.max(...valoresDolar) * 1.005 : 1;

    const variacaoDolar = parseFloat(moedas?.USDBRL?.pctChange || 0);
    const variacaoEuro = parseFloat(moedas?.EURBRL?.pctChange || 0);

    return (

        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content">
                <h1 className="ag-page-title">
                    Indicadores econômicos
                </h1>
      

         
                
                    <header className="indicadores-header">
                        <div>
                            <p className="indicadores-subtitle">
                                Monitoramento macroeconômico em tempo real para o agronegócio
                                (BCB & AwesomeAPI)
                            </p>
                        </div>
                        <button
                            onClick={carregarIndicadores}
                            disabled={loading}
                            className="indicadores-button"
                        >
                            {loading ? "Atualizando..." : "Atualizar Dados"}
                        </button>
                    </header>

                    {erro && <div className="indicadores-error">{erro}</div>}

                    {loading ? (
                        <div className="indicadores-loading">
                            Carregando indicadores do Banco Central e câmbio...
                        </div>
                    ) : (
                        <>
                            <section className="indicadores-cards-grid">
                                <div className="indicadores-card">
                                    <span className="indicadores-card-label">
                                        Dólar Comercial (USD/BRL)
                                    </span>
                                    <strong className="indicadores-card-value">
                                        R$ {parseFloat(moedas?.USDBRL?.bid || 0).toFixed(2)}
                                    </strong>
                                    <span
                                        className={`indicadores-badge ${variacaoDolar >= 0
                                            ? "indicadores-badge-positivo"
                                            : "indicadores-badge-negativo"
                                            }`}
                                    >
                                        {variacaoDolar >= 0 ? "+" : ""}
                                        {moedas?.USDBRL?.pctChange}% hoje
                                    </span>
                                </div>

                                <div className="indicadores-card">
                                    <span className="indicadores-card-label">Euro (EUR/BRL)</span>
                                    <strong className="indicadores-card-value">
                                        R$ {parseFloat(moedas?.EURBRL?.bid || 0).toFixed(2)}
                                    </strong>
                                    <span
                                        className={`indicadores-badge ${variacaoEuro >= 0
                                            ? "indicadores-badge-positivo"
                                            : "indicadores-badge-negativo"
                                            }`}
                                    >
                                        {variacaoEuro >= 0 ? "+" : ""}
                                        {moedas?.EURBRL?.pctChange}% hoje
                                    </span>
                                </div>

                                <div className="indicadores-card">
                                    <span className="indicadores-card-label">
                                        Taxa Selic (Meta)
                                    </span>
                                    <strong className="indicadores-card-value">
                                        {selic?.valor}% a.a.
                                    </strong>
                                    <span className="indicadores-card-meta">
                                        Ref.: {selic?.data}
                                    </span>
                                </div>

                                <div className="indicadores-card">
                                    <span className="indicadores-card-label">
                                        IPCA (Inflação Mensal)
                                    </span>
                                    <strong className="indicadores-card-value">
                                        {ipca[ipca.length - 1]?.valor}%
                                    </strong>
                                    <span className="indicadores-card-meta">
                                        Ref.: {ipca[ipca.length - 1]?.data}
                                    </span>
                                </div>

                                <div className="indicadores-card">
                                    <span className="indicadores-card-label">IGP-M (FGV)</span>
                                    <strong className="indicadores-card-value">
                                        {igpm?.valor}%
                                    </strong>
                                    <span className="indicadores-card-meta">
                                        Ref.: {igpm?.data}
                                    </span>
                                </div>
                            </section>

                            <section className="indicadores-charts-grid">
                                <div className="indicadores-panel">
                                    <h2 className="indicadores-panel-title">
                                        Variação do Dólar (Últimos 10 dias)
                                    </h2>
                                    <div className="indicadores-bar-chart">
                                        {historicoDolar.map((dia, index) => {
                                            const valor = parseFloat(dia.bid);
                                            const alturaPercentual = Math.max(
                                                15,
                                                ((valor - minDolar) / (maxDolar - minDolar || 1)) * 100
                                            );

                                            return (
                                                <div key={index} className="indicadores-bar-column">
                                                    <span className="indicadores-bar-top-label">
                                                        {valor.toFixed(2)}
                                                    </span>
                                                    <div
                                                        className="indicadores-bar-fill"
                                                        style={{ height: `${alturaPercentual}%` }}
                                                        title={`R$ ${valor.toFixed(4)}`}
                                                    />
                                                    <span className="indicadores-bar-bottom-label">
                                                        {formatarDataTimestamp(dia.timestamp)}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="indicadores-panel">
                                    <h2 className="indicadores-panel-title">
                                        Histórico IPCA (Últimos 6 meses)
                                    </h2>
                                    <table className="indicadores-table">
                                        <thead>
                                            <tr>
                                                <th className="indicadores-th">Data de Referência</th>
                                                <th className="indicadores-th">Variação Mensal (%)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {ipca.map((item, idx) => (
                                                <tr key={idx} className="indicadores-tr">
                                                    <td className="indicadores-td">{item.data}</td>
                                                    <td className="indicadores-td">
                                                        <strong>{item.valor}%</strong>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        </>
                    )}
                </main>
            </div>


    );
}