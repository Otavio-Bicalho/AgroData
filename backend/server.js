
require("dotenv").config();
const express = require("express");
const pool = require("./src/config/database.js");

const usuariosRoutes = require("./src/routes/usuariosRoutes.js");
const noticiasRoutes = require("./src/routes/NoticiasRoutes.js");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.locals.db = pool;
app.use('/usuarios', usuariosRoutes);
app.use('/noticias', noticiasRoutes);



app.use((req, res) => {
    return res.status(404).json({ erro: 'Rota não encontrada' });
});

app.use((err, req, res, next) => {
    console.error(err);
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ erro: 'Registro relacionado não encontrado' });
    }
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({ erro: 'Registro possui vínculos' });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ erro: 'JSON inválido' });
    }
    return res.status(500).json({ erro: 'Erro interno do servidor' });
});

async function iniciar() {
    // Sobe a API mesmo sem banco: rotas que não usam o MySQL (ex.: /noticias) continuam funcionando
    try {
        await pool.query("SELECT 1");
        console.log("Banco de dados conectado.");
    } catch (erro) {
        console.warn(
            "Aviso: não foi possível conectar ao banco de dados (" + (erro.code || erro.message) + ").",
            "Login, cadastro e análises não vão funcionar até o MySQL estar configurado."
        );
    }

    app.listen(PORT, () => {
        console.log(`API em http://localhost:${PORT}`);
    });
}

iniciar();