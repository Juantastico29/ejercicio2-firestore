// IMPORTANTE: no reemplaces este archivo con el snippet de Firebase Console.
// El snippet solo inicializa la app pero NO exporta `db`, y el formulario lo necesita.
// Si quieres cambiar credenciales, edita SOLO los 6 valores de firebaseConfig.

import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBEykM-BMpM1QyyHt-6Q1RTf1Pf_DXrhWQ",
  authDomain: "examen-ejercicio2.firebaseapp.com",
  projectId: "examen-ejercicio2",
  storageBucket: "examen-ejercicio2.firebasestorage.app",
  messagingSenderId: "287427919418",
  appId: "1:287427919418:web:401db33ea7bdcabc60ff03"
};

// Inicializa Firebase y exporta la instancia de Firestore Database.
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Opcional: fuerza el emulador local con REACT_APP_USE_EMULATORS=true en .env.local
export const usandoEmulador = process.env.REACT_APP_USE_EMULATORS === "true";
if (usandoEmulador) {
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

export default app;
