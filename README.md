# Motel Map

 ## Guía de Ejecución Local

 Guía para ejecutar **Motel Map** localmente en equipos Windows, incluyendo equipos corporativos donde no se tienen permisos de administrador.

---

 ## Requisitos previos

 - Windows.
- Acceso al código fuente del proyecto.
- CMD o PowerShell.
- Conexión a Internet.
- Node.js **v24.x o superior**.

 ### Node.js Portable

 Descarga la versión **Standalone Binary (.zip)** para **Windows x64** desde la página oficial:

 https://nodejs.org/es/download

 Extrae el archivo en una carpeta de usuario, por ejemplo:

```
C:\Users\TuUsuario\node-v24.21.0-win-x64
```

 Verifica que dentro de esta carpeta exista:

```
node.exe
```

 > No es necesario instalar Node.js ni contar con permisos de administrador.

---

 # Ejecución del proyecto

 ## 1\. Abrir la terminal

 Abre **CMD** o **PowerShell**.

---

 ## 2\. Ir a la carpeta del proyecto

 Ubícate en la carpeta donde se encuentra `package.json`.

 Ejemplo:

```
cd C:\Ruta\Al\Proyecto\motel-map-main\motel-map-main
```

 Puedes verificar que estás en la ubicación correcta ejecutando:

```
dir
```

 Debe aparecer el archivo:

```
package.json
```

---

 ## 3\. Configurar Node.js Portable

 En **CMD**, ejecuta:

```
set PATH=C:\Users\TuUsuario\node-v24.21.0-win-x64;%PATH%
```

 Reemplaza `TuUsuario` por tu usuario de Windows.

 > Esta configuración solo aplica a la ventana actual de la terminal y no modifica permanentemente el equipo.

---

 ## 4\. Verificar Node.js

 Ejecuta:

```
node -v
```

 Debe mostrar una versión `v24.x.x` o superior.

 También puedes verificar npm:

```
npm -v
```

---

 ## 5\. Instalar las dependencias

 Ejecuta:

```
npm install
```

 Este comando instalará todas las dependencias necesarias y creará la carpeta:

```
node_modules
```

---

 ## 6\. Iniciar la aplicación

 Ejecuta:

```
npm run start
```

 La terminal mostrará la dirección local donde está disponible la aplicación.

 Por ejemplo:

```
http://localhost:4200
```

 o:

```
http://localhost:8100
```

 Abre la dirección indicada en el navegador.

---

 # Flujo rápido

 Una vez descargado Node.js Portable, los comandos principales son:

```
cd C:\Ruta\Al\Proyecto\motel-map-main\motel-map-main

set PATH=C:\Users\TuUsuario\node-v24.21.0-win-x64;%PATH%

node -v

npm install

npm run start
```

---

 ## Detener la aplicación

 Para detener el servidor:

```
Ctrl + C
```

---

 ## Solución rápida de problemas

 ### `node` no se reconoce

 Verifica que la ruta utilizada en `set PATH` sea correcta y que dentro de ella exista `node.exe`.

 ### `npm install` falla

 Verifica que estés dentro de la carpeta que contiene `package.json` y que tengas conexión a Internet.

 ### `npm run start` falla

 Revisa el mensaje mostrado en la terminal. También puedes consultar los scripts disponibles con:

```
npm run
```

---

 ## Notas

 - No es necesario instalar Node.js globalmente.
- No se requieren permisos de administrador.
- No es necesario modificar las variables de entorno del sistema.
- La configuración de `PATH` debe repetirse al abrir una nueva terminal.
