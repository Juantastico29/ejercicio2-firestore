# Examen - Programación de Componentes (Ejercicio 2)

Aplicación web desarrollada con **React** que implementa un formulario controlado con validaciones mediante **simple-react-validator**, conexión a **Firebase** y persistencia de registros en **Cloud Firestore Database**.

---

## Tecnologías Utilizadas

* **React 19** (Create React App / react-scripts 5)
* **simple-react-validator** (validación de formularios)
* **Firebase 13** (Cloud Firestore) y **firebase-tools** (reglas y emulador)
* **JavaScript (ES6+)**
* **CSS3**
* **TypeScript 4.9** (fijado por compatibilidad de CRA 5 con ESLint; ver Notas)

---

## Estructura del Proyecto

```text
ejercicio2-firestore/
├── .vscode/
│   ├── launch.json              # Configuración F5 (Chrome)
│   └── tasks.json               # Tareas: npm start y emulador
├── public/
│   └── index.html
├── build/                   # salida compilada (publicada en Netlify)
├── src/
│   ├── components/
│   │   └── FormularioFirestore.js   # Formulario, validaciones y envío a Firestore
│   ├── firebase/
│   │   └── config.js                # Credenciales, initializeApp y export de db
│   ├── App.css
│   ├── App.js
│   └── index.js
├── .firebaserc                  # Proyecto por defecto: examen-ejercicio2
├── .gitignore
├── firebase.json                # Reglas, índices y puertos del emulador
├── firestore.indexes.json
├── firestore.rules              # Reglas de seguridad de la colección
├── netlify.toml                 # Configuración de build en Netlify
├── package.json
├── package-lock.json
└── README.md
```

---

## Paso a Paso de Implementación

### 1. Creación del proyecto e instalación de dependencias

```bash
npx create-react-app ejercicio2-firestore
npm install firebase simple-react-validator
```

Se crearon las carpetas `src/components` y `src/firebase` para separar la interfaz de la conexión a servicios cloud.

### 2. Configuración de Firebase y Firestore Database

1. Se creó el proyecto **examen-ejercicio2** en Firebase Console y se habilitó **Cloud Firestore Database** con el ID `(default)`.
2. Se registró una aplicación web y sus credenciales se colocaron en `src/firebase/config.js`.
3. El archivo inicializa Firebase con `initializeApp(firebaseConfig)` y **exporta `db = getFirestore(app)`**, que es lo que usa el formulario.

> Importante: si quieres cambiar de proyecto, edita **solo los 6 valores** dentro de `firebaseConfig`. No reemplaces el archivo completo con el snippet de Firebase Console, porque ese snippet no exporta `db` y la app dejaría de compilar.

### 3. Formulario y validaciones

`FormularioFirestore.js` es un componente de clase que mantiene `nombre`, `correo`, `telefono` y `comentario` en `this.state` mediante `onChange` y `this.setState({})`. Usa `SimpleReactValidator` con mensajes en español y las reglas:

| Campo | Reglas |
|---|---|
| Nombre | `required`, `min:3` |
| Correo | `required`, `email` |
| Teléfono | `required`, `numeric`, `min:8` |
| Comentario | `required`, `min:10` |

Al enviar se comprueba `this.validator.allValid()`; si hay errores se muestran los mensajes y no se envía nada.

### 4. Guardado en Firestore

Con los campos válidos, `handleSubmit` ejecuta:

```js
addDoc(collection(db, "registros_formulario"), {
  nombre, correo, telefono, comentario,
  fechaRegistro: serverTimestamp()
})
```

Después limpia el formulario, oculta las validaciones y muestra una alerta de confirmación. Si Firebase no responde en 15 segundos, se muestra un error y el botón se habilita de nuevo para que no quede trabado en "Guardando...".

---

## Instalación y Ejecución Local

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Iniciar el servidor:

   ```bash
   npm start
   ```

   La app queda en **http://localhost:3000**.

3. Publicar las reglas de Firestore (una sola vez, o cada vez que cambies `firestore.rules`):

   ```bash
   npx firebase login
   npx firebase deploy --only firestore:rules
   ```

4. Completar el formulario y comprobar el guardado en **Firebase Console → Firestore Database → Datos**, donde aparecerá la colección `registros_formulario`.

---

## Despliegue en Netlify

La versión final está publicada en [https://ejercicio2-firestore.netlify.app/](https://ejercicio2-firestore.netlify.app/). `netlify.toml` indica `npm run build` y publica la carpeta `build/`, por lo que el sitio se actualiza automáticamente al pushear al repositorio.

---

## Ejecutar en VS Code

El proyecto incluye configuración de depuración en `.vscode/`:

* **"Ejercicio 2: iniciar servidor y abrir Chrome"**: selecciónala y presiona **F5**. La tarea `npm: start` arranca el servidor en el puerto **3001** y se abre Chrome automáticamente.
* **"Ejercicio 2: abrir Chrome (servidor ya iniciado)"**: úsala si el servidor ya está corriendo en 3001.

También está la tarea **"Firestore emulator"** en *Terminal → Ejecutar tarea…*.

---

## Reglas de seguridad

`firestore.rules` permite lectura y escritura pública solo en la colección del ejercicio:

```text
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /registros_formulario/{documento} {
      allow read, write: if true;
    }
  }
}
```

Esto es válido **solo para el examen/desarrollo**. En producción hay que exigir autenticación y validar los datos.

---

## Emulador local (opcional)

El emulador se activa de forma explícita con `REACT_APP_USE_EMULATORS=true` en un archivo `.env.local` (es lo que comprueba `src/firebase/config.js`; los valores `TU_*` no activan nada por sí solos):

```bash
npm run emulators
```

* API del emulador: http://localhost:8080
* Interfaz web: http://localhost:4000

> **Windows / Java:** `firebase-tools` 15.x requiere JDK 21+. Si sale *"Java version before 21"*, configura el entorno antes de `npm run emulators`:
>
> ```powershell
> $env:JAVA_HOME='C:\Program Files\Amazon Corretto\jdk21.0.8_9'
> $env:PATH='C:\Program Files\Amazon Corretto\jdk21.0.8_9\bin;' + $env:PATH
> ```

---

## Notas técnicas

* `typescript@^4.9.5` está fijado en `devDependencies` porque una instalación fresca resolvía TypeScript 7, incompatible con `@typescript-eslint@5.62` (usado por CRA 5) y hacía fallar el build.
* El proyecto no incluye casos de prueba automatizados; la verificación se realiza en el navegador con `npm run build` y `npx eslint src --ext .js` sin errores.
