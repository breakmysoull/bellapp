import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuração do Firebase - Dados reais do projeto
const firebaseConfig = {
  apiKey: "AIzaSyDx0h18wYCr-7vg4At1PzYhz24kDXrNHaU",
  authDomain: "bell-app-a52d5.firebaseapp.com",
  projectId: "bell-app-a52d5",
  storageBucket: "bell-app-a52d5.firebasestorage.app",
  messagingSenderId: "992122480758",
  appId: "1:992122480758:web:9452bda97f5e1b15db1757",
  measurementId: "G-ZTB6YMQWSC"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar serviços
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app; 