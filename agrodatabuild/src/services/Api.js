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

// GET Notícias do agro (APITube, via backend)
// As notícias de cada categoria ficam guardadas no sessionStorage (somem ao fechar a aba).
// O backend devolve páginas de 10 da APITube; aqui elas são juntadas, as repetidas
// são removidas e o site mostra páginas de 9.
const NOTICIAS_POR_PAGINA = 9;
const NOTICIAS_MAX_PAGINAS = 20;
const buscasEmAndamento = {};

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
  const resposta = await axios.get("/noticias", {
    params: { categoria, paginaApi: lista.proximaPaginaApi }
  });

  // A mesma matéria costuma vir de vários sites; mantém só a primeira
  const vistos = new Set(lista.noticias.map((n) => tituloNormalizado(n.titulo)));

  for (const noticia of resposta.data.noticias) {
    const chave = tituloNormalizado(noticia.titulo);
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    lista.noticias.push(noticia);
  }

  lista.proximaPaginaApi += 1;
  lista.temMaisNaApi = resposta.data.temMais;
  salvarNoticiasSessao(categoria, lista);
}

export async function getNoticias({ categoria = "todas", pagina = 1 } = {}) {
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
    // Se a página pedida já está completa, mostra mesmo sem saber se existe a próxima
    if (lista.noticias.length < fim) throw error;
  }

  return {
    pagina,
    temProxima:
      pagina < NOTICIAS_MAX_PAGINAS &&
      (lista.noticias.length > fim || (lista.noticias.length === fim && lista.temMaisNaApi)),
    noticias: lista.noticias.slice(inicio, fim)
  };
}
