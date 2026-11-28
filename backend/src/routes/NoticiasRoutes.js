const express = require("express");
const controllerNoticias = require("../controllers/NoticiasController");
const router = express.Router();

router.get("/", controllerNoticias.getNoticias);

module.exports = router;
