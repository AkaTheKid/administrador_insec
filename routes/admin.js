const express = require('express');
const jwt = require('jsonwebtoken');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const router = express.Router();
const adapterNoticias = new FileSync('./data/noticias.json');
const adapterDirectivos = new FileSync('./data/directivos.json');
const dbNoticias = low(adapterNoticias);
const dbDirectivos = low(adapterDirectivos);

// Inicializar bases de datos
dbNoticias.defaults({ noticias: [] }).write();
dbDirectivos.defaults({ directivos: [] }).write();

const JWT_SECRET = process.env.JWT_SECRET || 'insec-admin-secret-2026';

// Middleware de autenticación
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token inválido' });
  }
};

// LOGIN ADMIN
router.post('/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  // Cambia estas credenciales cuando quieras
  if (username === 'admin@insec.edu.pa' && password === 'admin2026') {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token });
  }
  res.status(401).json({ error: 'Credenciales incorrectas' });
});

// CRUD NOTICIAS
router.get('/noticias', (req, res) => res.json(dbNoticias.get('noticias').value()));
router.post('/noticias', authenticate, (req, res) => {
  const nueva = { id: Date.now(), ...req.body, fecha: new Date().toISOString().split('T')[0] };
  dbNoticias.get('noticias').push(nueva).write();
  res.json(nueva);
});
router.put('/noticias/:id', authenticate, (req, res) => {
  dbNoticias.get('noticias').find({ id: Number(req.params.id) }).assign(req.body).write();
  res.json({ success: true });
});
router.delete('/noticias/:id', authenticate, (req, res) => {
  dbNoticias.get('noticias').remove({ id: Number(req.params.id) }).write();
  res.json({ success: true });
});

// CRUD DIRECTIVOS (igual estructura)
router.get('/directivos', (req, res) => res.json(dbDirectivos.get('directivos').value()));
router.post('/directivos', authenticate, (req, res) => {
  const nuevo = { id: Date.now(), ...req.body };
  dbDirectivos.get('directivos').push(nuevo).write();
  res.json(nuevo);
});
router.put('/directivos/:id', authenticate, (req, res) => {
  dbDirectivos.get('directivos').find({ id: Number(req.params.id) }).assign(req.body).write();
  res.json({ success: true });
});
router.delete('/directivos/:id', authenticate, (req, res) => {
  dbDirectivos.get('directivos').remove({ id: Number(req.params.id) }).write();
  res.json({ success: true });
});

module.exports = router;
