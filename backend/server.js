const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 as healthy');
    res.json({ status: 'ok', database: 'connected', time: new Date() });
  } catch (err) {
    res.status(500).json({ status: 'error', database: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const trimmedUser = (username || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();

    if (!trimmedUser && !trimmedPass) {
      return res.status(400).json({
        success: false,
        message: 'Por favor ingresa usuario y contraseña.',
        field: 'both'
      });
    }
    if (!trimmedUser) {
      return res.status(400).json({
        success: false,
        message: 'Por favor ingresa tu usuario.',
        field: 'user'
      });
    }
    if (!trimmedPass) {
      return res.status(400).json({
        success: false,
        message: 'Por favor ingresa tu contraseña.',
        field: 'password'
      });
    }

    const [rows] = await db.query(
      'SELECT id, username, password, nombre, rol FROM usuarios WHERE LOWER(username) = ? LIMIT 1',
      [trimmedUser]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'El usuario no está registrado en la base de datos.',
        field: 'user'
      });
    }

    const user = rows[0];

    if (user.password !== trimmedPass) {
      return res.status(401).json({
        success: false,
        message: 'Contraseña incorrecta.',
        field: 'password'
      });
    }

    return res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      user: {
        id: user.id,
        username: user.username,
        name: user.nombre || user.username,
        role: user.rol || 'cliente',
        loginTime: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('[AUTH LOGIN ERROR]', error);
    return res.status(500).json({
      success: false,
      message: 'Error en el servidor al intentar iniciar sesión: ' + error.message
    });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, username, password } = req.body;
    const trimmedName = (name || '').trim();
    const trimmedUser = (username || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();

    if (!trimmedName) {
      return res.status(400).json({ success: false, message: 'Por favor ingresa tu nombre completo.', field: 'name' });
    }
    if (!trimmedUser) {
      return res.status(400).json({ success: false, message: 'Por favor ingresa un nombre de usuario.', field: 'user' });
    }
    if (trimmedUser.length < 3) {
      return res.status(400).json({ success: false, message: 'El usuario debe tener al menos 3 caracteres.', field: 'user' });
    }
    if (!trimmedPass) {
      return res.status(400).json({ success: false, message: 'Por favor ingresa una contraseña.', field: 'password' });
    }
    if (trimmedPass.length < 6) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres.', field: 'password' });
    }

    const [existing] = await db.query(
      'SELECT id FROM usuarios WHERE LOWER(username) = ? LIMIT 1',
      [trimmedUser]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Este nombre de usuario ya está registrado en la base de datos.',
        field: 'user'
      });
    }

    const [result] = await db.query(
      'INSERT INTO usuarios (username, password, nombre, rol) VALUES (?, ?, ?, ?)',
      [trimmedUser, trimmedPass, trimmedName, 'cliente']
    );

    return res.status(201).json({
      success: true,
      message: '¡Usuario registrado exitosamente en la base de datos! Ahora puedes iniciar sesión.',
      userId: result.insertId
    });
  } catch (error) {
    console.error('[AUTH REGISTER ERROR]', error);
    return res.status(500).json({
      success: false,
      message: 'Error en el servidor al registrar usuario: ' + error.message
    });
  }
});

app.get('/api/moteles', async (req, res) => {
  try {
    const [moteles] = await db.query('SELECT * FROM moteles');
    return res.json({ success: true, data: moteles });
  } catch (error) {
    console.error('[MOTELES ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/reservas', async (req, res) => {
  try {
    const { motel_id, usuario_id, fecha, hora } = req.body;
    if (!motel_id || !usuario_id || !fecha || !hora) {
      return res.status(400).json({ success: false, message: 'Faltan datos obligatorios para la reserva.' });
    }

    const [result] = await db.query(
      'INSERT INTO reservas (motel_id, usuario_id, fecha, hora) VALUES (?, ?, ?, ?)',
      [motel_id, usuario_id, fecha, hora]
    );

    return res.status(201).json({
      success: true,
      message: 'Reserva guardada exitosamente en la base de datos.',
      reservaId: result.insertId
    });
  } catch (error) {
    console.error('[RESERVA ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/reservas/:usuario_id', async (req, res) => {
  try {
    const { usuario_id } = req.params;
    const [reservas] = await db.query(
      `SELECT r.id, DATE_FORMAT(r.fecha, '%Y-%m-%d') AS fecha, r.hora, r.creado_en, m.nombre AS motel_nombre, m.direccion, m.precio, m.imagen
       FROM reservas r
       JOIN moteles m ON r.motel_id = m.id
       WHERE r.usuario_id = ?
       ORDER BY r.id DESC`,
      [usuario_id]
    );
    return res.json({ success: true, data: reservas });
  } catch (error) {
    console.error('[GET RESERVAS ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/reservas', async (req, res) => {
  try {
    const [reservas] = await db.query(
      `SELECT r.id, DATE_FORMAT(r.fecha, '%Y-%m-%d') AS fecha, r.hora, r.creado_en, m.nombre AS motel_nombre, m.direccion, m.precio, u.nombre AS usuario_nombre, u.username
       FROM reservas r
       JOIN moteles m ON r.motel_id = m.id
       JOIN usuarios u ON r.usuario_id = u.id
       ORDER BY r.id DESC`
    );
    return res.json({ success: true, data: reservas });
  } catch (error) {
    console.error('[GET TODAS RESERVAS ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[SERVER] API Backend corriendo en http://localhost:${PORT}`);
});
