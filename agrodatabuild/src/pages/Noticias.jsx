import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getNoticias } from "../services/Api";
import "../assets/css/Noticias.css";
// Imagens padrão: 9 fotos por categoria, em assets/img/noticias/<arquivo>-<1..9>.jpg
// (fotos de domínio público; créditos em assets/img/noticias/CREDITOS.md)
const arquivosImagens = import.meta.glob("../assets/img/noticias/*.jpg", {
    eager: true,
    import: "default",
});

function imagensDaCategoria(arquivo) {
    return Array.from(
        { length: 9 },
        (_, i) => arquivosImagens[`../assets/img/noticias/${arquivo}-${i + 1}.jpg`]
    );
}

// "imagens" são as imagens padrão usadas quando a notícia não tem imagem ou ela não carrega.
// Cada card da página usa uma imagem diferente (card 1 → imagem 1, card 2 → imagem 2...).
const categorias = [
    { key: "todas", nome: "Agronegócio", imagens: imagensDaCategoria("agronegocio") },
    { key: "soja", nome: "Soja", imagens: imagensDaCategoria("soja") },
    { key: "milho", nome: "Milho", imagens: imagensDaCategoria("milho") },
    { key: "pecuaria", nome: "Pecuária", imagens: imagensDaCategoria("pecuaria") },
    { key: "safra", nome: "Safra", imagens: imagensDaCategoria("safra") },
    { key: "credito", nome: "Crédito Rural", imagens: imagensDaCategoria("credito") },
];

function formatarData(valor) {
    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) return "";

    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(data);
}

export default function Noticias() {
    const [categoria, setCategoria] = useState("todas");
    const [pagina, setPagina] = useState(1);
    const [noticias, setNoticias] = useState([]);
    const [temProxima, setTemProxima] = useState(false);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");
    const [recarregar, setRecarregar] = useState(0);

    useEffect(() => {
        let ativo = true;

        setLoading(true);
        setErro("");

        getNoticias({ categoria, pagina })
            .then((resposta) => {
                if (!ativo) return;
                setNoticias(resposta.noticias);
                setTemProxima(resposta.temProxima);
            })
            .catch((error) => {
                if (!ativo) return;
                console.error("Erro ao carregar notícias:", error);
                setErro(
                    error.response?.data?.mensagem ||
                    "Não foi possível carregar as notícias. Verifique sua conexão e tente novamente."
                );
            })
            .finally(() => {
                if (ativo) setLoading(false);
            });

        return () => {
            ativo = false;
        };
    }, [categoria, pagina, recarregar]);

    const imagensPadrao = (
        categorias.find((item) => item.key === categoria) || categorias[0]
    ).imagens;

    function trocarCategoria(key) {
        setCategoria(key);
        setPagina(1);
    }

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content noticias-content">
                <div className="noticias-heading">
                    <h1 className="ag-page-title">Notícias do Agro</h1>
                </div>

                <div className="noticias-categorias" role="tablist" aria-label="Categorias">
                    {categorias.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            role="tab"
                            aria-selected={categoria === item.key}
                            className={`noticias-chip ${categoria === item.key ? "noticias-chip--ativo" : ""}`}
                            onClick={() => trocarCategoria(item.key)}
                        >
                            {item.nome}
                        </button>
                    ))}
                </div>

                {erro && (
                    <div className="noticias-error" role="alert">
                        {erro}
                        <button onClick={() => setRecarregar(recarregar + 1)}>
                            Tentar novamente
                        </button>
                    </div>
                )}

                {loading ? (
                    <p className="noticias-message">Carregando notícias…</p>
                ) : !erro && noticias.length === 0 ? (
                    <p className="noticias-message">Nenhuma notícia encontrada.</p>
                ) : (
                    <section className="noticias-grid" aria-label="Lista de notícias">
                        {noticias.map((noticia, indice) => {
                            const imagemPadrao = imagensPadrao[indice % imagensPadrao.length];

                            return (
                            <a
                                key={noticia.url}
                                className="noticias-card"
                                href={noticia.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <div className="noticias-card-img">
                                    <img
                                        src={noticia.imagem || imagemPadrao}
                                        alt=""
                                        loading="lazy"
                                        onError={(event) => {
                                            // Imagem da notícia falhou: troca pela imagem padrão da categoria
                                            const img = event.currentTarget;
                                            if (img.dataset.padrao) return;
                                            img.dataset.padrao = "true";
                                            img.src = imagemPadrao;
                                        }}
                                    />
                                </div>

                                <div className="noticias-card-body">
                                    <div className="noticias-card-meta">
                                        <span className="noticias-card-fonte">{noticia.fonte}</span>
                                        <span>{formatarData(noticia.publicadoEm)}</span>
                                    </div>

                                    <h2>{noticia.titulo}</h2>

                                    {noticia.descricao && <p>{noticia.descricao}</p>}
                                </div>
                            </a>
                            );
                        })}
                    </section>
                )}

                {!loading && (pagina > 1 || temProxima) && (
                    <nav className="noticias-paginacao" aria-label="Paginação">
                        <button
                            type="button"
                            disabled={pagina <= 1}
                            onClick={() => setPagina(pagina - 1)}
                        >
                            Anterior
                        </button>
                        <span>Página {pagina}</span>
                        <button
                            type="button"
                            disabled={!temProxima || pagina >= 20}
                            onClick={() => setPagina(pagina + 1)}
                        >
                            Próxima
                        </button>
                    </nav>
                )}

                <div className="noticias-source">
                    Fonte: APITube · notícias em português, ordenadas pelas mais recentes
                </div>
            </main>
        </div>
    );
}
