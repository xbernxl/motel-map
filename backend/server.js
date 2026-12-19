const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
require('dotenv').config();
const db = require('./db');
const {
  verifyPassword,
  signToken,
  requireAuth,
  requireAdmin
} = require('./security');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

app.use((req, res, next) => {
  if (!req.url.startsWith('/api')) {
    req.url = '/api' + req.url;
  }
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    const health = await db.healthCheck();
    res.json({
      status: 'ok',
      database: 'connected',
      provider: health.provider,
      target: health.target,
      time: new Date()
    });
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

    const user = await db.findUserByUsername(trimmedUser);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'El usuario no está registrado en la base de datos.',
        field: 'user'
      });
    }

    const { valid, needsRehash } = verifyPassword(trimmedPass, user.password);

    if (!valid) {
      return res.status(401).json({
        success: false,
        message: 'Contraseña incorrecta.',
        field: 'password'
      });
    }

    if (needsRehash) {
      await db.updateUserPassword(user.id, trimmedPass);
    }

    const role = user.rol || 'cliente';
    const token = signToken({
      id: user.id,
      username: user.username,
      role
    });

    return res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.nombre || user.username,
        role,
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

    const existing = await db.findUserByUsername(trimmedUser);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Este nombre de usuario ya está registrado en la base de datos.',
        field: 'user'
      });
    }

    const result = await db.createUser({
      username: trimmedUser,
      password: trimmedPass,
      name: trimmedName,
      role: 'cliente'
    });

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

app.post('/api/auth/change-password', requireAuth, async (req, res) => {
  try {
    const { userId, newPassword } = req.body;
    const trimmedPass = (newPassword || '').trim();
    const targetUserId = userId ? Number(userId) : Number(req.user.id);

    if (targetUserId !== Number(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'No tienes permiso para cambiar la contraseña de otro usuario.' });
    }
    if (!trimmedPass) {
      return res.status(400).json({ success: false, message: 'Por favor ingresa la nueva contraseña.' });
    }
    if (trimmedPass.length < 6) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    await db.updateUserPassword(targetUserId, trimmedPass);

    return res.json({
      success: true,
      message: '¡Contraseña actualizada exitosamente en la base de datos!'
    });
  } catch (error) {
    console.error('[AUTH CHANGE PASSWORD ERROR]', error);
    return res.status(500).json({
      success: false,
      message: 'Error al cambiar la contraseña: ' + error.message
    });
  }
});

app.get('/api/moteles', async (req, res) => {
  try {
    const moteles = await db.getMoteles();
    return res.json({ success: true, data: moteles });
  } catch (error) {
    console.error('[MOTELES ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/moteles', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { nombre, direccion, descripcion, precio, imagen, estrellas, lat, lon, activo, amenidades } = req.body;
    if (!nombre || !direccion) {
      return res.status(400).json({ success: false, message: 'El nombre y la dirección son obligatorios.' });
    }
    const nuevoMotel = await db.createMotel({ nombre, direccion, descripcion, precio, imagen, estrellas, lat, lon, activo, amenidades });
    return res.status(201).json({ success: true, message: 'Motel registrado exitosamente.', data: nuevoMotel });
  } catch (error) {
    console.error('[CREATE MOTEL ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

const handleToggleMotel = async (req, res) => {
  try {
    const { id } = req.params;
    const motel = await db.toggleMotelActivo(id);
    if (!motel) {
      return res.status(404).json({ success: false, message: 'Motel no encontrado.' });
    }
    return res.json({
      success: true,
      message: `Motel ${motel.activo ? 'activado' : 'desactivado'} exitosamente.`,
      data: motel
    });
  } catch (error) {
    console.error('[TOGGLE MOTEL ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

app.patch('/api/moteles/:id/toggle', requireAuth, requireAdmin, handleToggleMotel);
app.put('/api/moteles/:id/toggle', requireAuth, requireAdmin, handleToggleMotel);

app.put('/api/moteles/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const motel = await db.updateMotel(id, req.body);
    if (!motel) {
      return res.status(404).json({ success: false, message: 'Motel no encontrado.' });
    }
    return res.json({ success: true, message: 'Motel actualizado exitosamente.', data: motel });
  } catch (error) {
    console.error('[UPDATE MOTEL ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/moteles/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await db.deleteMotel(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Motel no encontrado.' });
    }
    return res.json({ success: true, message: 'Motel eliminado exitosamente.', data: deleted });
  } catch (error) {
    console.error('[DELETE MOTEL ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/reservas', requireAuth, async (req, res) => {
  try {
    const { motel_id, fecha, hora, plan, precio } = req.body;
    const usuario_id = req.user.id;
    if (!motel_id || !fecha || !hora) {
      return res.status(400).json({ success: false, message: 'Faltan datos obligatorios para la reserva.' });
    }

    const result = await db.createReserva({ motel_id, usuario_id, fecha, hora, plan, precio });

    return res.status(201).json({
      success: true,
      message: 'Reserva guardada exitosamente en la base de datos.',
      reservaId: result.insertId,
      codigo_qr: result.codigo_qr,
      data: result.reserva
    });
  } catch (error) {
    console.error('[RESERVA ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/reservas/validar', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { codigo } = req.body;
    if (!codigo || !String(codigo).trim()) {
      return res.status(400).json({ success: false, message: 'Ingresa el código QR de la reserva.' });
    }
    const result = await db.validarReservaPorCodigo(codigo);
    if (!result.found) {
      return res.status(404).json({ success: false, message: 'No se encontró ninguna reserva con ese código.' });
    }
    if (!result.valid) {
      return res.status(409).json({ success: false, message: result.reason, data: result.reserva });
    }
    return res.json({
      success: true,
      action: result.action,
      message: result.action === 'checkout'
        ? 'Check-out confirmado. Estadía finalizada.'
        : 'Pase QR válido. Check-in confirmado.',
      data: result.reserva
    });
  } catch (error) {
    console.error('[VALIDAR QR ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/reservas/:usuario_id', requireAuth, async (req, res) => {
  try {
    const { usuario_id } = req.params;
    if (Number(usuario_id) !== Number(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'No tienes permiso para ver las reservas de otro usuario.' });
    }
    const reservas = await db.getReservasByUser(usuario_id);
    return res.json({ success: true, data: reservas });
  } catch (error) {
    console.error('[GET RESERVAS ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/reservas', requireAuth, requireAdmin, async (req, res) => {
  try {
    const reservas = await db.getAllReservas();
    return res.json({ success: true, data: reservas });
  } catch (error) {
    console.error('[GET TODAS RESERVAS ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/reservas/:id/cancelar', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const existente = await db.getReservaById(id);
    if (!existente) {
      return res.status(404).json({ success: false, message: 'Reserva no encontrada.' });
    }
    if (Number(existente.usuario_id) !== Number(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'No tienes permiso para cancelar esta reserva.' });
    }
    const reserva = await db.cancelReserva(id);
    return res.json({ success: true, message: 'Reserva cancelada exitosamente.', data: reserva });
  } catch (error) {
    console.error('[CANCEL RESERVA ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/reservas/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const existente = await db.getReservaById(id);
    if (!existente) {
      return res.status(404).json({ success: false, message: 'Reserva no encontrada.' });
    }
    if (Number(existente.usuario_id) !== Number(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'No tienes permiso para eliminar esta reserva.' });
    }
    const deleted = await db.deleteReserva(id);
    return res.json({ success: true, message: 'Reserva eliminada exitosamente.', data: deleted });
  } catch (error) {
    console.error('[DELETE RESERVA ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/moteles/:id/resenas', async (req, res) => {
  try {
    const resenas = await db.getResenasByMotel(req.params.id);
    return res.json({ success: true, data: resenas });
  } catch (error) {
    console.error('[GET RESENAS ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/reservas/:id/resena', requireAuth, async (req, res) => {
  try {
    const { estrellas, comentario } = req.body;
    const result = await db.createResena({
      reserva_id: req.params.id,
      usuario_id: req.user.id,
      estrellas,
      comentario
    });
    if (!result.ok) {
      return res.status(result.status || 400).json({ success: false, message: result.message });
    }
    return res.status(201).json({
      success: true,
      message: '¡Gracias! Tu reseña anónima fue publicada.',
      data: result.resena,
      estrellas: result.estrellas
    });
  } catch (error) {
    console.error('[CREATE RESENA ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SERVER] API Backend corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
