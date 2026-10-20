const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

const isSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_KEY);

let supabase = null;
let pool = null;

if (isSupabase) {
  console.log('[DB] Proveedor seleccionado: SUPABASE (Nube)');
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
} else {
  console.log('[DB] Proveedor seleccionado: MARIADB (Local)');
  const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'your_db_user',
    password: process.env.DB_PASSWORD || 'your_db_password',
    database: process.env.DB_DATABASE || 'motel_map',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  };
  pool = mysql.createPool(dbConfig);
}

async function testConnection() {
  try {
    if (isSupabase) {
      const { data, error } = await supabase.from('usuarios').select('id').limit(1);
      if (error) {
        console.error('[DB] Error conectando a Supabase:', error.message);
      } else {
        console.log(`[DB] Conectado exitosamente a Supabase (${process.env.SUPABASE_URL})`);
      }
    } else {
      const connection = await pool.getConnection();
      console.log(`[DB] Conectado exitosamente a MariaDB (${process.env.DB_DATABASE || 'motel_map'}@${process.env.DB_HOST || '127.0.0.1'})`);
      connection.release();
    }
  } catch (err) {
    console.error(`[DB] Error conectando a la base de datos (${isSupabase ? 'Supabase' : 'MariaDB'}):`, err.message);
  }
}

testConnection();

const db = {
  isSupabase,
  supabase,
  pool,

  async query(sql, params = []) {
    if (pool) {
      return pool.query(sql, params);
    }
    throw new Error('db.query solo está disponible cuando se usa MariaDB.');
  },

  async healthCheck() {
    if (isSupabase) {
      const { error } = await supabase.from('usuarios').select('id').limit(1);
      if (error) throw new Error(error.message);
      return { provider: 'supabase', target: process.env.SUPABASE_URL };
    } else {
      const [rows] = await pool.query('SELECT 1 as healthy');
      return { provider: 'mariadb', target: process.env.DB_HOST || '127.0.0.1' };
    }
  },

  async findUserByUsername(username) {
    const trimmed = (username || '').trim().toLowerCase();
    if (isSupabase) {
      const { data, error } = await supabase
        .from('usuarios')
        .select('id, username, password, nombre, rol')
        .ilike('username', trimmed)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    } else {
      const [rows] = await pool.query(
        'SELECT id, username, password, nombre, rol FROM usuarios WHERE LOWER(username) = ? LIMIT 1',
        [trimmed]
      );
      return rows[0] || null;
    }
  },

  async createUser({ username, password, name, role = 'cliente' }) {
    const trimmedUser = (username || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();
    const trimmedName = (name || '').trim();

    if (isSupabase) {
      const { data, error } = await supabase
        .from('usuarios')
        .insert([{ username: trimmedUser, password: trimmedPass, nombre: trimmedName, rol: role }])
        .select('id')
        .single();
      if (error) throw new Error(error.message);
      return { insertId: data.id };
    } else {
      const [result] = await pool.query(
        'INSERT INTO usuarios (username, password, nombre, rol) VALUES (?, ?, ?, ?)',
        [trimmedUser, trimmedPass, trimmedName, role]
      );
      return { insertId: result.insertId };
    }
  },

  async updateUserPassword(userId, newPassword) {
    const trimmedPass = (newPassword || '').trim();
    if (isSupabase) {
      const { data, error } = await supabase
        .from('usuarios')
        .update({ password: trimmedPass })
        .eq('id', Number(userId))
        .select('id, username, nombre, rol')
        .single();
      if (error) throw new Error(error.message);
      return data;
    } else {
      const [result] = await pool.query(
        'UPDATE usuarios SET password = ? WHERE id = ?',
        [trimmedPass, Number(userId)]
      );
      return { affectedRows: result.affectedRows };
    }
  },

  async getMoteles() {
    if (isSupabase) {
      const { data, error } = await supabase
        .from('moteles')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw new Error(error.message);
      return data || [];
    } else {
      const [moteles] = await pool.query('SELECT * FROM moteles ORDER BY id ASC');
      return moteles;
    }
  },

  async createReserva({ motel_id, usuario_id, fecha, hora }) {
    if (isSupabase) {
      const { data, error } = await supabase
        .from('reservas')
        .insert([{
          motel_id: Number(motel_id),
          usuario_id: Number(usuario_id),
          fecha,
          hora
        }])
        .select('id')
        .single();
      if (error) throw new Error(error.message);
      return { insertId: data.id };
    } else {
      const [result] = await pool.query(
        'INSERT INTO reservas (motel_id, usuario_id, fecha, hora) VALUES (?, ?, ?, ?)',
        [motel_id, usuario_id, fecha, hora]
      );
      return { insertId: result.insertId };
    }
  },

  async getReservasByUser(usuarioId) {
    if (isSupabase) {
      const { data, error } = await supabase
        .from('reservas')
        .select(`
          id,
          fecha,
          hora,
          creado_en,
          moteles (
            nombre,
            direccion,
            precio,
            imagen
          )
        `)
        .eq('usuario_id', Number(usuarioId))
        .order('id', { ascending: false });

      if (error) throw new Error(error.message);
      return (data || []).map(r => ({
        id: r.id,
        fecha: r.fecha,
        hora: r.hora,
        creado_en: r.creado_en,
        motel_nombre: r.moteles?.nombre || '',
        direccion: r.moteles?.direccion || '',
        precio: r.moteles?.precio || '',
        imagen: r.moteles?.imagen || ''
      }));
    } else {
      const [reservas] = await pool.query(
        `SELECT r.id, DATE_FORMAT(r.fecha, '%Y-%m-%d') AS fecha, r.hora, r.creado_en, m.nombre AS motel_nombre, m.direccion, m.precio, m.imagen
         FROM reservas r
         JOIN moteles m ON r.motel_id = m.id
         WHERE r.usuario_id = ?
         ORDER BY r.id DESC`,
        [usuarioId]
      );
      return reservas;
    }
  },

  async getAllReservas() {
    if (isSupabase) {
      const { data, error } = await supabase
        .from('reservas')
        .select(`
          id,
          fecha,
          hora,
          creado_en,
          moteles (
            nombre,
            direccion,
            precio
          ),
          usuarios (
            nombre,
            username
          )
        `)
        .order('id', { ascending: false });

      if (error) throw new Error(error.message);
      return (data || []).map(r => ({
        id: r.id,
        fecha: r.fecha,
        hora: r.hora,
        creado_en: r.creado_en,
        motel_nombre: r.moteles?.nombre || '',
        direccion: r.moteles?.direccion || '',
        precio: r.moteles?.precio || '',
        usuario_nombre: r.usuarios?.nombre || '',
        username: r.usuarios?.username || ''
      }));
    } else {
      const [reservas] = await pool.query(
        `SELECT r.id, DATE_FORMAT(r.fecha, '%Y-%m-%d') AS fecha, r.hora, r.creado_en, m.nombre AS motel_nombre, m.direccion, m.precio, u.nombre AS usuario_nombre, u.username
         FROM reservas r
         JOIN moteles m ON r.motel_id = m.id
         JOIN usuarios u ON r.usuario_id = u.id
         ORDER BY r.id DESC`
      );
      return reservas;
    }
  }
};

module.exports = db;
