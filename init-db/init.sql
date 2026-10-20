CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    nombre VARCHAR(100),
    rol VARCHAR(20) DEFAULT 'cliente'
);

CREATE TABLE IF NOT EXISTS moteles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio VARCHAR(50),
    imagen TEXT,
    estrellas VARCHAR(10)
);

CREATE TABLE IF NOT EXISTS reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    motel_id INT NOT NULL,
    usuario_id INT NOT NULL,
    fecha DATE NOT NULL,
    hora VARCHAR(20) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (motel_id) REFERENCES moteles(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Usuario administrador por defecto
INSERT INTO usuarios (username, password, nombre, rol)
VALUES ('admin', 'admin123', 'Administrador', 'admin')
ON DUPLICATE KEY UPDATE password = VALUES(password);

-- Moteles iniciales
INSERT INTO moteles (id, nombre, direccion, descripcion, precio, imagen, estrellas) VALUES
(1, 'Motel Las Palmas', 'Av. Principal #123, Sector Norte', 'Ambiente privado con jacuzzi, luces tenues y servicio a la habitación 24 horas.', '$45.000 / noche', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80', '4.8'),
(2, 'Motel El Paraíso', 'Calle 45 #78-20, Zona Rosa', 'Suites temáticas de lujo con sauna, hidromasaje y máxima discreción.', '$55.000 / noche', 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80', '4.9'),
(3, 'Motel Suite Real', 'Km 5 Vía al Mar, Sector Campestre', 'Espacios modernos y confortables con estacionamiento privado cubierto.', '$40.000 / noche', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80', '4.7')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);
