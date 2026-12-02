const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { hashPassword } = require('./security');

const SEED_FILE = path.resolve(__dirname, 'data.json');
const DATA_FILE = process.env.VERCEL
  ? path.resolve('/tmp', 'data.json')
  : SEED_FILE;

const INITIAL_DATA = {
  usuarios: [
    { id: 1, username: 'admin', password: 'admin', nombre: 'Administrador', rol: 'admin' }
  ],
  moteles: [
    { id: 1, nombre: 'Motel Las Palmas', direccion: 'Av. Principal #123, Sector Norte', descripcion: 'Ambiente privado con jacuzzi, luces tenues y servicio a la habitación 24 horas.', precio: '$45.000 / noche', imagen: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80', estrellas: '4.8', lat: 4.6750, lon: -74.0550 },
    { id: 2, nombre: 'Motel El Paraíso', direccion: 'Calle 45 #78-20, Zona Rosa', descripcion: 'Suites temáticas de lujo con sauna, hidromasaje y máxima discreción.', precio: '$55.000 / noche', imagen: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80', estrellas: '4.9', lat: 4.6620, lon: -74.0580 },
    { id: 3, nombre: 'Motel Suite Real', direccion: 'Km 5 Vía al Mar, Sector Campestre', descripcion: 'Espacios modernos y confortables con estacionamiento privado cubierto.', precio: '$40.000 / noche', imagen: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80', estrellas: '4.7', lat: 4.6480, lon: -74.0620 }
  ],
  reservas: []
};

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      let initial = INITIAL_DATA;
      try {
        initial = require('./data.json');
      } catch (_) {
        if (fs.existsSync(SEED_FILE)) {
          try {
            initial = JSON.parse(fs.readFileSync(SEED_FILE, 'utf-8'));
          } catch (_) {}
        }
      }
      try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      } catch (_) {}
      return JSON.parse(JSON.stringify(initial));
    }
    const content = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }
}

function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Error guardando data:', err.message);
  }
}

let store = loadData();

if (!store.usuarios.some(u => u.username === 'admin')) {
  store.usuarios.push({ id: 1, username: 'admin', password: 'admin', nombre: 'Administrador', rol: 'admin' });
  saveData(store);
}

// Asegurar que todas las reservas existentes tengan codigo_qr
let reservasActualizadas = false;
if (Array.isArray(store.reservas)) {
  store.reservas.forEach(r => {
    if (!r.codigo_qr) {
      r.codigo_qr = `MM-${String(r.id).padStart(6, '0')}`;
      reservasActualizadas = true;
    }
  });
  if (reservasActualizadas) {
    saveData(store);
  }
}

const db = {
  async query() {
    return [];
  },

  async healthCheck() {
    return { provider: 'local', target: 'storage' };
  },

  async findUserByUsername(username) {
    const trimmed = (username || '').trim().toLowerCase();
    const user = store.usuarios.find(u => u.username.toLowerCase() === trimmed);
    return user || null;
  },

  async createUser({ username, password, name, role = 'cliente' }) {
    const trimmedUser = (username || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();
    const trimmedName = (name || '').trim();

    const newId = store.usuarios.length ? Math.max(...store.usuarios.map(u => u.id)) + 1 : 1;
    const nuevoUsuario = {
      id: newId,
      username: trimmedUser,
      password: hashPassword(trimmedPass),
      nombre: trimmedName,
      rol: role
    };

    store.usuarios.push(nuevoUsuario);
    saveData(store);
    return { insertId: newId };
  },

  async updateUserPassword(userId, newPassword) {
    const trimmedPass = (newPassword || '').trim();
    const user = store.usuarios.find(u => u.id === Number(userId));
    if (user) {
      user.password = hashPassword(trimmedPass);
      saveData(store);
      return { affectedRows: 1 };
    }
    return { affectedRows: 0 };
  },

  async getMoteles() {
    return store.moteles.map(m => ({
      ...m,
      amenidades: Array.isArray(m.amenidades) && m.amenidades.length > 0
        ? m.amenidades
        : ['parqueadero', '24h', 'wifi']
    }));
  },

  async createMotel({ nombre, direccion, descripcion, precio, imagen, estrellas = '4.8', lat = 4.675, lon = -74.055, activo = true, amenidades = [] }) {
    const newId = store.moteles.length ? Math.max(...store.moteles.map(m => m.id)) + 1 : 1;
    const nuevoMotel = {
      id: newId,
      nombre: (nombre || '').trim(),
      direccion: (direccion || '').trim(),
      descripcion: (descripcion || '').trim(),
      precio: (precio || '').trim(),
      imagen: (imagen || '').trim() || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      estrellas: estrellas ? String(estrellas) : '4.8',
      lat: Number(lat) || 4.675,
      lon: Number(lon) || -74.055,
      activo: activo !== false,
      amenidades: Array.isArray(amenidades) ? amenidades : []
    };
    store.moteles.push(nuevoMotel);
    saveData(store);
    return nuevoMotel;
  },

  async toggleMotelActivo(id) {
    const motel = store.moteles.find(m => m.id === Number(id));
    if (motel) {
      motel.activo = motel.activo === false ? true : false;
      saveData(store);
      return motel;
    }
    return null;
  },

  async updateMotel(id, data) {
    const motel = store.moteles.find(m => m.id === Number(id));
    if (motel) {
      Object.assign(motel, data);
      saveData(store);
      return motel;
    }
    return null;
  },

  async deleteMotel(id) {
    const index = store.moteles.findIndex(m => m.id === Number(id));
    if (index !== -1) {
      const deleted = store.moteles.splice(index, 1);
      saveData(store);
      return deleted[0];
    }
    return null;
  },

  async createReserva({ motel_id, usuario_id, fecha, hora, plan = 'noche', precio }) {
    const newId = store.reservas.length ? Math.max(...store.reservas.map(r => r.id)) + 1 : 1;
    const motel = store.moteles.find(m => m.id === Number(motel_id));
    const codigo_qr = `MM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const nuevaReserva = {
      id: newId,
      motel_id: Number(motel_id),
      usuario_id: Number(usuario_id),
      fecha,
      hora,
      plan,
      estado: 'Confirmada',
      codigo_qr,
      creado_en: new Date().toISOString(),
      motel_nombre: motel ? motel.nombre : '',
      direccion: motel ? motel.direccion : '',
      precio: precio || (motel ? motel.precio : ''),
      imagen: motel ? motel.imagen : ''
    };

    store.reservas.push(nuevaReserva);
    saveData(store);
    return { insertId: newId, codigo_qr, reserva: nuevaReserva };
  },

  async validarReservaPorCodigo(codigo) {
    const norm = String(codigo || '').trim().toUpperCase();
    const reserva = store.reservas.find(r => {
      const qrCode = String(r.codigo_qr || `MM-${String(r.id).padStart(6, '0')}`).toUpperCase();
      return qrCode === norm;
    });
    if (!reserva) return { found: false };
    if (reserva.estado === 'Cancelada') {
      return { found: true, valid: false, reason: 'La reserva fue cancelada.', reserva };
    }
    if (reserva.estado === 'Check-out') {
      return { found: true, valid: false, reason: 'Esta reserva ya completó su Check-in y Check-out.', reserva };
    }
    if (reserva.estado === 'Check-in') {
      reserva.estado = 'Check-out';
      reserva.checkout_en = new Date().toISOString();
      saveData(store);
      return { found: true, valid: true, action: 'checkout', reserva };
    }
    reserva.estado = 'Check-in';
    reserva.checkin_en = new Date().toISOString();
    saveData(store);
    return { found: true, valid: true, action: 'checkin', reserva };
  },

  async cancelReserva(id) {
    const reserva = store.reservas.find(r => r.id === Number(id));
    if (reserva) {
      reserva.estado = 'Cancelada';
      saveData(store);
      return reserva;
    }
    return null;
  },

  async deleteReserva(id) {
    const index = store.reservas.findIndex(r => r.id === Number(id));
    if (index !== -1) {
      const deleted = store.reservas.splice(index, 1);
      saveData(store);
      return deleted[0];
    }
    return null;
  },

  async getReservaById(id) {
    return store.reservas.find(r => r.id === Number(id)) || null;
  },

  async getReservasByUser(usuarioId) {
    return store.reservas
      .filter(r => r.usuario_id === Number(usuarioId))
      .map(r => ({
        ...r,
        estado: r.estado || 'Confirmada',
        codigo_qr: r.codigo_qr || `MM-${String(r.id).padStart(6, '0')}`
      }))
      .sort((a, b) => b.id - a.id);
  },

  async getAllReservas() {
    return [...store.reservas]
      .map(r => ({
        ...r,
        estado: r.estado || 'Confirmada',
        codigo_qr: r.codigo_qr || `MM-${String(r.id).padStart(6, '0')}`
      }))
      .sort((a, b) => b.id - a.id);
  },

  async getResenasByMotel(motelId) {
    if (!Array.isArray(store.resenas)) store.resenas = [];
    return store.resenas
      .filter(r => Number(r.motel_id) === Number(motelId))
      .sort((a, b) => b.id - a.id)
      .map(({ id, motel_id, estrellas, comentario, creado_en }) => ({
        id,
        motel_id,
        estrellas,
        comentario,
        creado_en
      }));
  },

  async createResena({ reserva_id, usuario_id, estrellas, comentario }) {
    if (!Array.isArray(store.resenas)) store.resenas = [];
    const reserva = store.reservas.find(r => r.id === Number(reserva_id));
    if (!reserva) return { ok: false, status: 404, message: 'Reserva no encontrada.' };
    if (Number(reserva.usuario_id) !== Number(usuario_id)) {
      return { ok: false, status: 403, message: 'No puedes calificar una reserva de otro usuario.' };
    }
    if (reserva.estado !== 'Check-in' && reserva.estado !== 'Check-out') {
      return { ok: false, status: 409, message: 'Solo puedes calificar después de realizar el Check-in.' };
    }
    if (reserva.resena_enviada) {
      return { ok: false, status: 409, message: 'Ya enviaste una reseña para esta reserva.' };
    }

    const stars = Math.min(5, Math.max(1, Math.round(Number(estrellas) || 5)));
    const newId = store.resenas.length ? Math.max(...store.resenas.map(r => r.id)) + 1 : 1;
    const nuevaResena = {
      id: newId,
      motel_id: Number(reserva.motel_id),
      reserva_id: Number(reserva.id),
      estrellas: stars,
      comentario: String(comentario || '').trim().slice(0, 300),
      creado_en: new Date().toISOString()
    };

    store.resenas.push(nuevaResena);
    reserva.resena_enviada = true;

    const motel = store.moteles.find(m => m.id === Number(reserva.motel_id));
    if (motel) {
      const motelResenas = store.resenas.filter(r => Number(r.motel_id) === Number(motel.id));
      const suma = motelResenas.reduce((acc, r) => acc + Number(r.estrellas), 0);
      motel.estrellas = (suma / motelResenas.length).toFixed(1);
    }

    saveData(store);
    return { ok: true, resena: nuevaResena, estrellas: motel ? motel.estrellas : String(stars) };
  }
};

module.exports = db;
