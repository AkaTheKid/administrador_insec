const express = require('express');
const router = express.Router();
const directivosController = require('../controllers/directivosController');

// Ruta de diagnóstico
router.get('/debug', directivosController.debug);

// Ruta principal
router.get('/', directivosController.getDirectivos);

// Otras rutas...
router.get('/:id', directivosController.getDirectivoById);
router.post('/', directivosController.createDirectivo);
router.put('/:id', directivosController.updateDirectivo);
router.delete('/:id', directivosController.deleteDirectivo);

module.exports = router;