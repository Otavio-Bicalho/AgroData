import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/img/logo_agrodata.png";
import {
  buscarDadosCommodities,
  SERIES_COMMODITIES,
} from "../services/CommoditiesApi.js";
import "../assets/css/PrecosCommodities.css";

const PERIODOS = [6, 12, 24];

function numero(valor) {
  if (valor === null || valor === undefined || valor === "") return null;
  const resultado = Number(valor);
  return Number.isFinite(resultado) ? resultado : null;
}

function formatarNumero(valor, casas = 2) {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  }).format(valor);
}

function formatarMes(data, comAno = true) {
  const [ano, mes] = String(data).slice(0, 7).split("-").map(Number);
  if (!ano || !mes) return String(data);

  return new Intl.DateTimeFormat("pt-BR", {
    month: "short",
    ...(comAno ? { year: "2-digit" } : {}),
  })
    .format(new Date(ano, mes - 1, 1))
    .replace(".", "");
}

function obterObservacoes(linhas, serie) {
  return linhas
    .map((linha) => ({
      data: String(linha.date),
      valor: numero(linha[serie.chave]),
    }))
    .filter((item) => item.valor !== null)
    .sort((a, b) => a.data.localeCompare(b.data));
}

function calcularVariacao(atual, anterior) {
  if (atual === null || anterior === null || anterior === 0) return null;
  return ((atual - anterior) / Math.abs(anterior)) * 100;
}

function formatarVariacao(variacao) {
  if (variacao === null) return "Sem comparação";
  const sinal = variacao > 0 ? "+" : "";
  return `${sinal}${formatarNumero(variacao, 1)}%`;
}

function classeVariacao(variacao) {
  if (variacao === null || variacao === 0) return "market-change--neutral";
  return variacao > 0 ? "market-change--up" : "market-change--down";
}

function calcularResumo(linhas, serie) {
  const observacoes = obterObservacoes(linhas, serie);
  const atual = observacoes.at(-1);
  const anterior = observacoes.at(-2);
  const anteriorAno = observacoes.at(-13);

  return {
    atual,
    variacaoMes: calcularVariacao(atual?.valor ?? null, anterior?.valor ?? null),
    variacaoAno: calcularVariacao(atual?.valor ?? null, anteriorAno?.valor ?? null),
  };
}

function construirGrafico(observacoes) {
  if (!observacoes.length) return null;

  const largura = 760;
  const altura = 286;
  const margem = { topo: 20, direita: 20, baixo: 42, esquerda: 62 };
  const valores = observacoes.map((item) => item.valor);
  const minimo = Math.min(...valores);
  const maximo = Math.max(...valores);
  const amplitude = maximo - minimo || Math.max(Math.abs(maximo) * 0.08, 1);
  const inicioX = margem.esquerda;
  const fimX = largura - margem.direita;
  const inicioY = margem.topo;
  const fimY = altura - margem.baixo;
  const pontos = observacoes.map((item, indice) => {
    const progresso = observacoes.length === 1 ? 0.5 : indice / (observacoes.length - 1);
    return {
      ...item,
      x: inicioX + progresso * (fimX - inicioX),
      y: fimY - ((item.valor - minimo) / amplitude) * (fimY - inicioY),
    };
  });
  const linha = pontos
    .map((ponto, indice) => `${indice === 0 ? "M" : "L"} ${ponto.x} ${ponto.y}`)
    .join(" ");
  const area = `${linha} L ${fimX} ${fimY} L ${inicioX} ${fimY} Z`;
  const rotulos = pontos.length === 1
    ? [pontos[0]]
    : [pontos[0], pontos[Math.floor((pontos.length - 1) / 2)], pontos.at(-1)];

  return {
    largura,
    altura,
    margem,
    minimo,
    maximo,
    inicioX,
    fimX,
    inicioY,
    fimY,
    pontos,
    linha,
    area,
    rotulos,
    amplitude,
  };
}

function GraficoHistorico({ observacoes, serie }) {
  const grafico = construirGrafico(observacoes);
  if (!grafico) {
    return <div className="market-chart-empty">Não há histórico disponível para esta série.</div>;
  }

  const linhasGrade = [0, 1, 2, 3].map((indice) => {
    const y = grafico.inicioY + (indice / 3) * (grafico.fimY - grafico.inicioY);
    const valor = grafico.maximo - (indice / 3) * grafico.amplitude;
    return { y, valor };
  });

  return (
    <div className="market-chart-wrap">
      <svg
        className="market-chart"
        viewBox={`0 0 ${grafico.largura} ${grafico.altura}`}
        role="img"
        aria-label={`Histórico mensal de ${serie.nome} em ${serie.unidade}`}
      >
        <defs>
          <linearGradient id="market-area-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={serie.cor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={serie.cor} stopOpacity="0" />
          </linearGradient>
        </defs>
        {linhasGrade.map(({ y, valor }) => (
          <g key={y}>
            <line
              x1={grafico.inicioX}
              x2={grafico.fimX}
              y1={y}
              y2={y}
              className="market-chart-gridline"
            />
            <text x="4" y={y + 4} className="market-chart-axis-label">
              {formatarNumero(valor, 0)}
            </text>
          </g>
        ))}
        <path d={grafico.area} fill="url(#market-area-gradient)" />
        <path d={grafico.linha} fill="none" stroke={serie.cor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {grafico.pontos.map((ponto) => (
          <circle key={ponto.data} cx={ponto.x} cy={ponto.y} r="3" fill={serie.cor}>
            <title>{`${formatarMes(ponto.data)} · ${formatarNumero(ponto.valor)} ${serie.unidade}`}</title>
          </circle>
        ))}
        {grafico.rotulos.map((ponto, indice) => (
          <text
            key={`${ponto.data}-${indice}`}
            x={ponto.x}
            y={grafico.altura - 12}
            textAnchor={indice === 0 ? "start" : indice === grafico.rotulos.length - 1 ? "end" : "middle"}
            className="market-chart-axis-label"
          >
            {formatarMes(ponto.data)}
          </text>
        ))}
      </svg>
      <div className="market-chart-unit">Valores na unidade de referência: {serie.unidade}</div>
    </div>
  );
}

function CardCommodidade({ serie, resumo, usdBrl, selecionada, onSelecionar }) {
  const atual = resumo?.atual?.valor;
  const valorReais = atual !== undefined && usdBrl ? atual * usdBrl : null;

  return (
    <button
      type="button"
      className={`market-commodity-card${selecionada ? " market-commodity-card--selected" : ""}`}
      onClick={onSelecionar}
      aria-pressed={selecionada}
    >
      <span className="market-card-topline">
        <span className="market-commodity-dot" style={{ backgroundColor: serie.cor }} />
        <span>{serie.nome}</span>
      </span>
      <strong className="market-card-value">
        {atual === undefined ? "—" : `US$ ${formatarNumero(atual)}`}
        <small>{serie.unidade.replace("US$", "")}</small>
      </strong>
      {valorReais !== null && (
        <span className="market-card-conversion">
          ≈ R$ {formatarNumero(valorReais)}{serie.unidade.replace("US$", "")}
        </span>
      )}
      <span className={`market-change ${classeVariacao(resumo?.variacaoMes ?? null)}`}>
        {formatarVariacao(resumo?.variacaoMes ?? null)} <span>no mês</span>
      </span>
      <span className="market-card-date">{resumo?.atual ? formatarMes(resumo.atual.data) : "Sem dado"}</span>
    </button>
  );
}

export default function PrecosCommodities() {
  const [linhas, setLinhas] = useState([]);
  const [usdBrl, setUsdBrl] = useState(null);
  const [serieSelecionada, setSerieSelecionada] = useState("soybeans");
  const [periodo, setPeriodo] = useState(12);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  async function atualizarDados() {
    setCarregando(true);
    setErro("");

    try {
      const dados = await buscarDadosCommodities();
      setLinhas(dados.linhas);
      setUsdBrl(dados.usdBrl);
    } catch (error) {
      console.error("Erro ao carregar preços de commodities:", error);
      setErro(error.message || "Não foi possível carregar os dados agora.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    atualizarDados();
  }, []);

  const serieAtiva = SERIES_COMMODITIES.find((serie) => serie.id === serieSelecionada) ?? SERIES_COMMODITIES[0];
  const resumoSeries = useMemo(
    () => Object.fromEntries(SERIES_COMMODITIES.map((serie) => [serie.id, calcularResumo(linhas, serie)])),
    [linhas]
  );
  const observacoesGrafico = useMemo(
    () => obterObservacoes(linhas, serieAtiva).slice(-periodo),
    [linhas, serieAtiva, periodo]
  );
  const mesMaisRecente = useMemo(() => {
    const datas = linhas.map((linha) => String(linha.date)).filter(Boolean).sort();
    return datas.at(-1) ?? null;
  }, [linhas]);

  return (
    <main className="market-page">
      <div className="market-shell">
        <nav className="market-topnav" aria-label="Navegação da página">
          <Link to="/" className="market-brand">
            <img src={logo} alt="" className="market-brand-logo" />
            <span>AgroData</span>
          </Link>
          <Link to="/" className="market-home-link">Voltar ao início</Link>
        </nav>

        <header className="market-header">
          <div>
            <div className="market-eyebrow"><span /> MERCADO RURAL</div>
            <h1>Preços e commodities</h1>
            <p>
              Referências de mercado para apoiar o planejamento da produção e dar contexto
              às alternativas de crédito rural.
            </p>
          </div>
          <div className="market-header-actions">
            {mesMaisRecente && (
              <span className="market-updated-pill">
                <span className="market-live-dot" /> Último mês: {formatarMes(mesMaisRecente)}
              </span>
            )}
            <button className="market-refresh-button" type="button" onClick={atualizarDados} disabled={carregando}>
              <span aria-hidden="true">↻</span> {carregando ? "Atualizando..." : "Atualizar preços"}
            </button>
          </div>
        </header>

        {erro && (
          <div className="market-error" role="alert">
            <div><strong>Não foi possível atualizar o mercado.</strong><span>{erro}</span></div>
            <button type="button" onClick={atualizarDados}>Tentar novamente</button>
          </div>
        )}

        <section className="market-intro-strip" aria-label="Contexto dos dados">
          <div className="market-strip-icon" aria-hidden="true">↗</div>
          <div>
            <strong>Um panorama global, conectado à realidade do produtor</strong>
            <p>Use as tendências como contexto de planejamento. Os preços são médias mensais do FMI, normalizadas para a unidade indicada.</p>
          </div>
          <span className="market-strip-tag">Médias mensais</span>
        </section>

        <section className="market-section" aria-labelledby="market-cards-title">
          <div className="market-section-heading">
            <div>
              <span className="market-section-kicker">ACOMPANHAMENTO</span>
              <h2 id="market-cards-title">Referências acompanhadas</h2>
            </div>
            {usdBrl && <span className="market-fx-note">Câmbio de referência: US$ 1 = R$ {formatarNumero(usdBrl, 4)}</span>}
          </div>

          {carregando && linhas.length === 0 ? (
            <div className="market-loading" role="status">Carregando séries mensais de mercado...</div>
          ) : (
            <div className="market-commodity-grid">
              {SERIES_COMMODITIES.map((serie) => (
                <CardCommodidade
                  key={serie.id}
                  serie={serie}
                  resumo={resumoSeries[serie.id]}
                  usdBrl={usdBrl}
                  selecionada={serie.id === serieSelecionada}
                  onSelecionar={() => setSerieSelecionada(serie.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="market-analysis-grid" aria-label="Análise de preços">
          <article className="market-panel market-chart-panel">
            <div className="market-panel-heading">
              <div>
                <span className="market-section-kicker">EVOLUÇÃO</span>
                <h2>Histórico de preços</h2>
                <p>{serieAtiva.referencia}</p>
              </div>
              <label className="market-select-wrap">
                <span className="market-sr-only">Commodity no gráfico</span>
                <select value={serieSelecionada} onChange={(event) => setSerieSelecionada(event.target.value)}>
                  {SERIES_COMMODITIES.map((serie) => (
                    <option key={serie.id} value={serie.id}>{serie.nome}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="market-chart-toolbar" role="group" aria-label="Período do gráfico">
              <span>Período</span>
              <div>
                {PERIODOS.map((meses) => (
                  <button
                    key={meses}
                    type="button"
                    className={periodo === meses ? "market-period-button market-period-button--active" : "market-period-button"}
                    onClick={() => setPeriodo(meses)}
                    aria-pressed={periodo === meses}
                  >
                    {meses} meses
                  </button>
                ))}
              </div>
            </div>
            {carregando && linhas.length === 0 ? (
              <div className="market-chart-empty">Preparando histórico...</div>
            ) : (
              <GraficoHistorico observacoes={observacoesGrafico} serie={serieAtiva} />
            )}
          </article>

          <aside className="market-panel market-summary-panel">
            <div>
              <span className="market-section-kicker">RESUMO DO MÊS</span>
              <h2>Variação mensal</h2>
              <p>Comparação entre os dois meses mais recentes disponíveis.</p>
            </div>
            <div className="market-change-list">
              {SERIES_COMMODITIES.slice(0, 6).map((serie) => {
                const resumo = resumoSeries[serie.id];
                return (
                  <button
                    type="button"
                    key={serie.id}
                    className="market-change-row"
                    onClick={() => setSerieSelecionada(serie.id)}
                  >
                    <span className="market-change-name"><span className="market-commodity-dot" style={{ backgroundColor: serie.cor }} />{serie.nome}</span>
                    <span className={`market-change ${classeVariacao(resumo?.variacaoMes ?? null)}`}>
                      {formatarVariacao(resumo?.variacaoMes ?? null)}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="market-summary-callout">
              <strong>Como interpretar</strong>
              <p>Alta ou queda descreve a variação do benchmark global. Não indica, por si só, a cotação recebida em uma praça brasileira.</p>
            </div>
          </aside>
        </section>

        <section className="market-panel market-table-panel" aria-labelledby="market-table-title">
          <div className="market-panel-heading market-table-heading">
            <div>
              <span className="market-section-kicker">DETALHAMENTO</span>
              <h2 id="market-table-title">Comparativo das commodities</h2>
            </div>
            <span className="market-table-date">Referência mais recente: {mesMaisRecente ? formatarMes(mesMaisRecente) : "—"}</span>
          </div>
          <div className="market-table-scroll">
            <table className="market-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Referência</th>
                  <th>Preço médio</th>
                  <th>Variação mensal</th>
                  <th>Variação em 12 meses</th>
                </tr>
              </thead>
              <tbody>
                {SERIES_COMMODITIES.map((serie) => {
                  const resumo = resumoSeries[serie.id];
                  const valor = resumo?.atual?.valor;
                  return (
                    <tr key={serie.id}>
                      <td><span className="market-table-product"><span className="market-commodity-dot" style={{ backgroundColor: serie.cor }} />{serie.nome}</span></td>
                      <td className="market-table-reference">{serie.referencia}</td>
                      <td className="market-table-price">
                        {valor === undefined ? "—" : `US$ ${formatarNumero(valor)} ${serie.unidade.replace("US$", "")}`}
                        <small>{resumo?.atual ? formatarMes(resumo.atual.data) : "Sem dado"}</small>
                      </td>
                      <td><span className={`market-change ${classeVariacao(resumo?.variacaoMes ?? null)}`}>{formatarVariacao(resumo?.variacaoMes ?? null)}</span></td>
                      <td><span className={`market-change ${classeVariacao(resumo?.variacaoAno ?? null)}`}>{formatarVariacao(resumo?.variacaoAno ?? null)}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="market-footer">
          <p>
            Valores são médias mensais nominais de benchmarks internacionais em dólares americanos. Café, açúcar e algodão são convertidos de centavos por libra para dólar por quilograma. A conversão para reais usa o câmbio atual e serve apenas como referência; não é cotação local, previsão ou recomendação de crédito.
          </p>
          <p>
            Fontes: <a href="https://data.imf.org/en/Datasets/PCPS" target="_blank" rel="noreferrer">FMI — Primary Commodity Price System (PCPS)</a> · <a href="https://data.imf.org/en/Resource-Pages/IMF-API" target="_blank" rel="noreferrer">API de Dados do FMI</a> · <a href="https://economia.awesomeapi.com.br/" target="_blank" rel="noreferrer">AwesomeAPI</a> para USD/BRL.
          </p>
        </footer>
      </div>
    </main>
  );
}
