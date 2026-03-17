const fs = require('fs-extra');
const path = require('path');
const Joi = require('joi');
const multer = require('multer');

// 📁 Ruta del archivo JSON
const dataPath = path.resolve(__dirname, '..', 'data', 'data.json');

// ⚙️ Configuración de multer (para subir imágenes)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.resolve(__dirname, '..', 'uploads', 'directivos');
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const fileName = `${Date.now()}-${file.fieldname}${ext}`;
    cb(null, fileName);
  },
});

const upload = multer({ storage });

// ✅ Validación de datos con Joi
const directivoSchema = Joi.object({
  nombre: Joi.string().min(3).max(100).required(),
  cargo: Joi.string().min(3).max(100).required(),
  descripcion: Joi.string().allow('').max(300),
  imagen: Joi.string().allow(''),
});

class DirectivosController {
  constructor() {}

  // 📖 Leer el archivo JSON
  async readData() {
    try {
      const data = await fs.readJson(dataPath);
      return data;
    } catch (error) {
      console.error('❌ Error leyendo data.json:', error);
      return { directivos: [] };
    }
  }

  // ✍️ Escribir en el archivo JSON
  async writeData(data) {
    try {
      await fs.writeJson(dataPath, data, { spaces: 2 });
    } catch (error) {
      console.error('❌ Error escribiendo en data.json:', error);
      throw new Error('Error al guardar los datos.');
    }
  }

  // 🔍 Obtener todos los directivos
  async getDirectivos(req, res) {
    try {
      const data = await this.readData();
      res.json(data.directivos || []);
    } catch (error) {
      console.error('❌ Error en getDirectivos:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  // ➕ Agregar un nuevo directivo
  async addDirectivo(req, res) {
    try {
      const { nombre, cargo, descripcion } = req.body;
      const imagen = req.file ? `/uploads/directivos/${req.file.filename}` : '';

      // Validar los datos
      const { error } = directivoSchema.validate({ nombre, cargo, descripcion, imagen });
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const data = await this.readData();
      const nuevoDirectivo = {
        id: Date.now(),
        nombre,
        cargo,
        descripcion,
        imagen,
      };

      data.directivos = data.directivos || [];
      data.directivos.push(nuevoDirectivo);
      await this.writeData(data);

      res.status(201).json({ mensaje: 'Directivo agregado con éxito', directivo: nuevoDirectivo });
    } catch (error) {
      console.error('❌ Error en addDirectivo:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  // 🗑️ Eliminar un directivo
  async deleteDirectivo(req, res) {
    try {
      const { id } = req.params;
      const data = await this.readData();

      const index = data.directivos.findIndex(d => d.id === parseInt(id));
      if (index === -1) {
        return res.status(404).json({ error: 'Directivo no encontrado' });
      }

      // Si tenía imagen, eliminarla del servidor
      const imagenPath = path.resolve(__dirname, '..', data.directivos[index].imagen.replace('/', path.sep));
      if (fs.existsSync(imagenPath)) {
        await fs.remove(imagenPath);
      }

      data.directivos.splice(index, 1);
      await this.writeData(data);

      res.json({ mensaje: 'Directivo eliminado con éxito' });
    } catch (error) {
      console.error('❌ Error en deleteDirectivo:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
}

// ✅ Exportar instancia y el middleware de subida
module.exports = {
  directivosController: new DirectivosController(),
  uploadDirectivos: upload
};
