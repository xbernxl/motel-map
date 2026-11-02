const fs = require('fs');
const path = require('path');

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
      password: trimmedPass,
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
      user.password = trimmedPass;
      saveData(store);
      return { affectedRows: 1 };
    }
    return { affectedRows: 0 };
  },

  async getMoteles() {
    return store.moteles;
  },

  async createMotel({ nombre, direccion, descripcion, precio, imagen, estrellas = '4.8', lat = 4.675, lon = -74.055, activo = true }) {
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
      activo: activo !== false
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

  async createReserva({ motel_id, usuario_id, fecha, hora }) {
    const newId = store.reservas.length ? Math.max(...store.reservas.map(r => r.id)) + 1 : 1;
    const motel = store.moteles.find(m => m.id === Number(motel_id));

    const nuevaReserva = {
      id: newId,
      motel_id: Number(motel_id),
      usuario_id: Number(usuario_id),
      fecha,
      hora,
      estado: 'Confirmada',
      creado_en: new Date().toISOString(),
      motel_nombre: motel ? motel.nombre : '',
      direccion: motel ? motel.direccion : '',
      precio: motel ? motel.precio : '',
      imagen: motel ? motel.imagen : ''
    };

    store.reservas.push(nuevaReserva);
    saveData(store);
    return { insertId: newId };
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

  async getReservasByUser(usuarioId) {
    return store.reservas
      .filter(r => r.usuario_id === Number(usuarioId))
      .map(r => ({ ...r, estado: r.estado || 'Confirmada' }))
      .sort((a, b) => b.id - a.id);
  },

  async getAllReservas() {
    return [...store.reservas].sort((a, b) => b.id - a.id);
  }
};

module.exports = db;
