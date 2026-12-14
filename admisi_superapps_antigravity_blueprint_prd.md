# Admisi Superapps — Project Blueprint & Specification (Antigravity Ready)

> **Target Platform:** Google Antigravity / AI Agentic IDE  
> **Project Name:** `admisi-superapps`  
> **Domain:** Sistem Informasi Admisi, Promosi, Keuangan RKKL, Persuratan & Layanan Pengunjung  
> **Version:** 1.0.0  

---

## 1. Ringkasan Proyek (*Executive Summary*)

**Admisi Superapps** adalah platform terpadu (*One-Stop Admission, Promo, Budget & Visitor Hub*) yang menggabungkan lima alur kerja utama tim admisi dan pemasaran institusi pendidikan ke dalam satu ekosistem data yang saling terhubung:

1. **Dashboard Eksekutif (*Control Tower*):** Pemantauan KPI *real-time* lintas modul untuk pimpinan.
2. **Keuangan & RKKL (*End-to-End Budget Cycle*):** Pengelolaan master pagu RKKL, pengajuan kegiatan & RAB, persetujuan berjenjang (*approval workflow*), hingga Laporan Realisasi Anggaran (LRA).
3. **Persuratan & Agenda Resmi:** Pencatatan surat masuk, lembar disposisi digital, penomoran otomatis surat keluar, dan laporan statistik persuratan.
4. **Rekap Link Sosialisasi & Promosi:** Repositori terpusat tautan konten kampanye (Instagram, TikTok, YouTube, Portal Berita, Website, GDrive) yang terhubung ke kegiatan RKKL dan metrik tayangan (*views/reach*).
5. **Laporan Pengunjung Admisi (*Visitor & Walk-in Tracker*):** Buku tamu digital meja layanan admisi, pelacakan sumber informasi (*attribution*), manajemen prospek (*mini-CRM*), tindak lanjut WhatsApp, dan analisis rasio konversi pendaftar.

---

## 2. Arsitektur Peran Pengguna (*Role-Based Access Control*)

| Role | Hak Akses & Tanggung Jawab Utama |
| :--- | :--- |
| **`Admin`** | Akses penuh ke seluruh modul, pengaturan master data RKKL, format penomoran surat, manajemen pengguna, dan reset/ekspor data. |
| **`Staf Admisi`** | Membuat pengajuan kegiatan & RAB, menginput realisasi/LPJ, mengarsipkan link promosi, mencatat surat masuk/keluar, dan melakukan *check-in* pengunjung. |
| **`Keuangan`** | Mengelola master pagu RKKL, memverifikasi ketersediaan pagu pada RAB, menyetujui/menolak anggaran, memvalidasi kuitansi LPJ, dan menarik LRA. |
| **`Pimpinan`** | Menyetujui/menolak pengajuan kegiatan & RAB, memberikan instruksi disposisi pada surat masuk, menandatangani surat keluar, serta memantau *Dashboard Eksekutif*. |

---

## 3. Desain Struktur Data & Skema Relasi (*Database Schema*)

Seluruh entitas dirancang saling berelasi (*connected flow*):

### 3.1 `master_rkkl` (Pos Anggaran RKKL)
```json
{
  "id": "rkkl-1",
  "kode_akun": "521211",
  "nama_akun": "Belanja Bahan Promosi & Cetak Brosur",
  "program_output": "Promosi & Publikasi PMB",
  "pagu_awal": 45000000,
  "tahun_anggaran": 2026
}
```

### 3.2 `kegiatan_rab` (Pengajuan Kegiatan, RAB & Realisasi LPJ)
```json
{
  "id": "keg-1",
  "rkkl_id": "rkkl-2",
  "nama_kegiatan": "Roadshow & Edufair SMA Wilayah Cirebon",
  "tanggal_pelaksanaan": "2026-11-18",
  "pic": "Andi Pratama",
  "rincian_rab": "Transportasi tim 5 orang, sewa booth edufair 2 hari, merchandise",
  "nominal_rab": 18500000,
  "status_approval": "Disetujui", // "Menunggu Persetujuan" | "Disetujui" | "Revisi / Ditolak"
  "nominal_realisasi": 17850000,
  "nomor_kuitansi_lpj": "LPJ/ADM/2026/001"
}
```
* **Aturan Bisnis Validasi Pagu:**  
  `Sisa Pagu = pagu_awal - SUM(kegiatan disetujui: nominal_realisasi > 0 ? nominal_realisasi : nominal_rab)`.  
  Pengajuan baru wajib ditolak otomatis apabila `nominal_rab > Sisa Pagu`.

### 3.3 `surat_masuk` & `surat_keluar`
```json
// surat_masuk
{
  "id": "sm-1",
  "no_agenda": "AGD-2026-001",
  "no_surat_asal": "421.3/214/SMAN2-CRB/2026",
  "tanggal_terima": "2026-12-08",
  "pengirim": "SMAN 2 Cirebon",
  "kategori": "Permohonan Kunjungan Kampus",
  "perihal": "Permohonan Kunjungan Studi untuk 120 Siswa Kelas XII",
  "disposisi_pic": "Staf Layanan Admisi (Front Office)",
  "disposisi_status": "Selesai", // "Belum Disposisi" | "Dalam Proses" | "Selesai"
  "disposisi_catatan": "Jadwal kunjungan disetujui, siapkan auditorium."
}

// surat_keluar
{
  "id": "sk-1",
  "nomor_surat": "001/ADM-PROM/XI/2026",
  "tanggal_surat": "2026-11-12",
  "tujuan": "Kepala SMAN 1 Indramayu",
  "perihal": "Permohonan Izin Sosialisasi & Presentasi PMB",
  "penandatangan": "Kepala Biro Admisi",
  "kegiatan_id": "keg-1", // Relasi opsional ke kegiatan_rab
  "status_kirim": "Terkirim" // "Menunggu Kirim" | "Terkirim"
}
```

### 3.4 `rekap_link_promosi`
```json
{
  "id": "prm-1",
  "judul": "Reels Recap Keseruan Roadshow Cirebon",
  "url": "https://www.instagram.com/reel/example-roadshow-2026",
  "platform": "Instagram", // "Instagram" | "TikTok" | "YouTube" | "Portal Berita" | "Website / Landing Page" | "Dokumentasi GDrive"
  "tanggal_upload": "2026-11-20",
  "pic": "Dimas Nugraha",
  "views_reach": 18400,
  "kegiatan_id": "keg-1" // Relasi ke kegiatan_rab
}
```

### 3.5 `pengunjung_admisi`
```json
{
  "id": "vis-1",
  "tanggal_kunjungan": "2026-12-12",
  "nama_lengkap": "Nabila Putri Ramadhani",
  "nomor_wa": "081223456781",
  "kategori": "Calon Mahasiswa/Siswa", // "Calon Mahasiswa/Siswa" | "Orang Tua/Wali" | "Guru/Sekolah" | "Umum"
  "asal_sekolah": "SMAN 2 Cirebon",
  "kota": "Cirebon",
  "keperluan": "Info Biaya & Beasiswa", // "Konsultasi Prodi" | "Info Biaya & Beasiswa" | "Ambil Formulir" | "Campus Tour" | "Kerja Sama"
  "sumber_informasi": "Instagram", // "Instagram" | "TikTok" | "Website" | "Roadshow Sekolah" | "Teman/Keluarga" | "Spanduk"
  "petugas_pic": "Rina Marlina",
  "status_prospek": "Sudah Mendaftar", // "Baru Konsultasi" | "Perlu Follow-up" | "Ambil Formulir" | "Sudah Mendaftar"
  "catatan_konsultasi": "Lolos berkas jalur nilai rapor, sudah bayar formulir."
}
```

---

## 4. Spesifikasi Antarmuka & Pengalaman Pengguna (*UI/UX Specs*)

* **Layout:** *Responsive Admin Dashboard* dengan *Collapsible Dark Navy Sidebar* (`#0f172a`) di sisi kiri, *Sticky Top Header* dengan pengalih peran (*Role Switcher*), lonceng notifikasi aktif, dan tombol cetak (`@media print` dioptimalkan untuk mencetak tabel laporan tanpa elemen navigasi).
* **Palet Warna:**
  * Primary Brand: Indigo (`#4f46e5`)
  * Financial / Conversion Accent: Emerald (`#10b981`)
  * Background Canvas: Slate-50 (`#f8fafc`)
  * Card Surface: Pure White (`#ffffff`) dengan border `slate-200` dan `rounded-2xl`
* **Visualisasi Grafik (Chart.js):**
  1. *Grouped Bar Chart:* Perbandingan Pagu Awal vs Realisasi LPJ per akun RKKL.
  2. *Doughnut Chart:* Distribusi Sumber Informasi Pengunjung (*Instagram, TikTok, Website, Roadshow*, dll.).
  3. *Monthly Bar Chart:* Tren Surat Masuk vs Surat Keluar bulanan.
* **Fitur Ekspor Data:** Setiap modul utama memiliki tombol ekspor langsung ke format **CSV** (`Laporan_Realisasi_Anggaran_RKKL.csv`, `Agenda_Persuratan_Admisi.csv`, `Rekap_Link_Sosialisasi_Promosi.csv`, `Laporan_Pengunjung_Admisi.csv`).

---

## 5. Master Prompt untuk Google Antigravity

Salin dan tempelkan *prompt* di bawah ini ke dalam **Antigravity Agent Manager / Editor** untuk membangun atau mengembangkan proyek ini secara otomatis:

```text
Buatkan aplikasi web lengkap bernama "Admisi Superapps" (One-Stop Admission, Promo, Budget & Visitor Hub) menggunakan HTML5, Tailwind CSS (CDN), Font Awesome, dan Chart.js dalam arsitektur yang bersih, modern, dan responsif dengan persistensi data menggunakan localStorage.

Implementasikan 5 modul terintegrasi berikut:
1. Dashboard Eksekutif (Control Tower):
   - 4 Kartu KPI utama: Serapan Anggaran RKKL (Realisasi vs Pagu + progress bar), Agenda Persuratan (Surat Masuk, Keluar, & Disposisi Pending), Rekap Link Promosi (Total Konten & Total Views/Reach), serta Pengunjung Admisi (Total Pengunjung & Persentase Konversi Pendaftar).
   - Grafik interaktif Chart.js: Bar Chart Pagu vs Realisasi per Akun RKKL dan Doughnut Chart Sumber Informasi Pengunjung.
   - Widget Antrean Persetujuan Kegiatan & Daftar Pengunjung Terbaru.

2. Modul Keuangan & RKKL (3 Sub-Tab):
   - Master RKKL & Pagu: Tambah kode akun RKKL, nama akun, program, dan pagu awal; tampilkan tabel pagu awal, komitmen RAB, realisasi LPJ, dan sisa pagu real-time.
   - Pengajuan Kegiatan & RAB: Form pengajuan kegiatan yang otomatis memvalidasi agar nominal RAB tidak melebihi sisa pagu RKKL, dilengkapi simulasi tombol Setujui / Tolak untuk peran Pimpinan/Keuangan/Admin.
   - Laporan Realisasi Anggaran (LRA): Form pencatatan pengeluaran aktual & nomor kuitansi LPJ untuk kegiatan yang disetujui, serta tabel LRA yang menghitung varians (selisih RAB vs realisasi) dan persentase serapan beserta tombol Ekspor CSV.

3. Modul Persuratan & Agenda (3 Sub-Tab):
   - Surat Masuk & Disposisi: Pencatatan surat masuk dengan nomor agenda otomatis dan modal Lembar Disposisi (pilih PIC, status disposisi, dan instruksi pimpinan).
   - Surat Keluar & Penomoran: Generator nomor surat otomatis terurut (contoh: 001/ADM-PROM/XII/2026) yang dapat ditautkan ke kegiatan RKKL.
   - Laporan Persuratan: Ringkasan statistik surat masuk/keluar, rasio penyelesaian disposisi, dan grafik tren bulanan.

4. Modul Rekap Link Sosialisasi & Promosi:
   - Ringkasan performa per platform (Instagram, TikTok, YouTube, Portal Berita, Website/Landing Page, Dokumentasi GDrive).
   - Form arsip link konten yang ditautkan ke kegiatan RKKL beserta jumlah views/reach, dilengkapi fitur pencarian, filter platform, dan ekspor CSV.

5. Modul Laporan Pengunjung Admisi (Visitor & Walk-in Tracker):
   - Statistik kunjungan, prospek perlu follow-up, jumlah terkonversi mendaftar, rasio konversi, asal sekolah terbanyak, dan sumber informasi utama.
   - Form Quick Check-in buku tamu digital (nama, nomor WhatsApp, kategori pengunjung, asal sekolah, kota, keperluan, sumber info, petugas PIC, status prospek, catatan).
   - Tabel daftar pengunjung dengan ubah status prospek inline dan tombol tindak lanjut langsung ke WhatsApp (wa.me) dengan pesan otomatis.

Sertakan Role Switcher di header (Admin, Staf Admisi, Keuangan, Pimpinan), notifikasi sistem real-time, data simulasi awal yang realistis, tombol Reset Data Simulasi, dan dukungan cetak (@media print).
```