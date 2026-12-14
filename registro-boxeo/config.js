// ============================================================
// Configuración de la app de registro de boxeo
// ============================================================
//
// 1) CONTRASEÑA DE ADMINISTRADOR
//    Cámbiala antes de compartir el enlace. Es solo una barrera
//    básica: cualquiera que vea el código de la página puede
//    encontrarla, así que no la reutilices en otros servicios.
//
// 2) FIREBASE (opcional, recomendado para la función real)
//    Si dejas "firebase: null", los registros se guardan solo
//    en el navegador de cada persona (localStorage). Sirve para
//    probar, pero el admin NO verá registros hechos desde otros
//    celulares.
//
//    Para que todos los registros lleguen a un solo lugar,
//    crea un proyecto gratuito en Firebase y pega aquí su
//    configuración. Los pasos están en el README.md.
//
//    Ejemplo de cómo se ve ya llenado:
//    firebase: {
//      apiKey: "AIza...",
//      authDomain: "mi-proyecto.firebaseapp.com",
//      projectId: "mi-proyecto",
//      storageBucket: "mi-proyecto.appspot.com",
//      messagingSenderId: "1234567890",
//      appId: "1:1234567890:web:abcdef"
//    }
// ============================================================

window.APP_CONFIG = {
  adminPassword: "admin123",
  firebase: {
    apiKey: "AIzaSyBmWRsDHlprFrtTzHDjqtflKEtzvJq1Vp4",
    authDomain: "zboxing.firebaseapp.com",
    projectId: "zboxing",
    storageBucket: "zboxing.firebasestorage.app",
    messagingSenderId: "640993247955",
    appId: "1:640993247955:web:03db684990c44614478a26",
    measurementId: "G-YGWQ3MX28Y"
  }
};
