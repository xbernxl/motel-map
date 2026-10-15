# Motel Map

Aplicación web interactiva desarrollada con **Angular 19** e **Ionic 8** para la exploración, consulta y reserva ágil de habitaciones de motel. Diseñada con una arquitectura moderna de componentes independientes (*Standalone Components*), buenas prácticas de seguridad y soporte de despliegue contenerizado mediante **Docker**, **Nginx** y base de datos **MariaDB**.

---

## Características Principales

* **Autenticación y Sesión:**
  * Control de acceso con validación individual de campos (usuario y contraseña).
  * Persistencia de sesión mediante almacenamiento local (`localStorage`).
  * Protección de rutas privadas a través de guardianes funcionales (`authGuard`).
* **Catálogo de Moteles:**
  * Tarjetas interactivas con fotografías, precios, calificaciones e información de ubicación.
  * Diálogo modal unificado que integra la información detallada del establecimiento y la confirmación de reserva en una sola vista.
* **Reserva Rápida:**
  * Selector intuitivo de fecha y hora sin calendarios sobrecargados.
  * Accesos rápidos en un solo clic (*Ahora*, *En 1 hora*, horarios nocturnos).
* **Menú de Usuario:**
  * Menú desplegable flotante con avatar y botón para cerrar sesión de forma segura.
* **Contenerización Lista para Producción:**
  * Configuración lista con `Dockerfile` multi-etapa y `docker-compose.yml` que levanta la aplicación en **Nginx** y la base de datos **MariaDB** con inicialización automática de tablas.

---

## Tecnologías Utilizadas

* **Frontend:** Angular 19, Ionic 8, TypeScript, SCSS.
* **Iconografía:** Ionicons.
* **Servidor Web:** Nginx Alpine.
* **Base de Datos:** MariaDB.
* **Contenedores:** Docker & Docker Compose.
* **Herramienta de Gestión de BD:** DBeaver.

---

## Métodos de Ejecución

Elige el método que mejor se adapte a tu entorno de trabajo:

---

### Opción 1: Ejecución con Docker (Recomendada)

Es la forma más rápida y limpia, ya que no requiere instalar Node ni MariaDB en tu sistema operativo.

#### 1. Requisitos
* Tener instalado Docker y Docker Compose.

#### 2. Configurar variables de entorno
Crea tu archivo `.env` a partir de la plantilla:

```bash
cp .env.example .env
```

#### 3. Levantar los contenedores
Ejecuta en la raíz del proyecto:

```bash
docker compose up -d --build
```

#### 4. Acceder al sistema
* **Aplicación Web:** [http://localhost:8080](http://localhost:8080)
* **Base de Datos (MariaDB):** Puerto `3306` (accesible vía DBeaver con los datos definidos en tu archivo `.env`).

Para detener los contenedores:
```bash
docker compose down
```

---

### Opción 2: Ejecución Local de Desarrollo (Linux / macOS / Windows)

Para trabajar directamente en el código fuente con recarga en caliente (*Hot Reload*).

#### 1. Requisitos
* **Node.js:** Versión 24 o superior.
* **NPM:** Incluido con Node.

#### 2. Instalar dependencias
```bash
npm install --legacy-peer-deps
```

#### 3. Iniciar el servidor de desarrollo
```bash
npm run start
```
*(o también: `npx ng serve`)*

#### 4. Abrir en el navegador
Ingresa a: **[http://localhost:4200](http://localhost:4200)**

Para detener el servidor: presiona `Ctrl + C`.

---

### Opción 3: Ejecución en Windows con Node.js Portable (Sin Permisos de Administrador)

Pensado para equipos corporativos o universitarios donde no se pueden instalar programas globalmente.

1. **Descargar Node.js Portable:**
   * Descarga la versión **Standalone Binary (.zip)** para Windows x64 desde [nodejs.org](https://nodejs.org/es/download).
   * Descomprime el archivo en una carpeta de tu usuario, por ejemplo:
     ```text
     C:\Users\TuUsuario\node-v24.21.0-win-x64
     ```
2. **Abrir CMD o PowerShell y ubicarse en el proyecto:**
   ```cmd
   cd C:\Ruta\Al\Proyecto\motel-map-main
   ```
3. **Cargar Node.js en la sesión actual de la terminal:**
   ```cmd
   set PATH=C:\Users\TuUsuario\node-v24.21.0-win-x64;%PATH%
   ```
4. **Verificar versiones:**
   ```cmd
   node -v
   npm -v
   ```
5. **Instalar dependencias y ejecutar:**
   ```cmd
   npm install --legacy-peer-deps
   npm run start
   ```

---

## Base de Datos y Conexión con DBeaver

El proyecto cuenta con un script de inicialización en `init-db/init.sql` que crea automáticamente las tablas y datos de muestra al iniciar el contenedor de MariaDB.

### Estructura de Tablas:
* **`usuarios`**: Almacena credenciales, nombre y rol de los usuarios.
* **`moteles`**: Catálogo con nombre, dirección, precio, descripción, imagen y valoración.
* **`reservas`**: Registro de reservas vinculando el motel, usuario, fecha y hora de llegada.

### Conexión desde DBeaver:
1. Abre DBeaver y crea una **Nueva Conexión -> MariaDB**.
2. Configura los datos de acceso:
   * **Host:** `localhost`
   * **Puerto:** `3306`
   * **Base de datos:** `motel_map`
   * **Usuario:** `xbernxl` *(o `root`)*
   * **Contraseña:** La configurada en tu archivo `.env`.
3. Prueba la conexión con **Test Connection** y guarda con **Finalizar**.

---

## Arquitectura del Proyecto

El código está organizado siguiendo la separación de responsabilidades recomendada por Angular:

```text
motel-map/
├── init-db/                # Script SQL de inicialización de la base de datos
│   └── init.sql
├── src/
│   ├── app/
│   │   ├── components/     # Componentes visuales reutilizables
│   │   │   └── motel-card/ # Tarjeta individual de presentación del motel
│   │   ├── guards/         # Guardianes de seguridad de rutas
│   │   │   └── auth.guard.ts
│   │   ├── interface/      # Interfaces TypeScript (modelos de datos)
│   │   │   └── motel.interface.ts
│   │   ├── pages/          # Páginas principales de la aplicación
│   │   │   ├── home/       # Catálogo, detalle y reserva unificada
│   │   │   └── login/      # Inicio de sesión con validaciones
│   │   └── services/       # Lógica de negocio y persistencia
│   │       ├── auth.service.ts   # Autenticación, sesión y logout
│   │       └── motel.service.ts  # Consulta y gestión del catálogo
│   ├── theme/              # Variables globales de estilo e Ionic
│   ├── global.scss         # Estilos globales
│   └── main.ts             # Punto de entrada de la aplicación
├── .dockerignore           # Archivos ignorados en la construcción Docker
├── .env.example            # Plantilla de variables de entorno seguras
├── .gitignore              # Archivos excluidos del control de versiones Git
├── docker-compose.yml      # Orquestación de servicios (Frontend + MariaDB)
├── Dockerfile              # Construcción multi-etapa para Nginx
├── nginx.conf              # Configuración de Nginx y enrutamiento SPA
├── package.json            # Dependencias del proyecto
└── README.md               # Documentación general
```

### Propósito de la carpeta `services`:
En Angular, los servicios centralizan la lógica de datos y negocio fuera de los componentes visuales:
* **`auth.service.ts`**: Administra el inicio de sesión, la persistencia en `localStorage`, la verificación de usuario autenticado (`isAuthenticated`) y el cierre de sesión (`logout`).
* **`motel.service.ts`**: Centraliza el catálogo de moteles (`getMoteles`, `getMotelById`). Al momento de conectar una API REST externa, solo se actualiza este servicio sin necesidad de reescribir la interfaz de usuario.

---

## Credenciales de Demostración

Para acceder desde la interfaz web:
* **Usuario:** `admin`
* **Contraseña:** `123456`
