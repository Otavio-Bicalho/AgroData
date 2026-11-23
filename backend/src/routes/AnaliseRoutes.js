const express = require('express');
const controllerAnalise = require('../controllers/AnaliseController');
const router = express.Router();


router.post('/', controllerAnalise.getAnalises);
router.post("/executar", controllerAnalise.executarAnalise);




module.exports = router;