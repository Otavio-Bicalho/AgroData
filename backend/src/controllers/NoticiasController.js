const axios = require("axios");

const APITUBE_URL = "https://api.apitube.io/v1/news/everything";
const POR_PAGINA = 10; // máximo permitido no plano gratuito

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

// Cache em memória para economizar a cota da APITube
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();

async function getNoticias(req, res) {
    const apiKey = process.env.APITUBE_KEY || APITUBE_KEY_PADRAO;

    const categoria = CATEGORIAS[req.query.categoria] ? req.query.categoria : "todas";
    const busca = String(req.query.busca || "").replace(/,/g, " ").trim().slice(0, 100);
    const pagina = Math.max(1, Math.min(20, Number(req.query.pagina) || 1));

    // Com busca digitada, procura o termo do usuário; sem busca, usa a categoria
    const titulo = busca || CATEGORIAS[categoria];

    const chave = `${titulo}|${pagina}`;
    const emCache = cache.get(chave);

    if (emCache && Date.now() - emCache.horario < CACHE_TTL_MS) {
        return res.json(emCache.dados);
    }

    try {
        const resposta = await axios.get(APITUBE_URL, {
            params: {
                title: titulo,
                "language.code": "pt",
                "sort.by": "published_at",
                "sort.order": "desc",
                per_page: POR_PAGINA,
                page: pagina
            },
            headers: { "X-API-Key": apiKey },
            timeout: 15000
        });

        const vistos = new Set();

        const noticias = (resposta.data.results || [])
            .filter(artigo => artigo.title && artigo.href)
            .filter(artigo => {
                // A mesma matéria costuma vir de vários sites; mantém só a primeira
                const titulo = artigo.title.split(" | ")[0].trim().toLowerCase();
                if (vistos.has(titulo)) return false;
                vistos.add(titulo);
                return true;
            })
            .map(artigo => ({
                titulo: artigo.title,
                descricao: artigo.description,
                url: artigo.href,
                imagem: artigo.image,
                fonte: artigo.source?.domain || artigo.author?.name,
                autor: artigo.author?.name,
                publicadoEm: artigo.published_at
            }));

        const dados = {
            pagina,
            temProxima: Boolean(resposta.data.has_next_pages),
            noticias
        };

        cache.set(chave, { horario: Date.now(), dados });

        return res.json(dados);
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
