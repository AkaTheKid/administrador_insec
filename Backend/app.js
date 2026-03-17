const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const fs = require('fs-extra');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== MIDDLEWARE BÁSICO ====================
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(compression());
app.use(cors({
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ==================== MIDDLEWARE DE LOGGING ====================
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ==================== SERVIR ARCHIVOS ESTÁTICOS ====================
const mainPath = path.join(__dirname, '..', 'MAIN');
const htmlPath = path.join(mainPath, 'HTML');

// Servir todo MAIN (CSS, JS, imágenes, HTML, etc.)
app.use(express.static(mainPath));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', apiRoutes);

// ==================== RUTAS HTML AUTOMÁTICAS ====================

// Ruta raíz → Index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(htmlPath, 'Index.html'));
});

// Cualquier otra página HTML (con o sin .html)
app.get('/:page', (req, res, next) => {
  const fileBase = req.params.page.replace('.html', '');
  const filePath = path.join(htmlPath, `${fileBase}.html`);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    next();
  }
});

// ==================== ADMIN PANEL ====================
app.get('/admin', (req, res) => {
  const adminPath = path.join(mainPath, 'admin', 'index.html');
  if (fs.existsSync(adminPath)) {
    res.sendFile(adminPath);
  } else {
    res.status(404).send('Panel de administración no encontrado');
  }
});

// ==================== MANEJO DE ERRORES ====================
app.use((error, req, res, next) => {
  console.error('Error del servidor:', error);
  res.status(500).json({ 
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// ==================== RUTA 404 ====================
app.use('*', (req, res) => {
  res.status(404).send('Página no encontrada');
});

// ==================== INICIAR SERVIDOR ====================
app.listen(PORT, () => {
  console.log('🚀 ' + '='.repeat(50));
  console.log('🚀 SERVICIO INSEC - MODO DESARROLLO');
  console.log('🚀 ' + '='.repeat(50));
  console.log(`📱 MAIN: http://localhost:${PORT}`);
  console.log(`⚙️  Admin: http://localhost:${PORT}/admin`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
  console.log(`❤️  Health: http://localhost:${PORT}/api/health`);
  console.log('🕒 ' + new Date().toISOString());
  console.log('🚀 ' + '='.repeat(50));

  // Debug rápido
  if (fs.existsSync(htmlPath)) {
    console.log('📂 Archivos disponibles en MAIN/HTML:');
    fs.readdirSync(htmlPath).forEach(file => console.log(`   📄 ${file}`));
  } else {
    console.warn('❌ No se encontró la carpeta MAIN/HTML');
  }
});
