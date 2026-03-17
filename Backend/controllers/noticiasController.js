const fs = require('fs-extra');
const path = require('path');
const Joi = require('joi');
const multer = require('multer');

// Ruta CORRECTA al archivo data.json
const dataPath = path.join(__dirname, '..', 'data', 'data.json');

const readData = () => {
  try {
    if (!fs.existsSync(dataPath)) {
      console.log('❌ Archivo data.json no encontrado en:', dataPath);
      return { noticias: [], directivos: [] };
    }
    const data = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error leyendo data.json:', error);
    return { noticias: [], directivos: [] };
  }
};

const getNoticias = (req, res) => {
  try {
    console.log('🔍 Buscando noticias en:', dataPath);
    const data = readData();
    res.json(data.noticias || []);
  } catch (error) {
    console.error('Error obteniendo noticias:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getNoticias
};

// Configurar multer para uploads de noticias
const storageNoticias = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../uploads/noticias/');
        fs.ensureDirSync(uploadDir);
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'noticia-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploadNoticias = multer({ 
    storage: storageNoticias,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten imágenes'));
        }
    }
});

// Esquema de validación para noticias
const noticiaSchema = Joi.object({
    id: Joi.number().integer().min(1).optional(),
    titulo: Joi.string().max(100).required(),
    fecha: Joi.string().required(),
    descripcion: Joi.string().max(500).required(),
    imagen: Joi.string().uri().allow('').optional(),
    enlace: Joi.string().uri().allow('').optional(),
    destacada: Joi.boolean().default(false)
});

class NoticiasController {
    // Función auxiliar para leer datos
    async readData() {
        try {
            await fs.ensureFile(dataPath);
            const data = await fs.readJson(dataPath);
            
            if (!data.noticias) {
                data.noticias = [];
                await this.writeData(data);
            }
            
            return data;
        } catch (error) {
            if (error instanceof SyntaxError) {
                const newData = { noticias: [], directivos: [] };
                await this.writeData(newData);
                return newData;
            }
            throw error;
        }
    }

    // Función auxiliar para escribir datos
    async writeData(data) {
        await fs.ensureDir(path.dirname(dataPath));
        return await fs.writeJson(dataPath, data, { spaces: 2 });
    }

    // Obtener todas las noticias
    async getNoticias(req, res) {
        try {
            const data = await this.readData();
            res.json({
                success: true,
                data: data.noticias,
                count: data.noticias.length
            });
        } catch (error) {
            console.error('Error obteniendo noticias:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        }
    }

    // Obtener noticias destacadas
    async getNoticiasDestacadas(req, res) {
        try {
            const data = await this.readData();
            const destacadas = data.noticias.filter(noticia => noticia.destacada);
            
            res.json({
                success: true,
                data: destacadas,
                count: destacadas.length
            });
        } catch (error) {
            console.error('Error obteniendo noticias destacadas:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        }
    }

    // Obtener una noticia por ID
    async getNoticiaById(req, res) {
        try {
            const { id } = req.params;
            const data = await this.readData();
            const noticia = data.noticias.find(n => n.id === parseInt(id));
            
            if (!noticia) {
                return res.status(404).json({ 
                    success: false,
                    error: 'Noticia no encontrada' 
                });
            }
            
            res.json({
                success: true,
                data: noticia
            });
        } catch (error) {
            console.error('Error obteniendo noticia:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        }
    }

    // Crear nueva noticia
    async createNoticia(req, res) {
        try {
            let imagenPath = '';
            
            // Manejar upload de imagen si existe
            if (req.file) {
                imagenPath = '/uploads/noticias/' + req.file.filename;
            }

            const { error, value } = noticiaSchema.validate(req.body);
            
            if (error) {
                // Si hay error, eliminar imagen subida
                if (req.file) {
                    await fs.remove(req.file.path);
                }
                return res.status(400).json({ 
                    success: false,
                    error: 'Datos inválidos', 
                    details: error.details 
                });
            }

            const data = await this.readData();
            
            // Generar nuevo ID
            const newId = data.noticias.length > 0 
                ? Math.max(...data.noticias.map(n => n.id)) + 1 
                : 1;
            
            const nuevaNoticia = {
                ...value,
                id: newId,
                imagen: imagenPath || value.imagen
            };

            data.noticias.push(nuevaNoticia);
            await this.writeData(data);
            
            res.status(201).json({
                success: true,
                data: nuevaNoticia
            });
        } catch (error) {
            console.error('Error creando noticia:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        }
    }

    // Actualizar noticia
    async updateNoticia(req, res) {
        try {
            const { id } = req.params;
            let imagenPath = '';
            
            // Manejar upload de nueva imagen si existe
            if (req.file) {
                imagenPath = '/uploads/noticias/' + req.file.filename;
            }

            const { error, value } = noticiaSchema.validate(req.body);
            
            if (error) {
                if (req.file) {
                    await fs.remove(req.file.path);
                }
                return res.status(400).json({ 
                    success: false,
                    error: 'Datos inválidos', 
                    details: error.details 
                });
            }

            const data = await this.readData();
            const noticiaIndex = data.noticias.findIndex(n => n.id === parseInt(id));
            
            if (noticiaIndex === -1) {
                if (req.file) {
                    await fs.remove(req.file.path);
                }
                return res.status(404).json({ 
                    success: false,
                    error: 'Noticia no encontrada' 
                });
            }

            // Guardar referencia a la imagen anterior para eliminarla si se cambia
            const imagenAnterior = data.noticias[noticiaIndex].imagen;

            data.noticias[noticiaIndex] = {
                ...data.noticias[noticiaIndex],
                ...value,
                id: parseInt(id),
                imagen: imagenPath || value.imagen || data.noticias[noticiaIndex].imagen
            };

            // Eliminar imagen anterior si se subió una nueva
            if (req.file && imagenAnterior && imagenAnterior.includes('/uploads/')) {
                try {
                    await fs.remove(path.join(__dirname, '..', imagenAnterior));
                } catch (fsError) {
                    console.warn('No se pudo eliminar la imagen anterior:', fsError);
                }
            }

            await this.writeData(data);
            
            res.json({
                success: true,
                data: data.noticias[noticiaIndex]
            });
        } catch (error) {
            console.error('Error actualizando noticia:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        }
    }

    // Eliminar noticia
    async deleteNoticia(req, res) {
        try {
            const { id } = req.params;
            const data = await this.readData();
            const noticiaIndex = data.noticias.findIndex(n => n.id === parseInt(id));
            
            if (noticiaIndex === -1) {
                return res.status(404).json({ 
                    success: false,
                    error: 'Noticia no encontrada' 
                });
            }

            // Eliminar imagen asociada si existe
            const noticia = data.noticias[noticiaIndex];
            if (noticia.imagen && noticia.imagen.includes('/uploads/')) {
                try {
                    await fs.remove(path.join(__dirname, '..', noticia.imagen));
                } catch (fsError) {
                    console.warn('No se pudo eliminar la imagen:', fsError);
                }
            }

            data.noticias.splice(noticiaIndex, 1);
            await this.writeData(data);
            
            res.json({
                success: true,
                message: 'Noticia eliminada exitosamente'
            });
        } catch (error) {
            console.error('Error eliminando noticia:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        }
    }
}

// Exportar tanto el controlador como el middleware de upload
module.exports = {
    noticiasController: new NoticiasController(),
    uploadNoticias: uploadNoticias
};