# 🏨 Motel Map

**Motel Map** es una aplicación web móvil diseñada para facilitar la exploración, consulta y reserva inmediata de habitaciones en moteles, ofreciendo una experiencia moderna, rápida y privada.

El proyecto está desarrollado con **Angular 19** e **Ionic 8**, utilizando una arquitectura basada en componentes independientes (*Standalone Components*) y un entorno contenerizado con **Docker** y base de datos relacional **MariaDB**.

---

## 🎯 Objetivo del Proyecto

Brindar a los usuarios una plataforma intuitiva y discreta donde puedan:
1. Explorar opciones de moteles con fotos, precios y calificaciones.
2. Consultar servicios y detalles en una sola vista.
3. Realizar reservas en pocos segundos seleccionando fecha y hora de llegada sin formularios extensos ni calendarios complejos.

---

## 🚀 Funcionalidades Principales

* **Inicio de Sesión y Seguridad:**
  * Validación individual e inmediata de campos (usuario y contraseña).
  * Persistencia de sesión en el navegador (`localStorage`).
  * Protección de rutas con guardianes (`authGuard`) para evitar accesos no autorizados.
* **Catálogo Interactivo:**
  * Listado de establecimientos con tarjetas visuales, dirección y tarifas por noche.
* **Reserva en un Solo Diálogo:**
  * Al hacer clic en un motel, se abre un diálogo modal único con la información completa del lugar.
  * Selector integrado de **Fecha** y **Hora de llegada** (con accesos rápidos de 1 clic: *Ahora*, *En 1 hora*, *10:00 PM*, etc.).
  * Confirmación directa sin pantallas emergentes adicionales.
* **Gestión de Usuario:**
  * Menú flotante de perfil para cerrar sesión de manera segura.

---

## 🛠️ Tecnologías Utilizadas

| Capa | Tecnología |
| :--- | :--- |
| **Frontend** | Angular 19 + Ionic 8 (TypeScript, HTML5, SCSS) |
| **Diseño e Iconos** | Ionicons |
| **Servidor Web** | Nginx (en entorno Docker) |
| **Base de Datos** | MariaDB |
| **Contenedores** | Docker y Docker Compose |
| **Gestor de Base de Datos** | DBeaver |

---

## 🏛️ Arquitectura del Software

El código sigue una estricta separación de responsabilidades:

```text
src/app/
├── components/          # Componentes visuales reutilizables
│   └── motel-card/      # Tarjeta para mostrar cada motel en el catálogo
├── guards/              # Seguridad y control de acceso a rutas
│   └── auth.guard.ts    # Impide entrar al inicio si no hay sesión activa
├── interface/           # Modelos de datos
│   └── motel.interface.ts # Estructura tipada de un Motel
├── pages/               # Vistas o pantallas principales
│   ├── login/           # Pantalla de acceso con validación
│   └── home/            # Catálogo principal y modal de reserva
└── services/            # Lógica de negocio y manejo de datos
    ├── auth.service.ts  # Autenticación, sesión y cierre de sesión
    └── motel.service.ts # Proveedor del catálogo de moteles
```

### ¿Por qué se usan Servicios (`services`)?
En lugar de colocar la lógica de datos dentro de las pantallas, los servicios centralizan la información. Si mañana se conecta una API externa o un backend diferente, solo se modifica `motel.service.ts` o `auth.service.ts` sin necesidad de alterar el diseño visual.

---

## 🗄️ Modelo de Base de Datos (MariaDB)

El proyecto incluye el script de inicialización automática en `init-db/init.sql` con tres tablas principales:

1. **`usuarios`**: Gestión de cuentas (`id`, `username`, `password`, `nombre`, `rol`).
2. **`moteles`**: Catálogo de establecimientos (`id`, `nombre`, `direccion`, `descripcion`, `precio`, `imagen`, `estrellas`).
3. **`reservas`**: Registro de reservas vinculadas con claves foráneas (`motel_id`, `usuario_id`, `fecha`, `hora`, `creado_en`).

---

## ⚡ Cómo Ejecutar el Proyecto

### Opción A: Con Docker (Recomendada)
Levanta la aplicación web y la base de datos MariaDB listas para usar con un solo comando:

```bash
docker compose up -d --build
```
* **Aplicación Web:** [http://localhost:8080](http://localhost:8080)
* **Base de Datos:** `localhost:3306` (accesible desde DBeaver)

---

### Opción B: Entorno de Desarrollo Local
Si deseas ejecutarlo directamente en tu máquina:

```bash
# 1. Instalar dependencias
npm install --legacy-peer-deps

# 2. Iniciar el servidor
npm run start
```
* **Aplicación Web:** [http://localhost:4200](http://localhost:4200)

---

## 🔑 Credenciales de Acceso (Demostración)

Para probar el inicio de sesión en la plataforma:
* **Usuario:** `admin`
* **Contraseña:** `123456`
