
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../assets/css/Index.css";
import "../assets/css/Sidebar.css";
import "../assets/css/etapa1.css";
import { ufs } from "../components/data";
import {
    definirCafDapDeclarado,
    consultarCafDapDeclarado
} from "../services/Api.js";

function etapa1() {
    const navigate = useNavigate();

    const dadosSalvos = JSON.parse(
        sessionStorage.getItem("agrodata_analise") || "{}"
    );

    const [tipoPessoa, setTipoPessoa] = useState(dadosSalvos.tipoPessoa || "");
    const [cpfCnpj, setCpfCnpj] = useState(dadosSalvos.cpfCnpj || "");
    const [nome, setNome] = useState(dadosSalvos.nome || "");
    const [enquadramento, setEnquadramento] = useState(dadosSalvos.enquadramento || "");
    const [ufDomicilio, setUfDomicilio] = useState(dadosSalvos.ufDomicilio || "");

    const [propriedade, setPropriedade] = useState(dadosSalvos.propriedade || "");
    const [municipio, setMunicipio] = useState(dadosSalvos.municipio || "");
    const [ufPropriedade, setUfPropriedade] = useState(dadosSalvos.ufPropriedade || "");
    const [situacaoPosse, setSituacaoPosse] = useState(dadosSalvos.situacaoPosse || "");
    const [areaTotal, setAreaTotal] = useState(dadosSalvos.areaTotal || "");

    const [atividade, setAtividade] = useState(dadosSalvos.atividade || "");
    const [areaExplorada, setAreaExplorada] = useState(dadosSalvos.areaExplorada || "");

    const [cafDapValido, setCafDapValido] = useState(
        dadosSalvos.enquadramento === "AGRICULTURA_FAMILIAR"
            ? consultarCafDapDeclarado()
            : ""
    );

    function continuar(e) {
        e.preventDefault();

        const dados = {
            ...dadosSalvos,
            tipoPessoa,
            cpfCnpj,
            nome,
            enquadramento,
            ufDomicilio,
            propriedade,
            municipio,
            ufPropriedade,
            situacaoPosse,
            areaTotal,
            atividade,
            areaExplorada
        };

        // A declaração CAF/DAP não será salva na sessão.
        delete dados.documentos;
        delete dados.cafDapValido;
        delete dados.resultado; // Remove o resultado da análise anterior

        definirCafDapDeclarado(
            enquadramento === "AGRICULTURA_FAMILIAR"
                ? cafDapValido
                : ""
        );

        sessionStorage.setItem(
            "agrodata_analise",
            JSON.stringify(dados)
        );

        navigate("/homeuser/etapa2");
    }

    return (
        <div className="agro-layout">
            <Sidebar />

            <main className="agro-content nova-analise-page">

                <h1 className="ag-page-title nova-analise-title">
                    Análise de Compatibilidade de crédito
                </h1>

                <div className="nova-analise-steps">

                    <div className="nova-analise-step nova-analise-step-active">
                        <span className="nova-analise-step-number">1</span>
                        <div>
                            <strong>Perfil rural</strong>
                            <small>Produtor e exploração</small>
                        </div>
                    </div>

                    <div className="nova-analise-step">
                        <span className="nova-analise-step-number">2</span>
                        <div>
                            <strong>Solicitação</strong>
                            <small>Finalidade e valor</small>
                        </div>
                    </div>

                    <div className="nova-analise-step">
                        <span className="nova-analise-step-number">3</span>
                        <div>
                            <strong>Validação</strong>
                            <small>Conferência dos dados</small>
                        </div>
                    </div>

                    <div className="nova-analise-step">
                        <span className="nova-analise-step-number">4</span>
                        <div>
                            <strong>Resultados</strong>
                            <small>Alternativas e critérios</small>
                        </div>
                    </div>

                </div>

                <div className="nova-analise-intro">
                    <h2>Perfil do produtor e da exploração</h2>
                </div>

                <form className="nova-analise-form" onSubmit={continuar}>

                    <section className="nova-analise-section">
                        <h3>Identificação do produtor</h3>

                        <div className="nova-analise-grid">

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="tipoPessoa">
                                    Tipo de pessoa
                                </label>

                                <select
                                    id="tipoPessoa"
                                    className="ag-select"
                                    value={tipoPessoa}
                                    onChange={(e) => setTipoPessoa(e.target.value)}
                                    required
                                >
                                    <option value="">Selecione</option>
                                    <option value="FISICA">Pessoa física</option>
                                    <option value="JURIDICA">Pessoa jurídica</option>
                                </select>
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="cpfCnpj">
                                    CPF / CNPJ
                                </label>

                                <input
                                    id="cpfCnpj"
                                    className="ag-input"
                                    type="text"
                                    maxLength={14}
                                    placeholder="000.000.000-00"
                                    value={cpfCnpj}
                                    onChange={(e) => setCpfCnpj(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="ag-field nova-analise-full">
                                <label className="ag-label" htmlFor="nome">
                                    Nome / Razão social
                                </label>

                                <input
                                    id="nome"
                                    className="ag-input"
                                    type="text"
                                    placeholder="Nome do produtor"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="enquadramento">
                                    Enquadramento declarado
                                </label>

                                <select
                                    id="enquadramento"
                                    className="ag-select"
                                    value={enquadramento}
                                    onChange={(e) => {
                                        setEnquadramento(e.target.value);

                                        if (e.target.value !== "AGRICULTURA_FAMILIAR") {
                                            setCafDapValido("");
                                            definirCafDapDeclarado("");
                                        }
                                    }}
                                >
                                    <option value="">Selecione</option>
                                    <option value="AGRICULTURA_FAMILIAR">
                                        Agricultura familiar
                                    </option>
                                    <option value="MEDIO_PRODUTOR">
                                        Médio produtor
                                    </option>
                                    <option value="DEMAIS_PRODUTORES">
                                        Demais produtores
                                    </option>
                                </select>
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="ufDomicilio">
                                    UF do domicílio
                                </label>

                                <select
                                    id="ufDomicilio"
                                    className="ag-select"
                                    value={ufDomicilio}
                                    onChange={(e) => setUfDomicilio(e.target.value)}
                                >
                                    <option value="">Selecione a UF</option>

                                    {ufs.map(uf => (
                                        <option key={uf} value={uf}>
                                            {uf}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>
                    </section>

                    {enquadramento === "AGRICULTURA_FAMILIAR" && (
                        <section className="nova-analise-section">
                            <h3>Declaração CAF/DAP</h3>

                            <div className="nova-analise-grid">
                                <div className="ag-field">
                                    <label
                                        className="ag-label"
                                        htmlFor="cafDapValido"
                                    >
                                        Possui CAF ou DAP válido?
                                    </label>

                                    <select
                                        id="cafDapValido"
                                        className="ag-select"
                                        value={cafDapValido}
                                        onChange={(e) =>
                                            setCafDapValido(e.target.value)
                                        }
                                        required
                                    >
                                        <option value="">Selecione</option>
                                        <option value="SIM">Sim</option>
                                        <option value="NAO">Não</option>
                                    </select>
                                </div>
                            </div>

                            <p style={{
                                fontSize: 12,
                                color: "#667970",
                                marginTop: 10
                            }}>
                                Informação declarada apenas para esta análise.
                                A comprovação cabe à instituição financeira.
                            </p>
                        </section>
                    )}

                    <section className="nova-analise-section">
                        <h3>Propriedade rural</h3>

                        <div className="nova-analise-grid">

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="propriedade">
                                    Nome da propriedade
                                </label>

                                <input
                                    id="propriedade"
                                    className="ag-input"
                                    type="text"
                                    placeholder="Fazenda Exemplo"
                                    value={propriedade}
                                    onChange={(e) => setPropriedade(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="municipio">
                                    Município
                                </label>

                                <input
                                    id="municipio"
                                    className="ag-input"
                                    type="text"
                                    placeholder="Patrocínio"
                                    value={municipio}
                                    onChange={(e) => setMunicipio(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="ufPropriedade">
                                    UF da propriedade
                                </label>

                                <select
                                    id="ufPropriedade"
                                    className="ag-select"
                                    value={ufPropriedade}
                                    onChange={(e) => setUfPropriedade(e.target.value)}
                                    required
                                >
                                    <option disabled value="">
                                        Selecione a UF
                                    </option>

                                    {ufs.map(uf => (
                                        <option key={uf} value={uf}>
                                            {uf}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="situacaoPosse">
                                    Situação de posse
                                </label>

                                <select
                                    id="situacaoPosse"
                                    className="ag-select"
                                    value={situacaoPosse}
                                    onChange={(e) => setSituacaoPosse(e.target.value)}
                                >
                                    <option value="">Selecione</option>
                                    <option value="PROPRIETARIO">Proprietário</option>
                                    <option value="ARRENDATARIO">Arrendatário</option>
                                    <option value="PARCEIRO">Parceiro</option>
                                    <option value="POSSEIRO">Posseiro</option>
                                    <option value="OUTRO">Outro</option>
                                </select>
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="areaTotal">
                                    Área total (ha)
                                </label>

                                <input
                                    id="areaTotal"
                                    className="ag-input"
                                    type="number"
                                    min="0"
                                    step="any"
                                    placeholder="120"
                                    value={areaTotal}
                                    onChange={(e) => setAreaTotal(e.target.value)}
                                />
                            </div>

                        </div>
                    </section>

                    <section className="nova-analise-section">
                        <h3>Exploração rural vinculada</h3>

                        <div className="nova-analise-grid">

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="atividade">
                                    Atividade principal
                                </label>

                                <input
                                    id="atividade"
                                    className="ag-input"
                                    type="text"
                                    placeholder="Cafeicultura"
                                    value={atividade}
                                    onChange={(e) => setAtividade(e.target.value)}
                                />
                            </div>

                            <div className="ag-field">
                                <label className="ag-label" htmlFor="areaExplorada">
                                    Área explorada (ha)
                                </label>

                                <input
                                    id="areaExplorada"
                                    className="ag-input"
                                    type="number"
                                    min="0"
                                    step="any"
                                    placeholder="55"
                                    value={areaExplorada}
                                    onChange={(e) => setAreaExplorada(e.target.value)}
                                />
                            </div>

                        </div>
                    </section>

                    <div className="nova-analise-actions">

                        <button
                            type="button"
                            className="ag-btn ag-btn--secondary nova-analise-back"
                            onClick={() => navigate("/homeuser")}
                        >
                            <span>←</span>
                            Voltar
                        </button>

                        <button
                            type="submit"
                            className="ag-btn ag-btn--primary nova-analise-next"
                        >
                            <span>→</span>
                            Continuar
                        </button>

                    </div>

                </form>

            </main>
        </div>
    );
}

export default etapa1;
