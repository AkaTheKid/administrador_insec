const express = require('express');
const router = express.Router();
const noticiasController = require('../controllers/noticiasController');
const upload = require('../config/multer');

// Rutas para noticias
router.get('/', noticiasController.getNoticias);
router.get('/destacadas', noticiasController.getNoticiasDestacadas);
router.get('/:id', noticiasController.getNoticiaById);
router.post('/', noticiasController.createNoticia);
router.put('/:id', noticiasController.updateNoticia);
router.delete('/:id', noticiasController.deleteNoticia);

module.exports = router;