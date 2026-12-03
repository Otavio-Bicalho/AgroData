const USD_BRL_URL = "/exchange-rate";
const COMMODITIES_URL = "/commodities";
const MESES_HISTORICO = 36;

const MAPEAMENTO_SERIES = {
  PSOYB: { chave: "soybeans", fator: 1 },
  PMAIZMT: { chave: "maize", fator: 1 },
  PCOFFOTM: { chave: "coffee_arabica", fator: 2.20462262185 / 100 },
  PCOFFROB: { chave: "coffee_robusta", fator: 2.20462262185 / 100 },
  PSUGAISA: { chave: "sugar_world", fator: 2.20462262185 / 100 },
  PCOTTIND: { chave: "cotton", fator: 2.20462262185 / 100 },
  PWHEAMT: { chave: "wheat_us_hrw", fator: 1 },
  PUREA: { chave: "urea", fator: 1 },
};

async function buscarResposta(url, accept) {
  const response = await fetch(url, {
    headers: { Accept: accept },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`A consulta retornou HTTP ${response.status}.`);
  }

  return response;
}

async function buscarJson(url) {
  const response = await buscarResposta(url, "application/json");
  return response.json();
}

function descreverFalha(erro) {
  if (erro instanceof TypeError) {
    return "Falha de rede ao acessar a fonte de preços.";
  }

  return erro instanceof Error ? erro.message : "Falha inesperada na consulta.";
}

function lerCsv(texto) {
  const linhas = [];
  let linha = [];
  let campo = "";
  let entreAspas = false;
  const conteudo = texto.replace(/^\uFEFF/, "");

  for (let indice = 0; indice < conteudo.length; indice += 1) {
    const caractere = conteudo[indice];

    if (entreAspas) {
      if (caractere === '"' && conteudo[indice + 1] === '"') {
        campo += '"';
        indice += 1;
      } else if (caractere === '"') {
        entreAspas = false;
      } else {
        campo += caractere;
      }
    } else if (caractere === '"' && campo.length === 0) {
      entreAspas = true;
    } else if (caractere === ",") {
      linha.push(campo);
      campo = "";
    } else if (caractere === "\n") {
      linha.push(campo.replace(/\r$/, ""));
      linhas.push(linha);
      linha = [];
      campo = "";
    } else {
      campo += caractere;
    }
  }

  if (campo.length > 0 || linha.length > 0) {
    linha.push(campo.replace(/\r$/, ""));
    linhas.push(linha);
  }

  return linhas;
}

function normalizarPrecosCsv(texto) {
  const [cabecalho, ...registros] = lerCsv(texto);
  if (!cabecalho?.length) {
    throw new Error("A fonte de preços retornou um CSV vazio.");
  }

  const colunas = Object.fromEntries(cabecalho.map((nome, indice) => [nome, indice]));
  const indiceSerie = colunas.INDICATOR;
  const indicePeriodo = colunas.TIME_PERIOD;
  const indiceValor = colunas.OBS_VALUE;

  if ([indiceSerie, indicePeriodo, indiceValor].some((indice) => indice === undefined)) {
    throw new Error("A fonte de preços retornou colunas em formato inesperado.");
  }

  const porMes = new Map();

  registros.forEach((registro) => {
    const serie = MAPEAMENTO_SERIES[registro[indiceSerie]];
    const periodo = /^(\d{4})-M(\d{2})$/.exec(registro[indicePeriodo] ?? "");
    const valorBruto = registro[indiceValor]?.trim();
    if (!valorBruto) return;
    const valor = Number(registro[indiceValor]);

    // A resposta SDMX inclui uma linha de metadados após o cabeçalho.
    if (!serie || !periodo || !Number.isFinite(valor)) return;

    const data = `${periodo[1]}-${periodo[2]}`;
    const item = porMes.get(data) ?? { date: data };
    item[serie.chave] = valor * serie.fator;
    porMes.set(data, item);
  });

  return [...porMes.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function montarUrlCommodities() {
  const agora = new Date();
  const primeiroAno = agora.getFullYear() - Math.ceil(MESES_HISTORICO / 12);
  const inicio = `${primeiroAno}-01`;
  const fim = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
  const parametros = new URLSearchParams({ startPeriod: inicio, endPeriod: fim });
  return `${COMMODITIES_URL}?${parametros.toString()}`;
}

export async function buscarDadosCommodities() {
  const [commoditiesResult, cambioResult] = await Promise.allSettled([
    buscarResposta(montarUrlCommodities(), "application/vnd.sdmx.data+csv"),
    buscarJson(USD_BRL_URL),
  ]);

  if (commoditiesResult.status === "rejected") {
    throw new Error(
      `Não foi possível consultar a série de commodities. ${descreverFalha(commoditiesResult.reason)}`
    );
  }

  const linhas = normalizarPrecosCsv(await commoditiesResult.value.text());
  if (linhas.length === 0) {
    throw new Error("A fonte respondeu, mas não trouxe observações de preços para as séries acompanhadas.");
  }

  const cambio =
    cambioResult.status === "fulfilled"
      ? Number(cambioResult.value?.USDBRL?.bid)
      : null;

  return {
    linhas,
    usdBrl: Number.isFinite(cambio) && cambio > 0 ? cambio : null,
  };
}

export const SERIES_COMMODITIES = [
  {
    id: "soybeans",
    nome: "Soja",
    referencia: "Preço internacional de referência",
    unidade: "US$/t",
    chave: "soybeans",
    cor: "#477B5A",
  },
  {
    id: "maize",
    nome: "Milho",
    referencia: "Preço internacional de referência",
    unidade: "US$/t",
    chave: "maize",
    cor: "#D39B31",
  },
  {
    id: "coffee_arabica",
    nome: "Café arábica",
    referencia: "Arábica, convertido para dólar por kg",
    unidade: "US$/kg",
    chave: "coffee_arabica",
    cor: "#9A613D",
  },
  {
    id: "coffee_robusta",
    nome: "Café robusta",
    referencia: "Robusta, convertido para dólar por kg",
    unidade: "US$/kg",
    chave: "coffee_robusta",
    cor: "#7A5037",
  },
  {
    id: "sugar_world",
    nome: "Açúcar",
    referencia: "Açúcar mundial, convertido para dólar por kg",
    unidade: "US$/kg",
    chave: "sugar_world",
    cor: "#B7818A",
  },
  {
    id: "cotton",
    nome: "Algodão",
    referencia: "Algodão, convertido para dólar por kg",
    unidade: "US$/kg",
    chave: "cotton",
    cor: "#8098A0",
  },
  {
    id: "wheat_us_hrw",
    nome: "Trigo",
    referencia: "Preço internacional de referência",
    unidade: "US$/t",
    chave: "wheat_us_hrw",
    cor: "#B5965F",
  },
  {
    id: "urea",
    nome: "Ureia",
    referencia: "Fertilizante, preço internacional",
    unidade: "US$/t",
    chave: "urea",
    cor: "#5B8191",
  },
];
