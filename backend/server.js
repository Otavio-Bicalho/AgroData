require("dotenv").config();
const express = require("express");
const axios = require("axios");
const pool = require("./src/config/database.js");
const usuariosRoutes = require("./src/routes/usuariosRoutes.js");
const app = express();

const PORT = process.env.PORT || 3000;
const IMF_COMMODITIES_URL =
    "https://api.imf.org/external/sdmx/2.1/data/IMF.RES,PCPS/G001.PSOYB+PMAIZMT+PCOFFOTM+PCOFFROB+PSUGAISA+PCOTTIND+PWHEAMT+PUREA.USD.M";
const IMF_CSV_ACCEPT = "application/vnd.sdmx.data+csv";

function periodoValido(periodo) {
    return typeof periodo === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(periodo);
}

function periodoAtual() {
    const agora = new Date();
    return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
}

app.use(express.json());
app.locals.db = pool;
app.use('/usuarios', usuariosRoutes);
//app.use('/analises', analisesRoutes);

app.get("/commodities", async (req, res) => {
    const endPeriod = periodoValido(req.query.endPeriod) ? req.query.endPeriod : periodoAtual();
    const startPeriod = periodoValido(req.query.startPeriod)
        ? req.query.startPeriod
        : `${new Date().getFullYear() - 3}-01`;

    try {
        const resposta = await axios.get(IMF_COMMODITIES_URL, {
            params: { startPeriod, endPeriod },
            headers: { Accept: IMF_CSV_ACCEPT },
            responseType: "text",
        });

        return res
            .status(200)
            .set("Content-Type", "text/csv; charset=utf-8")
            .set("Cache-Control", "public, max-age=900")
            .send(resposta.data);
    } catch (erro) {
        console.error("Falha ao consultar preços no FMI:", erro.message);
        return res.status(502).json({ erro: "Não foi possível consultar os preços de commodities no FMI." });
    }
});

app.get("/exchange-rate", async (req, res) => {
    try {
        const resposta = await axios.get("https://economia.awesomeapi.com.br/last/USD-BRL", {
            headers: { Accept: "application/json" },
        });

        return res
            .status(200)
            .set("Cache-Control", "public, max-age=300")
            .json(resposta.data);
    } catch (erro) {
        console.error("Falha ao consultar o câmbio USD/BRL:", erro.message);
        return res.status(502).json({ erro: "Não foi possível consultar o câmbio USD/BRL." });
    }
});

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
        console.log(`API em http://localhost:${PORT}`);
    });
}

iniciar().catch((erro) => {
    console.error("Falha ao iniciar:", erro);
    process.exit(1);
});
