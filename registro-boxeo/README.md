# 🥊 Registro de participantes — Función de boxeo

Página web sencilla para registrar participantes de una función de boxeo y
verlos en un modo administrador. Sin frameworks ni build: HTML, CSS y
JavaScript vanilla. Lista para subir a **GitHub Pages**.

## ⚠️ Primero lee esto

- **GitHub Pages es estático**: solo sirve archivos, no guarda datos.
  Por defecto la app guarda los registros en el **localStorage del
  navegador de cada persona**. Eso sirve para probar, pero si un
  participante se registra desde su celular, **el admin no verá ese
  registro** en su computadora.
- Para la función real, conecta **Firebase Firestore** (gratis, ver
  abajo). Así todos los registros llegan a un solo lugar y el admin
  los ve desde cualquier dispositivo.
- La **contraseña de admin** vive en `config.js` y cualquiera que vea
  el código de la página puede encontrarla. Es solo una barrera básica
  para que no entre cualquiera por accidente; no uses una contraseña
  que uses en otros servicios.
- **`datos-iniciales.json` y `datos-iniciales.js` contienen datos de menores de edad**
  (nombres, edades, pesos). **No lo publiques en un repositorio
  público.** Opciones: usa un repositorio privado, o importa los datos
  desde el admin y luego borra esos archivos del repo. La página pública
  de registro nunca carga ni muestra esos datos.

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | Página pública de registro (el enlace que compartes) |
| `admin.html` | Modo administrador (con contraseña) |
| `app.js` | Lógica del formulario público |
| `admin.js` | Lógica del panel: tabla, buscar, filtrar, editar, eliminar, agregar, importar, exportar CSV |
| `storage.js` | Adaptador de almacenamiento (localStorage o Firebase) |
| `config.js` | Contraseña de admin y configuración de Firebase |
| `styles.css` | Estilos |
| `datos-iniciales.json` / `.js` | Registros ya capturados en libreta (importar desde el admin; el `.js` permite importar abriendo con doble clic) |

## Probarlo localmente

La forma rápida: abre `index.html` con doble clic, regístrate de prueba
y luego abre `admin.html` **en el mismo navegador** (contraseña
`admin123`). Ahí debe verse tu registro y el botón **"Importar datos
iniciales"** carga los de la libreta sin servidor, porque los datos van
en `datos-iniciales.js`.

Ojo: sin Firebase cada dirección guarda por separado. Si te registras
con doble clic (`file://`) y abres el admin en `localhost`, o al revés,
la tabla saldrá vacía. Usa siempre la misma forma de abrirlo.

Si prefieres servidor local:

```bash
# En la carpeta del proyecto, cualquiera de estas dos opciones:
python3 -m http.server 8000
# o
npx serve .
```

Luego abre <http://localhost:8000> para el registro y
<http://localhost:8000/admin.html> para el admin
(contraseña inicial: `admin123`).

## Subirlo a GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `registro-boxeo`).
   **Recomendado: privado**, por los datos de menores. GitHub Pages en
   repos privados requiere plan de pago; si tu repo es público, borra
   `datos-iniciales.json` y `datos-iniciales.js` después de importarlos (ver abajo).
2. Sube los archivos del proyecto a la raíz del repo:
   ```bash
   git init
   git add .
   git commit -m "Registro de boxeo"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/registro-boxeo.git
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Build and deployment → Source:
   Deploy from a branch**, rama `main`, carpeta `/ (root)`. Guarda.
4. En 1–2 minutos tu página queda en
   `https://TU-USUARIO.github.io/registro-boxeo/`
   y el admin en `https://TU-USUARIO.github.io/registro-boxeo/admin.html`.
5. Comparte el enlace público con las escuelas/participantes.

## Conectar Firebase (para registros reales desde varios celulares)

1. Entra a <https://console.firebase.google.com> con tu cuenta de
   Google y crea un proyecto (gratis, plan Spark).
2. En el proyecto: **Compilación → Firestore Database → Crear base de
   datos**. Elige la ubicación más cercana y empieza en **modo de
   producción**.
3. En **Configuración del proyecto → Tus apps**, agrega una app
   **Web** (`</>`). Firebase te mostrará un objeto `firebaseConfig`.
4. Copia esos valores en `config.js`, reemplazando `firebase: null`:
   ```js
   firebase: {
     apiKey: "AIza...",
     authDomain: "mi-proyecto.firebaseapp.com",
     projectId: "mi-proyecto",
     storageBucket: "mi-proyecto.appspot.com",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abcdef"
   }
   ```
5. En Firestore → **Reglas**, pega estas reglas y publica. Permiten
   que cualquiera **cree** un registro (el formulario público), pero
   limitan el resto. Nota honesta: sin inicio de sesión real, quien
   conozca la configuración podría leer/editar con herramientas
   técnicas; para una función local suele ser aceptable, pero no
   guardes datos sensibles (teléfonos, direcciones, CURP) en la app.

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /registros/{id} {
         allow create: if request.resource.data.nombre is string
                       && request.resource.data.escuela is string;
         allow read, update, delete: if true;
       }
     }
   }
   ```

   Si quieres cerrar lectura/edición a solo tu cuenta, activa
   **Authentication** (correo/contraseña) en Firebase y cambia la
   segunda línea por `allow read, update, delete: if request.auth != null;`
   — pero entonces el panel admin necesitaría iniciar sesión con
   Firebase, cosa que esta versión todavía no hace.
6. Sube el cambio de `config.js` a GitHub. La app detecta la
   configuración sola: si está llena usa Firebase, si no, localStorage.
   En el admin, debajo de los botones, dice qué almacenamiento está
   activo.

## Cambiar la contraseña de admin

Edita `config.js`:

```js
adminPassword: "tu-nueva-contraseña",
```

## Importar los registros de la libreta

1. Entra al admin y pulsa **📥 Importar datos iniciales**.
2. Se agregan los registros de `datos-iniciales.js`, omitiendo
   duplicados (mismo nombre + escuela + peso + edad), así que puedes
   pulsarlo más de una vez sin duplicar.
3. Revisa la columna **Notas**: ahí quedaron marcados los datos
   dudosos de la libreta (nombres incompletos, edades no legibles,
   "se mueve", "Fuerte", etc.). Edítalos desde la tabla.
4. Si tu repo es público, **borra `datos-iniciales.json` y `datos-iniciales.js` del repo**
   (y quita la línea que carga `datos-iniciales.js` en `admin.html`)
   después de importar (los datos ya quedaron en Firebase/localStorage).

## Exportar

El botón **📤 Exportar a CSV** descarga los registros que se están
viendo (respeta búsqueda y filtros), listo para abrir en Excel.
