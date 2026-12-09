window.KebunQu = window.KebunQu || {};

/**
 * KONFIGURASI FIREBASE (GRATIS)
 * Nilai ini boleh publik. Keamanan data diatur oleh Firestore Security Rules
 * (lihat firestore.rules) dan Anonymous Auth, bukan oleh kerahasiaan apiKey.
 * Disarankan juga membatasi apiKey ke domain situs Anda di Google Cloud Console.
 */
KebunQu.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDVZEGk2fMRzbALOXMNjIJe4-N23S5ul-4",
  authDomain: "kebun-quran.firebaseapp.com",
  projectId: "kebun-quran",
  storageBucket: "kebun-quran.firebasestorage.app",
  messagingSenderId: "741370239716",
  appId: "1:741370239716:web:75189ba7cfa05b5b14eaf1"
};

KebunQu.initFirebase = function () {
  const cfg = KebunQu.FIREBASE_CONFIG;
  const isConfigured = cfg && cfg.apiKey && !cfg.apiKey.startsWith("GANTI_");

  if (!isConfigured || typeof firebase === "undefined" || typeof firebase.auth !== "function") {
    console.info("KebunQu berjalan dalam mode lokal (Firebase belum dikonfigurasi atau SDK gagal dimuat).");
    return null;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(cfg);
    }
    return firebase.firestore();
  } catch (err) {
    console.error("Gagal menginisialisasi Firebase:", err);
    return null;
  }
};
