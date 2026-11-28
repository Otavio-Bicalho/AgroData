import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getNoticias } from "../services/Api";
import "../assets/css/Noticias.css";

const categorias = [
    { key: "todas", nome: "Agronegócio" },
    { key: "soja", nome: "Soja" },
    { key: "milho", nome: "Milho" },
    { key: "pecuaria", nome: "Pecuária" },
    { key: "safra", nome: "Safra" },
    { key: "credito", nome: "Crédito Rural" },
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
    const [textoBusca, setTextoBusca] = useState("");
    const [busca, setBusca] = useState("");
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

        getNoticias({ categoria, busca, pagina })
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
    }, [categoria, busca, pagina, recarregar]);

    function trocarCategoria(key) {
        setCategoria(key);
        setPagina(1);
    }

    function pesquisar(event) {
        event.preventDefault();
        setBusca(textoBusca.trim());
        setPagina(1);
    }

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content noticias-content">
                <div className="noticias-heading">
                    <h1 className="ag-page-title">Notícias do Agro</h1>

                    <form className="noticias-busca" onSubmit={pesquisar} role="search">
                        <input
                            type="search"
                            value={textoBusca}
                            onChange={(event) => setTextoBusca(event.target.value)}
                            placeholder="Buscar notícias..."
                            aria-label="Buscar notícias"
                        />
                        <button type="submit">Buscar</button>
                    </form>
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
                        {noticias.map((noticia) => (
                            <a
                                key={noticia.url}
                                className="noticias-card"
                                href={noticia.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <div className="noticias-card-img">
                                    {noticia.imagem && (
                                        <img
                                            src={noticia.imagem}
                                            alt=""
                                            loading="lazy"
                                            onError={(event) => {
                                                event.currentTarget.style.display = "none";
                                            }}
                                        />
                                    )}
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
                        ))}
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
