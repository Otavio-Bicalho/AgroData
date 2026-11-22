import logo from "../assets/img/logo_agrodata.png"
import { useState } from "react";
import { createUser } from "../services/Api.js";
import { Link, useNavigate } from "react-router-dom";
import "../assets/css/Index.css";
import "../assets/css/Autenticacao.css";


function Cadastrar() {

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confSenha, setConfSenha] = useState("");
    const [mensagem, setMensagem] = useState("");

    const navigate = useNavigate();


    async function cadastrarUsuario(e) {
        e.preventDefault();

        if (senha !== confSenha) {
            console.log("As senhas devem ser Idênticas");
            setMensagem("As senhas devem ser Idênticas");
            return;
        }

        try {
            const resposta = await createUser(nome, email, senha);
            console.log("Usuário criado com sucesso");

            setMensagem(resposta.mensagem);
            console.log(mensagem);

            navigate("/login");

        } catch (error) {
            const mensagemErro = error.response?.data?.mensagem || "Erro ao realizar login: ";

            setMensagem(mensagemErro);
            console.log(mensagemErro);
        }
    }




    return (
        <div className="auth-page">
            <div className="auth-container-cadastro">

                <img
                    src={logo}
                    alt="AgroData"
                    className="auth-logo"
                />

                <form
                    className="auth-form" onSubmit={cadastrarUsuario}
                >
                    <div className="auth-field">
                        <label htmlFor="nome_cad">Nome</label>
                        <input
                            type="text"
                            id="nome_cad"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="email_cad">E-mail</label>
                        <input
                            type="email"
                            id="email_cad"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="senha_cad">Senha</label>
                        <input
                            type="password"
                            id="senha_cad"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="confirm_senha_cad">
                            Confirmar Senha
                        </label>
                        <input
                            type="password"
                            id="confirm_senha_cad"
                            value={confSenha}
                            onChange={(e) => setConfSenha(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-actions">
                        <p className="auth-footer">
                            Já possui conta?{" "}
                            <Link to="/login">
                                Clique aqui para logar
                            </Link>
                        </p>

                        <button type="submit" className="auth-button">
                            Cadastrar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Cadastrar;