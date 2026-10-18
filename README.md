# 🏨 Motel Map

**Motel Map** es una plataforma web móvil inteligente diseñada para la **exploración, georreferenciación y reserva inmediata de moteles cercanos ("Cerca de mí")**, ofreciendo una experiencia rápida, intuitiva y con total privacidad y discreción.

---

## 📍 ¿De qué se trata el proyecto?

El proyecto resuelve la necesidad de encontrar y reservar habitaciones o suites en establecimientos de hospedaje privado en tiempo real, priorizando la **cercanía geográfica** del usuario. 

A través de servicios de **geolocalización y mapas interactivos**, la aplicación detecta la ubicación actual del usuario o la zona de interés para desplegar las opciones disponibles más próximas, calculando distancias, mostrando detalles del establecimiento y permitiendo asegurar una habitación en segundos sin trámites engorrosos.

---

## 🎯 Propósito y Valor Principal

1. **Georreferenciación Inteligente ("Cerca de Mí"):**
   * Identificación inmediata de moteles en el radio más cercano a la ubicación del usuario.
   * Visualización interactiva en mapa y listado ordenado por proximidad.
   * Información clara de rutas, distancias estimadas y accesos directos.

2. **Privacidad y Discreción Total:**
   * Experiencia de reserva confidencial pensada para la comodidad del cliente.
   * Sin pasos innecesarios ni formularios extensos.

3. **Reserva Exprés en Tiempo Real:**
   * Selección instantánea de fecha y hora estimada de llegada (*Llegada inmediata*, *En 1 hora*, o personalizado).
   * Confirmación directa sin pantallas intermedias ni llamadas telefónicas.

---

## ✨ Características y Módulos

* **🗺️ Búsqueda y Georreferenciación:**
  * Mapa dinámico con pines interactivos de los establecimientos disponibles.
  * Cálculo y visualización de la distancia en kilómetros hacia cada motel.
* **🛎️ Ficha y Catálogo de Moteles:**
  * Galería de fotografías en alta calidad de habitaciones y suites temáticas (jacuzzi, sauna, etc.).
  * Tarifas transparentes por hora y por noche.
  * Calificaciones y opiniones de usuarios.
* **⚡ Sistema de Reserva Rápida:**
  * Modal único de reserva donde se visualizan detalles y se confirma la llegada con un solo toque.
  * Botones rápidos de hora para agilizar la toma de decisiones.
* **🔐 Autenticación y Cuentas de Usuario:**
  * Registro e inicio de sesión seguros con validación contra base de datos relacional.
  * Gestión de perfil con historial de visitas y reservas realizadas.

---

## 🛠️ Arquitectura y Tecnologías

* **Frontend:** Angular 19 + Ionic 8 (Standalone Components, SCSS, TypeScript)
* **Diseño e Interfaz:** Componentes móviles responsivos y biblioteca Ionicons
* **Backend:** Node.js + Express (API RESTful)
* **Persistencia:** MariaDB (Base de datos relacional para usuarios, moteles y reservas)
* **Infraestructura:** Docker & Nginx Reverse Proxy
