const express = require('express');
const router = express.Router();
const upload = require('../config/multer');

// Ruta para subir archivos
router.post('/', upload.single('imagen'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ningún archivo' });
    }

    // Generar URL pública para el archivo
    const fileUrl = `/uploads/${req.file.filename}`;
    
    res.json({
      message: 'Archivo subido exitosamente',
      file: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        url: fileUrl
      }
    });
  } catch (error) {
    console.error('Error subiendo archivo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Ruta para eliminar archivos
router.delete('/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const fs = require('fs-extra');
    const path = require('path');
    
    const filePath = path.join(__dirname, '../uploads', filename);
    
    await fs.remove(filePath);
    
    res.json({ message: 'Archivo eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando archivo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;