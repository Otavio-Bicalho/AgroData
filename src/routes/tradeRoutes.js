const express = require('express');
const router = express.Router();
const tradeController = require('../controllers/tradeController');

router.get('/', tradeController.getDashboard);
router.get('/resumo', tradeController.getResumo);
router.get('/principais-destinos', tradeController.getDestinos);
router.get('/produtos-mais-exportados', tradeController.getProdutos);
router.get('/serie-periodo', tradeController.getSeriePeriodo);

module.exports = router;
