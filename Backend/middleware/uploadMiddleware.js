const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

// Crear carpetas si no existen
const uploadDirs = [
    path.join(__dirname, '../uploads/directivos'),
    path.join(__dirname, '../uploads/noticias')
];

uploadDirs.forEach(dir => {
    fs.ensureDirSync(dir);
});

// Configuración para directivos
const storageDirectivos = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads/directivos/'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'directivo-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configuración para noticias
const storageNoticias = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads/noticias/'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'noticia-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Filtro de archivos
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten archivos de imagen'), false);
    }
};

const uploadDirectivos = multer({ 
    storage: storageDirectivos,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: fileFilter
});

const uploadNoticias = multer({ 
    storage: storageNoticias,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: fileFilter
});

module.exports = {
    uploadDirectivos,
    uploadNoticias
};