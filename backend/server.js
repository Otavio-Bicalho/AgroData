
require("dotenv").config();
const express = require("express");
const pool = require("./src/config/database.js");

const usuariosRoutes = require("./src/routes/usuariosRoutes.js");
const analisesRoutes = require("./src/routes/AnaliseRoutes.js");

const app = express();

const PORT = process.env.PORT;


const cors = require('cors');

app.use(cors({
  origin: [
    'https://agro-data-qe4f81wm3-movixpuc.vercel.app',
    'https://agro-data-gilt.vercel.app/'
    'http://localhost:5173'
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.locals.db = pool;
app.use('/usuarios', usuariosRoutes);
app.use('/analises', analisesRoutes);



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
    await pool.query("SELECT 1");
    app.listen(PORT, () => {
        console.log(`API em https://agrodata-production-50791c5e.up.railway.app/analisecompatibilidade:${PORT}`);
    });
}

iniciar().catch((erro) => {
    console.error("Falha ao iniciar:", erro);
    process.exit(1);
});
