const express = require('express');
const controllerUser = require('../controllers/UsuariosController');
const router = express.Router();


router.post('/login', controllerUser.loginUsuario);
router.post('/cadastrar', controllerUser.cadastrarUsuario);




module.exports = router;