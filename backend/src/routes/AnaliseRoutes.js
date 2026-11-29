const express = require('express');
const controllerAnalise = require('../controllers/AnaliseController');
const router = express.Router();


router.get('/', controllerAnalise.getAnalises);
router.post("/executar", controllerAnalise.executarAnalise);




module.exports = router;