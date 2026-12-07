import axios from 'axios';

const API_URL_USUARIO = import.meta.env.VITE_API_URL_USUARIO;
const API_ANALISE = import.meta.env.VITE_API_URL_ANALISE;

let cafDap = "";

// Função Falso POST Usuário - Login
export async function getUser(email, senha) {
  try {
    const response = await axios.post(`${API_URL_USUARIO}/login`, { email, senha });
    return response.data; // O Axios já converte a resposta para JSON automaticamente

  } catch (error) {
    console.log("Retorno Axios - Usuário não localizado:", error);
    throw error;
  }
}

// Função POST Usuário - Cadastrar
export async function createUser(nome, email, senha) {
  try {
    const response = await axios.post(`${API_URL_USUARIO}/cadastrar`, { nome, email, senha });
    return response.data;

  } catch (error) {
    console.error("Retorno Axios - Erro ao criar Usuário:", error);
    throw error;
  }
}

//Editar User
export async function editarUser(email, senha) {
  try {
    const response = await axios.put(`${API_URL_USUARIO}/editar`, { email, senha });
    return response.data;

  } catch (e) {
    console.error("Retorno Axios - Erro ao deletar Usuário:", error);
    throw error;
  }
}

//Delete User
export async function deleteUser(email, senha) {
  try {
    const response = await axios.delete(`${API_URL_USUARIO}/deletar`, { email, senha });
    return response.data;

  } catch (e) {
    console.error("Retorno Axios - Erro ao deletar Usuário:", error);
    throw error;
  }
}


//Get Analises - Analise de compatibilidade - view
export async function getAnalises(idUsuario) {
  const resposta = await axios.get(API_ANALISE, {
    params: { id_usuario: idUsuario }
  });

  return resposta.data;
}

// Executar análise de compatibilidade
export async function executarAnalise(dados, idUsuario) {
  const { documentos, cafDapValido, ...dadosFormulario } = dados;

  const resposta = await axios.post(`${API_ANALISE}/executar`, {
    id_usuario: idUsuario,
    dados: {
      ...dadosFormulario,
      cafDapValido: dados.enquadramento === "AGRICULTURA_FAMILIAR"
        ? cafDap
        : ""
    }
  });

  cafDap = "";

  return resposta.data;
}

export function definirCafDapDeclarado(valor) {
  cafDap = valor;
}

export function consultarCafDapDeclarado() {
  return cafDap;
}

// GET indicadores Econômicos
// URLs das APIs externas dos indicadores
const API_INDICES = "https://www.corrigirvalor.com.br/api/indice";
const API_CAMBIO = "https://economia.awesomeapi.com.br";
const API_IBGE = "https://apisidra.ibge.gov.br/values";


function converterNumero(valor) {
  const numero = Number(String(valor).replace(",", "."));

  return Number.isFinite(numero) ? numero : null;
}


function adicionarMes(dados, periodo) {
  return dados.slice(-periodo).map((item) => ({
    ...item,
    label: new Intl.DateTimeFormat("pt-BR", {
      month: "short",
    })
      .format(new Date(`${item.date.slice(0, 7)}-01T12:00:00`))
      .replace(".", ""),
  }));
}


function converterIndice(resposta) {
  return Object.entries(resposta.valores || {})
    .sort(([mesA], [mesB]) => mesA.localeCompare(mesB))
    .map(([mes, valor]) => ({
      date: `${mes}-01`,
      valor: converterNumero(valor),
    }));
}


function converterSidra(resposta) {
  return resposta
    .slice(1)
    .map((item) => {
      const mes = String(item.D3C);

      return {
        date: `${mes.slice(0, 4)}-${mes.slice(4, 6)}-01`,
        referencia: item.D3N,
        valor: converterNumero(item.V),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Consulta os indicadores econômicos nas APIs externas
export async function getIndicadoresEconomicos(periodo = 12) {
  const diasCambio = periodo * 30;
  const trimestresPib = Math.ceil(periodo / 3);

  const [
    respostaCambio,
    respostaSelic,
    respostaAlimentos,
    respostaIpca,
    respostaIgpm,
    respostaPib,
  ] = await Promise.all([
    axios.get(`${API_CAMBIO}/json/daily/USD-BRL/${diasCambio}`),

    // Série histórica mensal da Selic
    axios.get(`${API_INDICES}/selic`),

    // IPCA do grupo Alimentação e bebidas
    axios.get(
      `${API_IBGE}/t/7060/n1/1/v/63/p/last%20${periodo}/c315/7170`
    ),

    axios.get(`${API_INDICES}/ipca`),
    axios.get(`${API_INDICES}/igp-m`),

    // PIB da agropecuária por trimestre
    axios.get(
      `${API_IBGE}/t/1846/n1/1/v/585/p/last%20${trimestresPib}/c11255/90687`
    ),
  ]);

  // Organiza o dólar do mais antigo para o mais recente
  const cambioDiario = respostaCambio.data
    .map((item) => ({
      date: new Date(Number(item.timestamp) * 1000).toISOString().slice(0, 10),
      valor: converterNumero(item.bid),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Mantém apenas a cotação mais recente de cada mês
  const cambioMensal = new Map();

  cambioDiario.forEach((item) => {
    cambioMensal.set(item.date.slice(0, 7), item);
  });

  const serieCambio = adicionarMes(
    [...cambioMensal.values()],
    periodo
  );

  const serieSelic = adicionarMes(
    converterIndice(respostaSelic.data),
    periodo
  );

  const serieAlimentos = adicionarMes(
    converterSidra(respostaAlimentos.data),
    periodo
  );

  const serieIpca = adicionarMes(
    converterIndice(respostaIpca.data),
    periodo
  );

  const serieIgpm = adicionarMes(
    converterIndice(respostaIgpm.data),
    periodo
  );

  const pibAgro = respostaPib.data
    .slice(1)
    .map((item) => ({
      referencia: item.D3N,
      valor: converterNumero(item.V) / 1000,
    }));

  const seriePibAgro = pibAgro.map((item) => ({
    label: item.referencia
      ? item.referencia.replace("trimestre", "tri")
      : "Trimestre",
    valor: item.valor,
  }));

  function ultimoItem(lista) {
    return lista[lista.length - 1] || null;
  }

  return {
    indicadores: {
      cambio: {
        valor: ultimoItem(serieCambio)?.valor,
      },
      selic: {
        valor: ultimoItem(serieSelic)?.valor,
      },
      alimentos: {
        valor: ultimoItem(serieAlimentos)?.valor,
      },
      ipca: {
        valor: ultimoItem(serieIpca)?.valor,
      },
      igpm: {
        valor: ultimoItem(serieIgpm)?.valor,
      },
      pibAgro: {
        valor: ultimoItem(pibAgro)?.valor,
        referencia: ultimoItem(pibAgro)?.referencia,
      },
    },

    series: {
      cambio: serieCambio,
      selic: serieSelic,
      alimentos: serieAlimentos,
      ipca: serieIpca,
      igpm: serieIgpm,
      pibAgro: seriePibAgro,
    },
  };
}

// Consulta os preços e o histórico das commodities na API externa
export async function getCommodities() {
  const url = "https://commodityorigins.com/data";

  const [
    respostaPrecos,
    respostaSoja,
    respostaMilho,
    respostaCafe,
  ] = await Promise.all([
    axios.get(`${url}/prices.json`),
    axios.get(`${url}/prices/soybeans.json`),
    axios.get(`${url}/prices/corn.json`),
    axios.get(`${url}/prices/coffee.json`),
  ]);

  const catalogo = respostaPrecos.data.series || [];

  function buscarSerie(slug, codigo) {
    const serie = catalogo.find(
      (item) => item.series_code === codigo
    );

    if (serie) {
      return serie;
    }

    return catalogo.find(
      (item) => item.commodity_slug === slug && item.primary
    );
  }

  function organizarHistorico(resposta, codigo) {
    const conteudo = resposta.data;

    let series = [];

    if (Array.isArray(conteudo)) {
      series = conteudo;
    } else if (Array.isArray(conteudo.series)) {
      series = conteudo.series;
    } else {
      series = Object.values(conteudo.series || {});
    }

    const serie =
      series.find(
        (item) =>
          item.series_code === codigo ||
          item.code === codigo
      ) ||
      series[0] ||
      conteudo;

    let pontos = [];

    if (
      Array.isArray(serie.dates) &&
      Array.isArray(serie.values)
    ) {
      pontos = serie.dates.map((data, indice) => [
        data,
        serie.values[indice],
      ]);
    } else {
      pontos =
        serie.points ||
        serie.observations ||
        serie.monthly ||
        serie.history ||
        serie.rows ||
        serie.values ||
        serie.prices ||
        serie.data ||
        conteudo.points ||
        conteudo.observations ||
        conteudo.monthly ||
        conteudo.history ||
        conteudo.rows ||
        [];
    }

    if (!Array.isArray(pontos) && typeof pontos === "object") {
      pontos = Object.entries(pontos);
    }

    if (!Array.isArray(pontos)) {
      return [];
    }

    return pontos
      .map((ponto) => {
        const data = Array.isArray(ponto)
          ? ponto[0]
          : ponto.date ||
          ponto.date_ref ||
          ponto.data_ref ||
          ponto.month ||
          ponto.month_ref ||
          ponto.period ||
          ponto.reference ||
          ponto.timestamp;

        const valor = Array.isArray(ponto)
          ? ponto[1]
          : ponto.value ??
          ponto.price ??
          ponto.valor;

        if (
          !data ||
          valor == null ||
          !Number.isFinite(Number(valor))
        ) {
          return null;
        }

        const referencia = String(data).match(
          /^(\d{4})[-/]?M?(\d{2})/i
        );

        if (!referencia) {
          return null;
        }

        return {
          data: `01/${referencia[2]}/${referencia[1]}`,
          valor: Number(valor),
        };
      })
      .filter(Boolean)
      .sort((a, b) => {
        const [diaA, mesA, anoA] = a.data
          .split("/")
          .map(Number);

        const [diaB, mesB, anoB] = b.data
          .split("/")
          .map(Number);

        return (
          Date.UTC(anoA, mesA - 1, diaA) -
          Date.UTC(anoB, mesB - 1, diaB)
        );
      });
  }

  const produtos = [
    {
      key: "soja",
      slug: "soybeans",
      codigo: "SOYBEANS",
      resposta: respostaSoja,
    },
    {
      key: "milho",
      slug: "corn",
      codigo: "MAIZE",
      resposta: respostaMilho,
    },
    {
      key: "cafe-arabica",
      slug: "coffee",
      codigo: "COFFEE_ARABIC",
      resposta: respostaCafe,
    },
  ];

  const itens = produtos.map((produto) => {
    const serie = buscarSerie(produto.slug, produto.codigo);
    const historico = organizarHistorico(
      produto.resposta,
      produto.codigo
    );

    return {
      key: produto.key,
      valor:
        serie?.latest_value ??
        historico.at(-1)?.valor ??
        null,
      moeda: "USD",
      unidade: serie?.unit?.replace("$/", "") || "",
      data_ref:
        serie?.latest_date ||
        historico.at(-1)?.data ||
        null,
      serie_label: serie?.series_label || "",
    };
  });

  return {
    snapshot: {
      itens,
      gerado_em: catalogo[0]?.vintage || "",
      fonte: "World Bank Commodity Price Data (Pink Sheet)",
      licenca: "CC BY 4.0",
    },

    series: {
      soja: organizarHistorico(
        respostaSoja,
        "SOYBEANS"
      ).map((ponto) => ({
        data_ref: ponto.data,
        valor: ponto.valor,
      })),

      milho: organizarHistorico(
        respostaMilho,
        "MAIZE"
      ).map((ponto) => ({
        data_ref: ponto.data,
        valor: ponto.valor,
      })),

      "cafe-arabica": organizarHistorico(
        respostaCafe,
        "COFFEE_ARABIC"
      ).map((ponto) => ({
        data_ref: ponto.data,
        valor: ponto.valor,
      })),
    },
  };
}


// Consulta exportações e importações no Comex Stat
export async function getExportacaoImportacao(meses = 12) {
  const url = "https://api-comexstat.mdic.gov.br";

  const respostaAtualizacao = await axios.get(
    `${url}/general/dates/updated`
  );

  const agora = new Date();

  const ultimoMes = new Date(
    Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), 1)
  );

  ultimoMes.setUTCMonth(ultimoMes.getUTCMonth() - 1);

  const inicio = new Date(ultimoMes);

  inicio.setUTCMonth(inicio.getUTCMonth() - meses + 1);

  function formatoMes(data) {
    const ano = data.getUTCFullYear();
    const mes = String(data.getUTCMonth() + 1).padStart(2, "0");

    return `${ano}-${mes}`;
  }

  const periodo = {
    from: formatoMes(inicio),
    to: formatoMes(ultimoMes),
  };

  // Divide o intervalo por ano para a API retornar os dados corretamente.
  const periodosPorAno = [];
  const cursor = new Date(inicio);

  while (cursor <= ultimoMes) {
    const fimDoAno = new Date(
      Date.UTC(cursor.getUTCFullYear(), 11, 1)
    );

    const fimDoPeriodo =
      fimDoAno < ultimoMes ? fimDoAno : ultimoMes;

    periodosPorAno.push({
      from: formatoMes(cursor),
      to: formatoMes(fimDoPeriodo),
    });

    cursor.setUTCMonth(fimDoPeriodo.getUTCMonth() + 1);
  }

  async function consultar(
    fluxo,
    detalhes = [],
    detalharPorMes = true
  ) {
    const respostas = await Promise.all(
      periodosPorAno.map((periodoConsulta) =>
        axios.post(`${url}/general?language=pt`, {
          flow: fluxo,
          monthDetail: detalharPorMes,
          period: periodoConsulta,
          filters: [],
          details: detalhes,
          metrics: ["metricFOB", "metricKG"],
        })
      )
    );

    return respostas.flatMap((resposta) => {
      if (resposta.data?.success === false) {
        throw new Error(
          resposta.data.message ||
          "A API do Comex Stat retornou um erro."
        );
      }

      return resposta.data?.data?.list || [];
    });
  }

  const [
    exportacoesMensais,
    importacoesMensais,
    exportacoesDetalhadas,
  ] = await Promise.all([
    consultar("export"),
    consultar("import"),
    consultar("export", ["country", "chapter"], false),
  ]);

  function valorFOB(item) {
    return Number(item.metricFOB) || 0;
  }

  function organizarMeses(lista) {
    const mesesPorReferencia = new Map();

    lista.forEach((item) => {
      const ano = Number(item.year);
      const mes = Number(item.monthNumber);

      if (!ano || !mes) {
        return;
      }

      const referencia = `${ano}-${String(mes).padStart(2, "0")}`;

      const mesExistente = mesesPorReferencia.get(referencia) || {
        referencia,
        mes: new Date(
          Date.UTC(ano, mes - 1, 1)
        ).toLocaleDateString("pt-BR", {
          month: "short",
          timeZone: "UTC",
        }),
        valor: 0,
      };

      mesExistente.valor += valorFOB(item);

      mesesPorReferencia.set(referencia, mesExistente);
    });

    return mesesPorReferencia;
  }

  const mesesExportacao = organizarMeses(exportacoesMensais);
  const mesesImportacao = organizarMeses(importacoesMensais);

  const referencias = [];
  const cursorSerie = new Date(inicio);

  while (cursorSerie <= ultimoMes) {
    referencias.push(formatoMes(cursorSerie));
    cursorSerie.setUTCMonth(cursorSerie.getUTCMonth() + 1);
  }

  const serieMensal = referencias.map((referencia) => {
    const exportacao = mesesExportacao.get(referencia);
    const importacao = mesesImportacao.get(referencia);

    const mes =
      exportacao?.mes ||
      importacao?.mes ||
      new Date(`${referencia}-01T00:00:00Z`).toLocaleDateString(
        "pt-BR",
        {
          month: "short",
          timeZone: "UTC",
        }
      );

    return {
      referencia,
      mes,
      exportacao: exportacao?.valor || 0,
      importacao: importacao?.valor || 0,
    };
  });

  const totais = serieMensal.reduce(
    (resultado, item) => ({
      exportacao: resultado.exportacao + item.exportacao,
      importacao: resultado.importacao + item.importacao,
    }),
    {
      exportacao: 0,
      importacao: 0,
    }
  );

  function classificarCapitulo(item) {
    const capitulo = String(
      item.chapterCode ??
      item.chapterNumber ??
      item.chapter ??
      ""
    );

    const codigo = capitulo.match(/\d{1,2}/)?.[0]?.padStart(2, "0");

    if (codigo === "12") {
      return "Soja e oleaginosas";
    }

    if (codigo === "02") {
      return "Carnes";
    }

    if (codigo === "09") {
      return "Café";
    }

    if (codigo === "47") {
      return "Celulose";
    }

    return "Outros produtos";
  }

  const valoresPorDestino = new Map();
  const valoresPorProduto = new Map();

  exportacoesDetalhadas.forEach((item) => {
    const destino =
      item.country || item.countryName || "Não informado";

    const produto = classificarCapitulo(item);
    const valor = valorFOB(item);

    if (destino !== "Brasil") {
      const destinoExistente = valoresPorDestino.get(destino) || {
        destino,
        produtos: new Map(),
        valor: 0,
      };

      destinoExistente.valor += valor;

      destinoExistente.produtos.set(
        produto,
        (destinoExistente.produtos.get(produto) || 0) + valor
      );

      valoresPorDestino.set(destino, destinoExistente);
    }

    valoresPorProduto.set(
      produto,
      (valoresPorProduto.get(produto) || 0) + valor
    );
  });

  const destinos = [...valoresPorDestino.values()]
    .map((item) => {
      const produtoPrincipal = [...item.produtos.entries()].sort(
        (a, b) => b[1] - a[1]
      )[0];

      return {
        destino: item.destino,
        produto: produtoPrincipal?.[0] || "—",
        valor: item.valor,
      };
    })
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 3);

  const produtosPrincipais = [
    "Soja e oleaginosas",
    "Carnes",
    "Café",
    "Celulose",
  ].map((nome) => ({
    nome,
    valor: valoresPorProduto.get(nome) || 0,
  }));

  const totalProdutos = produtosPrincipais.reduce(
    (total, item) => total + item.valor,
    0
  );

  produtosPrincipais.forEach((item) => {
    item.percentual = totalProdutos
      ? (item.valor / totalProdutos) * 100
      : 0;
  });

  return {
    atualizadoEm: respostaAtualizacao.data?.data?.updated || null,
    periodo,
    totais: {
      exportacao: totais.exportacao,
      importacao: totais.importacao,
      saldo: totais.exportacao - totais.importacao,
    },
    serieMensal,
    destinos,
    produtos: produtosPrincipais,
  };
}



const APITUBE_NOTICIAS = "https://api.apitube.io/v1/news/everything";
const APITUBE_KEY = "api_live_cT0vHWNk9Bdxwm2hcHjAtdnmnzuZKTRgcVIT1oRBrwMihSmniRuNiC";
const APITUBE_POR_PAGINA = 10; // máximo que a APITube permite no plano gratuito
const APITUBE_MAX_PAGINA = 30;
const NOTICIAS_POR_PAGINA = 9;
const NOTICIAS_MAX_PAGINAS = 20;
const buscasEmAndamento = {};

// Termo buscado no título de cada categoria.
// Na APITube a vírgula no "title" funciona como E (não OU), por isso um termo por categoria.
const NOTICIAS_CATEGORIAS = {
  todas: "agronegócio",
  soja: "soja",
  milho: "milho",
  pecuaria: "pecuária",
  safra: "safra",
  credito: "crédito rural"
};

function mensagemErroNoticias(error) {
  const status = error.response?.status;

  if (status === 401 || status === 403) return "Chave da APITube inválida ou sem permissão.";
  if (status === 429 || status === 402) {
    return "Muitas consultas seguidas às notícias. Aguarde um minuto e tente novamente.";
  }
  return "Não foi possível carregar as notícias no momento.";
}

function chaveSessaoNoticias(categoria) {
  return `agrodata_noticias_${categoria}`;
}

function lerNoticiasSessao(categoria) {
  try {
    const salvo = JSON.parse(sessionStorage.getItem(chaveSessaoNoticias(categoria)));
    if (salvo && Array.isArray(salvo.noticias)) return salvo;
  } catch {
    // sessionStorage indisponível ou conteúdo inválido: começa do zero
  }

  return { noticias: [], proximaPaginaApi: 1, temMaisNaApi: true };
}

function salvarNoticiasSessao(categoria, lista) {
  try {
    sessionStorage.setItem(chaveSessaoNoticias(categoria), JSON.stringify(lista));
  } catch {
    // sem espaço ou sessionStorage bloqueado: segue sem salvar
  }
}

function tituloNormalizado(titulo) {
  return titulo.split(" | ")[0].trim().toLowerCase();
}

async function buscarProximaPaginaNoticias(categoria, lista) {
  const resposta = await axios.get(APITUBE_NOTICIAS, {
    params: {
      title: NOTICIAS_CATEGORIAS[categoria],
      "language.code": "pt",
      "sort.by": "published_at",
      "sort.order": "desc",
      per_page: APITUBE_POR_PAGINA,
      page: lista.proximaPaginaApi,
      api_key: APITUBE_KEY
    },
    timeout: 15000
  });

  const resultados = resposta.data.results || [];

  // A mesma matéria costuma vir de vários sites; mantém só a primeira
  const vistos = new Set(lista.noticias.map((n) => tituloNormalizado(n.titulo)));

  for (const artigo of resultados) {
    if (!artigo.title || !artigo.href) continue;

    const chave = tituloNormalizado(artigo.title);
    if (vistos.has(chave)) continue;
    vistos.add(chave);

    lista.noticias.push({
      titulo: artigo.title,
      descricao: artigo.description,
      url: artigo.href,
      imagem: artigo.image,
      fonte: artigo.source?.domain || artigo.author?.name,
      publicadoEm: artigo.published_at
    });
  }

  lista.temMaisNaApi =
    Boolean(resposta.data.has_next_pages) &&
    resultados.length > 0 &&
    lista.proximaPaginaApi < APITUBE_MAX_PAGINA;
  lista.proximaPaginaApi += 1;
  salvarNoticiasSessao(categoria, lista);
}

export async function getNoticias({ categoria = "todas", pagina = 1 } = {}) {
  if (!NOTICIAS_CATEGORIAS[categoria]) categoria = "todas";

  const lista = lerNoticiasSessao(categoria);
  const inicio = (pagina - 1) * NOTICIAS_POR_PAGINA;
  const fim = inicio + NOTICIAS_POR_PAGINA;

  try {
    // Busca na API só o que ainda não está na sessão (+1 notícia para saber se há próxima página)
    while (lista.noticias.length < fim + 1 && lista.temMaisNaApi) {
      // Evita buscar a mesma página duas vezes ao mesmo tempo
      const chave = `${categoria}|${lista.proximaPaginaApi}`;
      buscasEmAndamento[chave] ??= buscarProximaPaginaNoticias(categoria, lista)
        .finally(() => delete buscasEmAndamento[chave]);
      await buscasEmAndamento[chave];

      // Se a busca foi feita por outra chamada, pega da sessão o que ela trouxe
      const salvo = lerNoticiasSessao(categoria);
      if (salvo.proximaPaginaApi > lista.proximaPaginaApi) Object.assign(lista, salvo);
    }
  } catch (error) {
    console.error("Erro ao consultar APITube:", error.response?.status, error.message);

    // Se a página pedida já está completa, mostra mesmo sem saber se existe a próxima
    if (lista.noticias.length < fim) {
      throw Object.assign(new Error(mensagemErroNoticias(error)), {
        mensagem: mensagemErroNoticias(error)
      });
    }
  }

  return {
    pagina,
    temProxima:
      pagina < NOTICIAS_MAX_PAGINAS &&
      (lista.noticias.length > fim || (lista.noticias.length === fim && lista.temMaisNaApi)),
    noticias: lista.noticias.slice(inicio, fim)
  };
}