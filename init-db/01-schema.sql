-- Esquema inicial de MariaDB para Motel Map
CREATE DATABASE IF NOT EXISTS motel_map
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE motel_map;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  rol VARCHAR(30) NOT NULL DEFAULT 'cliente',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS moteles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  direccion VARCHAR(255) NOT NULL,
  descripcion TEXT,
  precio VARCHAR(80) NOT NULL DEFAULT '',
  imagen MEDIUMTEXT,
  estrellas VARCHAR(10) NOT NULL DEFAULT '4.8',
  lat DECIMAL(10, 6) NOT NULL DEFAULT 4.675000,
  lon DECIMAL(10, 6) NOT NULL DEFAULT -74.055000,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  amenidades LONGTEXT NOT NULL DEFAULT '["parqueadero","24h","wifi"]',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reservas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  motel_id INT NULL,
  usuario_id INT NOT NULL,
  fecha VARCHAR(30) NOT NULL,
  hora VARCHAR(30) NOT NULL,
  plan VARCHAR(50) NOT NULL DEFAULT 'noche',
  estado VARCHAR(30) NOT NULL DEFAULT 'Confirmada',
  codigo_qr VARCHAR(40) NOT NULL UNIQUE,
  motel_nombre VARCHAR(150) NOT NULL DEFAULT '',
  direccion VARCHAR(255) NOT NULL DEFAULT '',
  precio VARCHAR(80) NOT NULL DEFAULT '',
  imagen MEDIUMTEXT,
  resena_enviada TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  checkin_en DATETIME NULL,
  checkout_en DATETIME NULL,
  INDEX idx_reservas_usuario (usuario_id),
  INDEX idx_reservas_motel (motel_id),
  CONSTRAINT fk_reservas_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_reservas_motel FOREIGN KEY (motel_id) REFERENCES moteles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS resenas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  motel_id INT NOT NULL,
  reserva_id INT NOT NULL UNIQUE,
  estrellas TINYINT NOT NULL,
  comentario VARCHAR(300) NOT NULL DEFAULT '',
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_resenas_motel (motel_id),
  CONSTRAINT fk_resenas_motel FOREIGN KEY (motel_id) REFERENCES moteles(id) ON DELETE CASCADE,
  CONSTRAINT fk_resenas_reserva FOREIGN KEY (reserva_id) REFERENCES reservas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuario administrador inicial (usuario: admin / contraseña actual conservada)
INSERT IGNORE INTO usuarios (id, username, password, nombre, rol) VALUES
  (1, 'admin', 'scrypt$f4bb0e9918a4fecaf89cf9ad1f0467fd$60e42faf127148e0b6705f026662018d22554ba596ae2a809c31585b791d27d113f84b13642275ebe64caf219423495c888dec7b3fc96a70aee8ed9a162deb5e', 'Administrador', 'admin');

-- Moteles iniciales
INSERT IGNORE INTO moteles (id, nombre, direccion, descripcion, precio, imagen, estrellas, lat, lon, activo, amenidades) VALUES
  (
    1,
    'Motel Las Palmas',
    'Av. Principal #123, Sector Norte',
    'Ambiente privado con jacuzzi, luces tenues y servicio a la habitación 24 horas.',
    '$45.000 / noche',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    '4.8',
    4.675000,
    -74.055000,
    1,
    '["jacuzzi","luces","24h","parqueadero"]'
  ),
  (
    2,
    'Motel El Paraíso',
    'Calle 45 #78-20, Zona Rosa',
    'Suites temáticas de lujo con sauna, hidromasaje y máxima discreción.',
    '$55.000 / noche',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    '4.9',
    4.662000,
    -74.058000,
    1,
    '["sauna","jacuzzi","tematica","wifi"]'
  ),
  (
    3,
    'Motel Suite Real',
    'Km 5 Vía al Mar, Sector Campestre',
    'Espacios modernos y confortables con estacionamiento privado cubierto.',
    '$40.000 / noche',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    '4.7',
    4.648000,
    -74.062000,
    1,
    '["parqueadero","24h","wifi","sonido"]'
  ),
  (
    4,
    'Motel Los Ángeles',
    'Av Caracas # 45-12',
    'Suites temáticas con jacuzzi privado, sauna, luces LED regulables, sonido envolvente y servicio a la habitación 24 horas.',
    '$65.000 / noche',
    'https://motelperla.com/wp-content/uploads/2022/04/LaPerlaCB-GS1-1110x611.jpg',
    '4.0',
    4.640200,
    -74.161900,
    1,
    '["jacuzzi","sauna","luces","sonido","tematica","24h"]'
  );
