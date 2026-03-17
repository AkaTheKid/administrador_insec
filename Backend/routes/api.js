const express = require('express');
const router = express.Router();

// Importaciones CORRECTAS
const directivosModule = require('../controllers/directivosController');
const noticiasModule = require('../controllers/noticiasController');

// Extraer controladores y middleware 
const directivosController = directivosModule.directivosController;
const uploadDirectivos = directivosModule.uploadDirectivos;

const noticiasController = noticiasModule.noticiasController;
const uploadNoticias = noticiasModule.uploadNoticias;

// Rutas para Directivos
// ✅ Rutas para Directivos (CORRECTAS)
router.get('/directivos', (req, res) => directivosController.getDirectivos(req, res));
router.get('/directivos/:id', (req, res) => directivosController.getDirectivoById(req, res));
router.post('/directivos', uploadDirectivos.single('imagen'), (req, res) => directivosController.createDirectivo(req, res));
router.put('/directivos/:id', uploadDirectivos.single('imagen'), (req, res) => directivosController.updateDirectivo(req, res));
router.delete('/directivos/:id', (req, res) => directivosController.deleteDirectivo(req, res));


// Rutas para Noticias
router.get('/noticias', noticiasController.getNoticias);
router.get('/noticias/destacadas', noticiasController.getNoticiasDestacadas);
router.get('/noticias/:id', noticiasController.getNoticiaById);
router.post('/noticias', uploadNoticias.single('imagen'), noticiasController.createNoticia);
router.put('/noticias/:id', uploadNoticias.single('imagen'), noticiasController.updateNoticia);
router.delete('/noticias/:id', noticiasController.deleteNoticia);

module.exports = router;