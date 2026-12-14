# Admisi Superapps

**One-Stop Admission, Promo, Budget & Visitor Hub** untuk Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon, siap dihubungkan ke **Firebase Cloud Firestore** dan di-deploy ke **Vercel**.

## Struktur Folder & File

```text
admisisuperapps/
├── index.html                    # App Shell + Separated Login Portal (Super Admin & Admin Biasa)
├── vercel.json                   # Konfigurasi deployment static Vercel + security headers
├── firestore.rules               # Aturan keamanan dasar Cloud Firestore
├── .gitignore                    # Daftar file yang diabaikan Git
├── README.md                     # Dokumentasi proyek & panduan deploy
└── assets/
    ├── css/styles.css            # Styling tambahan & @media print
    ├── img/logo-admisi.png       # Logo resmi Admisi
    └── js/
        ├── firebase-config.js    # Konfigurasi Firebase Web SDK (isi dengan key project Anda)
        ├── data.js               # Data awal RKKL 2027, Unit Settings, RBAC & Simulasi
        ├── store.js              # Layer data (localStorage cache + Firebase Firestore real-time sync)
        ├── charts.js             # Grafik interaktif Chart.js
        ├── app.js                # Auth gate, router SPA, notifikasi & modal
        └── modules/
            ├── dashboard.js      # Dashboard Eksekutif (Control Tower)
            ├── keuangan.js       # Dashboard RKKL, Master RKKL 2027, Kegiatan & LRA
            ├── persuratan.js     # Surat Masuk/Disposisi, Surat Keluar (B-XXXX/Un.30/...), Laporan
            ├── promosi.js        # Penjadwalan Sosialisasi & Rekap Link Promosi
            ├── pengunjung.js     # Buku Tamu Digital & Mini-CRM WhatsApp
            ├── kalender.js       # Kalender Kegiatan Terintegrasi
            ├── pengaturan.js     # Profil Unit Kerja & Pengaturan Pejabat/Personel
            └── users.js          # Manajemen Akun Super Admin & Admin Biasa
```

## Langkah Setup Firebase (Database Real-Time)

1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat project baru (mis. `admisi-superapps`).
2. Masuk ke menu **Build &rarr; Firestore Database** &rarr; klik **Create database** &rarr; pilih lokasi terdekat (mis. `asia-southeast2` Jakarta) &rarr; **Start in test mode** (atau gunakan aturan dari `firestore.rules`).
3. Masuk ke **Project Settings** (ikon gerigi) &rarr; bagian **Your apps** &rarr; klik ikon **Web (`</>`)** &rarr; daftarkan aplikasi.
4. Salin objek `firebaseConfig` dan tempelkan ke file `assets/js/firebase-config.js`.
5. Saat aplikasi dibuka pertama kali, data awal (RKKL 2027, Unit Settings, User) otomatis tersinkronisasi ke koleksi `admisi_db` di Firestore.

## Langkah Deploy ke Vercel

1. **Via Vercel CLI** (atau hubungkan repo GitHub ke Vercel):
   ```bash
   npx vercel --prod
   ```
2. Karena proyek ini berupa aplikasi web statis tanpa proses *build* yang rumit, **Framework Preset** di Vercel cukup pilih **Other**, dan **Output Directory** biarkan `.` (root).
3. Setelah deploy selesai, aplikasi dapat langsung diakses secara *online* via URL `https://<nama-project>.vercel.app` dengan sinkronisasi *real-time* Firebase antar seluruh pengguna!
