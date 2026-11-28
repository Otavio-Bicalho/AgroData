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
export async function getNoticias({ categoria = "todas", busca = "", pagina = 1 } = {}) {
    const resposta = await axios.get("/noticias", {
        params: { categoria, busca, pagina }
    });

    return resposta.data;
}
