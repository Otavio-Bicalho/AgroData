import axios from 'axios';

const API_URL_USUARIO = import.meta.env.VITE_API_URL_USUARIO;
const API_ANALISE = import.meta.env.VITE_API_URL_ANALISE;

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


//Get Analises - Analise de compatibilidade - view
export async function getAnalises(idUsuario) {
    const resposta = await axios.get(API_ANALISE, {
        params: { id_usuario: idUsuario }
    });

    return resposta.data;
}

// GET Notícias do agro (APITube)
// Chamada direta do navegador para a APITube. A chave vai no parâmetro "api_key" da URL
// (e não no cabeçalho X-API-Key): assim o navegador não faz a pré-verificação de CORS,
// cuja resposta da APITube vem com cabeçalho duplicado e seria bloqueada.
// Atenção: por estar no frontend, a chave fica visível no DevTools para quem usa o site.
// As notícias de cada categoria ficam guardadas no sessionStorage (somem ao fechar a aba).
// A APITube devolve páginas de 10; aqui elas são juntadas, as repetidas
// são removidas e o site mostra páginas de 9.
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
