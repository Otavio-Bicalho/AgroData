const axios = require("axios");

const APITUBE_URL = "https://api.apitube.io/v1/news/everything";
const POR_PAGINA_API = 10; // máximo que a APITube permite no plano gratuito
const MAX_PAGINA_API = 30;

// Chave padrão da APITube, para funcionar sem configurar o .env.
// Se APITUBE_KEY estiver definida no .env, ela tem prioridade.
const APITUBE_KEY_PADRAO = "api_live_cT0vHWNk9Bdxwm2hcHjAtdnmnzuZKTRgcVIT1oRBrwMihSmniRuNiC";

// Termo buscado no título de cada categoria.
// Na APITube a vírgula no "title" funciona como E (não OU), por isso um termo por categoria.
const CATEGORIAS = {
    todas: "agronegócio",
    soja: "soja",
    milho: "milho",
    pecuaria: "pecuária",
    safra: "safra",
    credito: "crédito rural"
};

// Busca UMA página da APITube e devolve as notícias já no formato do site.
// Não guarda nada: quem junta as páginas, remove repetidas e guarda na sessão é o frontend.
async function getNoticias(req, res) {
    const apiKey = process.env.APITUBE_KEY || APITUBE_KEY_PADRAO;

    const categoria = CATEGORIAS[req.query.categoria] ? req.query.categoria : "todas";
    const paginaApi = Math.max(1, Math.min(MAX_PAGINA_API, Number(req.query.paginaApi) || 1));

    try {
        const resposta = await axios.get(APITUBE_URL, {
            params: {
                title: CATEGORIAS[categoria],
                "language.code": "pt",
                "sort.by": "published_at",
                "sort.order": "desc",
                per_page: POR_PAGINA_API,
                page: paginaApi
            },
            headers: { "X-API-Key": apiKey },
            timeout: 15000
        });

        const resultados = resposta.data.results || [];

        const noticias = resultados
            .filter(artigo => artigo.title && artigo.href)
            .map(artigo => ({
                titulo: artigo.title,
                descricao: artigo.description,
                url: artigo.href,
                imagem: artigo.image,
                fonte: artigo.source?.domain || artigo.author?.name,
                autor: artigo.author?.name,
                publicadoEm: artigo.published_at
            }));

        return res.json({
            paginaApi,
            temMais: Boolean(resposta.data.has_next_pages) &&
                resultados.length > 0 &&
                paginaApi < MAX_PAGINA_API,
            noticias
        });
    } catch (error) {
        const status = error.response?.status;
        const mensagemApi = error.response?.data?.errors?.[0]?.message || error.response?.data?.message;

        console.error("Erro ao consultar APITube:", status, mensagemApi || error.message);

        if (status === 401 || status === 403) {
            return res.status(502).json({ mensagem: "Chave da APITube inválida ou sem permissão." });
        }

        if (status === 429 || status === 402) {
            return res.status(503).json({
                mensagem: "Muitas consultas seguidas às notícias. Aguarde um minuto e tente novamente."
            });
        }

        return res.status(502).json({
            mensagem: "Não foi possível carregar as notícias no momento."
        });
    }
}

module.exports = { getNoticias };
