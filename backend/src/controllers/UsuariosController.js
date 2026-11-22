const db = require("../config/database");
const bcrypt = require("bcrypt");

async function cadastrarUsuario(req, res) {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({
            mensagem: "Preencha todos os campos"
        });
    }

    try {
        const [usuarios] = await db.execute(
            "SELECT id_usuario FROM usuario WHERE email = ?",
            [email]
        );

        if (usuarios.length > 0) {
            return res.status(409).json({
                mensagem: "E-mail já cadastrado, realize o login para continuar"
            });
        }

        const senhaHash = await bcrypt.hash(senha, 12);

        const [resultado] = await db.execute(
            `INSERT INTO usuario
             (nome, email, senha_hash, status_conta)
             VALUES (?, ?, ?,?)`,
            [nome, email, senhaHash, "Ativa"]
        );

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso",
            usuario: {
                id_usuario: resultado.insertId,
                nome: nome,
                email: email
            }
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensagem: "E-mail já cadastrado"
            });
        }

        return res.status(500).json({
            mensagem: "Erro interno ao cadastrar usuário"
        });
    }
}

async function loginUsuario(req, res) {
    const email = req.body.email;
    const senha = req.body.senha;

    if (!email || !senha) {
        return res.status(400).json({
            mensagem: "Informe o e-mail e a senha"
        });
    }

    try {
        const [usuarios] = await db.execute(
            "SELECT * FROM usuario WHERE email = ?",
            [email]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensagem: "E-mail inválidos ou não cadastrado"
            });
        }

        const usuario = usuarios[0];

        const senhaValida = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaValida) {
            return res.status(401).json({
                mensagem: "Senha inválida"
            });
        }

        if (usuario.status_conta !== "Ativa") {
            return res.status(403).json({
                mensagem: "Sua conta está inativada, entre em contato com a equipe responsável pelo projeto para mais informações"
            });
        }

        return res.status(200).json({
            mensagem: "Credenciais válidas",
            usuario: {
                id_usuario: usuario.id_usuario,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: "Erro interno ao realizar login"
        });
    }
}

async function deleteUsuario(req, res) {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status
    }
}


module.exports = { loginUsuario, cadastrarUsuario };