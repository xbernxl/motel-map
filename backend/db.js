const crypto = require('crypto');
const mysql = require('mysql2/promise');
const { hashPassword } = require('./security');

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'xbernxl',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'motel_map',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
  queueLimit: 0,
  charset: 'utf8mb4'
};

const pool = mysql.createPool(DB_CONFIG);

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80';
const DEFAULT_AMENIDADES = ['parqueadero', '24h', 'wifi'];

function parseAmenidades(raw) {
  if (Array.isArray(raw)) {
    return raw.length > 0 ? raw : [...DEFAULT_AMENIDADES];
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (_) {
      // Fallback below
    }
  }
  return [...DEFAULT_AMENIDADES];
}

function formatMotel(row) {
  if (!row) return null;
  return {
    id: row.id,
    nombre: row.nombre,
    direccion: row.direccion,
    descripcion: row.descripcion || '',
    precio: row.precio || '',
    imagen: row.imagen || DEFAULT_IMAGE,
    estrellas: row.estrellas ? String(row.estrellas) : '4.8',
    lat: Number(row.lat),
    lon: Number(row.lon),
    activo: Boolean(row.activo),
    amenidades: parseAmenidades(row.amenidades)
  };
}

function formatReserva(row) {
  if (!row) return null;
  return {
    id: row.id,
    motel_id: row.motel_id,
    usuario_id: row.usuario_id,
    fecha: row.fecha,
    hora: row.hora,
    plan: row.plan || 'noche',
    estado: row.estado || 'Confirmada',
    codigo_qr: row.codigo_qr || `MM-${String(row.id).padStart(6, '0')}`,
    creado_en: row.creado_en instanceof Date ? row.creado_en.toISOString() : row.creado_en,
    checkin_en: row.checkin_en instanceof Date ? row.checkin_en.toISOString() : row.checkin_en || undefined,
    checkout_en: row.checkout_en instanceof Date ? row.checkout_en.toISOString() : row.checkout_en || undefined,
    motel_nombre: row.motel_nombre || '',
    direccion: row.direccion || '',
    precio: row.precio || '',
    imagen: row.imagen || '',
    resena_enviada: Boolean(row.resena_enviada)
  };
}

function formatResena(row) {
  return {
    id: row.id,
    motel_id: row.motel_id,
    estrellas: Number(row.estrellas),
    comentario: row.comentario || '',
    creado_en: row.creado_en instanceof Date ? row.creado_en.toISOString() : row.creado_en
  };
}

const db = {
  pool,

  async query(sql, params = []) {
    const [rows] = await pool.execute(sql, params);
    return rows;
  },

  async healthCheck() {
    await pool.query('SELECT 1');
    return {
      provider: 'mariadb',
      target: `${DB_CONFIG.host}:${DB_CONFIG.port}/${DB_CONFIG.database}`
    };
  },

  async findUserByUsername(username) {
    const trimmed = (username || '').trim().toLowerCase();
    const [rows] = await pool.execute(
      'SELECT id, username, password, nombre, rol FROM usuarios WHERE LOWER(username) = ? LIMIT 1',
      [trimmed]
    );
    return rows[0] || null;
  },

  async createUser({ username, password, name, role = 'cliente' }) {
    const trimmedUser = (username || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();
    const trimmedName = (name || '').trim();
    const hashed = hashPassword(trimmedPass);

    const [result] = await pool.execute(
      'INSERT INTO usuarios (username, password, nombre, rol) VALUES (?, ?, ?, ?)',
      [trimmedUser, hashed, trimmedName, role]
    );
    return { insertId: result.insertId };
  },

  async updateUserPassword(userId, newPassword) {
    const trimmedPass = (newPassword || '').trim();
    const hashed = hashPassword(trimmedPass);

    const [result] = await pool.execute(
      'UPDATE usuarios SET password = ? WHERE id = ?',
      [hashed, Number(userId)]
    );
    return { affectedRows: result.affectedRows };
  },

  async getMoteles() {
    const [rows] = await pool.execute('SELECT * FROM moteles ORDER BY id ASC');
    return rows.map(formatMotel);
  },

  async getMotelById(id) {
    const [rows] = await pool.execute('SELECT * FROM moteles WHERE id = ? LIMIT 1', [Number(id)]);
    return formatMotel(rows[0]);
  },

  async createMotel({
    nombre,
    direccion,
    descripcion,
    precio,
    imagen,
    estrellas = '4.8',
    lat = 4.675,
    lon = -74.055,
    activo = true,
    amenidades = []
  }) {
    const cleanAmenidades = Array.isArray(amenidades) ? amenidades : [];
    const [result] = await pool.execute(
      `INSERT INTO moteles
        (nombre, direccion, descripcion, precio, imagen, estrellas, lat, lon, activo, amenidades)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        (nombre || '').trim(),
        (direccion || '').trim(),
        (descripcion || '').trim(),
        (precio || '').trim(),
        (imagen || '').trim() || DEFAULT_IMAGE,
        estrellas ? String(estrellas) : '4.8',
        Number(lat) || 4.675,
        Number(lon) || -74.055,
        activo !== false ? 1 : 0,
        JSON.stringify(cleanAmenidades)
      ]
    );
    return this.getMotelById(result.insertId);
  },

  async toggleMotelActivo(id) {
    const existing = await this.getMotelById(id);
    if (!existing) return null;
    const nextActivo = existing.activo ? 0 : 1;
    await pool.execute('UPDATE moteles SET activo = ? WHERE id = ?', [nextActivo, Number(id)]);
    return this.getMotelById(id);
  },

  async updateMotel(id, data) {
    const existing = await this.getMotelById(id);
    if (!existing) return null;

    const allowedFields = [
      'nombre',
      'direccion',
      'descripcion',
      'precio',
      'imagen',
      'estrellas',
      'lat',
      'lon',
      'activo',
      'amenidades'
    ];

    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (data[field] === undefined) continue;
      if (field === 'activo') {
        updates.push('activo = ?');
        values.push(data.activo ? 1 : 0);
      } else if (field === 'amenidades') {
        updates.push('amenidades = ?');
        values.push(JSON.stringify(Array.isArray(data.amenidades) ? data.amenidades : []));
      } else if (field === 'lat' || field === 'lon') {
        updates.push(`${field} = ?`);
        values.push(Number(data[field]));
      } else if (field === 'estrellas') {
        updates.push('estrellas = ?');
        values.push(String(data[field]));
      } else {
        updates.push(`${field} = ?`);
        values.push(typeof data[field] === 'string' ? data[field].trim() : data[field]);
      }
    }

    if (updates.length > 0) {
      values.push(Number(id));
      await pool.execute(`UPDATE moteles SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    return this.getMotelById(id);
  },

  async deleteMotel(id) {
    const existing = await this.getMotelById(id);
    if (!existing) return null;
    await pool.execute('DELETE FROM moteles WHERE id = ?', [Number(id)]);
    return existing;
  },

  async createReserva({ motel_id, usuario_id, fecha, hora, plan = 'noche', precio }) {
    const motel = await this.getMotelById(motel_id);
    const codigo_qr = `MM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const motelNombre = motel ? motel.nombre : '';
    const direccion = motel ? motel.direccion : '';
    const precioFinal = precio || (motel ? motel.precio : '');
    const imagen = motel ? motel.imagen : '';

    const [result] = await pool.execute(
      `INSERT INTO reservas
        (motel_id, usuario_id, fecha, hora, plan, estado, codigo_qr, motel_nombre, direccion, precio, imagen)
       VALUES (?, ?, ?, ?, ?, 'Confirmada', ?, ?, ?, ?, ?)`,
      [
        motel ? Number(motel_id) : null,
        Number(usuario_id),
        String(fecha),
        String(hora),
        String(plan || 'noche'),
        codigo_qr,
        motelNombre,
        direccion,
        precioFinal,
        imagen
      ]
    );

    const reserva = await this.getReservaById(result.insertId);
    return { insertId: result.insertId, codigo_qr, reserva };
  },

  async validarReservaPorCodigo(codigo) {
    const norm = String(codigo || '').trim().toUpperCase();
    const [rows] = await pool.execute(
      'SELECT * FROM reservas WHERE UPPER(codigo_qr) = ? LIMIT 1',
      [norm]
    );
    if (!rows.length) return { found: false };

    const reserva = formatReserva(rows[0]);
    if (reserva.estado === 'Cancelada') {
      return { found: true, valid: false, reason: 'La reserva fue cancelada.', reserva };
    }
    if (reserva.estado === 'Check-out') {
      return {
        found: true,
        valid: false,
        reason: 'Esta reserva ya completó su Check-in y Check-out.',
        reserva
      };
    }

    if (reserva.estado === 'Check-in') {
      await pool.execute(
        "UPDATE reservas SET estado = 'Check-out', checkout_en = NOW() WHERE id = ?",
        [reserva.id]
      );
      const updated = await this.getReservaById(reserva.id);
      return { found: true, valid: true, action: 'checkout', reserva: updated };
    }

    await pool.execute(
      "UPDATE reservas SET estado = 'Check-in', checkin_en = NOW() WHERE id = ?",
      [reserva.id]
    );
    const updated = await this.getReservaById(reserva.id);
    return { found: true, valid: true, action: 'checkin', reserva: updated };
  },

  async cancelReserva(id) {
    const existing = await this.getReservaById(id);
    if (!existing) return null;
    await pool.execute("UPDATE reservas SET estado = 'Cancelada' WHERE id = ?", [Number(id)]);
    return this.getReservaById(id);
  },

  async deleteReserva(id) {
    const existing = await this.getReservaById(id);
    if (!existing) return null;
    await pool.execute('DELETE FROM reservas WHERE id = ?', [Number(id)]);
    return existing;
  },

  async getReservaById(id) {
    const [rows] = await pool.execute('SELECT * FROM reservas WHERE id = ? LIMIT 1', [Number(id)]);
    return formatReserva(rows[0]);
  },

  async getReservasByUser(usuarioId) {
    const [rows] = await pool.execute(
      'SELECT * FROM reservas WHERE usuario_id = ? ORDER BY id DESC',
      [Number(usuarioId)]
    );
    return rows.map(formatReserva);
  },

  async getAllReservas() {
    const [rows] = await pool.execute('SELECT * FROM reservas ORDER BY id DESC');
    return rows.map(formatReserva);
  },

  async getResenasByMotel(motelId) {
    const [rows] = await pool.execute(
      'SELECT id, motel_id, estrellas, comentario, creado_en FROM resenas WHERE motel_id = ? ORDER BY id DESC',
      [Number(motelId)]
    );
    return rows.map(formatResena);
  },

  async createResena({ reserva_id, usuario_id, estrellas, comentario }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [resRows] = await conn.execute(
        'SELECT * FROM reservas WHERE id = ? FOR UPDATE',
        [Number(reserva_id)]
      );
      if (!resRows.length) {
        await conn.rollback();
        return { ok: false, status: 404, message: 'Reserva no encontrada.' };
      }

      const reserva = resRows[0];
      if (Number(reserva.usuario_id) !== Number(usuario_id)) {
        await conn.rollback();
        return { ok: false, status: 403, message: 'No puedes calificar una reserva de otro usuario.' };
      }
      if (reserva.estado !== 'Check-in' && reserva.estado !== 'Check-out') {
        await conn.rollback();
        return { ok: false, status: 409, message: 'Solo puedes calificar después de realizar el Check-in.' };
      }
      if (reserva.resena_enviada) {
        await conn.rollback();
        return { ok: false, status: 409, message: 'Ya enviaste una reseña para esta reserva.' };
      }
      if (!reserva.motel_id) {
        await conn.rollback();
        return { ok: false, status: 404, message: 'El motel asociado ya no existe.' };
      }

      const stars = Math.min(5, Math.max(1, Math.round(Number(estrellas) || 5)));
      const cleanComment = String(comentario || '').trim().slice(0, 300);

      const [insertRes] = await conn.execute(
        'INSERT INTO resenas (motel_id, reserva_id, estrellas, comentario) VALUES (?, ?, ?, ?)',
        [Number(reserva.motel_id), Number(reserva.id), stars, cleanComment]
      );

      await conn.execute(
        'UPDATE reservas SET resena_enviada = 1 WHERE id = ?',
        [Number(reserva.id)]
      );

      const [avgRows] = await conn.execute(
        'SELECT AVG(estrellas) AS promedio FROM resenas WHERE motel_id = ?',
        [Number(reserva.motel_id)]
      );
      const avgStr = Number(avgRows[0]?.promedio || stars).toFixed(1);

      await conn.execute(
        'UPDATE moteles SET estrellas = ? WHERE id = ?',
        [avgStr, Number(reserva.motel_id)]
      );

      const [createdRows] = await conn.execute(
        'SELECT id, motel_id, estrellas, comentario, creado_en FROM resenas WHERE id = ?',
        [insertRes.insertId]
      );

      await conn.commit();
      return {
        ok: true,
        resena: formatResena(createdRows[0]),
        estrellas: avgStr
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
};

module.exports = db;
