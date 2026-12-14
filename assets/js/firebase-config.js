/**
 * Konfigurasi Firebase untuk Admisi Superapps
 *
 * Cara mendapatkan konfigurasi ini:
 * 1. Buka https://console.firebase.google.com/ -> Buat Project baru (atau pilih project yang ada)
 * 2. Klik ikon Web (</>) "Add app" -> Daftarkan app (mis. admisi-superapps)
 * 3. Salin objek firebaseConfig dan tempelkan di bawah ini
 * 4. Aktifkan Cloud Firestore di menu Build -> Firestore Database
 */
window.FIREBASE_CONFIG = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_FIREBASE_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_FIREBASE_PROJECT_ID',
  storageBucket: 'YOUR_FIREBASE_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_FIREBASE_APP_ID'
};
