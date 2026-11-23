//import { useEffect, useState } from 'react';
import logo from "../assets/img/logo_agrodata.png"
import "../assets/css/Index.css";
import "../assets/css/Autenticacao.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { getUser } from "../services/Api.js";



/*const navigate = useNavigate();

function logout() {
    sessionStorage.removeItem("usuario");
    navigate("/login");
}*/


function Login() {

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [mensagem, setMensagem] = useState("");

    const navigate = useNavigate();

    async function loginUsuario(e) {
        e.preventDefault();

        try {
            const resposta = await getUser(email, senha);

            sessionStorage.setItem("usuario", JSON.stringify(resposta.usuario));

            setMensagem(resposta.mensagem);

            console.log(mensagem);
            navigate(`/homeuser?id=${resposta.usuario.id_usuario}`);

        } catch (erro) {
            console.error("Erro completo:", erro);
            console.log("Status HTTP:", erro.response?.status);
            console.log("Resposta da API:", erro.response?.data);
            console.log("URL solicitada:", erro.config?.url);
            console.log("Resposta da API:", resposta);
            setMensagem(
                erro.response?.data?.mensagem ||
                "Erro ao realizar login"
            );
            /*const mensagemErro = error.response?.data?.mensagem || "Erro ao realizar login";

            setMensagem(mensagemErro);
            console.log(mensagemErro);*/
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-container-login">

                <img
                    src={logo}
                    alt="AgroData"
                    className="auth-logo"
                />

                <form className="auth-form" onSubmit={loginUsuario}>
                    <div className="auth-field">
                        <label htmlFor="email_login">E-mail</label>
                        <input
                            type="email"
                            name="email"
                            id="email_login"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="senha_login">Senha</label>
                        <input
                            type="password"
                            name="password"
                            id="senha_login"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                        />
                    </div>

                    <div className="auth-actions">
                        <p className="auth-footer">
                            Não possui conta?{" "}
                            <Link to="/cadastrar">
                                Clique aqui para cadastrar
                            </Link>
                        </p>

                        <button type="submit" className="auth-button">
                            Logar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


export default Login;