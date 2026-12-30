window.AdmisiData = {
  AUTH_USERS: [
    {
      username: 'superadmin',
      password: 'superadmin123',
      name: 'Basiran (Super Admin)',
      role: 'Super Admin',
      portal: 'superadmin'
    },
    {
      username: 'admin',
      password: 'admin123',
      name: 'Lulu Atulmaula (Operator Upload)',
      role: 'Admin Biasa',
      portal: 'admin'
    }
  ],

  ROLES: {
    'Super Admin': {
      label: 'Super Admin',
      desc: 'Akses Penuh (Input, Edit, Hapus, Approval)',
      icon: 'fa-user-shield',
      color: 'bg-indigo-500/20 text-indigo-300',
      canEdit: true,
      canDelete: true,
      canApproveRAB: true,
      canManageMasterRKKL: true,
      canRecordLPJ: true,
      canDisposisi: true,
      canManageUnit: true,
      canReset: true
    },
    'Admin Biasa': {
      label: 'Admin Biasa (Uploader)',
      desc: 'Hanya Input & Upload (Tanpa Edit/Hapus)',
      icon: 'fa-cloud-arrow-up',
      color: 'bg-emerald-500/20 text-emerald-300',
      canEdit: false,
      canDelete: false,
      canApproveRAB: false,
      canManageMasterRKKL: false,
      canRecordLPJ: true,
      canDisposisi: false,
      canManageUnit: false,
      canReset: false
    },
    'Duta Kampus': {
      label: 'Duta Kampus',
      desc: 'Akses Menu Duta (Input, Edit & Hapus di Menu Khusus Duta)',
      icon: 'fa-crown',
      color: 'bg-emerald-500/20 text-emerald-300',
      canEdit: true,
      canDelete: true,
      canApproveRAB: false,
      canManageMasterRKKL: false,
      canRecordLPJ: false,
      canDisposisi: true,
      canManageUnit: false,
      canReset: false
    }
  },

  INITIAL_DB: {
    master_rkkl: [
      {
        id: 'rkkl-1',
        kode_akun: '525112',
        nama_akun: 'Belanja Barang',
        program_output: '2132.BGC.001.052 (QR) — Operasional Perkantoran & Layanan Admisi',
        sumber_dana: 'BLU',
        pagu_awal: 64000000,
        tahun_anggaran: 2027,
        detail_komponen: [
          { item: 'ATK dan Bahan Cetak', volume: '1 THN', harga_satuan: 24500000, jumlah: 24500000 },
          { item: 'Konsumsi Pelatihan / Bimtek', volume: '600 KTK', harga_satuan: 45000, jumlah: 27000000 },
          { item: 'Perlengkapan Peserta', volume: '500 PCS', harga_satuan: 25000, jumlah: 12500000 }
        ]
      },
      {
        id: 'rkkl-2',
        kode_akun: '525113',
        nama_akun: 'Belanja Jasa',
        program_output: '2132.BGC.001.052 (QR) — Operasional Perkantoran & Layanan Admisi',
        sumber_dana: 'BLU',
        pagu_awal: 45000000,
        tahun_anggaran: 2027,
        detail_komponen: [
          { item: 'Biaya Jasa Pembuatan Video dan Konten Sosialisasi MARA', volume: '2 OK', harga_satuan: 4500000, jumlah: 9000000 },
          { item: 'Honorarium Narasumber Pelatihan/Bimtek', volume: '40 JPL', harga_satuan: 900000, jumlah: 36000000 }
        ]
      },
      {
        id: 'rkkl-3',
        kode_akun: '525115',
        nama_akun: 'Belanja Perjalanan',
        program_output: '2132.BGC.001.052 (QR) — Operasional Perkantoran & Layanan Admisi',
        sumber_dana: 'BLU',
        pagu_awal: 136800000,
        tahun_anggaran: 2027,
        detail_komponen: [
          { item: 'Penginapan', volume: '72 OH', harga_satuan: 730000, jumlah: 52560000 },
          { item: 'Transportasi', volume: '36 PP', harga_satuan: 750000, jumlah: 27000000 },
          { item: 'Uang Harian', volume: '1080 OH', harga_satuan: 53000, jumlah: 57240000 }
        ]
      },
      {
        id: 'rkkl-4',
        kode_akun: '525119',
        nama_akun: 'Belanja Penyediaan Barang dan Jasa BLU Lainnya',
        program_output: '2132.BGC.001.052 (QR) — Operasional Perkantoran & Layanan Admisi',
        sumber_dana: 'BLU',
        pagu_awal: 151640000,
        tahun_anggaran: 2027,
        detail_komponen: [
          { item: 'Biaya Langganan CapCut', volume: '1 THN', harga_satuan: 16000000, jumlah: 16000000 },
          { item: 'Biaya Operasional Penunjang Admisi dan Promosi', volume: '1 THN', harga_satuan: 135640000, jumlah: 135640000 }
        ]
      },
      {
        id: 'rkkl-5',
        kode_akun: '525172',
        nama_akun: 'Belanja Imbalan Kerja untuk Pegawai BLU - Nonremunerasi BLU',
        program_output: '2132.BGC.001.052 (QR) — Operasional Perkantoran & Layanan Admisi',
        sumber_dana: 'BLU',
        pagu_awal: 52560000,
        tahun_anggaran: 2027,
        detail_komponen: [
          { item: 'Honorarium Penulisan Artikel Website', volume: '108 OK', harga_satuan: 100000, jumlah: 10800000 },
          { item: 'Ketua', volume: '12 OB', harga_satuan: 1480000, jumlah: 17760000 },
          { item: 'Koordinator', volume: '12 OB', harga_satuan: 1000000, jumlah: 12000000 },
          { item: 'Sekretaris', volume: '12 OB', harga_satuan: 1000000, jumlah: 12000000 }
        ]
      },
      {
        id: 'rkkl-6',
        kode_akun: '537112',
        nama_akun: 'Belanja Modal Peralatan dan Mesin - BLU',
        program_output: '2132.CAN.001.053 (QS) — Penyediaan Sarana Bidang TIK',
        sumber_dana: 'BLU',
        pagu_awal: 50000000,
        tahun_anggaran: 2027,
        detail_komponen: [
          { item: 'Gimbal Brica B-Steady Pro', volume: '1 UNIT', harga_satuan: 1445000, jumlah: 1445000 },
          { item: 'Lensa wide Sony 16-35mm F2.8 GM', volume: '1 UNIT', harga_satuan: 33999000, jumlah: 33999000 },
          { item: 'Ponsel Admin Chat', volume: '1 UNIT', harga_satuan: 13111000, jumlah: 13111000 },
          { item: 'SANDISK SDXC Card Extreme 128GB UHS-I Class 10 U3 V30 for 4K UHD', volume: '1 UNIT', harga_satuan: 434000, jumlah: 434000 },
          { item: 'Sony Battery FW50 Original', volume: '1 UNIT', harga_satuan: 1011000, jumlah: 1011000 }
        ]
      }
    ],

    kegiatan_rab: [
      {
        id: 'keg-1',
        nomor_pengajuan: 'SPI/2027/02/0001',
        rkkl_id: 'rkkl-3',
        nama_kegiatan: 'Roadshow & Edufair SMA Wilayah Cirebon',
        tanggal_pelaksanaan: '2027-02-18',
        pic: 'Andi Pratama',
        rincian_rab: 'Penginapan 18 OH, Transportasi 9 PP, Uang Harian 180 OH',
        nominal_rab: 29430000,
        status_approval: 'Disetujui',
        fase: 'Selesai',
        nominal_realisasi: 28900000,
        nomor_kuitansi_lpj: 'LPJ/ADM/2027/001'
      },
      {
        id: 'keg-2',
        nomor_pengajuan: 'SPI/2027/01/0002',
        rkkl_id: 'rkkl-1',
        nama_kegiatan: 'Pengadaan ATK, Bahan Cetak & Perlengkapan Bimtek PMB',
        tanggal_pelaksanaan: '2027-01-20',
        pic: 'Dimas Nugraha',
        rincian_rab: 'ATK dan Bahan Cetak + Konsumsi 200 KTK + Perlengkapan 200 PCS',
        nominal_rab: 22500000,
        status_approval: 'Disetujui',
        fase: 'Pencairan / LPJ',
        nominal_realisasi: 21850000,
        nomor_kuitansi_lpj: 'LPJ/ADM/2027/002'
      },
      {
        id: 'keg-3',
        nomor_pengajuan: 'SPI/2027/01/0003',
        rkkl_id: 'rkkl-4',
        nama_kegiatan: 'Langganan CapCut Pro & Operasional Penunjang Promosi Tahap 1',
        tanggal_pelaksanaan: '2027-01-15',
        pic: 'Dimas Nugraha',
        rincian_rab: 'Biaya Langganan CapCut 1 THN & Operasional Penunjang Promosi',
        nominal_rab: 42000000,
        status_approval: 'Disetujui',
        fase: 'Pencairan / LPJ',
        nominal_realisasi: 41200000,
        nomor_kuitansi_lpj: 'LPJ/ADM/2027/003'
      },
      {
        id: 'keg-4',
        nomor_pengajuan: 'SPI/2027/02/0004',
        rkkl_id: 'rkkl-6',
        nama_kegiatan: 'Pengadaan Peralatan Produksi Konten & Ponsel Admin Chat',
        tanggal_pelaksanaan: '2027-02-10',
        pic: 'Rina Marlina',
        rincian_rab: 'Gimbal Brica, Lensa Sony 16-35mm, Ponsel Admin Chat, SDXC & Battery',
        nominal_rab: 50000000,
        status_approval: 'Menunggu Persetujuan',
        fase: 'Pra-Kegiatan',
        nominal_realisasi: 0,
        nomor_kuitansi_lpj: ''
      },
      {
        id: 'keg-5',
        nomor_pengajuan: 'SPI/2027/03/0005',
        rkkl_id: 'rkkl-2',
        nama_kegiatan: 'Pembuatan Video Sosialisasi MARA & Bimtek Tim Admisi',
        tanggal_pelaksanaan: '2027-03-05',
        pic: 'Andi Pratama',
        rincian_rab: 'Jasa Video Konten MARA 2 OK & Honorarium Narasumber 20 JPL',
        nominal_rab: 27000000,
        status_approval: 'Menunggu Persetujuan',
        fase: 'Pra-Kegiatan',
        nominal_realisasi: 0,
        nomor_kuitansi_lpj: ''
      }
    ],

    surat_masuk: [
      {
        id: 'sm-1',
        no_agenda: 'AGD-2026-001',
        no_surat_asal: '421.3/214/SMAN2-CRB/2026',
        tanggal_terima: '2026-11-10',
        pengirim: 'SMAN 2 Cirebon',
        kategori: 'Permohonan Kunjungan Kampus',
        perihal: 'Permohonan Kunjungan Studi untuk 120 Siswa Kelas XII',
        disposisi_pic: 'Staf Layanan Admisi (Front Office)',
        disposisi_status: 'Selesai',
        disposisi_catatan: 'Jadwal kunjungan disetujui, siapkan auditorium.'
      },
      {
        id: 'sm-2',
        no_agenda: 'AGD-2026-002',
        no_surat_asal: '089/MGBK-IND/XI/2026',
        tanggal_terima: '2026-11-24',
        pengirim: 'MGBK Kabupaten Indramayu',
        kategori: 'Undangan Edufair',
        perihal: 'Undangan Partisipasi Pameran Pendidikan Tinggi 2026',
        disposisi_pic: 'Tim Promosi & Roadshow',
        disposisi_status: 'Dalam Proses',
        disposisi_catatan: 'Koordinasikan tim roadshow dan ajukan RAB booth.'
      },
      {
        id: 'sm-3',
        no_agenda: 'AGD-2026-003',
        no_surat_asal: '112/SMA-BHAKTI/XII/2026',
        tanggal_terima: '2026-12-09',
        pengirim: 'SMA Bhakti Mulia Bandung',
        kategori: 'Kerja Sama Beasiswa',
        perihal: 'Pengajuan MoU Jalur Prestasi & Rekomendasi Kepala Sekolah',
        disposisi_pic: 'Kepala Biro Admisi',
        disposisi_status: 'Belum Disposisi',
        disposisi_catatan: ''
      }
    ],

    surat_keluar: [
      {
        id: 'sk-1',
        nomor_surat: 'B-0116/Un.30/L.II.6/PP.006/11/2026',
        tanggal_surat: '2026-11-12',
        tujuan: 'Kepala SMAN 1 Indramayu',
        perihal: 'Permohonan Izin Sosialisasi & Presentasi PMB',
        penandatangan: 'Kepala Biro Admisi',
        kegiatan_id: 'keg-1',
        status_kirim: 'Terkirim'
      },
      {
        id: 'sk-2',
        nomor_surat: 'B-0117/Un.30/L.II.6/PP.006/11/2026',
        tanggal_surat: '2026-11-15',
        tujuan: 'Kepala SMAN 2 Cirebon',
        perihal: 'Balasan Konfirmasi Jadwal Kunjungan Studi Kampus',
        penandatangan: 'Kepala Biro Admisi',
        kegiatan_id: '',
        status_kirim: 'Terkirim'
      },
      {
        id: 'sk-3',
        nomor_surat: 'B-0118/Un.30/L.II.6/PP.006/12/2026',
        tanggal_surat: '2026-12-10',
        tujuan: 'Ketua Panitia Edufair MGBK Bandung',
        perihal: 'Konfirmasi Kepesertaan Booth & Pengajuan Jadwal Presentasi',
        penandatangan: 'Wakil Rektor Bidang Admisi',
        kegiatan_id: 'keg-5',
        status_kirim: 'Menunggu Kirim'
      }
    ],

    rekap_link_promosi: [
      {
        id: 'prm-1',
        judul: 'Reels Recap Keseruan Roadshow Cirebon',
        kategori: 'Sosialisasi',
        url: 'https://www.instagram.com/reel/example-roadshow-2026',
        platform: 'Instagram',
        tanggal_upload: '2026-11-20',
        pic: 'Dimas Nugraha',
        views_reach: 18400,
        kegiatan_id: 'keg-1'
      },
      {
        id: 'prm-2',
        judul: 'POV Kunjungan Kampus & Tour Lab AI',
        kategori: 'Promosi',
        url: 'https://www.tiktok.com/@admisi/video/740123456',
        platform: 'TikTok',
        tanggal_upload: '2026-12-03',
        pic: 'Dimas Nugraha',
        views_reach: 42600,
        kegiatan_id: 'keg-3'
      },
      {
        id: 'prm-3',
        judul: 'Profil Kampus & Testimoni Penerima Beasiswa 2026',
        kategori: 'Promosi',
        url: 'https://www.youtube.com/watch?v=admisi2026',
        platform: 'YouTube',
        tanggal_upload: '2026-11-28',
        pic: 'Andi Pratama',
        views_reach: 9350,
        kegiatan_id: 'keg-3'
      },
      {
        id: 'prm-4',
        judul: 'Liputan Media: Antusiasme Siswa Cirebon di Edufair PMB',
        kategori: 'Sosialisasi',
        url: 'https://portalberita.id/edufair-pmb-cirebon-2026',
        platform: 'Portal Berita',
        tanggal_upload: '2026-11-21',
        pic: 'Rina Marlina',
        views_reach: 6800,
        kegiatan_id: 'keg-1'
      },
      {
        id: 'prm-5',
        judul: 'Landing Page Pendaftaran Beasiswa Jalur Rapor',
        kategori: 'Promosi',
        url: 'https://pmb.kampus.ac.id/beasiswa-rapor',
        platform: 'Website / Landing Page',
        tanggal_upload: '2026-11-06',
        pic: 'Dimas Nugraha',
        views_reach: 15200,
        kegiatan_id: 'keg-2'
      },
      {
        id: 'prm-6',
        judul: 'Arsip Foto & Video Raw Roadshow Cirebon (GDrive)',
        kategori: 'Sosialisasi',
        url: 'https://drive.google.com/drive/folders/roadshow-cirebon-2026',
        platform: 'Dokumentasi GDrive',
        tanggal_upload: '2026-11-19',
        pic: 'Andi Pratama',
        views_reach: 420,
        kegiatan_id: 'keg-1'
      }
    ],

    pengunjung_admisi: [
      {
        id: 'vis-1',
        tanggal_kunjungan: '2026-12-12',
        nama_lengkap: 'Nabila Putri Ramadhani',
        nomor_wa: '081223456781',
        kategori: 'Calon Mahasiswa/Siswa',
        asal_sekolah: 'SMAN 2 Cirebon',
        kota: 'Cirebon',
        keperluan: 'Info Biaya & Beasiswa',
        sumber_informasi: 'Instagram',
        petugas_pic: 'Rina Marlina',
        status_prospek: 'Sudah Mendaftar',
        catatan_konsultasi: 'Lolos berkas jalur nilai rapor, sudah bayar formulir.'
      },
      {
        id: 'vis-2',
        tanggal_kunjungan: '2026-12-12',
        nama_lengkap: 'Muhammad Farhan Alif',
        nomor_wa: '085611223344',
        kategori: 'Calon Mahasiswa/Siswa',
        asal_sekolah: 'SMAN 1 Indramayu',
        kota: 'Indramayu',
        keperluan: 'Konsultasi Prodi',
        sumber_informasi: 'Roadshow Sekolah',
        petugas_pic: 'Rina Marlina',
        status_prospek: 'Ambil Formulir',
        catatan_konsultasi: 'Tertarik Teknik Informatika, menunggu persetujuan orang tua.'
      },
      {
        id: 'vis-3',
        tanggal_kunjungan: '2026-12-11',
        nama_lengkap: 'Ibu Hendrawati Kusuma',
        nomor_wa: '081399887766',
        kategori: 'Orang Tua/Wali',
        asal_sekolah: 'SMA Bhakti Mulia Bandung',
        kota: 'Bandung',
        keperluan: 'Info Biaya & Beasiswa',
        sumber_informasi: 'Website',
        petugas_pic: 'Andi Pratama',
        status_prospek: 'Perlu Follow-up',
        catatan_konsultasi: 'Menanyakan skema cicilan UKT dan asrama mahasiswa.'
      },
      {
        id: 'vis-4',
        tanggal_kunjungan: '2026-12-10',
        nama_lengkap: 'Bapak Agus Setiawan, S.Pd.',
        nomor_wa: '081277665544',
        kategori: 'Guru/Sekolah',
        asal_sekolah: 'SMAN 2 Cirebon',
        kota: 'Cirebon',
        keperluan: 'Kerja Sama',
        sumber_informasi: 'Teman/Keluarga',
        petugas_pic: 'Rina Marlina',
        status_prospek: 'Sudah Mendaftar',
        catatan_konsultasi: 'Koordinasi pengantaran 15 siswa jalur undangan sekolah.'
      },
      {
        id: 'vis-5',
        tanggal_kunjungan: '2026-12-09',
        nama_lengkap: 'Siti Aisyah Zahra',
        nomor_wa: '087855443322',
        kategori: 'Calon Mahasiswa/Siswa',
        asal_sekolah: 'MAN 1 Kuningan',
        kota: 'Kuningan',
        keperluan: 'Campus Tour',
        sumber_informasi: 'TikTok',
        petugas_pic: 'Dimas Nugraha',
        status_prospek: 'Baru Konsultasi',
        catatan_konsultasi: 'Melihat fasilitas lab kesehatan dan perpustakaan.'
      },
      {
        id: 'vis-6',
        tanggal_kunjungan: '2026-12-08',
        nama_lengkap: 'Raka Pratama Putra',
        nomor_wa: '081933445566',
        kategori: 'Calon Mahasiswa/Siswa',
        asal_sekolah: 'SMAN 1 Majalengka',
        kota: 'Majalengka',
        keperluan: 'Ambil Formulir',
        sumber_informasi: 'Instagram',
        petugas_pic: 'Rina Marlina',
        status_prospek: 'Sudah Mendaftar',
        catatan_konsultasi: 'Sudah finalisasi pendaftaran gelombang 1.'
      }
    ],

    jadwal_sosialisasi: [
      {
        id: 'sch-1',
        judul: 'Kunjungan Studi 120 Siswa Kelas XII SMAN 2 Cirebon',
        jenis: 'Kunjungan Kampus',
        tanggal: '2026-12-18',
        waktu: '09:00 - 12:00 WIB',
        lokasi: 'Auditorium UIN Siber Syekh Nurjati Cirebon',
        pic: 'Rina Marlina',
        sumber: 'Surat Masuk',
        surat_masuk_id: 'sm-1',
        kegiatan_id: '',
        status: 'Selesai',
        catatan: 'Rombongan 120 siswa + 6 guru pendamping, tur lab & presentasi prodi.'
      },
      {
        id: 'sch-2',
        judul: 'Partisipasi Pameran Pendidikan Tinggi MGBK Indramayu',
        jenis: 'Edufair / Pameran',
        tanggal: '2027-01-22',
        waktu: '08:00 - 15:00 WIB',
        lokasi: 'GOR Singalodra Indramayu',
        pic: 'Andi Pratama',
        sumber: 'Surat Masuk',
        surat_masuk_id: 'sm-2',
        kegiatan_id: 'keg-1',
        status: 'Dalam Proses',
        catatan: 'Persiapan booth, brosur 500 eks, dan tim presenter 4 orang.'
      },
      {
        id: 'sch-3',
        judul: 'Sosialisasi PMB & Tryout UTBK SMA Wilayah Bandung Timur',
        jenis: 'Sosialisasi Sekolah',
        tanggal: '2027-02-05',
        waktu: '08:30 - 11:30 WIB',
        lokasi: 'SMAN 1 Cileunyi & SMA Bhakti Mulia',
        pic: 'Andi Pratama',
        sumber: 'Input Manual',
        surat_masuk_id: '',
        kegiatan_id: 'keg-5',
        status: 'Mendatang',
        catatan: 'Membawa merchandise tumbler dan flyer jalur beasiswa prestasi.'
      },
      {
        id: 'sch-4',
        judul: 'Live Instagram & TikTok Q&A Jalur Nilai Rapor 2027',
        jenis: 'Promosi Digital / Konten',
        tanggal: '2027-01-12',
        waktu: '15:30 - 17:00 WIB',
        lokasi: 'Studio Podcast Pusat Admisi',
        pic: 'Dimas Nugraha',
        sumber: 'Input Manual',
        surat_masuk_id: '',
        kegiatan_id: 'keg-3',
        status: 'Mendatang',
        catatan: 'Narasumber: Ketua Admisi & Duta Kampus.'
      }
    ],

    auth_users: [
      {
        id: 'usr-1',
        username: 'superadmin',
        password: 'superadmin123',
        name: 'Basiran (Super Admin)',
        role: 'Super Admin',
        portal: 'superadmin'
      },
      {
        id: 'usr-2',
        username: 'admin',
        password: 'admin123',
        name: 'Lulu Atulmaula (Operator Upload)',
        role: 'Admin Biasa',
        portal: 'admin'
      }
    ],

    audit_logs: [
      {
        id: 'log-1',
        timestamp: '2026-12-14T08:00:00.000Z',
        actor: 'Basiran (Super Admin)',
        role: 'Super Admin',
        module: 'Sistem',
        action: 'Inisialisasi',
        detail: 'Data awal Admisi Superapps Tahun Anggaran 2027 dimuat.'
      }
    ],

    pmb_data: [
      // PMB 2024 (35 Jurusan - Urutan & ID.Prodi disesuaikan template 2026)
      { id: 'pmb-2024-1', tahun: 2024, no_urut: 1, id_prodi: '212021', nama_prodi: 'Akuntansi Syariah', kuota_pmb: 160, span: { k_awal: 48, k_baru: '-', k_akhir: '-', pil_1: 147, pil_2: 126, pil_3: 111, j_daftar: 503, lulus: 58, afirm: '', j_lulus: 58, regist: 38, bayar: 38 }, um: { k_awal: 80, k_baru: '-', k_akhir: 91, pil_1: 152, pil_2: 102, pil_3: 95, j_daftar: 349, lulus: 105, afirm: '', j_lulus: 105, regist: 91, bayar: 91 }, mandiri: { k_awal: 32, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 56, lulus: 32, afirm: '', j_lulus: 32, regist: 18, bayar: 18 } },
      { id: 'pmb-2024-2', tahun: 2024, no_urut: 2, id_prodi: '212009', nama_prodi: 'Aqidah dan Filsafat Islam', kuota_pmb: 80, span: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 19, pil_3: 16, j_daftar: 56, lulus: 29, afirm: '', j_lulus: 29, regist: 10, bayar: 10 }, um: { k_awal: 40, k_baru: '-', k_akhir: 7, pil_1: 6, pil_2: 10, pil_3: 18, j_daftar: 34, lulus: 10, afirm: '', j_lulus: 10, regist: 7, bayar: 7 }, mandiri: { k_awal: 16, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 8, lulus: 6, afirm: '', j_lulus: 6, regist: 4, bayar: 4 } },
      { id: 'pmb-2024-3', tahun: 2024, no_urut: 3, id_prodi: '212004', nama_prodi: 'Bahasa dan Sastra Arab', kuota_pmb: 80, span: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 15, pil_2: 19, pil_3: 29, j_daftar: 94, lulus: 29, afirm: '', j_lulus: 29, regist: 17, bayar: 17 }, um: { k_awal: 40, k_baru: '-', k_akhir: 14, pil_1: 12, pil_2: 8, pil_3: 28, j_daftar: 48, lulus: 16, afirm: '', j_lulus: 16, regist: 14, bayar: 14 }, mandiri: { k_awal: 16, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 11, lulus: 7, afirm: '', j_lulus: 7, regist: 10, bayar: 10 } },
      { id: 'pmb-2024-4', tahun: 2024, no_urut: 4, id_prodi: '212015', nama_prodi: 'Bimbingan dan Konseling Islam', kuota_pmb: 240, span: { k_awal: 72, k_baru: '-', k_akhir: '-', pil_1: 167, pil_2: 184, pil_3: 145, j_daftar: 637, lulus: 86, afirm: '', j_lulus: 86, regist: 68, bayar: 68 }, um: { k_awal: 120, k_baru: '-', k_akhir: 129, pil_1: 137, pil_2: 144, pil_3: 120, j_daftar: 401, lulus: 140, afirm: '', j_lulus: 140, regist: 129, bayar: 129 }, mandiri: { k_awal: 48, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 42, lulus: 41, afirm: '', j_lulus: 41, regist: 18, bayar: 18 } },
      { id: 'pmb-2024-5', tahun: 2024, no_urut: 6, id_prodi: '212020', nama_prodi: 'Ekonomi Syariah', kuota_pmb: 200, span: { k_awal: 60, k_baru: '-', k_akhir: '-', pil_1: 167, pil_2: 187, pil_3: 143, j_daftar: 659, lulus: 72, afirm: '', j_lulus: 72, regist: 52, bayar: 52 }, um: { k_awal: 100, k_baru: '-', k_akhir: 111, pil_1: 181, pil_2: 190, pil_3: 152, j_daftar: 523, lulus: 120, afirm: '', j_lulus: 120, regist: 111, bayar: 111 }, mandiri: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 62, lulus: 40, afirm: '', j_lulus: 40, regist: 23, bayar: 23 } },
      { id: 'pmb-2024-6', tahun: 2024, no_urut: 7, id_prodi: '212013', nama_prodi: 'Hukum Ekonomi Syariah (Muamalah)', kuota_pmb: 160, span: { k_awal: 32, k_baru: '-', k_akhir: '-', pil_1: 22, pil_2: 35, pil_3: 33, j_daftar: 139, lulus: 58, afirm: '', j_lulus: 58, regist: 27, bayar: 27 }, um: { k_awal: 80, k_baru: '-', k_akhir: 34, pil_1: 27, pil_2: 45, pil_3: 52, j_daftar: 124, lulus: 42, afirm: '', j_lulus: 42, regist: 34, bayar: 34 }, mandiri: { k_awal: 48, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 7, lulus: 43, afirm: '', j_lulus: 43, regist: 32, bayar: 32 } },
      { id: 'pmb-2024-7', tahun: 2024, no_urut: 8, id_prodi: '212003', nama_prodi: 'Hukum Keluarga Islam (Ahwal Syakhshiyyah)', kuota_pmb: 120, span: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 48, pil_2: 40, pil_3: 47, j_daftar: 188, lulus: 43, afirm: '', j_lulus: 43, regist: 31, bayar: 31 }, um: { k_awal: 60, k_baru: '-', k_akhir: 50, pil_1: 42, pil_2: 51, pil_3: 45, j_daftar: 138, lulus: 55, afirm: '', j_lulus: 55, regist: 50, bayar: 50 }, mandiri: { k_awal: 36, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 17, afirm: '', j_lulus: 17, regist: 8, bayar: 8 } },
      { id: 'pmb-2024-8', tahun: 2024, no_urut: 9, id_prodi: '212022', nama_prodi: 'Hukum Tatanegara', kuota_pmb: 120, span: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 74, pil_2: 56, pil_3: 53, j_daftar: 236, lulus: 43, afirm: '', j_lulus: 43, regist: 22, bayar: 22 }, um: { k_awal: 60, k_baru: '-', k_akhir: 59, pil_1: 57, pil_2: 57, pil_3: 62, j_daftar: 176, lulus: 70, afirm: '', j_lulus: 70, regist: 59, bayar: 59 }, mandiri: { k_awal: 36, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 13, lulus: 16, afirm: '', j_lulus: 16, regist: 9, bayar: 9 } },
      { id: 'pmb-2024-9', tahun: 2024, no_urut: 10, id_prodi: '212010', nama_prodi: 'Ilmu Al-Qur\'an dan Tafsir', kuota_pmb: 120, span: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 14, pil_2: 23, pil_3: 26, j_daftar: 89, lulus: 43, afirm: '', j_lulus: 43, regist: 23, bayar: 23 }, um: { k_awal: 60, k_baru: '-', k_akhir: 29, pil_1: 30, pil_2: 31, pil_3: 40, j_daftar: 101, lulus: 33, afirm: '', j_lulus: 33, regist: 29, bayar: 29 }, mandiri: { k_awal: 20, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 24, lulus: 9, afirm: '', j_lulus: 9, regist: 7, bayar: 7 } },
      { id: 'pmb-2024-10', tahun: 2024, no_urut: 11, id_prodi: '212025', nama_prodi: 'Ilmu Falak', kuota_pmb: 80, span: { k_awal: 16, k_baru: '-', k_akhir: '-', pil_1: 1, pil_2: 5, pil_3: 12, j_daftar: 28, lulus: 19, afirm: '', j_lulus: 19, regist: 5, bayar: 5 }, um: { k_awal: 40, k_baru: '-', k_akhir: 2, pil_1: 4, pil_2: 4, pil_3: 16, j_daftar: 24, lulus: 4, afirm: '', j_lulus: 4, regist: 2, bayar: 2 }, mandiri: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 13, lulus: 1, afirm: '', j_lulus: 1, regist: 0, bayar: 0 } },
      { id: 'pmb-2024-11', tahun: 2024, no_urut: 12, id_prodi: '212019', nama_prodi: 'Ilmu Hadis', kuota_pmb: 120, span: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 1, pil_2: 6, pil_3: 9, j_daftar: 39, lulus: 20, afirm: '', j_lulus: 20, regist: 7, bayar: 7 }, um: { k_awal: 60, k_baru: '-', k_akhir: 4, pil_1: 3, pil_2: 10, pil_3: 18, j_daftar: 31, lulus: 6, afirm: '', j_lulus: 6, regist: 4, bayar: 4 }, mandiri: { k_awal: 20, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 11, lulus: 6, afirm: '', j_lulus: 6, regist: 5, bayar: 5 } },
      { id: 'pmb-2024-12', tahun: 2024, no_urut: 13, id_prodi: '211028', nama_prodi: 'Informatika', kuota_pmb: 100, span: { k_awal: 30, k_baru: '-', k_akhir: '-', pil_1: 234, pil_2: 71, pil_3: 185, j_daftar: 552, lulus: 36, afirm: '', j_lulus: 36, regist: 17, bayar: 17 }, um: { k_awal: 50, k_baru: '-', k_akhir: 51, pil_1: 181, pil_2: 128, pil_3: 105, j_daftar: 414, lulus: 67, afirm: '', j_lulus: 67, regist: 51, bayar: 51 }, mandiri: { k_awal: 20, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 41, lulus: 21, afirm: '', j_lulus: 21, regist: 16, bayar: 16 } },
      { id: 'pmb-2024-13', tahun: 2024, no_urut: 14, id_prodi: '212002', nama_prodi: 'Komunikasi dan Penyiaran Islam', kuota_pmb: 200, span: { k_awal: 60, k_baru: '-', k_akhir: '-', pil_1: 97, pil_2: 128, pil_3: 96, j_daftar: 434, lulus: 72, afirm: '', j_lulus: 72, regist: 54, bayar: 54 }, um: { k_awal: 100, k_baru: '-', k_akhir: 103, pil_1: 91, pil_2: 90, pil_3: 114, j_daftar: 295, lulus: 121, afirm: '', j_lulus: 121, regist: 103, bayar: 103 }, mandiri: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 76, lulus: 25, afirm: '', j_lulus: 25, regist: 11, bayar: 11 } },
      { id: 'pmb-2024-14', tahun: 2024, no_urut: 15, id_prodi: '212017', nama_prodi: 'Manajemen Pendidikan Islam', kuota_pmb: 175, span: { k_awal: 52, k_baru: '-', k_akhir: '-', pil_1: 69, pil_2: 100, pil_3: 59, j_daftar: 336, lulus: 56, afirm: '', j_lulus: 56, regist: 42, bayar: 42 }, um: { k_awal: 88, k_baru: '-', k_akhir: 68, pil_1: 56, pil_2: 70, pil_3: 95, j_daftar: 221, lulus: 83, afirm: '', j_lulus: 83, regist: 68, bayar: 68 }, mandiri: { k_awal: 35, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 80, lulus: 26, afirm: '', j_lulus: 26, regist: 19, bayar: 19 } },
      { id: 'pmb-2024-15', tahun: 2024, no_urut: 16, id_prodi: '211029', nama_prodi: 'Matematika', kuota_pmb: 50, span: { k_awal: 15, k_baru: '-', k_akhir: '-', pil_1: 21, pil_2: 35, pil_3: 27, j_daftar: 124, lulus: 18, afirm: '', j_lulus: 18, regist: 11, bayar: 11 }, um: { k_awal: 25, k_baru: '-', k_akhir: 10, pil_1: 9, pil_2: 24, pil_3: 19, j_daftar: 52, lulus: 13, afirm: '', j_lulus: 13, regist: 10, bayar: 10 }, mandiri: { k_awal: 10, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 4, lulus: 4, afirm: '', j_lulus: 4, regist: 2, bayar: 2 } },
      { id: 'pmb-2024-16', tahun: 2024, no_urut: 17, id_prodi: '212027', nama_prodi: 'Pariwisata Syariah', kuota_pmb: 120, span: { k_awal: 36, k_baru: '-', k_akhir: '-', pil_1: 41, pil_2: 51, pil_3: 36, j_daftar: 194, lulus: 43, afirm: '', j_lulus: 43, regist: 25, bayar: 25 }, um: { k_awal: 60, k_baru: '-', k_akhir: 41, pil_1: 27, pil_2: 25, pil_3: 62, j_daftar: 114, lulus: 49, afirm: '', j_lulus: 49, regist: 41, bayar: 41 }, mandiri: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 47, lulus: 28, afirm: '', j_lulus: 28, regist: 12, bayar: 12 } },
      { id: 'pmb-2024-17', tahun: 2024, no_urut: 18, id_prodi: '212005', nama_prodi: 'Pendidikan Agama Islam', kuota_pmb: 266, span: { k_awal: 69, k_baru: '-', k_akhir: '-', pil_1: 216, pil_2: 125, pil_3: 200, j_daftar: 654, lulus: 83, afirm: '', j_lulus: 83, regist: 67, bayar: 67 }, um: { k_awal: 115, k_baru: '-', k_akhir: 127, pil_1: 191, pil_2: 132, pil_3: 152, j_daftar: 475, lulus: 137, afirm: '', j_lulus: 137, regist: 127, bayar: 127 }, mandiri: { k_awal: 46, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 50, lulus: 44, afirm: '', j_lulus: 44, regist: 24, bayar: 24 } },
      { id: 'pmb-2024-18', tahun: 2024, no_urut: 19, id_prodi: '212006', nama_prodi: 'Pendidikan Bahasa Arab', kuota_pmb: 120, span: { k_awal: 36, k_baru: '-', k_akhir: '-', pil_1: 17, pil_2: 42, pil_3: 29, j_daftar: 135, lulus: 43, afirm: '', j_lulus: 43, regist: 30, bayar: 30 }, um: { k_awal: 60, k_baru: '-', k_akhir: 39, pil_1: 32, pil_2: 34, pil_3: 36, j_daftar: 102, lulus: 45, afirm: '', j_lulus: 45, regist: 39, bayar: 39 }, mandiri: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 25, lulus: 12, afirm: '', j_lulus: 12, regist: 9, bayar: 9 } },
      { id: 'pmb-2024-19', tahun: 2024, no_urut: 20, id_prodi: '212012', nama_prodi: 'Pendidikan Guru Madrasah Ibtidaiyah', kuota_pmb: 130, span: { k_awal: 39, k_baru: '-', k_akhir: '-', pil_1: 111, pil_2: 105, pil_3: 108, j_daftar: 411, lulus: 47, afirm: '', j_lulus: 47, regist: 36, bayar: 36 }, um: { k_awal: 65, k_baru: '-', k_akhir: 70, pil_1: 95, pil_2: 86, pil_3: 92, j_daftar: 273, lulus: 76, afirm: '', j_lulus: 76, regist: 70, bayar: 70 }, mandiri: { k_awal: 26, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 26, lulus: 26, afirm: '', j_lulus: 26, regist: 10, bayar: 10 } },
      { id: 'pmb-2024-20', tahun: 2024, no_urut: 21, id_prodi: '212016', nama_prodi: 'Pendidikan Islam Anak Usia Dini', kuota_pmb: 60, span: { k_awal: 18, k_baru: '-', k_akhir: '-', pil_1: 33, pil_2: 54, pil_3: 28, j_daftar: 163, lulus: 22, afirm: '', j_lulus: 22, regist: 17, bayar: 17 }, um: { k_awal: 30, k_baru: '-', k_akhir: 12, pil_1: 7, pil_2: 34, pil_3: 36, j_daftar: 77, lulus: 17, afirm: '', j_lulus: 17, regist: 12, bayar: 12 }, mandiri: { k_awal: 12, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 22, lulus: 15, afirm: '', j_lulus: 15, regist: 8, bayar: 8 } },
      { id: 'pmb-2024-21', tahun: 2024, no_urut: 22, id_prodi: '212032', nama_prodi: 'Pendidikan Jarak Jauh Hukum Keluarga Islam (Ahwal Syakhshiyyah)', kuota_pmb: 0, span: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, um: { k_awal: 0, k_baru: '-', k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, mandiri: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2024-22', tahun: 2024, no_urut: 23, id_prodi: '212028', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Agama Islam', kuota_pmb: 0, span: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, um: { k_awal: 0, k_baru: '-', k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, mandiri: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2024-23', tahun: 2024, no_urut: 24, id_prodi: '212029', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Bahasa Arab', kuota_pmb: 0, span: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, um: { k_awal: 0, k_baru: '-', k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, mandiri: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2024-24', tahun: 2024, no_urut: 25, id_prodi: '212030', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Guru Madrasah Ibtidaiyah', kuota_pmb: 0, span: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, um: { k_awal: 0, k_baru: '-', k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 }, mandiri: { k_awal: 0, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2024-25', tahun: 2024, no_urut: 27, id_prodi: '212014', nama_prodi: 'Pengembangan Masyarakat Islam', kuota_pmb: 80, span: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 2, pil_2: 23, pil_3: 11, j_daftar: 65, lulus: 29, afirm: '', j_lulus: 29, regist: 11, bayar: 11 }, um: { k_awal: 40, k_baru: '-', k_akhir: 10, pil_1: 3, pil_2: 14, pil_3: 17, j_daftar: 34, lulus: 13, afirm: '', j_lulus: 13, regist: 10, bayar: 10 }, mandiri: { k_awal: 16, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 15, lulus: 14, afirm: '', j_lulus: 14, regist: 14, bayar: 14 } },
      { id: 'pmb-2024-26', tahun: 2024, no_urut: 28, id_prodi: '212011', nama_prodi: 'Perbankan Syariah', kuota_pmb: 200, span: { k_awal: 60, k_baru: '-', k_akhir: '-', pil_1: 131, pil_2: 161, pil_3: 137, j_daftar: 566, lulus: 72, afirm: '', j_lulus: 72, regist: 50, bayar: 50 }, um: { k_awal: 100, k_baru: '-', k_akhir: 95, pil_1: 85, pil_2: 136, pil_3: 121, j_daftar: 342, lulus: 110, afirm: '', j_lulus: 110, regist: 95, bayar: 95 }, mandiri: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 96, lulus: 32, afirm: '', j_lulus: 32, regist: 14, bayar: 14 } },
      { id: 'pmb-2024-27', tahun: 2024, no_urut: 29, id_prodi: '212001', nama_prodi: 'Sejarah Peradaban Islam', kuota_pmb: 120, span: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 33, pil_3: 25, j_daftar: 101, lulus: 43, afirm: '', j_lulus: 43, regist: 20, bayar: 20 }, um: { k_awal: 60, k_baru: '-', k_akhir: 7, pil_1: 8, pil_2: 19, pil_3: 20, j_daftar: 47, lulus: 9, afirm: '', j_lulus: 9, regist: 7, bayar: 7 }, mandiri: { k_awal: 20, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 9, lulus: 5, afirm: '', j_lulus: 5, regist: 5, bayar: 5 } },
      { id: 'pmb-2024-28', tahun: 2024, no_urut: 30, id_prodi: '212024', nama_prodi: 'Sosiologi Agama', kuota_pmb: 75, span: { k_awal: 22, k_baru: '-', k_akhir: '-', pil_1: 7, pil_2: 25, pil_3: 11, j_daftar: 65, lulus: 24, afirm: '', j_lulus: 24, regist: 12, bayar: 12 }, um: { k_awal: 38, k_baru: '-', k_akhir: 6, pil_1: 5, pil_2: 5, pil_3: 26, j_daftar: 36, lulus: 8, afirm: '', j_lulus: 8, regist: 6, bayar: 6 }, mandiri: { k_awal: 15, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 17, lulus: 11, afirm: '', j_lulus: 11, regist: 7, bayar: 7 } },
      { id: 'pmb-2024-29', tahun: 2024, no_urut: 31, id_prodi: '212007', nama_prodi: 'Tadris Bahasa Inggris', kuota_pmb: 150, span: { k_awal: 45, k_baru: '-', k_akhir: '-', pil_1: 81, pil_2: 68, pil_3: 61, j_daftar: 276, lulus: 54, afirm: '', j_lulus: 54, regist: 41, bayar: 41 }, um: { k_awal: 75, k_baru: '-', k_akhir: 65, pil_1: 67, pil_2: 66, pil_3: 81, j_daftar: 214, lulus: 85, afirm: '', j_lulus: 85, regist: 65, bayar: 65 }, mandiri: { k_awal: 30, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 47, lulus: 24, afirm: '', j_lulus: 24, regist: 11, bayar: 11 } },
      { id: 'pmb-2024-30', tahun: 2024, no_urut: 32, id_prodi: '212018', nama_prodi: 'Tadris Bahasa Indonesia', kuota_pmb: 105, span: { k_awal: 32, k_baru: '-', k_akhir: '-', pil_1: 62, pil_2: 85, pil_3: 44, j_daftar: 238, lulus: 34, afirm: '', j_lulus: 34, regist: 26, bayar: 26 }, um: { k_awal: 52, k_baru: '-', k_akhir: 46, pil_1: 45, pil_2: 68, pil_3: 60, j_daftar: 173, lulus: 50, afirm: '', j_lulus: 50, regist: 46, bayar: 46 }, mandiri: { k_awal: 21, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 50, lulus: 21, afirm: '', j_lulus: 21, regist: 11, bayar: 11 } },
      { id: 'pmb-2024-31', tahun: 2024, no_urut: 33, id_prodi: '211002', nama_prodi: 'Tadris Biologi', kuota_pmb: 120, span: { k_awal: 36, k_baru: '-', k_akhir: '-', pil_1: 57, pil_2: 64, pil_3: 85, j_daftar: 267, lulus: 43, afirm: '', j_lulus: 43, regist: 26, bayar: 26 }, um: { k_awal: 60, k_baru: '-', k_akhir: 44, pil_1: 50, pil_2: 33, pil_3: 36, j_daftar: 119, lulus: 49, afirm: '', j_lulus: 49, regist: 44, bayar: 44 }, mandiri: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 44, lulus: 30, afirm: '', j_lulus: 30, regist: 19, bayar: 19 } },
      { id: 'pmb-2024-32', tahun: 2024, no_urut: 34, id_prodi: '212008', nama_prodi: 'Tadris Ilmu Pengetahuan Sosial', kuota_pmb: 105, span: { k_awal: 31, k_baru: '-', k_akhir: '-', pil_1: 65, pil_2: 52, pil_3: 26, j_daftar: 170, lulus: 33, afirm: '', j_lulus: 33, regist: 23, bayar: 23 }, um: { k_awal: 53, k_baru: '-', k_akhir: 41, pil_1: 43, pil_2: 41, pil_3: 41, j_daftar: 125, lulus: 45, afirm: '', j_lulus: 45, regist: 41, bayar: 41 }, mandiri: { k_awal: 21, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 37, lulus: 22, afirm: '', j_lulus: 22, regist: 13, bayar: 13 } },
      { id: 'pmb-2024-33', tahun: 2024, no_urut: 35, id_prodi: '211023', nama_prodi: 'Tadris Kimia', kuota_pmb: 60, span: { k_awal: 18, k_baru: '-', k_akhir: '-', pil_1: 12, pil_2: 25, pil_3: 31, j_daftar: 93, lulus: 22, afirm: '', j_lulus: 22, regist: 8, bayar: 8 }, um: { k_awal: 30, k_baru: '-', k_akhir: 7, pil_1: 8, pil_2: 17, pil_3: 9, j_daftar: 34, lulus: 10, afirm: '', j_lulus: 10, regist: 7, bayar: 7 }, mandiri: { k_awal: 12, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 5, lulus: 6, afirm: '', j_lulus: 6, regist: 3, bayar: 3 } },
      { id: 'pmb-2024-34', tahun: 2024, no_urut: 36, id_prodi: '211001', nama_prodi: 'Tadris Matematika', kuota_pmb: 120, span: { k_awal: 36, k_baru: '-', k_akhir: '-', pil_1: 61, pil_2: 33, pil_3: 38, j_daftar: 173, lulus: 43, afirm: '', j_lulus: 43, regist: 35, bayar: 35 }, um: { k_awal: 60, k_baru: '-', k_akhir: 30, pil_1: 33, pil_2: 28, pil_3: 35, j_daftar: 96, lulus: 33, afirm: '', j_lulus: 33, regist: 30, bayar: 30 }, mandiri: { k_awal: 24, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 20, lulus: 16, afirm: '', j_lulus: 16, regist: 6, bayar: 6 } },
      { id: 'pmb-2024-35', tahun: 2024, no_urut: 37, id_prodi: '212026', nama_prodi: 'Tasawuf dan Psikoterapi', kuota_pmb: 40, span: { k_awal: 12, k_baru: '-', k_akhir: '-', pil_1: 10, pil_2: 13, pil_3: 24, j_daftar: 71, lulus: 14, afirm: '', j_lulus: 14, regist: 8, bayar: 8 }, um: { k_awal: 20, k_baru: '-', k_akhir: 4, pil_1: 4, pil_2: 10, pil_3: 8, j_daftar: 22, lulus: 8, afirm: '', j_lulus: 8, regist: 4, bayar: 4 }, mandiri: { k_awal: 8, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 3, lulus: 4, afirm: '', j_lulus: 4, regist: 3, bayar: 3 } },
      // PMB 2025 (36 Jurusan - Urutan & ID.Prodi disesuaikan template 2026)
      { id: 'pmb-2025-1', tahun: 2025, no_urut: 1, id_prodi: '212021', nama_prodi: 'Akuntansi Syariah', kuota_pmb: 160, span: { k_awal: 160, k_baru: '-', k_akhir: '-', pil_1: 206, pil_2: 175, pil_3: 119, j_daftar: 645, lulus: 74, afirm: '', j_lulus: 74, regist: 63, bayar: 55 }, um: { k_awal: 160, k_baru: '-', k_akhir: '-', pil_1: 132, pil_2: 94, pil_3: 96, j_daftar: 322, lulus: 89, afirm: '', j_lulus: 89, regist: 82, bayar: 73 }, mandiri: { k_awal: 160, k_baru: '-', k_akhir: '-', pil_1: 23, pil_2: 32, pil_3: 21, j_daftar: 76, lulus: 26, afirm: '', j_lulus: 26, regist: 26, bayar: 24 } },
      { id: 'pmb-2025-2', tahun: 2025, no_urut: 2, id_prodi: '212009', nama_prodi: 'Aqidah dan Filsafat Islam', kuota_pmb: 80, span: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 9, pil_2: 16, pil_3: 12, j_daftar: 50, lulus: 20, afirm: '', j_lulus: 20, regist: 14, bayar: 13 }, um: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 8, pil_3: 11, j_daftar: 24, lulus: 6, afirm: '', j_lulus: 6, regist: 4, bayar: 2 }, mandiri: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 2, pil_2: 1, pil_3: 5, j_daftar: 8, lulus: 3, afirm: '', j_lulus: 3, regist: 3, bayar: 3 } },
      { id: 'pmb-2025-3', tahun: 2025, no_urut: 3, id_prodi: '212004', nama_prodi: 'Bahasa dan Sastra Arab', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 25, pil_2: 26, pil_3: 39, j_daftar: 138, lulus: 30, afirm: '', j_lulus: 30, regist: 21, bayar: 18 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 15, pil_2: 26, pil_3: 21, j_daftar: 62, lulus: 21, afirm: '', j_lulus: 21, regist: 17, bayar: 17 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 7, pil_2: 7, pil_3: 6, j_daftar: 20, lulus: 7, afirm: '', j_lulus: 7, regist: 7, bayar: 7 } },
      { id: 'pmb-2025-4', tahun: 2025, no_urut: 4, id_prodi: '212015', nama_prodi: 'Bimbingan dan Konseling Islam', kuota_pmb: 240, span: { k_awal: 240, k_baru: '-', k_akhir: '-', pil_1: 180, pil_2: 177, pil_3: 193, j_daftar: 740, lulus: 120, afirm: '', j_lulus: 120, regist: 102, bayar: 91 }, um: { k_awal: 240, k_baru: '-', k_akhir: '-', pil_1: 132, pil_2: 133, pil_3: 131, j_daftar: 396, lulus: 170, afirm: '', j_lulus: 170, regist: 150, bayar: 138 }, mandiri: { k_awal: 240, k_baru: '-', k_akhir: '-', pil_1: 47, pil_2: 29, pil_3: 28, j_daftar: 104, lulus: 10, afirm: '', j_lulus: 10, regist: 10, bayar: 9 } },
      { id: 'pmb-2025-5', tahun: 2025, no_urut: 6, id_prodi: '212020', nama_prodi: 'Ekonomi Syariah', kuota_pmb: 200, span: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 201, pil_2: 273, pil_3: 140, j_daftar: 811, lulus: 100, afirm: '', j_lulus: 100, regist: 85, bayar: 77 }, um: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 162, pil_2: 178, pil_3: 124, j_daftar: 464, lulus: 117, afirm: '', j_lulus: 117, regist: 107, bayar: 100 }, mandiri: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 44, pil_2: 47, pil_3: 38, j_daftar: 129, lulus: 19, afirm: '', j_lulus: 19, regist: 19, bayar: 15 } },
      { id: 'pmb-2025-6', tahun: 2025, no_urut: 7, id_prodi: '212013', nama_prodi: 'Hukum Ekonomi Syariah (Muamalah)', kuota_pmb: 160, span: { k_awal: 160, k_baru: '-', k_akhir: '-', pil_1: 24, pil_2: 39, pil_3: 24, j_daftar: 139, lulus: 32, afirm: '', j_lulus: 32, regist: 28, bayar: 23 }, um: { k_awal: 160, k_baru: '-', k_akhir: '-', pil_1: 25, pil_2: 38, pil_3: 41, j_daftar: 104, lulus: 50, afirm: '', j_lulus: 50, regist: 41, bayar: 40 }, mandiri: { k_awal: 160, k_baru: '-', k_akhir: '-', pil_1: 25, pil_2: 19, pil_3: 19, j_daftar: 63, lulus: 29, afirm: '', j_lulus: 29, regist: 29, bayar: 23 } },
      { id: 'pmb-2025-7', tahun: 2025, no_urut: 8, id_prodi: '212003', nama_prodi: 'Hukum Keluarga Islam (Ahwal Syakhshiyyah)', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 57, pil_2: 67, pil_3: 78, j_daftar: 255, lulus: 48, afirm: '', j_lulus: 48, regist: 41, bayar: 38 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 42, pil_2: 40, pil_3: 38, j_daftar: 120, lulus: 58, afirm: '', j_lulus: 58, regist: 52, bayar: 47 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 14, pil_2: 17, pil_3: 11, j_daftar: 42, lulus: 21, afirm: '', j_lulus: 21, regist: 21, bayar: 20 } },
      { id: 'pmb-2025-8', tahun: 2025, no_urut: 9, id_prodi: '212022', nama_prodi: 'Hukum Tatanegara', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 57, pil_2: 68, pil_3: 71, j_daftar: 266, lulus: 48, afirm: '', j_lulus: 48, regist: 35, bayar: 28 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 53, pil_2: 62, pil_3: 51, j_daftar: 166, lulus: 63, afirm: '', j_lulus: 63, regist: 51, bayar: 49 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 15, pil_2: 12, pil_3: 10, j_daftar: 37, lulus: 18, afirm: '', j_lulus: 18, regist: 18, bayar: 15 } },
      { id: 'pmb-2025-9', tahun: 2025, no_urut: 10, id_prodi: '212010', nama_prodi: 'Ilmu Al-Qur\'an dan Tafsir', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 20, pil_2: 39, pil_3: 30, j_daftar: 129, lulus: 36, afirm: '', j_lulus: 36, regist: 23, bayar: 21 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 22, pil_2: 34, pil_3: 24, j_daftar: 80, lulus: 40, afirm: '', j_lulus: 40, regist: 31, bayar: 30 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 13, pil_2: 4, pil_3: 11, j_daftar: 28, lulus: 10, afirm: '', j_lulus: 10, regist: 10, bayar: 10 } },
      { id: 'pmb-2025-10', tahun: 2025, no_urut: 11, id_prodi: '212025', nama_prodi: 'Ilmu Falak', kuota_pmb: 80, span: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 9, pil_2: 11, pil_3: 14, j_daftar: 47, lulus: 16, afirm: '', j_lulus: 16, regist: 10, bayar: 9 }, um: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 2, pil_2: 1, pil_3: 12, j_daftar: 15, lulus: 5, afirm: '', j_lulus: 5, regist: 4, bayar: 4 }, mandiri: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 0, pil_2: 3, pil_3: 1, j_daftar: 4, lulus: 0, afirm: '', j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2025-11', tahun: 2025, no_urut: 12, id_prodi: '212019', nama_prodi: 'Ilmu Hadis', kuota_pmb: 80, span: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 4, pil_2: 8, pil_3: 10, j_daftar: 31, lulus: 17, afirm: '', j_lulus: 17, regist: 11, bayar: 10 }, um: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 2, pil_2: 3, pil_3: 8, j_daftar: 21, lulus: 8, afirm: '', j_lulus: 8, regist: 8, bayar: 7 }, mandiri: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 1, pil_2: 9, pil_3: 1, j_daftar: 11, lulus: 1, afirm: '', j_lulus: 1, regist: 1, bayar: 1 } },
      { id: 'pmb-2025-12', tahun: 2025, no_urut: 13, id_prodi: '211028', nama_prodi: 'Informatika', kuota_pmb: 100, span: { k_awal: 100, k_baru: '-', k_akhir: '-', pil_1: 414, pil_2: 114, pil_3: 297, j_daftar: 928, lulus: 41, afirm: '', j_lulus: 41, regist: 26, bayar: 20 }, um: { k_awal: 100, k_baru: '-', k_akhir: '-', pil_1: 301, pil_2: 150, pil_3: 129, j_daftar: 580, lulus: 79, afirm: '', j_lulus: 79, regist: 71, bayar: 67 }, mandiri: { k_awal: 100, k_baru: '-', k_akhir: '-', pil_1: 77, pil_2: 18, pil_3: 17, j_daftar: 112, lulus: 21, afirm: '', j_lulus: 21, regist: 21, bayar: 20 } },
      { id: 'pmb-2025-13', tahun: 2025, no_urut: 14, id_prodi: '212002', nama_prodi: 'Komunikasi dan Penyiaran Islam', kuota_pmb: 200, span: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 119, pil_2: 127, pil_3: 132, j_daftar: 525, lulus: 80, afirm: '', j_lulus: 80, regist: 71, bayar: 61 }, um: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 80, pil_2: 112, pil_3: 84, j_daftar: 276, lulus: 81, afirm: '', j_lulus: 81, regist: 70, bayar: 68 }, mandiri: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 32, pil_2: 25, pil_3: 23, j_daftar: 80, lulus: 37, afirm: '', j_lulus: 37, regist: 37, bayar: 29 } },
      { id: 'pmb-2025-14', tahun: 2025, no_urut: 15, id_prodi: '212017', nama_prodi: 'Manajemen Pendidikan Islam', kuota_pmb: 135, span: { k_awal: 135, k_baru: '-', k_akhir: '-', pil_1: 69, pil_2: 108, pil_3: 73, j_daftar: 371, lulus: 61, afirm: '', j_lulus: 61, regist: 49, bayar: 40 }, um: { k_awal: 135, k_baru: '-', k_akhir: '-', pil_1: 43, pil_2: 57, pil_3: 90, j_daftar: 190, lulus: 54, afirm: '', j_lulus: 54, regist: 50, bayar: 44 }, mandiri: { k_awal: 135, k_baru: '-', k_akhir: '-', pil_1: 13, pil_2: 22, pil_3: 27, j_daftar: 62, lulus: 26, afirm: '', j_lulus: 26, regist: 26, bayar: 20 } },
      { id: 'pmb-2025-15', tahun: 2025, no_urut: 16, id_prodi: '211029', nama_prodi: 'Matematika', kuota_pmb: 75, span: { k_awal: 75, k_baru: '-', k_akhir: '-', pil_1: 38, pil_2: 94, pil_3: 66, j_daftar: 257, lulus: 30, afirm: '', j_lulus: 30, regist: 19, bayar: 13 }, um: { k_awal: 75, k_baru: '-', k_akhir: '-', pil_1: 26, pil_2: 25, pil_3: 25, j_daftar: 76, lulus: 30, afirm: '', j_lulus: 30, regist: 26, bayar: 26 }, mandiri: { k_awal: 75, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 2, pil_3: 0, j_daftar: 7, lulus: 5, afirm: '', j_lulus: 5, regist: 5, bayar: 4 } },
      { id: 'pmb-2025-16', tahun: 2025, no_urut: 17, id_prodi: '212027', nama_prodi: 'Pariwisata Syariah', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 77, pil_2: 80, pil_3: 59, j_daftar: 293, lulus: 61, afirm: '', j_lulus: 61, regist: 41, bayar: 33 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 37, pil_2: 45, pil_3: 74, j_daftar: 156, lulus: 61, afirm: '', j_lulus: 61, regist: 50, bayar: 49 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 12, pil_2: 14, pil_3: 18, j_daftar: 44, lulus: 21, afirm: '', j_lulus: 21, regist: 21, bayar: 13 } },
      { id: 'pmb-2025-17', tahun: 2025, no_urut: 18, id_prodi: '212005', nama_prodi: 'Pendidikan Agama Islam', kuota_pmb: 215, span: { k_awal: 215, k_baru: '-', k_akhir: '-', pil_1: 226, pil_2: 173, pil_3: 228, j_daftar: 774, lulus: 97, afirm: '', j_lulus: 97, regist: 80, bayar: 74 }, um: { k_awal: 215, k_baru: '-', k_akhir: '-', pil_1: 193, pil_2: 136, pil_3: 115, j_daftar: 444, lulus: 137, afirm: '', j_lulus: 137, regist: 127, bayar: 116 }, mandiri: { k_awal: 215, k_baru: '-', k_akhir: '-', pil_1: 53, pil_2: 46, pil_3: 21, j_daftar: 120, lulus: 20, afirm: '', j_lulus: 20, regist: 20, bayar: 18 } },
      { id: 'pmb-2025-18', tahun: 2025, no_urut: 19, id_prodi: '212006', nama_prodi: 'Pendidikan Bahasa Arab', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 30, pil_2: 34, pil_3: 49, j_daftar: 169, lulus: 36, afirm: '', j_lulus: 36, regist: 35, bayar: 33 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 14, pil_2: 39, pil_3: 38, j_daftar: 91, lulus: 32, afirm: '', j_lulus: 32, regist: 25, bayar: 23 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 10, pil_2: 8, pil_3: 19, j_daftar: 37, lulus: 11, afirm: '', j_lulus: 11, regist: 11, bayar: 8 } },
      { id: 'pmb-2025-19', tahun: 2025, no_urut: 20, id_prodi: '212012', nama_prodi: 'Pendidikan Guru Madrasah Ibtidaiyah', kuota_pmb: 150, span: { k_awal: 150, k_baru: '-', k_akhir: '-', pil_1: 140, pil_2: 151, pil_3: 87, j_daftar: 493, lulus: 75, afirm: '', j_lulus: 75, regist: 60, bayar: 54 }, um: { k_awal: 150, k_baru: '-', k_akhir: '-', pil_1: 80, pil_2: 86, pil_3: 69, j_daftar: 235, lulus: 75, afirm: '', j_lulus: 75, regist: 71, bayar: 68 }, mandiri: { k_awal: 150, k_baru: '-', k_akhir: '-', pil_1: 18, pil_2: 21, pil_3: 11, j_daftar: 50, lulus: 21, afirm: '', j_lulus: 21, regist: 21, bayar: 19 } },
      { id: 'pmb-2025-20', tahun: 2025, no_urut: 21, id_prodi: '212016', nama_prodi: 'Pendidikan Islam Anak Usia Dini', kuota_pmb: 90, span: { k_awal: 90, k_baru: '-', k_akhir: '-', pil_1: 37, pil_2: 42, pil_3: 20, j_daftar: 146, lulus: 28, afirm: '', j_lulus: 28, regist: 17, bayar: 14 }, um: { k_awal: 90, k_baru: '-', k_akhir: '-', pil_1: 13, pil_2: 23, pil_3: 25, j_daftar: 61, lulus: 28, afirm: '', j_lulus: 28, regist: 21, bayar: 21 }, mandiri: { k_awal: 90, k_baru: '-', k_akhir: '-', pil_1: 4, pil_2: 11, pil_3: 7, j_daftar: 22, lulus: 12, afirm: '', j_lulus: 12, regist: 12, bayar: 7 } },
      { id: 'pmb-2025-21', tahun: 2025, no_urut: 22, id_prodi: '212032', nama_prodi: 'Pendidikan Jarak Jauh Hukum Keluarga Islam (Ahwal Syakhshiyyah)', kuota_pmb: 80, span: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 6, pil_2: 6, pil_3: 4, j_daftar: 29, lulus: 14, afirm: '', j_lulus: 14, regist: 5, bayar: 2 }, um: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 3, pil_3: 3, j_daftar: 11, lulus: 6, afirm: '', j_lulus: 6, regist: 6, bayar: 5 }, mandiri: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 22, pil_2: 14, pil_3: 23, j_daftar: 59, lulus: 19, afirm: '', j_lulus: 19, regist: 19, bayar: 17 } },
      { id: 'pmb-2025-22', tahun: 2025, no_urut: 23, id_prodi: '212028', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Agama Islam', kuota_pmb: 300, span: { k_awal: 300, k_baru: '-', k_akhir: '-', pil_1: 15, pil_2: 12, pil_3: 18, j_daftar: 54, lulus: 33, afirm: '', j_lulus: 33, regist: 14, bayar: 9 }, um: { k_awal: 300, k_baru: '-', k_akhir: '-', pil_1: 17, pil_2: 8, pil_3: 3, j_daftar: 28, lulus: 15, afirm: '', j_lulus: 15, regist: 11, bayar: 10 }, mandiri: { k_awal: 300, k_baru: '-', k_akhir: '-', pil_1: 67, pil_2: 31, pil_3: 15, j_daftar: 113, lulus: 56, afirm: '', j_lulus: 56, regist: 56, bayar: 50 } },
      { id: 'pmb-2025-23', tahun: 2025, no_urut: 24, id_prodi: '212029', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Bahasa Arab', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 4, pil_3: 2, j_daftar: 15, lulus: 8, afirm: '', j_lulus: 8, regist: 5, bayar: 3 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 6, pil_2: 4, pil_3: 4, j_daftar: 14, lulus: 6, afirm: '', j_lulus: 6, regist: 4, bayar: 4 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 27, pil_2: 20, pil_3: 19, j_daftar: 66, lulus: 25, afirm: '', j_lulus: 25, regist: 25, bayar: 23 } },
      { id: 'pmb-2025-24', tahun: 2025, no_urut: 25, id_prodi: '212030', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Guru Madrasah Ibtidaiyah', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 2, pil_2: 10, pil_3: 7, j_daftar: 25, lulus: 11, afirm: '', j_lulus: 11, regist: 6, bayar: 3 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 7, pil_2: 5, pil_3: 9, j_daftar: 21, lulus: 8, afirm: '', j_lulus: 8, regist: 5, bayar: 5 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 16, pil_2: 31, pil_3: 13, j_daftar: 60, lulus: 12, afirm: '', j_lulus: 12, regist: 12, bayar: 10 } },
      { id: 'pmb-2025-25', tahun: 2025, no_urut: 26, id_prodi: '212031', nama_prodi: 'Pendidikan Jarak Jauh Sejarah Peradaban Islam', kuota_pmb: 80, span: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 1, pil_2: 8, pil_3: 3, j_daftar: 18, lulus: 8, afirm: '', j_lulus: 8, regist: 1, bayar: 1 }, um: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 1, pil_2: 5, pil_3: 8, j_daftar: 14, lulus: 2, afirm: '', j_lulus: 2, regist: 1, bayar: 1 }, mandiri: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 14, pil_2: 17, pil_3: 22, j_daftar: 53, lulus: 10, afirm: '', j_lulus: 10, regist: 10, bayar: 8 } },
      { id: 'pmb-2025-26', tahun: 2025, no_urut: 27, id_prodi: '212014', nama_prodi: 'Pengembangan Masyarakat Islam', kuota_pmb: 90, span: { k_awal: 90, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 22, pil_3: 17, j_daftar: 77, lulus: 27, afirm: '', j_lulus: 27, regist: 14, bayar: 12 }, um: { k_awal: 90, k_baru: '-', k_akhir: '-', pil_1: 4, pil_2: 13, pil_3: 17, j_daftar: 34, lulus: 11, afirm: '', j_lulus: 11, regist: 9, bayar: 8 }, mandiri: { k_awal: 90, k_baru: '-', k_akhir: '-', pil_1: 2, pil_2: 5, pil_3: 9, j_daftar: 16, lulus: 4, afirm: '', j_lulus: 4, regist: 4, bayar: 2 } },
      { id: 'pmb-2025-27', tahun: 2025, no_urut: 28, id_prodi: '212011', nama_prodi: 'Perbankan Syariah', kuota_pmb: 200, span: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 120, pil_2: 210, pil_3: 126, j_daftar: 600, lulus: 90, afirm: '', j_lulus: 90, regist: 71, bayar: 61 }, um: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 66, pil_2: 139, pil_3: 110, j_daftar: 315, lulus: 101, afirm: '', j_lulus: 101, regist: 93, bayar: 88 }, mandiri: { k_awal: 200, k_baru: '-', k_akhir: '-', pil_1: 22, pil_2: 31, pil_3: 29, j_daftar: 82, lulus: 32, afirm: '', j_lulus: 32, regist: 32, bayar: 29 } },
      { id: 'pmb-2025-28', tahun: 2025, no_urut: 29, id_prodi: '212001', nama_prodi: 'Sejarah Peradaban Islam', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 33, pil_2: 46, pil_3: 46, j_daftar: 185, lulus: 30, afirm: '', j_lulus: 30, regist: 19, bayar: 16 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 11, pil_2: 24, pil_3: 28, j_daftar: 63, lulus: 26, afirm: '', j_lulus: 26, regist: 20, bayar: 19 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 4, pil_2: 6, pil_3: 10, j_daftar: 20, lulus: 5, afirm: '', j_lulus: 5, regist: 5, bayar: 3 } },
      { id: 'pmb-2025-29', tahun: 2025, no_urut: 30, id_prodi: '212024', nama_prodi: 'Sosiologi Agama', kuota_pmb: 80, span: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 16, pil_2: 28, pil_3: 22, j_daftar: 91, lulus: 24, afirm: '', j_lulus: 24, regist: 14, bayar: 13 }, um: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 7, pil_2: 16, pil_3: 28, j_daftar: 51, lulus: 19, afirm: '', j_lulus: 19, regist: 16, bayar: 15 }, mandiri: { k_awal: 80, k_baru: '-', k_akhir: '-', pil_1: 5, pil_2: 2, pil_3: 11, j_daftar: 18, lulus: 6, afirm: '', j_lulus: 6, regist: 6, bayar: 5 } },
      { id: 'pmb-2025-30', tahun: 2025, no_urut: 31, id_prodi: '212007', nama_prodi: 'Tadris Bahasa Inggris', kuota_pmb: 150, span: { k_awal: 150, k_baru: '-', k_akhir: '-', pil_1: 96, pil_2: 91, pil_3: 102, j_daftar: 365, lulus: 75, afirm: '', j_lulus: 75, regist: 62, bayar: 58 }, um: { k_awal: 150, k_baru: '-', k_akhir: '-', pil_1: 76, pil_2: 78, pil_3: 69, j_daftar: 223, lulus: 61, afirm: '', j_lulus: 61, regist: 53, bayar: 47 }, mandiri: { k_awal: 150, k_baru: '-', k_akhir: '-', pil_1: 15, pil_2: 13, pil_3: 13, j_daftar: 41, lulus: 27, afirm: '', j_lulus: 27, regist: 27, bayar: 21 } },
      { id: 'pmb-2025-31', tahun: 2025, no_urut: 32, id_prodi: '212018', nama_prodi: 'Tadris Bahasa Indonesia', kuota_pmb: 105, span: { k_awal: 105, k_baru: '-', k_akhir: '-', pil_1: 93, pil_2: 107, pil_3: 45, j_daftar: 326, lulus: 52, afirm: '', j_lulus: 52, regist: 40, bayar: 37 }, um: { k_awal: 105, k_baru: '-', k_akhir: '-', pil_1: 70, pil_2: 72, pil_3: 81, j_daftar: 223, lulus: 66, afirm: '', j_lulus: 66, regist: 62, bayar: 59 }, mandiri: { k_awal: 105, k_baru: '-', k_akhir: '-', pil_1: 18, pil_2: 19, pil_3: 16, j_daftar: 53, lulus: 11, afirm: '', j_lulus: 11, regist: 11, bayar: 9 } },
      { id: 'pmb-2025-32', tahun: 2025, no_urut: 33, id_prodi: '211002', nama_prodi: 'Tadris Biologi', kuota_pmb: 120, span: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 103, pil_2: 96, pil_3: 93, j_daftar: 350, lulus: 48, afirm: '', j_lulus: 48, regist: 32, bayar: 27 }, um: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 45, pil_2: 49, pil_3: 40, j_daftar: 134, lulus: 48, afirm: '', j_lulus: 48, regist: 45, bayar: 42 }, mandiri: { k_awal: 120, k_baru: '-', k_akhir: '-', pil_1: 9, pil_2: 10, pil_3: 9, j_daftar: 28, lulus: 14, afirm: '', j_lulus: 14, regist: 14, bayar: 11 } },
      { id: 'pmb-2025-33', tahun: 2025, no_urut: 34, id_prodi: '212008', nama_prodi: 'Tadris Ilmu Pengetahuan Sosial', kuota_pmb: 100, span: { k_awal: 100, k_baru: '-', k_akhir: '-', pil_1: 68, pil_2: 61, pil_3: 31, j_daftar: 196, lulus: 50, afirm: '', j_lulus: 50, regist: 44, bayar: 41 }, um: { k_awal: 100, k_baru: '-', k_akhir: '-', pil_1: 35, pil_2: 46, pil_3: 55, j_daftar: 136, lulus: 41, afirm: '', j_lulus: 41, regist: 37, bayar: 36 }, mandiri: { k_awal: 100, k_baru: '-', k_akhir: '-', pil_1: 7, pil_2: 13, pil_3: 14, j_daftar: 34, lulus: 17, afirm: '', j_lulus: 17, regist: 17, bayar: 16 } },
      { id: 'pmb-2025-34', tahun: 2025, no_urut: 35, id_prodi: '211023', nama_prodi: 'Tadris Kimia', kuota_pmb: 70, span: { k_awal: 70, k_baru: '-', k_akhir: '-', pil_1: 31, pil_2: 35, pil_3: 34, j_daftar: 143, lulus: 28, afirm: '', j_lulus: 28, regist: 17, bayar: 15 }, um: { k_awal: 70, k_baru: '-', k_akhir: '-', pil_1: 10, pil_2: 19, pil_3: 15, j_daftar: 44, lulus: 8, afirm: '', j_lulus: 8, regist: 5, bayar: 5 }, mandiri: { k_awal: 70, k_baru: '-', k_akhir: '-', pil_1: 1, pil_2: 5, pil_3: 1, j_daftar: 7, lulus: 2, afirm: '', j_lulus: 2, regist: 2, bayar: 1 } },
      { id: 'pmb-2025-35', tahun: 2025, no_urut: 36, id_prodi: '211001', nama_prodi: 'Tadris Matematika', kuota_pmb: 105, span: { k_awal: 105, k_baru: '-', k_akhir: '-', pil_1: 86, pil_2: 54, pil_3: 49, j_daftar: 222, lulus: 42, afirm: '', j_lulus: 42, regist: 31, bayar: 26 }, um: { k_awal: 105, k_baru: '-', k_akhir: '-', pil_1: 42, pil_2: 31, pil_3: 43, j_daftar: 116, lulus: 42, afirm: '', j_lulus: 42, regist: 40, bayar: 38 }, mandiri: { k_awal: 105, k_baru: '-', k_akhir: '-', pil_1: 3, pil_2: 5, pil_3: 2, j_daftar: 10, lulus: 5, afirm: '', j_lulus: 5, regist: 5, bayar: 3 } },
      { id: 'pmb-2025-36', tahun: 2025, no_urut: 37, id_prodi: '212026', nama_prodi: 'Tasawuf dan Psikoterapi', kuota_pmb: 40, span: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 8, pil_2: 18, pil_3: 20, j_daftar: 77, lulus: 10, afirm: '', j_lulus: 10, regist: 7, bayar: 4 }, um: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 4, pil_2: 7, pil_3: 25, j_daftar: 36, lulus: 8, afirm: '', j_lulus: 8, regist: 7, bayar: 7 }, mandiri: { k_awal: 40, k_baru: '-', k_akhir: '-', pil_1: 4, pil_2: 5, pil_3: 5, j_daftar: 14, lulus: 7, afirm: '', j_lulus: 7, regist: 7, bayar: 5 } },
      { id: 'pmb-2026-1', tahun: 2026, no_urut: 36, id_prodi: '211001', nama_prodi: 'Tadris Matematika', kuota_pmb: 120, span: { k_awal: 45, k_baru: 48, k_akhir: 48, pil_1: 63, pil_2: 56, pil_3: 63, j_daftar: 224, lulus: 45, afirm: 0, j_lulus: 45, regist: 34, bayar: 33 }, um: { k_awal: 45, k_baru: 48, k_akhir: 48, pil_1: 66, pil_2: 37, pil_3: 23, j_daftar: 126, lulus: 45, afirm: 0, j_lulus: 45, regist: 35, bayar: 0 }, mandiri: { k_awal: 46, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 5, pil_3: 1, j_daftar: 6, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-2', tahun: 2026, no_urut: 33, id_prodi: '211002', nama_prodi: 'Tadris Biologi', kuota_pmb: 120, span: { k_awal: 36, k_baru: 48, k_akhir: 48, pil_1: 96, pil_2: 129, pil_3: 93, j_daftar: 423, lulus: 45, afirm: 0, j_lulus: 45, regist: 29, bayar: 27 }, um: { k_awal: 48, k_baru: 66, k_akhir: 76, pil_1: 36, pil_2: 39, pil_3: 39, j_daftar: 114, lulus: 46, afirm: 0, j_lulus: 46, regist: 37, bayar: 0 }, mandiri: { k_awal: 56, k_baru: 0, k_akhir: 0, pil_1: 5, pil_2: 11, pil_3: 3, j_daftar: 19, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-3', tahun: 2026, no_urut: 35, id_prodi: '211023', nama_prodi: 'Tadris Kimia', kuota_pmb: 70, span: { k_awal: 28, k_baru: 28, k_akhir: 28, pil_1: 19, pil_2: 32, pil_3: 46, j_daftar: 139, lulus: 28, afirm: 0, j_lulus: 28, regist: 13, bayar: 12 }, um: { k_awal: 28, k_baru: 28, k_akhir: 28, pil_1: 6, pil_2: 9, pil_3: 15, j_daftar: 32, lulus: 10, afirm: 0, j_lulus: 10, regist: 9, bayar: 0 }, mandiri: { k_awal: 49, k_baru: 0, k_akhir: 0, pil_1: 1, pil_2: 1, pil_3: 1, j_daftar: 3, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-4', tahun: 2026, no_urut: 13, id_prodi: '211028', nama_prodi: 'Informatika', kuota_pmb: 101, span: { k_awal: 31, k_baru: 50, k_akhir: 50, pil_1: 428, pil_2: 136, pil_3: 295, j_daftar: 992, lulus: 50, afirm: 1, j_lulus: 51, regist: 26, bayar: 19 }, um: { k_awal: 40, k_baru: 82, k_akhir: 91, pil_1: 248, pil_2: 99, pil_3: 85, j_daftar: 432, lulus: 88, afirm: 3, j_lulus: 91, regist: 78, bayar: 0 }, mandiri: { k_awal: 5, k_baru: 10, k_akhir: 0, pil_1: 54, pil_2: 10, pil_3: 8, j_daftar: 72, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-5', tahun: 2026, no_urut: 16, id_prodi: '211029', nama_prodi: 'Matematika', kuota_pmb: 100, span: { k_awal: 35, k_baru: 40, k_akhir: 40, pil_1: 62, pil_2: 83, pil_3: 85, j_daftar: 308, lulus: 40, afirm: 1, j_lulus: 41, regist: 21, bayar: 18 }, um: { k_awal: 60, k_baru: 60, k_akhir: 60, pil_1: 16, pil_2: 28, pil_3: 22, j_daftar: 66, lulus: 25, afirm: 0, j_lulus: 25, regist: 21, bayar: 0 }, mandiri: { k_awal: 61, k_baru: 0, k_akhir: 0, pil_1: 2, pil_2: 3, pil_3: 3, j_daftar: 8, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-6', tahun: 2026, no_urut: 5, id_prodi: '211030', nama_prodi: 'Bioteknologi', kuota_pmb: 40, span: { k_awal: 12, k_baru: 20, k_akhir: 20, pil_1: 26, pil_2: 50, pil_3: 54, j_daftar: 183, lulus: 20, afirm: 0, j_lulus: 20, regist: 8, bayar: 5 }, um: { k_awal: 16, k_baru: 36, k_akhir: 36, pil_1: 61, pil_2: 54, pil_3: 51, j_daftar: 166, lulus: 36, afirm: 0, j_lulus: 36, regist: 22, bayar: 0 }, mandiri: { k_awal: 13, k_baru: 0, k_akhir: 0, pil_1: 11, pil_2: 10, pil_3: 11, j_daftar: 32, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-7', tahun: 2026, no_urut: 29, id_prodi: '212001', nama_prodi: 'Sejarah Peradaban Islam', kuota_pmb: 80, span: { k_awal: 21, k_baru: 30, k_akhir: 30, pil_1: 31, pil_2: 32, pil_3: 68, j_daftar: 162, lulus: 30, afirm: 0, j_lulus: 30, regist: 19, bayar: 17 }, um: { k_awal: 35, k_baru: 36, k_akhir: 36, pil_1: 4, pil_2: 17, pil_3: 21, j_daftar: 42, lulus: 10, afirm: 0, j_lulus: 10, regist: 9, bayar: 0 }, mandiri: { k_awal: 54, k_baru: 0, k_akhir: 0, pil_1: 3, pil_2: 4, pil_3: 7, j_daftar: 14, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-8', tahun: 2026, no_urut: 14, id_prodi: '212002', nama_prodi: 'Komunikasi dan Penyiaran Islam', kuota_pmb: 200, span: { k_awal: 60, k_baru: 80, k_akhir: 80, pil_1: 100, pil_2: 139, pil_3: 172, j_daftar: 544, lulus: 80, afirm: 0, j_lulus: 80, regist: 70, bayar: 67 }, um: { k_awal: 90, k_baru: 98, k_akhir: 100, pil_1: 73, pil_2: 98, pil_3: 80, j_daftar: 251, lulus: 100, afirm: 0, j_lulus: 100, regist: 87, bayar: 0 }, mandiri: { k_awal: 46, k_baru: 0, k_akhir: 0, pil_1: 14, pil_2: 17, pil_3: 14, j_daftar: 45, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-9', tahun: 2026, no_urut: 8, id_prodi: '212003', nama_prodi: 'Hukum Keluarga Islam (Ahwal Syakhshiyyah)', kuota_pmb: 120, span: { k_awal: 30, k_baru: 48, k_akhir: 48, pil_1: 68, pil_2: 62, pil_3: 74, j_daftar: 272, lulus: 48, afirm: 0, j_lulus: 48, regist: 38, bayar: 36 }, um: { k_awal: 60, k_baru: 77, k_akhir: 78, pil_1: 49, pil_2: 54, pil_3: 37, j_daftar: 140, lulus: 66, afirm: 0, j_lulus: 66, regist: 63, bayar: 0 }, mandiri: { k_awal: 21, k_baru: 0, k_akhir: 0, pil_1: 13, pil_2: 13, pil_3: 5, j_daftar: 31, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-10', tahun: 2026, no_urut: 3, id_prodi: '212004', nama_prodi: 'Bahasa dan Sastra Arab', kuota_pmb: 80, span: { k_awal: 30, k_baru: 30, k_akhir: 30, pil_1: 21, pil_2: 22, pil_3: 51, j_daftar: 128, lulus: 30, afirm: 0, j_lulus: 30, regist: 26, bayar: 24 }, um: { k_awal: 35, k_baru: 41, k_akhir: 41, pil_1: 11, pil_2: 19, pil_3: 16, j_daftar: 45, lulus: 14, afirm: 0, j_lulus: 14, regist: 9, bayar: 0 }, mandiri: { k_awal: 47, k_baru: 0, k_akhir: 0, pil_1: 2, pil_2: 3, pil_3: 5, j_daftar: 10, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-11', tahun: 2026, no_urut: 18, id_prodi: '212005', nama_prodi: 'Pendidikan Agama Islam', kuota_pmb: 216, span: { k_awal: 65, k_baru: 108, k_akhir: 108, pil_1: 182, pil_2: 184, pil_3: 225, j_daftar: 727, lulus: 108, afirm: 0, j_lulus: 108, regist: 92, bayar: 76 }, um: { k_awal: 86, k_baru: 126, k_akhir: 130, pil_1: 140, pil_2: 115, pil_3: 98, j_daftar: 353, lulus: 130, afirm: 0, j_lulus: 130, regist: 119, bayar: 0 }, mandiri: { k_awal: 19, k_baru: 0, k_akhir: 0, pil_1: 19, pil_2: 27, pil_3: 18, j_daftar: 64, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-12', tahun: 2026, no_urut: 19, id_prodi: '212006', nama_prodi: 'Pendidikan Bahasa Arab', kuota_pmb: 120, span: { k_awal: 30, k_baru: 36, k_akhir: 36, pil_1: 26, pil_2: 45, pil_3: 49, j_daftar: 188, lulus: 36, afirm: 0, j_lulus: 36, regist: 28, bayar: 22 }, um: { k_awal: 54, k_baru: 62, k_akhir: 62, pil_1: 25, pil_2: 27, pil_3: 34, j_daftar: 86, lulus: 28, afirm: 0, j_lulus: 28, regist: 24, bayar: 0 }, mandiri: { k_awal: 74, k_baru: 0, k_akhir: 0, pil_1: 5, pil_2: 12, pil_3: 7, j_daftar: 24, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-13', tahun: 2026, no_urut: 31, id_prodi: '212007', nama_prodi: 'Tadris Bahasa Inggris', kuota_pmb: 150, span: { k_awal: 50, k_baru: 60, k_akhir: 60, pil_1: 94, pil_2: 84, pil_3: 71, j_daftar: 337, lulus: 60, afirm: 0, j_lulus: 60, regist: 49, bayar: 43 }, um: { k_awal: 85, k_baru: 107, k_akhir: 108, pil_1: 64, pil_2: 51, pil_3: 49, j_daftar: 164, lulus: 76, afirm: 0, j_lulus: 76, regist: 69, bayar: 0 }, mandiri: { k_awal: 38, k_baru: 0, k_akhir: 0, pil_1: 11, pil_2: 4, pil_3: 10, j_daftar: 25, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-14', tahun: 2026, no_urut: 34, id_prodi: '212008', nama_prodi: 'Tadris Ilmu Pengetahuan Sosial', kuota_pmb: 105, span: { k_awal: 35, k_baru: 42, k_akhir: 42, pil_1: 68, pil_2: 59, pil_3: 80, j_daftar: 197, lulus: 42, afirm: 0, j_lulus: 42, regist: 39, bayar: 34 }, um: { k_awal: 42, k_baru: 66, k_akhir: 66, pil_1: 44, pil_2: 41, pil_3: 40, j_daftar: 125, lulus: 64, afirm: 0, j_lulus: 64, regist: 51, bayar: 0 }, mandiri: { k_awal: 20, k_baru: 0, k_akhir: 0, pil_1: 7, pil_2: 9, pil_3: 5, j_daftar: 21, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-15', tahun: 2026, no_urut: 2, id_prodi: '212009', nama_prodi: 'Aqidah dan Filsafat Islam', kuota_pmb: 80, span: { k_awal: 20, k_baru: 24, k_akhir: 24, pil_1: 3, pil_2: 14, pil_3: 13, j_daftar: 47, lulus: 24, afirm: 0, j_lulus: 24, regist: 15, bayar: 12 }, um: { k_awal: 40, k_baru: 40, k_akhir: 40, pil_1: 5, pil_2: 7, pil_3: 7, j_daftar: 19, lulus: 7, afirm: 0, j_lulus: 7, regist: 6, bayar: 0 }, mandiri: { k_awal: 62, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 1, j_daftar: 1, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-16', tahun: 2026, no_urut: 10, id_prodi: '212010', nama_prodi: 'Ilmu Al-Qur\'an dan Tafsir', kuota_pmb: 120, span: { k_awal: 31, k_baru: 32, k_akhir: 32, pil_1: 28, pil_2: 32, pil_3: 58, j_daftar: 146, lulus: 36, afirm: 0, j_lulus: 36, regist: 28, bayar: 27 }, um: { k_awal: 60, k_baru: 62, k_akhir: 62, pil_1: 24, pil_2: 25, pil_3: 23, j_daftar: 72, lulus: 24, afirm: 0, j_lulus: 24, regist: 20, bayar: 0 }, mandiri: { k_awal: 80, k_baru: 0, k_akhir: 0, pil_1: 9, pil_2: 3, pil_3: 4, j_daftar: 16, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-17', tahun: 2026, no_urut: 28, id_prodi: '212011', nama_prodi: 'Perbankan Syariah', kuota_pmb: 200, span: { k_awal: 40, k_baru: 80, k_akhir: 80, pil_1: 123, pil_2: 197, pil_3: 113, j_daftar: 606, lulus: 80, afirm: 0, j_lulus: 80, regist: 58, bayar: 47 }, um: { k_awal: 100, k_baru: 136, k_akhir: 140, pil_1: 62, pil_2: 134, pil_3: 120, j_daftar: 316, lulus: 120, afirm: 0, j_lulus: 120, regist: 104, bayar: 0 }, mandiri: { k_awal: 49, k_baru: 0, k_akhir: 0, pil_1: 11, pil_2: 28, pil_3: 22, j_daftar: 61, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-18', tahun: 2026, no_urut: 20, id_prodi: '212012', nama_prodi: 'Pendidikan Guru Madrasah Ibtidaiyah', kuota_pmb: 175, span: { k_awal: 55, k_baru: 70, k_akhir: 70, pil_1: 147, pil_2: 122, pil_3: 109, j_daftar: 515, lulus: 70, afirm: 0, j_lulus: 70, regist: 58, bayar: 52 }, um: { k_awal: 85, k_baru: 108, k_akhir: 108, pil_1: 68, pil_2: 70, pil_3: 69, j_daftar: 207, lulus: 88, afirm: 0, j_lulus: 88, regist: 79, bayar: 0 }, mandiri: { k_awal: 44, k_baru: 0, k_akhir: 0, pil_1: 15, pil_2: 15, pil_3: 10, j_daftar: 40, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-19', tahun: 2026, no_urut: 7, id_prodi: '212013', nama_prodi: 'Hukum Ekonomi Syariah (Muamalah)', kuota_pmb: 120, span: { k_awal: 25, k_baru: 48, k_akhir: 48, pil_1: 36, pil_2: 38, pil_3: 29, j_daftar: 162, lulus: 48, afirm: 0, j_lulus: 48, regist: 38, bayar: 33 }, um: { k_awal: 60, k_baru: 76, k_akhir: 76, pil_1: 19, pil_2: 30, pil_3: 45, j_daftar: 94, lulus: 33, afirm: 0, j_lulus: 33, regist: 27, bayar: 0 }, mandiri: { k_awal: 60, k_baru: 0, k_akhir: 0, pil_1: 8, pil_2: 9, pil_3: 9, j_daftar: 26, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-20', tahun: 2026, no_urut: 27, id_prodi: '212014', nama_prodi: 'Pengembangan Masyarakat Islam', kuota_pmb: 160, span: { k_awal: 40, k_baru: 48, k_akhir: 48, pil_1: 14, pil_2: 38, pil_3: 24, j_daftar: 128, lulus: 48, afirm: 0, j_lulus: 48, regist: 24, bayar: 22 }, um: { k_awal: 64, k_baru: 65, k_akhir: 65, pil_1: 11, pil_2: 17, pil_3: 29, j_daftar: 57, lulus: 18, afirm: 0, j_lulus: 18, regist: 16, bayar: 0 }, mandiri: { k_awal: 122, k_baru: 0, k_akhir: 0, pil_1: 1, pil_2: 2, pil_3: 9, j_daftar: 12, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-21', tahun: 2026, no_urut: 4, id_prodi: '212015', nama_prodi: 'Bimbingan dan Konseling Islam', kuota_pmb: 200, span: { k_awal: 80, k_baru: 100, k_akhir: 100, pil_1: 166, pil_2: 169, pil_3: 178, j_daftar: 720, lulus: 100, afirm: 1, j_lulus: 101, regist: 84, bayar: 73 }, um: { k_awal: 100, k_baru: 132, k_akhir: 132, pil_1: 139, pil_2: 127, pil_3: 149, j_daftar: 415, lulus: 132, afirm: 0, j_lulus: 132, regist: 113, bayar: 0 }, mandiri: { k_awal: 14, k_baru: 19, k_akhir: 0, pil_1: 29, pil_2: 14, pil_3: 15, j_daftar: 58, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-22', tahun: 2026, no_urut: 21, id_prodi: '212016', nama_prodi: 'Pendidikan Islam Anak Usia Dini', kuota_pmb: 95, span: { k_awal: 27, k_baru: 38, k_akhir: 27, pil_1: 19, pil_2: 43, pil_3: 46, j_daftar: 154, lulus: 27, afirm: 0, j_lulus: 27, regist: 19, bayar: 17 }, um: { k_awal: 49, k_baru: 50, k_akhir: 50, pil_1: 12, pil_2: 19, pil_3: 22, j_daftar: 53, lulus: 17, afirm: 0, j_lulus: 17, regist: 11, bayar: 0 }, mandiri: { k_awal: 67, k_baru: 0, k_akhir: 0, pil_1: 4, pil_2: 7, pil_3: 3, j_daftar: 14, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-23', tahun: 2026, no_urut: 15, id_prodi: '212017', nama_prodi: 'Manajemen Pendidikan Islam', kuota_pmb: 150, span: { k_awal: 50, k_baru: 60, k_akhir: 60, pil_1: 67, pil_2: 98, pil_3: 66, j_daftar: 352, lulus: 60, afirm: 0, j_lulus: 60, regist: 48, bayar: 41 }, um: { k_awal: 85, k_baru: 104, k_akhir: 104, pil_1: 36, pil_2: 72, pil_3: 76, j_daftar: 184, lulus: 67, afirm: 0, j_lulus: 67, regist: 56, bayar: 0 }, mandiri: { k_awal: 53, k_baru: 0, k_akhir: 0, pil_1: 11, pil_2: 18, pil_3: 20, j_daftar: 49, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-24', tahun: 2026, no_urut: 32, id_prodi: '212018', nama_prodi: 'Tadris Bahasa Indonesia', kuota_pmb: 105, span: { k_awal: 32, k_baru: 42, k_akhir: 42, pil_1: 86, pil_2: 129, pil_3: 61, j_daftar: 352, lulus: 42, afirm: 0, j_lulus: 42, regist: 30, bayar: 26 }, um: { k_awal: 52, k_baru: 73, k_akhir: 78, pil_1: 44, pil_2: 68, pil_3: 66, j_daftar: 178, lulus: 64, afirm: 0, j_lulus: 64, regist: 56, bayar: 0 }, mandiri: { k_awal: 23, k_baru: 0, k_akhir: 0, pil_1: 5, pil_2: 12, pil_3: 12, j_daftar: 29, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-25', tahun: 2026, no_urut: 12, id_prodi: '212019', nama_prodi: 'Ilmu Hadis', kuota_pmb: 60, span: { k_awal: 15, k_baru: 24, k_akhir: 15, pil_1: 6, pil_2: 9, pil_3: 8, j_daftar: 46, lulus: 15, afirm: 0, j_lulus: 15, regist: 13, bayar: 10 }, um: { k_awal: 30, k_baru: 30, k_akhir: 30, pil_1: 6, pil_2: 12, pil_3: 3, j_daftar: 21, lulus: 5, afirm: 0, j_lulus: 5, regist: 5, bayar: 0 }, mandiri: { k_awal: 45, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 3, pil_3: 4, j_daftar: 7, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-26', tahun: 2026, no_urut: 6, id_prodi: '212020', nama_prodi: 'Ekonomi Syariah', kuota_pmb: 200, span: { k_awal: 40, k_baru: 100, k_akhir: 100, pil_1: 226, pil_2: 252, pil_3: 169, j_daftar: 852, lulus: 100, afirm: 0, j_lulus: 100, regist: 73, bayar: 61 }, um: { k_awal: 100, k_baru: 149, k_akhir: 150, pil_1: 157, pil_2: 196, pil_3: 153, j_daftar: 506, lulus: 150, afirm: 0, j_lulus: 150, regist: 130, bayar: 0 }, mandiri: { k_awal: 9, k_baru: 14, k_akhir: 0, pil_1: 28, pil_2: 34, pil_3: 27, j_daftar: 89, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-27', tahun: 2026, no_urut: 1, id_prodi: '212021', nama_prodi: 'Akuntansi Syariah', kuota_pmb: 160, span: { k_awal: 32, k_baru: 80, k_akhir: 80, pil_1: 215, pil_2: 182, pil_3: 149, j_daftar: 709, lulus: 80, afirm: 0, j_lulus: 80, regist: 60, bayar: 48 }, um: { k_awal: 80, k_baru: 122, k_akhir: 125, pil_1: 151, pil_2: 121, pil_3: 93, j_daftar: 365, lulus: 125, afirm: 0, j_lulus: 125, regist: 111, bayar: 0 }, mandiri: { k_awal: 1, k_baru: 6, k_akhir: 0, pil_1: 35, pil_2: 13, pil_3: 14, j_daftar: 62, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-28', tahun: 2026, no_urut: 9, id_prodi: '212022', nama_prodi: 'Hukum Tatanegara', kuota_pmb: 110, span: { k_awal: 22, k_baru: 44, k_akhir: 44, pil_1: 64, pil_2: 72, pil_3: 81, j_daftar: 285, lulus: 44, afirm: 0, j_lulus: 44, regist: 33, bayar: 26 }, um: { k_awal: 55, k_baru: 78, k_akhir: 78, pil_1: 37, pil_2: 45, pil_3: 36, j_daftar: 118, lulus: 67, afirm: 0, j_lulus: 67, regist: 54, bayar: 0 }, mandiri: { k_awal: 30, k_baru: 0, k_akhir: 0, pil_1: 15, pil_2: 14, pil_3: 9, j_daftar: 38, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-29', tahun: 2026, no_urut: 30, id_prodi: '212024', nama_prodi: 'Sosiologi Agama', kuota_pmb: 80, span: { k_awal: 24, k_baru: 32, k_akhir: 32, pil_1: 35, pil_2: 50, pil_3: 54, j_daftar: 191, lulus: 24, afirm: 0, j_lulus: 24, regist: 15, bayar: 15 }, um: { k_awal: 32, k_baru: 36, k_akhir: 36, pil_1: 8, pil_2: 10, pil_3: 14, j_daftar: 32, lulus: 10, afirm: 0, j_lulus: 10, regist: 7, bayar: 0 }, mandiri: { k_awal: 58, k_baru: 0, k_akhir: 0, pil_1: 3, pil_2: 2, pil_3: 2, j_daftar: 7, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-30', tahun: 2026, no_urut: 11, id_prodi: '212025', nama_prodi: 'Ilmu Falak', kuota_pmb: 40, span: { k_awal: 10, k_baru: 12, k_akhir: 12, pil_1: 15, pil_2: 12, pil_3: 21, j_daftar: 54, lulus: 10, afirm: 0, j_lulus: 10, regist: 6, bayar: 4 }, um: { k_awal: 15, k_baru: 18, k_akhir: 18, pil_1: 4, pil_2: 6, pil_3: 2, j_daftar: 12, lulus: 6, afirm: 0, j_lulus: 6, regist: 5, bayar: 0 }, mandiri: { k_awal: 31, k_baru: 0, k_akhir: 0, pil_1: 1, pil_2: 0, pil_3: 2, j_daftar: 3, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-31', tahun: 2026, no_urut: 37, id_prodi: '212026', nama_prodi: 'Tasawuf dan Psikoterapi', kuota_pmb: 60, span: { k_awal: 20, k_baru: 20, k_akhir: 20, pil_1: 8, pil_2: 22, pil_3: 28, j_daftar: 100, lulus: 20, afirm: 0, j_lulus: 20, regist: 8, bayar: 7 }, um: { k_awal: 25, k_baru: 25, k_akhir: 25, pil_1: 4, pil_2: 5, pil_3: 10, j_daftar: 19, lulus: 6, afirm: 0, j_lulus: 6, regist: 6, bayar: 0 }, mandiri: { k_awal: 37, k_baru: 0, k_akhir: 0, pil_1: 1, pil_2: 0, pil_3: 2, j_daftar: 3, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-32', tahun: 2026, no_urut: 17, id_prodi: '212027', nama_prodi: 'Pariwisata Syariah', kuota_pmb: 120, span: { k_awal: 24, k_baru: 48, k_akhir: 48, pil_1: 66, pil_2: 74, pil_3: 94, j_daftar: 332, lulus: 45, afirm: 0, j_lulus: 45, regist: 34, bayar: 31 }, um: { k_awal: 60, k_baru: 82, k_akhir: 82, pil_1: 40, pil_2: 51, pil_3: 55, j_daftar: 146, lulus: 63, afirm: 0, j_lulus: 63, regist: 48, bayar: 0 }, mandiri: { k_awal: 41, k_baru: 0, k_akhir: 0, pil_1: 10, pil_2: 6, pil_3: 11, j_daftar: 27, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-33', tahun: 2026, no_urut: 23, id_prodi: '212028', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Agama Islam', kuota_pmb: 200, span: { k_awal: 50, k_baru: 50, k_akhir: 50, pil_1: 14, pil_2: 8, pil_3: 19, j_daftar: 54, lulus: 35, afirm: 0, j_lulus: 35, regist: 12, bayar: 10 }, um: { k_awal: 90, k_baru: 90, k_akhir: 90, pil_1: 15, pil_2: 22, pil_3: 42, j_daftar: 79, lulus: 22, afirm: 0, j_lulus: 22, regist: 16, bayar: 0 }, mandiri: { k_awal: 174, k_baru: 0, k_akhir: 0, pil_1: 62, pil_2: 33, pil_3: 9, j_daftar: 104, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-34', tahun: 2026, no_urut: 24, id_prodi: '212029', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Bahasa Arab', kuota_pmb: 80, span: { k_awal: 21, k_baru: 21, k_akhir: 21, pil_1: 5, pil_2: 5, pil_3: 7, j_daftar: 20, lulus: 12, afirm: 0, j_lulus: 12, regist: 7, bayar: 4 }, um: { k_awal: 35, k_baru: 36, k_akhir: 36, pil_1: 16, pil_2: 9, pil_3: 10, j_daftar: 34, lulus: 16, afirm: 0, j_lulus: 16, regist: 14, bayar: 0 }, mandiri: { k_awal: 62, k_baru: 0, k_akhir: 0, pil_1: 13, pil_2: 20, pil_3: 24, j_daftar: 57, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-35', tahun: 2026, no_urut: 25, id_prodi: '212030', nama_prodi: 'Pendidikan Jarak Jauh Pendidikan Guru Madrasah Ibtidaiyah', kuota_pmb: 80, span: { k_awal: 21, k_baru: 24, k_akhir: 21, pil_1: 6, pil_2: 9, pil_3: 6, j_daftar: 39, lulus: 19, afirm: 0, j_lulus: 19, regist: 9, bayar: 8 }, um: { k_awal: 35, k_baru: 36, k_akhir: 36, pil_1: 9, pil_2: 11, pil_3: 13, j_daftar: 33, lulus: 13, afirm: 0, j_lulus: 13, regist: 9, bayar: 0 }, mandiri: { k_awal: 63, k_baru: 0, k_akhir: 0, pil_1: 23, pil_2: 25, pil_3: 16, j_daftar: 64, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-36', tahun: 2026, no_urut: 26, id_prodi: '212031', nama_prodi: 'Pendidikan Jarak Jauh Sejarah Peradaban Islam', kuota_pmb: 50, span: { k_awal: 20, k_baru: 20, k_akhir: 20, pil_1: 3, pil_2: 5, pil_3: 4, j_daftar: 20, lulus: 5, afirm: 0, j_lulus: 5, regist: 4, bayar: 3 }, um: { k_awal: 25, k_baru: 26, k_akhir: 26, pil_1: 3, pil_2: 6, pil_3: 7, j_daftar: 16, lulus: 7, afirm: 0, j_lulus: 7, regist: 6, bayar: 0 }, mandiri: { k_awal: 42, k_baru: 0, k_akhir: 0, pil_1: 5, pil_2: 8, pil_3: 19, j_daftar: 32, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } },
      { id: 'pmb-2026-37', tahun: 2026, no_urut: 22, id_prodi: '212032', nama_prodi: 'Pendidikan Jarak Jauh Hukum Keluarga Islam (Ahwal Syakhshiyyah)', kuota_pmb: 100, span: { k_awal: 24, k_baru: 24, k_akhir: 24, pil_1: 2, pil_2: 6, pil_3: 9, j_daftar: 17, lulus: 12, afirm: 0, j_lulus: 12, regist: 8, bayar: 7 }, um: { k_awal: 45, k_baru: 45, k_akhir: 45, pil_1: 4, pil_2: 5, pil_3: 6, j_daftar: 15, lulus: 9, afirm: 0, j_lulus: 9, regist: 6, bayar: 0 }, mandiri: { k_awal: 77, k_baru: 0, k_akhir: 0, pil_1: 29, pil_2: 12, pil_3: 16, j_daftar: 57, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 } }
    ],

    sosmed_accounts: [
      { id: 'sm-ig', platform: 'Instagram', handle: '@uinssc.admisi', account_name: 'Admisi UIN Siber Syekh Nurjati', studio_url: 'https://business.facebook.com/latest/composer', profile_url: 'https://www.instagram.com/', status: 'Aktif' },
      { id: 'sm-tt', platform: 'TikTok', handle: '@uinssc.admisi', account_name: 'Admisi UINSSC Official', studio_url: 'https://www.tiktok.com/tiktokstudio/upload', profile_url: 'https://www.tiktok.com/', status: 'Aktif' },
      { id: 'sm-yt', platform: 'YouTube', handle: 'Admisi UINSSC TV', account_name: 'Pusat Admisi & Promosi UINSSC', studio_url: 'https://studio.youtube.com/', profile_url: 'https://www.youtube.com/', status: 'Aktif' },
      { id: 'sm-fb', platform: 'Facebook', handle: 'Admisi UIN Siber Syekh Nurjati', account_name: 'Page Resmi Admisi UINSSC', studio_url: 'https://business.facebook.com/latest/composer', profile_url: 'https://www.facebook.com/', status: 'Aktif' },
      { id: 'sm-wa', platform: 'WhatsApp Channel', handle: 'Info PMB UINSSC Resmi', account_name: 'Saluran WhatsApp Admisi UINSSC', studio_url: 'https://web.whatsapp.com/', profile_url: 'https://web.whatsapp.com/', status: 'Aktif' }
    ],

    sosmed_posts: [],

    duta_kampus: [
      { id: 'duta-1', no: 1, nama_lengkap: 'Fariz Ahmad Faisal', gelar: 'Duta Utama', nim: '2530212071', fakultas: 'FEBI', jurusan: 'Ekonomi Syariah', semester: '3', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '088295632669', email: 'farizachmadfaisal03@gmail.com' },
      { id: 'duta-2', no: 2, nama_lengkap: "Septiani Lu'luatul Fajriah", gelar: 'Duta Utama', nim: '2481030072', fakultas: 'FITK', jurusan: 'Tadris Bahasa Inggris', semester: '5', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '083865535736', email: 'septianifajriyah03@gmail.com' },
      { id: 'duta-3', no: 3, nama_lengkap: 'M. Zidan Al-Bukhari', gelar: 'Duta Wakil 1', nim: '2530103064', fakultas: 'FITK', jurusan: 'Tadris Bahasa Inggris', semester: '3', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '087861626233', email: 'muhammadzidan03052024@gmail.com' },
      { id: 'duta-4', no: 4, nama_lengkap: 'Windi Dhea Safitri', gelar: 'Duta Wakil 1', nim: '2483140003', fakultas: 'FASYA', jurusan: 'Ilmu Falak', semester: '5', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '082120909108', email: 'windi040205@gmail.com' },
      { id: 'duta-5', no: 5, nama_lengkap: 'Muhammad Hilman', gelar: 'Duta Keterbukaan Informasi Publik', nim: '2530412002', fakultas: 'FDKI', jurusan: 'Pengembangan Masyarakat Islam', semester: '3', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '085117177779', email: 'nusantaraproduk27@gmail.com' },
      { id: 'duta-6', no: 6, nama_lengkap: 'Fahira Setyaning Dyah Pangestika', gelar: 'Duta Keterbukaan Informasi Publik', nim: '2481070043', fakultas: 'FITK', jurusan: 'Pendidikan Guru Madrasah Ibtidaiyah', semester: '5', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '089668697023', email: 'fahirasdp@gmail.com' },
      { id: 'duta-7', no: 7, nama_lengkap: 'Abdullah Nurohim', gelar: 'Duta Keterbukaan Informasi Publik', nim: '26301020047', fakultas: 'FITK', jurusan: 'Pendidikan Bahasa Arab', semester: '1', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '089513236810', email: 'itssdoellyangke2@gmail.com' },
      { id: 'duta-8', no: 8, nama_lengkap: 'Durrotunnafiisah', gelar: 'Duta Keterbukaan Informasi Publik', nim: '2481050026', fakultas: 'FITK', jurusan: 'Tadris Matematika', semester: '5', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '083899092541', email: 'durrotunnafiisah17@gmail.com' },
      { id: 'duta-9', no: 9, nama_lengkap: 'Arief Khairurramadhan', gelar: 'Duta Inovasi Digital', nim: '26301050063', fakultas: 'FITK', jurusan: 'Tadris Matematika', semester: '1', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '083159504892', email: 'ariefkahirurramdhan@gmail.com' },
      { id: 'duta-10', no: 10, nama_lengkap: 'Salsa Pratiwi', gelar: 'Duta Inovasi Digital', nim: '2530105059', fakultas: 'FITK', jurusan: 'Tadris Matematika', semester: '3', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '082116420358', email: 'salsapratiwi59@gmail.com' },
      { id: 'duta-11', no: 11, nama_lengkap: 'Moch. Syah Nurpazria', gelar: 'Duta Social Empowerment', nim: '2530101094', fakultas: 'FITK', jurusan: 'Pendidikan Agama Islam', semester: '3', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '083198644124', email: 'mochsyahnur4@gmail.com' },
      { id: 'duta-12', no: 12, nama_lengkap: 'Dzi Samara Sayyida Wa’As', gelar: 'Duta Social Empowerment', nim: '2530412014', fakultas: 'FDKI', jurusan: 'Pengembangan Masyarakat Islam', semester: '3', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '082249261522', email: 'samara.sayyida@gmail.com' },
      { id: 'duta-13', no: 13, nama_lengkap: 'Septian Lukman Putra Risyanto', gelar: 'Duta Inklusivitas', nim: '2481050015', fakultas: 'FITK', jurusan: 'Tadris Matematika', semester: '5', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '081222649828', email: 'septianlukmanpr@gmail.com' },
      { id: 'duta-14', no: 14, nama_lengkap: 'Nayla Azka', gelar: 'Duta Inklusivitas', nim: '2530311050', fakultas: 'FASYA', jurusan: 'Hukum Keluarga Islam', semester: '3', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '089676534962', email: 'naylazka.0706@gmail.com' },
      { id: 'duta-15', no: 15, nama_lengkap: 'Muhamad Fajar', gelar: 'Duta Eco-Innovation', nim: '26304110033', fakultas: 'FDKI', jurusan: 'Komunikasi dan Penyiaran Islam', semester: '1', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '083162938523', email: 'fajarkang68@gmail.com' },
      { id: 'duta-16', no: 16, nama_lengkap: 'Sakia Musdalifah', gelar: 'Duta Eco-Innovation', nim: '26302120053', fakultas: 'FEBI', jurusan: 'Ekonomi Syariah', semester: '1', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '-', email: 'sakiamusdalifah854@gmail.com' },
      { id: 'duta-17', no: 17, nama_lengkap: 'Tony Samula Guiaman', gelar: 'Duta Intercultural', nim: '2483120095', fakultas: 'FASYA', jurusan: 'Hukum Ekonomi Syariah', semester: '5', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Filipina', no_hp: '09757433998', email: 'tonysamula@mail.syekhnurjati.ac.id' },
      { id: 'duta-18', no: 18, nama_lengkap: 'Azizatul Fikriyah Al Qory', gelar: 'Duta Intercultural', nim: '2481030054', fakultas: 'FITK', jurusan: 'Tadris Bahasa Inggris', semester: '5', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '083128411286', email: 'azizatulfikriyaha@gmail.com' },
      { id: 'duta-19', no: 19, nama_lengkap: 'Achmad Hilman Zamzami', gelar: 'Duta Partnership', nim: '2482140039', fakultas: 'FEBI', jurusan: 'Pariwisata Syariah', semester: '5', jenis_kelamin: 'Laki-laki', kewarganegaraan: 'Indonesia', no_hp: '085893128517', email: 'achmadhilman52@gmail.com' },
      { id: 'duta-20', no: 20, nama_lengkap: 'Dahlia Putri Amalia', gelar: 'Duta Partnership', nim: '2484110019', fakultas: 'FDKI', jurusan: 'Komunikasi dan Penyiaran Islam', semester: '5', jenis_kelamin: 'Perempuan', kewarganegaraan: 'Indonesia', no_hp: '0895405210807', email: 'liaaamelia598@gmail.com' }
    ],

    duta_absensi: [],
    duta_laporan: [],

    sekolah_mitra: [
      // === KOTA CIREBON: SMA NEGERI ===
      { id: 'sek-1', nama_sekolah: 'SMAN 1 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Wahidin Sudirohusodo No. 81, Sukapura, Kec. Kejaksan', telepon: '(0231) 203666', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman1kotacirebon', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: 'NPSN: 20222364' },
      { id: 'sek-2', nama_sekolah: 'SMAN 2 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Cipto Mangunkusumo No. 01, Pekiringan, Kec. Kesambi', telepon: '(0231) 203301', nama_guru_bk: '', no_wa_bk: '', instagram: '@smandacrb', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: 'NPSN: 20222365' },
      { id: 'sek-3', nama_sekolah: 'SMAN 3 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Ciremai Raya No. 63, Larangan, Kec. Harjamukti', telepon: '(0231) 487921', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman3cirebon_', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: 'NPSN: 20222366' },
      { id: 'sek-4', nama_sekolah: 'SMAN 4 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Perjuangan No. 01, Sunyaragi, Kec. Kesambi', telepon: '(0231) 483162', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: 'NPSN: 20222367' },
      { id: 'sek-5', nama_sekolah: 'SMAN 5 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Swasembada 7 Majasem, Karyamulya, Kec. Kesambi', telepon: '0852-8431-3567', nama_guru_bk: '', no_wa_bk: '085284313567', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-6', nama_sekolah: 'SMAN 6 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Wahidin Sudirohusodo No. 79, Sukapura, Kec. Kejaksan', telepon: '(0231) 208089', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: 'NPSN: 20222311' },
      { id: 'sek-7', nama_sekolah: 'SMAN 7 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Perjuangan, Karyamulya, Kec. Kesambi', telepon: '(0231) 482734', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: 'NPSN: 20222149' },
      { id: 'sek-8', nama_sekolah: 'SMAN 8 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Pronggol, Pegambiran, Kec. Lemahwungkuk', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: 'NPSN: 20222166' },
      { id: 'sek-9', nama_sekolah: 'SMAN 9 Cirebon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Pramuka Kebon Pelok, Kalijaga, Kec. Harjamukti', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: 'NPSN: 20222167' },

      // === KOTA CIREBON: SMA SWASTA ===
      { id: 'sek-10', nama_sekolah: 'SMA Pelita Bangsa (SPK SMA)', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Komplek Taman Cipto Blok A1 Kav. 6-7, Kec. Kesambi', telepon: '(0231) 208887', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 120, catatan: 'NPSN: 69965195' },
      { id: 'sek-11', nama_sekolah: 'SMAS Cokroaminoto Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Siliwangi Gg. Kramat 1 No. 23, Kesenden, Kec. Kejaksan', telepon: '(0231) 209730', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 100, catatan: 'NPSN: 20222381' },
      { id: 'sek-12', nama_sekolah: 'SMAS Islam Al-Azhar Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Pilang Setrayasa No. 31, Sukapura, Kec. Kejaksan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 140, catatan: 'NPSN: 20222382' },
      { id: 'sek-13', nama_sekolah: 'SMAS IT Nurusshidiq Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Wiratama No. 30, Sukapura, Kec. Kejaksan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 110, catatan: 'NPSN: 20222368' },
      { id: 'sek-14', nama_sekolah: 'SMA Highfield Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Kapten Samadikun No. 33, Kesenden, Kec. Kejaksan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 90, catatan: 'NPSN: 70011973' },
      { id: 'sek-15', nama_sekolah: 'SMAS Santa Maria 1 Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Sisingamangaraja No. 22, Panjunan, Kec. Lemahwungkuk', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 150, catatan: 'NPSN: 20222356' },
      { id: 'sek-16', nama_sekolah: 'SMAS Telkom Sekar Kemuning Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Sekar Kemuning No. 36, Karyamulya, Kec. Kesambi', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 120, catatan: 'NPSN: 20222358' },
      { id: 'sek-17', nama_sekolah: 'SMAS Syarif Hidayatullah Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Langensari No. 11, Pekiringan, Kec. Kesambi', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 100, catatan: 'NPSN: 20222360' },
      { id: 'sek-18', nama_sekolah: 'SMAS Taman Siswa Cirebon', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Perjuangan Binawan V, Sunyaragi, Kec. Kesambi', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 100, catatan: 'NPSN: 20222361' },

      // === KOTA CIREBON: SMK NEGERI & SWASTA ===
      { id: 'sek-19', nama_sekolah: 'SMKN 1 Cirebon', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Perjuangan, Karyamulya, Kec. Kesambi, Kota Cirebon', telepon: '(0231) 480202', nama_guru_bk: '', no_wa_bk: '', instagram: '@smkn1cirebon', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 480, catatan: '' },
      { id: 'sek-20', nama_sekolah: 'SMKN 2 Cirebon', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Dr. Ciptomangunkusumo No. 202, Pekiringan, Kec. Kesambi', telepon: '(0231) 204681', nama_guru_bk: '', no_wa_bk: '', instagram: '@smknegeri2cbn', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 450, catatan: '' },
      { id: 'sek-21', nama_sekolah: 'SMKS Wahidin Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Dr. Wahidin Sudirohusodo No. 21, Kec. Kejaksan', telepon: '(0231) 201783', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-22', nama_sekolah: 'SMKS Pariwisata Kota Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Perjuangan No. 4, Sunyaragi, Kec. Kesambi', telepon: '(0231) 8815119', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 180, catatan: '' },
      { id: 'sek-23', nama_sekolah: 'SMKS Cendekia Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Pelandakan RT 02/RW 07, Kec. Harjamukti', telepon: '(0231) 8303621', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 160, catatan: '' },
      { id: 'sek-24', nama_sekolah: 'SMKS Muhammadiyah Kota Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Perjuangan, Komplek Kampus Muhammadiyah, Kec. Kesambi', telepon: '(0231) 204397', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 180, catatan: '' },
      { id: 'sek-25', nama_sekolah: 'SMK Telkom Sekar Kemuning Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Sekar Kemuning No. 36, Karyamulya, Kec. Kesambi', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 160, catatan: 'Email: smktelkomcirebon36@gmail.com' },

      // === KOTA CIREBON: MA NEGERI & SWASTA ===
      { id: 'sek-26', nama_sekolah: 'MAN 1 Kota Cirebon', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Pilang Raya No. 31, Sukapura, Kec. Kejaksan', telepon: '0821-2739-0095', nama_guru_bk: '', no_wa_bk: '082127390095', instagram: '@osismpkman_1ktcirebon', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-27', nama_sekolah: 'MAN 2 Kota Cirebon', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kota Cirebon', alamat: 'Jl. Pelandakan No. 01, Karyamulya, Kec. Kesambi', telepon: '0813-2414-7470', nama_guru_bk: '', no_wa_bk: '081324147470', instagram: '@man2kotacirebon', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: 'Kontak alternatif: 0813-2057-0760' },
      { id: 'sek-28', nama_sekolah: 'MAS As-Sunnah Kota Cirebon', jenjang: 'MA', status_sekolah: 'Swasta', kota: 'Kota Cirebon', alamat: 'Jl. Kalitanjung No. 52B, Karyamulya, Kec. Kesambi', telepon: '(0231) 487246', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 150, catatan: '' },

      // === KABUPATEN CIREBON: SMA NEGERI & SWASTA ===
      { id: 'sek-29', nama_sekolah: 'SMAN 1 Sumber', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Sunan Malik Ibrahim No. 4, Kec. Sumber, Kab. Cirebon', telepon: '(0231) 321261', nama_guru_bk: '', no_wa_bk: '085129943474', instagram: '@sman1sumber.cirebon', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 380, catatan: '' },
      { id: 'sek-30', nama_sekolah: 'SMAN 1 Palimanan', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. KH. Agus Salim No. 128, Pegagan, Kec. Palimanan', telepon: '(0231) 341023', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-31', nama_sekolah: 'SMAN 1 Plumbon', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Yudistira, Karangasem, Kec. Plumbon, Kab. Cirebon', telepon: '(0231) 321606', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 340, catatan: '' },
      { id: 'sek-32', nama_sekolah: 'SMAN 1 Lemahabang', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. KH. Wahid Hasyim No. 70, Cipeujeh Wetan, Kec. Lemahabang', telepon: '(0231) 635246', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-33', nama_sekolah: 'SMAN 1 Arjawinangun', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Sutan Syahrir, Kec. Arjawinangun, Kab. Cirebon', telepon: '(0231) 8830385', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 340, catatan: '' },
      { id: 'sek-34', nama_sekolah: 'SMAN 1 Ciledug', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Siliwangi No. 151, Jatiseeng Kidul, Kec. Ciledug', telepon: '(0231) 662887', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-35', nama_sekolah: 'SMAN 1 Babakan', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Pangeran Sutajaya No. 04, Karangwangun, Kec. Babakan', telepon: '(0231) 8666789', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-36', nama_sekolah: 'SMAN 1 Losari', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Soekarno Hatta No. 110, Losari Lor, Kec. Losari', telepon: '(0231) 831999', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-37', nama_sekolah: 'SMAN 1 Gegesik', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Nakula Sadewa, Gegesik Kidul, Kec. Gegesik', telepon: '0811-2445-715', nama_guru_bk: '', no_wa_bk: '08112445715', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: '' },
      { id: 'sek-38', nama_sekolah: 'SMAN 1 Dukupuntang', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Nyi Ageng Serang, Sindangmekar, Kec. Dukupuntang', telepon: '(0231) 342270', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: '' },
      { id: 'sek-39', nama_sekolah: 'SMAN 1 Beber', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Raya Beber No. 233, Kec. Beber, Kab. Cirebon', telepon: '(0232) 8910180', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-40', nama_sekolah: 'SMA NU Ciledug', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Letjend. Suprapto, Ciledug Kulon, Kec. Ciledug', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 140, catatan: '' },
      { id: 'sek-41', nama_sekolah: 'SMA PGRI Losari', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Jend. Gatot Subroto No. 93, Losari Kidul, Kec. Losari', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 120, catatan: '' },

      // === KABUPATEN CIREBON: MA NEGERI & SWASTA ===
      { id: 'sek-42', nama_sekolah: 'MAN 1 Cirebon (Weru)', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Kantor Pos No. 36, Kec. Weru, Kab. Cirebon', telepon: '(0231) 321488', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 340, catatan: '' },
      { id: 'sek-43', nama_sekolah: 'MAN 2 Cirebon (Babakan Ciwaringin)', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Merdeka No. 53, Babakan, Kec. Ciwaringin', telepon: '0851-7111-2902', nama_guru_bk: 'Agus Hasan / Husni Hamdiyah', no_wa_bk: '085171112902', instagram: '@manduacirebon', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: 'Kontak alternatif: 0821-2515-8629' },
      { id: 'sek-44', nama_sekolah: 'MAN 3 Cirebon (Buntet Pesantren)', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. LPI Buntet Pesantren, Mertapada Kulon, Kec. Astanajapura', telepon: '(0231) 635166', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 340, catatan: '' },
      { id: 'sek-45', nama_sekolah: 'MAN 4 Cirebon (Pabuaran)', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Pangeran Sutajaya No. 98, Pabuaran Lor, Kec. Pabuaran', telepon: '0851-2993-9467', nama_guru_bk: '', no_wa_bk: '085129939467', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: 'Email: ppdb@man4cirebon.sch.id' },
      { id: 'sek-46', nama_sekolah: 'MAN 5 Cirebon (Kalimukti)', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Komplek Ponpes An-Nashuha, Kalimukti, Kec. Pabedilan', telepon: '(0231) 8835025', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: '' },
      { id: 'sek-47', nama_sekolah: 'MAS Islamic Centre Kedawung', jenjang: 'MA', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Tuparev No. 111, Kec. Kedawung, Kab. Cirebon', telepon: '(0231) 244427', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 180, catatan: '' },
      { id: 'sek-48', nama_sekolah: 'MAS NU Putri Buntet Pesantren', jenjang: 'MA', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Komplek Buntet Pesantren, Mertapada Kulon, Kec. Astanajapura', telepon: '0813-8000-0080', nama_guru_bk: '', no_wa_bk: '081380000080', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 220, catatan: '' },
      { id: 'sek-49', nama_sekolah: 'MAS Al-Ishlah Bobos', jenjang: 'MA', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Imam Bonjol No. 89, Bobos, Kec. Dukupuntang', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 160, catatan: '' },
      { id: 'sek-50', nama_sekolah: 'MAS Kapetakan', jenjang: 'MA', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Raya Cirebon-Indramayu, Kec. Kapetakan, Kab. Cirebon', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 140, catatan: '' },

      // === KABUPATEN CIREBON: SMK NEGERI & SWASTA ===
      { id: 'sek-51', nama_sekolah: 'SMKN 1 Kedawung', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Tuparev No. 12, Kedungjaya, Kec. Kedawung', telepon: '(0231) 203795', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 520, catatan: '' },
      { id: 'sek-52', nama_sekolah: 'SMKN 1 Mundu', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Kalijaga Mundu Pesisir No. 1, Kec. Mundu', telepon: '(0231) 510385', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 460, catatan: '' },
      { id: 'sek-53', nama_sekolah: 'SMKN 1 Lemahabang', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. KH. Wahid Hasyim No. 76, Cipeujeh Wetan, Kec. Lemahabang', telepon: '(0231) 635308', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 420, catatan: '' },
      { id: 'sek-54', nama_sekolah: 'SMKN 1 Jamblang', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Nyi Mas Rara Kerta, Sitiwinangun, Kec. Jamblang', telepon: '(0231) 344255', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 440, catatan: '' },
      { id: 'sek-55', nama_sekolah: 'SMKN 1 Susukan', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Cirebon', alamat: 'Jl. Bagus Serit, Kedongdong, Kec. Susukan', telepon: '(0231) 8334490', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 380, catatan: '' },
      { id: 'sek-56', nama_sekolah: 'SMK Muhammadiyah Kedawung', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Tuparev No. 70, Kedungjaya, Kec. Kedawung', telepon: '(0231) 205263', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-57', nama_sekolah: 'SMK Farmasi Muhammadiyah Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Cideng Indah No. 3, Kertawinangun, Kec. Kedawung', telepon: '(0231) 207024', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 200, catatan: '' },
      { id: 'sek-58', nama_sekolah: 'SMK Yadika Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Kapuk Raya, Kertawinangun, Kec. Kedawung', telepon: '(0231) 487191', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-59', nama_sekolah: 'SMK As-Salafiyah Plumbon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Ki Sabalanang, Bodesari, Kec. Plumbon', telepon: '(0231) 321801', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 220, catatan: '' },
      { id: 'sek-60', nama_sekolah: 'SMK PGRI Plumbon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Pangeran Antasari, Purbawinangun, Kec. Plumbon', telepon: '(0231) 320890', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: '' },
      { id: 'sek-61', nama_sekolah: 'SMK Nusantara Weru Cirebon', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Raya Ir. H. Djuanda No. 14, Panembahan, Kec. Weru', telepon: '(0231) 322308', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: '' },
      { id: 'sek-62', nama_sekolah: 'SMK Al Musyawirin Weru', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Pengayoman No. 33, Weru Kidul, Kec. Weru', telepon: '(0231) 320819', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-63', nama_sekolah: 'SMK PGRI 1 Palimanan', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Raden Gilap, Palimanan Timur, Kec. Palimanan', telepon: '(0231) 341203', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: '' },
      { id: 'sek-64', nama_sekolah: 'SMK Dwi Bhakti Ciledug', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Merdeka Utara No. 18, Kec. Ciledug', telepon: '(0231) 8665323', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-65', nama_sekolah: 'SMK Muhammadiyah Ciledug', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Cirebon', alamat: 'Jl. Lapangan Ampera No. 35, Ciledug Tengah, Kec. Ciledug', telepon: '(0231) 661460', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: '' },

      // === KABUPATEN KUNINGAN: SMA, MA, SMK NEGERI & SWASTA ===
      { id: 'sek-66', nama_sekolah: 'SMAN 1 Kuningan', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Siliwangi No. 55, Kuningan, Kec. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-67', nama_sekolah: 'SMAN 2 Kuningan', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Aruji Kartawinata No. 16, Kec. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman2kuningan', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-68', nama_sekolah: 'SMAN 3 Kuningan', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Siliwangi No. 13, Kec. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-69', nama_sekolah: 'SMAN 1 Ciawigebang', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Siliwangi No. 106, Kec. Ciawigebang', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-70', nama_sekolah: 'SMAN 1 Cilimus', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Panawuan No. 221, Kec. Cilimus', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-71', nama_sekolah: 'SMAN 1 Cigugur', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Sukamulya No. 12, Cigadung, Kec. Cigugur', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: '' },
      { id: 'sek-72', nama_sekolah: 'SMAN 1 Garawangi', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Raya Garawangi No. 34, Kec. Garawangi', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-73', nama_sekolah: 'SMAN 1 Kadugede', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Raya Kadugede No. 65, Kec. Kadugede', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-74', nama_sekolah: 'SMAN 1 Jalaksana', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Raya Padamenak No. 64, Kec. Jalaksana', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-75', nama_sekolah: 'SMA IT Al-Multazam', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Kuningan', alamat: 'Kec. Jalaksana, Kab. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: '' },
      { id: 'sek-76', nama_sekolah: 'SMA Binaul Ummah', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Kuningan', alamat: 'Kec. Cigugur, Kab. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 160, catatan: '' },
      { id: 'sek-77', nama_sekolah: 'SMA Kosgoro Kuningan', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Kuningan', alamat: 'Jl. Aruji Kartawinata No. 119, Kec. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 120, catatan: '' },
      { id: 'sek-78', nama_sekolah: 'MAN 1 Kuningan', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Mayasih No. 881, Kec. Cigugur, Kab. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', instagram: '@mansaku', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-79', nama_sekolah: 'SMKN 1 Kuningan', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Raya Sukamulya, Cigugur, Kec. Kuningan', telepon: '-', nama_guru_bk: '', no_wa_bk: '', instagram: '@smkn1kng', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 480, catatan: '' },
      { id: 'sek-80', nama_sekolah: 'SMKN 2 Kuningan', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Kuningan', alamat: 'Jl. Sukamulya No. 77, Kec. Cigugur', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 450, catatan: '' },
      { id: 'sek-81', nama_sekolah: 'SMK Jagara Kuningan', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Kuningan', alamat: 'Jl. Baru Lingkar Waduk Darma No. 17, Darma', telepon: '(0232) 8882500', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 180, catatan: '' },
      { id: 'sek-82', nama_sekolah: 'SMK Taruna Bhakti Kadugede', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Kuningan', alamat: 'Jl. Raya Kadugede No. 14, Kec. Kadugede', telepon: '(0232) 8882101', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 200, catatan: '' },
      { id: 'sek-83', nama_sekolah: 'SMK Model Patriot IV Ciawigebang', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Kuningan', alamat: 'Jl. Raya Sidaraja - Ciomas, Kec. Ciawigebang', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-84', nama_sekolah: 'SMK Bakti Indonesia Kuningan', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Kuningan', alamat: 'Jl. Raya Jalaksana Sadamantra KM 10 No. 12', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 180, catatan: '' },

      // === KABUPATEN MAJALENGKA: SMA, MA, SMK NEGERI & SWASTA ===
      { id: 'sek-85', nama_sekolah: 'SMAN 1 Majalengka', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. KH. Abdul Halim No. 113, Kec. Majalengka', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 380, catatan: '' },
      { id: 'sek-86', nama_sekolah: 'SMAN 2 Majalengka', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Jend. Ahmad Yani No. 2, Kec. Majalengka', telepon: '-', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman2majalengka', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-87', nama_sekolah: 'SMAN 1 Rajagaluh', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Mutiara No. 60, Kec. Rajagaluh', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-88', nama_sekolah: 'SMAN 1 Talaga', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Ganeas No. 05, Kec. Talaga', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-89', nama_sekolah: 'SMAN 1 Jatiwangi', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Raya Timur No. 2, Kec. Jatiwangi', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 340, catatan: '' },
      { id: 'sek-90', nama_sekolah: 'SMAN 1 Kadipaten', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Lapangsari No. 61, Kec. Kadipaten', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-91', nama_sekolah: 'SMAN 1 Cikijing', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Dewi Sartika No. 07, Kec. Cikijing', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-92', nama_sekolah: 'SMAN 1 Leuwimunding', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Raya Utara, Kec. Leuwimunding', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: '' },
      { id: 'sek-93', nama_sekolah: 'SMAS PGRI 1 Majalengka', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Majalengka', alamat: 'Jl. KH. Abdul Halim No. 77, Kec. Majalengka', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 160, catatan: '' },
      { id: 'sek-94', nama_sekolah: 'SMAS Al-Mizan Jatiwangi', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Majalengka', alamat: 'Jl. Raya Timur Ciborelang No. 1, Kec. Jatiwangi', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 180, catatan: '' },
      { id: 'sek-95', nama_sekolah: 'MAN 2 Majalengka', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Raya Barat Cipinang No. 228, Kec. Rajagaluh', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-96', nama_sekolah: 'SMKN 1 Majalengka', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Raya Tonjong No. 55, Pinangraja, Majalengka', telepon: '-', nama_guru_bk: '', no_wa_bk: '', instagram: '@smkn1majalengka', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 480, catatan: '' },
      { id: 'sek-97', nama_sekolah: 'SMKN 1 Kadipaten', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Siliwangi No. 30, Liangjulang, Kadipaten', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 460, catatan: '' },
      { id: 'sek-98', nama_sekolah: 'SMKN 1 Talaga', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Sekolah No. 20, Talagakulon, Kec. Talaga', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 400, catatan: '' },
      { id: 'sek-99', nama_sekolah: 'SMKN 1 Palasah', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Majalengka', alamat: 'Jl. Raya Palimanan – Jatiwangi Km. 05, Palasah', telepon: '-', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 420, catatan: '' },

      // === KABUPATEN INDRAMAYU: SMA, MA, SMK NEGERI & SWASTA ===
      { id: 'sek-100', nama_sekolah: 'SMAN 1 Indramayu', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Indramayu', alamat: 'Jl. Soekarno Hatta, Pekandangan, Kec. Indramayu', telepon: '(0234) 272162', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman1sindang', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 380, catatan: '' },
      { id: 'sek-101', nama_sekolah: 'SMAN 2 Indramayu', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Indramayu', alamat: 'Jl. Pahlawan No. 37, Lemahmekar, Kec. Indramayu', telepon: '(0234) 272420', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-102', nama_sekolah: 'SMAS NU Indramayu', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Indramayu', alamat: 'Jl. Kesatuan, Kec. Indramayu, Kab. Indramayu', telepon: '(0234) 7122184', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 220, catatan: '' },
      { id: 'sek-103', nama_sekolah: 'SMAS Assalafiah Indramayu', jenjang: 'SMA', status_sekolah: 'Swasta', kota: 'Kab. Indramayu', alamat: 'Jl. Ir. H. Juanda Km. 04, Kec. Indramayu', telepon: '(0234) 273611', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 160, catatan: '' },
      { id: 'sek-104', nama_sekolah: 'MAN 1 Indramayu', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Indramayu', alamat: 'Jl. Soekarno Hatta No. 3, Pekandangan, Indramayu', telepon: '-', nama_guru_bk: '', no_wa_bk: '', instagram: '@man1_indramayu', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 340, catatan: '' },
      { id: 'sek-105', nama_sekolah: 'MAN 2 Indramayu', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Indramayu', alamat: 'Jl. Raya Barat No. 99, Karangampel Kidul, Karangampel', telepon: '(0234) 484826', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-106', nama_sekolah: 'SMKN 1 Indramayu', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Indramayu', alamat: 'Jl. Raya Lohbener Lama No. 28, Legok, Lohbener', telepon: '(0234) 271242', nama_guru_bk: '', no_wa_bk: '', instagram: '@smkn1indramayu', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 480, catatan: '' },
      { id: 'sek-107', nama_sekolah: 'SMKN 2 Indramayu', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Indramayu', alamat: 'Jl. Raya Pabean Udik No. 15, Kec. Indramayu', telepon: '(0234) 276308', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 460, catatan: '' },
      { id: 'sek-108', nama_sekolah: 'SMKS PGRI Indramayu', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Indramayu', alamat: 'Jl. Gatot Subroto No. 7, Karanganyar, Indramayu', telepon: '(0234) 272478', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-109', nama_sekolah: 'SMKS Nasional Indramayu', jenjang: 'SMK', status_sekolah: 'Swasta', kota: 'Kab. Indramayu', alamat: 'Jl. Letnan Jend. Suprapto No. 36, Kepandean, Indramayu', telepon: '(0234) 272215', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      // KABUPATEN CIAMIS (SMA / MA / SMK)
      { id: 'sek-110', nama_sekolah: 'SMAN 1 Ciamis', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Gunung Galuh No. 37, Ciamis, Kab. Ciamis', telepon: '(0265) 771069', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman1ciamis', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 420, catatan: '' },
      { id: 'sek-111', nama_sekolah: 'SMAN 2 Ciamis', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. K.H. Ahmad Dahlan No. 2, Ciamis, Kab. Ciamis', telepon: '(0265) 771709', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman2ciamis', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 380, catatan: '' },
      { id: 'sek-112', nama_sekolah: 'SMAN 3 Ciamis', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Bojonghuni No. 87, Maleber, Kec. Ciamis', telepon: '(0265) 771250', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 320, catatan: '' },
      { id: 'sek-113', nama_sekolah: 'SMAN 1 Banjarsari', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Km. 03 Banjarsari, Ratawangi, Kec. Banjarsari, Kab. Ciamis', telepon: '(0265) 650188', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman1banjarsari', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-114', nama_sekolah: 'SMAN 2 Banjarsari', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Ciherang Km. 5, Kec. Banjarsari, Kab. Ciamis', telepon: '(0265) 651404', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: '' },
      { id: 'sek-115', nama_sekolah: 'SMAN 1 Kawali', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Poronggol Raya No. 9, Kawalimukti, Kec. Kawali, Kab. Ciamis', telepon: '(0265) 791334', nama_guru_bk: '', no_wa_bk: '', instagram: '@sman1kawali', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-116', nama_sekolah: 'SMAN 1 Panawangan', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Panawangan No. 1, Kec. Panawangan, Kab. Ciamis', telepon: '(0265) 2795111', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 290, catatan: '' },
      { id: 'sek-117', nama_sekolah: 'SMAN 1 Sindangkasih', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Sindangkasih No. 252, Kec. Sindangkasih, Kab. Ciamis', telepon: '(0265) 324193', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 340, catatan: '' },
      { id: 'sek-118', nama_sekolah: 'SMAN 1 Cihaurbeuti', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Cihaurbeuti No. 158, Kec. Cihaurbeuti, Kab. Ciamis', telepon: '(0265) 420296', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 310, catatan: '' },
      { id: 'sek-119', nama_sekolah: 'SMAN 1 Lumbung', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Kawali-Panjalu Km. 4, Kec. Lumbung, Kab. Ciamis', telepon: '(0265) 790255', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: '' },
      { id: 'sek-120', nama_sekolah: 'SMAN 1 Lakbok', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Lakbok No. 40, Sukanagara, Kec. Lakbok, Kab. Ciamis', telepon: '(0265) 650931', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 280, catatan: '' },
      { id: 'sek-121', nama_sekolah: 'SMAN 1 Pamarican', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Pamarican No. 45, Kec. Pamarican, Kab. Ciamis', telepon: '(0265) 650412', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 290, catatan: '' },
      { id: 'sek-122', nama_sekolah: 'SMAN 1 Rancah', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Rancah No. 112, Kec. Rancah, Kab. Ciamis', telepon: '(0265) 742080', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 270, catatan: '' },
      { id: 'sek-123', nama_sekolah: 'SMAN 1 Baregbeg', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. R.E. Martadinata Km. 4, Kec. Baregbeg, Kab. Ciamis', telepon: '(0265) 774210', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 300, catatan: '' },
      { id: 'sek-124', nama_sekolah: 'SMAN 1 Sukadana', jenjang: 'SMA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Sukadana No. 18, Kec. Sukadana, Kab. Ciamis', telepon: '(0265) 775120', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 220, catatan: '' },
      { id: 'sek-125', nama_sekolah: 'MAN 1 Ciamis', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. K.H. Ahmad Dahlan No. 72, Ciamis, Kab. Ciamis', telepon: '(0265) 771225', nama_guru_bk: '', no_wa_bk: '', instagram: '@man1ciamis', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 360, catatan: '' },
      { id: 'sek-126', nama_sekolah: 'MAN 2 Ciamis', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Yos Sudarso No. 48, Ciamis, Kab. Ciamis', telepon: '(0265) 771854', nama_guru_bk: '', no_wa_bk: '', instagram: '@man2ciamis', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 390, catatan: '' },
      { id: 'sek-127', nama_sekolah: 'MAN 3 Ciamis', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Cijantung, Dewasari, Kec. Cijeungjing, Kab. Ciamis', telepon: '(0265) 773110', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 310, catatan: '' },
      { id: 'sek-128', nama_sekolah: 'MAN 4 Ciamis', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Pamarican-Banjar Km. 3, Kec. Pamarican, Kab. Ciamis', telepon: '(0265) 745120', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 260, catatan: '' },
      { id: 'sek-129', nama_sekolah: 'MAN 5 Ciamis', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Panjalu No. 92, Kec. Panjalu, Kab. Ciamis', telepon: '(0265) 454115', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 250, catatan: '' },
      { id: 'sek-130', nama_sekolah: 'MAN 6 Ciamis', jenjang: 'MA', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Banjarsari-Lakbok, Kec. Banjarsari, Kab. Ciamis', telepon: '(0265) 650890', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 240, catatan: '' },
      { id: 'sek-131', nama_sekolah: 'SMKN 1 Ciamis', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Jend. Sudirman No. 269, Sindangrasa, Kec. Ciamis', telepon: '(0265) 771204', nama_guru_bk: '', no_wa_bk: '', instagram: '@smkn1ciamis', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 520, catatan: '' },
      { id: 'sek-132', nama_sekolah: 'SMKN 2 Ciamis', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Sadananya No. 21, Maleber, Kec. Ciamis', telepon: '(0265) 773504', nama_guru_bk: '', no_wa_bk: '', instagram: '@smkn2ciamis', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 480, catatan: '' },
      { id: 'sek-133', nama_sekolah: 'SMKN 1 Kawali', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Talagasari No. 35, Kec. Kawali, Kab. Ciamis', telepon: '(0265) 791727', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 450, catatan: '' },
      { id: 'sek-134', nama_sekolah: 'SMKN 1 Panjalu', jenjang: 'SMK', status_sekolah: 'Negeri', kota: 'Kab. Ciamis', alamat: 'Jl. Raya Panjalu-Kawali Km. 2, Kec. Panjalu, Kab. Ciamis', telepon: '(0265) 454300', nama_guru_bk: '', no_wa_bk: '', status_kunjungan: 'Belum Dikunjungi', estimasi_siswa: 350, catatan: '' }
    ],

    media_kit: [
      {
        id: 'mk-1',
        judul: 'Template Caption Broadcast WA PMB UINSSC',
        kategori: 'Template Caption WA/Medsos',
        tautan_drive: 'https://pmb.uinssc.ac.id/',
        teks_caption: "Assalamu'alaikum Wr. Wb.\nInformasi Penerimaan Mahasiswa Baru (PMB) UIN Siber Syekh Nurjati Cirebon:\nJalur SPAN-PTKIN, UM-PTKIN, & SPMB Mandiri tersedia untuk berbagai prodi unggulan & program PJJ Siber.\nInfo resmi & pendaftaran: https://pmb.uinssc.ac.id/",
        berkas_nama: '',
        berkas_data: '',
        updated_at: '2026-12-15'
      },
      {
        id: 'mk-2',
        judul: 'Portal Informasi Resmi Brosur & Jalur Masuk PMB',
        kategori: 'Brosur PMB',
        tautan_drive: 'https://pmb.uinssc.ac.id/',
        teks_caption: 'Brosur digital, rincian UKT, jadwal pendaftaran, dan pilihan program studi UIN Siber Syekh Nurjati Cirebon.',
        berkas_nama: '',
        berkas_data: '',
        updated_at: '2026-12-15'
      }
    ],

    inventaris_promosi: [
      { id: 'inv-1', nama_barang: 'Brosur PMB Cetak Full Color', kategori: 'Brosur & Cetak', stok_total: 2000, stok_dipinjam: 350, peminjam: 'Tim Roadshow Cirebon', keperluan: 'Sosialisasi Sekolah', tanggal_kembali: '', kondisi: 'Baik' },
      { id: 'inv-2', nama_barang: 'Standing Roll Banner PMB UINSSC', kategori: 'Banner & Booth', stok_total: 6, stok_dipinjam: 2, peminjam: 'Duta Kampus', keperluan: 'Edu-Expo SMAN 1', tanggal_kembali: '2026-12-20', kondisi: 'Baik' }
    ],

    kalender_konten: [
      { id: 'ktn-1', judul: 'Reels Alur Pendaftaran Jalur SPAN-PTKIN', platform: 'Instagram', tanggal_tayang: '2026-12-18', pic: 'Tim Kreatif & Duta', status: 'Produksi', link_hasil: '', catatan: 'Highlight keunggulan prodi Siber.' },
      { id: 'ktn-2', judul: 'Video TikTok Q&A Beasiswa & UKT UINSSC', platform: 'TikTok', tanggal_tayang: '2026-12-20', pic: 'Duta Inovasi Digital', status: 'Ide', link_hasil: '', catatan: 'Format tanya jawab singkat 45 detik.' }
    ],

    kunjungan_sekolah: [
      { id: 'knj-1', nama_sekolah: 'MA Negeri 1 Indramayu', kota: 'Indramayu', tanggal: '2026-12-22', jam: '09:00', jumlah_peserta: 120, ruang_penerimaan: 'Auditorium Gedung Siber Lt. 1', pendamping: 'Tim Admisi & Duta Utama', kontak_pic: '081398765432', status: 'Dikonfirmasi', catatan: 'Kunjungan edukasi & pengenalan kampus siber.' }
    ],

    berita_draft: [],

    unit_settings: {
      nama_unit: 'Pusat Admisi dan Promosi',
      kode_unit: 'PUSAT - P.AP',
      instansi: 'UIN Siber Syekh Nurjati Cirebon',
      pimpinan_unit: 'Basiran',
      ppk: [
        'Sohibul Wapa Atoillah, S.H.I., M.H (198702192015031004)',
        'H. Azis Mustaqim, S.E. (198301142005011002)'
      ],
      spi: [
        'Abdul Wakhid (198911122015031001)'
      ],
      operator: [
        'Lulu Atulmaula (199411042025212003)'
      ],
      penanggung_jawab: [
        'Basiran (197109192002121001)'
      ]
    },

    notifications: [
      {
        id: 'notif-1',
        title: '2 Pengajuan RAB Menunggu Persetujuan',
        desc: 'Pengadaan Goodie Bag & Tryout Bandung Timur menunggu review Pimpinan/Keuangan.',
        time: 'Baru saja',
        read: false,
        target: 'keuangan'
      },
      {
        id: 'notif-2',
        title: '1 Surat Masuk Belum Disposisi',
        desc: 'Surat dari SMA Bhakti Mulia Bandung perihal MoU Jalur Prestasi.',
        time: '2 jam lalu',
        read: false,
        target: 'persuratan'
      },
      {
        id: 'notif-3',
        title: 'Prospek Baru Perlu Follow-up',
        desc: 'Ibu Hendrawati Kusuma (Orang Tua/Wali) membutuhkan info skema cicilan UKT.',
        time: '1 hari lalu',
        read: true,
        target: 'pengunjung'
      }
    ]
  }
};

window.AdmisiUtils = {
  formatRupiah(num) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(Number(num) || 0);
  },

  formatNumber(num) {
    return new Intl.NumberFormat('id-ID').format(Number(num) || 0);
  },

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  toRomanMonth(dateStr) {
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const d = dateStr ? new Date(dateStr) : new Date();
    const m = isNaN(d.getTime()) ? new Date().getMonth() : d.getMonth();
    return romans[m] || 'XII';
  },

  formatWaLink(phone, name, keperluan) {
    let cleaned = String(phone || '').replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = '62' + cleaned.slice(1);
    if (!cleaned.startsWith('62') && cleaned.length > 0) cleaned = '62' + cleaned;
    const msg = `Halo ${name}, terima kasih telah mengunjungi layanan Admisi kami terkait *${keperluan}*. Apakah ada informasi lanjutan yang dapat kami bantu?`;
    return `https://wa.me/${cleaned}?text=${encodeURIComponent(msg)}`;
  },

  readFileForAttachment(file, maxKb = 10240) {
    return new Promise((resolve) => {
      if (!file) {
        resolve({ ok: true, nama: '', data: '' });
        return;
      }
      if (file.size > maxKb * 1024) {
        const limitLabel = maxKb >= 1024 ? `${(maxKb / 1024).toFixed(0)} MB` : `${maxKb} KB`;
        resolve({
          ok: false,
          message: `Ukuran berkas "${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal ${limitLabel}.`
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve({ ok: true, nama: file.name, data: reader.result });
      reader.onerror = () => resolve({ ok: false, message: 'Gagal membaca berkas.' });
      reader.readAsDataURL(file);
    });
  },

  exportCSV(filename, headers, rows) {
    const csvCell = (val) => {
      const s = val === null || val === undefined ? '' : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [
      headers.map(csvCell).join(','),
      ...rows.map((r) => r.map(csvCell).join(','))
    ];
    const blob = new Blob(['sep=,\r\n' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  async exportStyledExcel({ filename, sheetName = 'Laporan', title, subtitle = 'PUSAT ADMISI DAN PROMOSI • UIN SIBER SYEKH NURJATI CIREBON', headers, rows, colWidths, totalRow, numericCols = [], includeSignature = false }) {
    if (typeof ExcelJS === 'undefined') {
      const csvName = filename.replace(/\.xlsx$/i, '.csv');
      this.exportCSV(csvName, headers, rows);
      return;
    }
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(sheetName, {
      pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
    });
    const totalCols = headers.length;
    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF334155' } },
      left: { style: 'thin', color: { argb: 'FF334155' } },
      bottom: { style: 'thin', color: { argb: 'FF334155' } },
      right: { style: 'thin', color: { argb: 'FF334155' } }
    };

    let startRow = 1;
    if (title) {
      ws.addRow([title]);
      ws.mergeCells(1, 1, 1, totalCols);
      ws.getCell(1, 1).font = { name: 'Arial', size: 13, bold: true, color: { argb: 'FF0F172A' } };
      ws.getCell(1, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      startRow = 2;
    }
    if (subtitle) {
      ws.addRow([subtitle]);
      ws.mergeCells(startRow, 1, startRow, totalCols);
      ws.getCell(startRow, 1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF334155' } };
      ws.getCell(startRow, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      startRow++;
    }
    if (title || subtitle) {
      ws.addRow([]);
    }

    const headerRow = ws.addRow(headers);
    headerRow.height = 22;
    for (let c = 1; c <= totalCols; c++) {
      const cell = headerRow.getCell(c);
      cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF0F172A' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = thinBorder;
    }

    rows.forEach((r) => {
      const rowObj = ws.addRow(r);
      rowObj.height = 19;
      for (let c = 1; c <= totalCols; c++) {
        const cell = rowObj.getCell(c);
        const val = r[c - 1];
        const isNum = numericCols.includes(c - 1) || typeof val === 'number';
        cell.font = { name: 'Arial', size: 9 };
        cell.border = thinBorder;
        if (isNum) {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
          if (typeof val === 'number') cell.numFmt = '#,##0';
        } else if (c === 1 && (String(headers[0]).toLowerCase() === 'no' || String(val).length <= 4)) {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
          cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        }
      }
    });

    if (Array.isArray(totalRow) && totalRow.length > 0) {
      const tRowObj = ws.addRow(totalRow);
      tRowObj.height = 21;
      for (let c = 1; c <= totalCols; c++) {
        const cell = tRowObj.getCell(c);
        const val = totalRow[c - 1];
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF0F172A' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCBD5E1' } };
        cell.border = thinBorder;
        if (typeof val === 'number') {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
          cell.numFmt = '#,##0';
        } else {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
      }
    }

    for (let c = 1; c <= totalCols; c++) {
      if (colWidths && colWidths[c - 1]) {
        ws.getColumn(c).width = colWidths[c - 1];
      } else {
        let maxLen = String(headers[c - 1] || '').length;
        rows.forEach((r) => {
          const len = String(r[c - 1] ?? '').length;
          if (len > maxLen) maxLen = len;
        });
        ws.getColumn(c).width = Math.min(Math.max(maxLen + 4, 10), 42);
      }
    }

    if (includeSignature) {
      const db = window.AdmisiStore ? window.AdmisiStore.getDB() : {};
      const u = db.unit_settings || {};
      const pimpinan = u.pimpinan_unit || 'Basiran';
      const jabatan = u.ttd_jabatan || 'Kepala Pusat Admisi dan Promosi';
      const nip = u.ttd_nip ? `NIP. ${u.ttd_nip}` : '';
      const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      const sigColStart = Math.max(totalCols - 2, 1);
      const sigColEnd = totalCols;

      ws.addRow([]);
      const rDate = ws.addRow([]);
      rDate.getCell(sigColStart).value = `Cirebon, ${tgl}`;
      ws.mergeCells(rDate.number, sigColStart, rDate.number, sigColEnd);
      rDate.getCell(sigColStart).alignment = { horizontal: 'center', vertical: 'middle' };
      rDate.getCell(sigColStart).font = { name: 'Arial', size: 9 };

      const rJab = ws.addRow([]);
      rJab.getCell(sigColStart).value = `Mengetahui,\n${jabatan}`;
      rJab.height = 28;
      ws.mergeCells(rJab.number, sigColStart, rJab.number, sigColEnd);
      rJab.getCell(sigColStart).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      rJab.getCell(sigColStart).font = { name: 'Arial', size: 9, bold: true };

      const rSpace1 = ws.addRow([]);
      const rSpace2 = ws.addRow([]);
      const rSpace3 = ws.addRow([]);
      rSpace1.height = 18;
      rSpace2.height = 18;
      rSpace3.height = 18;

      if (u.ttd_image_data && String(u.ttd_image_data).startsWith('data:image/')) {
        try {
          const ext = u.ttd_image_data.includes('image/png') ? 'png' : 'jpeg';
          const imgId = wb.addImage({ base64: u.ttd_image_data, extension: ext });
          ws.addImage(imgId, {
            tl: { col: sigColStart - 0.65, row: rSpace1.number - 1 },
            ext: { width: 120, height: 52 }
          });
        } catch (err) {
          console.warn('Excel signature embed skipped:', err);
        }
      }

      const rName = ws.addRow([]);
      rName.getCell(sigColStart).value = pimpinan;
      ws.mergeCells(rName.number, sigColStart, rName.number, sigColEnd);
      rName.getCell(sigColStart).alignment = { horizontal: 'center', vertical: 'middle' };
      rName.getCell(sigColStart).font = { name: 'Arial', size: 9, bold: true, underline: true };

      if (nip) {
        const rNip = ws.addRow([]);
        rNip.getCell(sigColStart).value = nip;
        ws.mergeCells(rNip.number, sigColStart, rNip.number, sigColEnd);
        rNip.getCell(sigColStart).alignment = { horizontal: 'center', vertical: 'middle' };
        rNip.getCell(sigColStart).font = { name: 'Arial', size: 9 };
      }
    }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  buildPrintSignatureHtml() {
    const db = window.AdmisiStore ? window.AdmisiStore.getDB() : {};
    const u = db.unit_settings || {};
    const pimpinan = this.escapeHtml(u.pimpinan_unit || 'Basiran');
    const jabatan = this.escapeHtml(u.ttd_jabatan || 'Kepala Pusat Admisi dan Promosi');
    const nip = u.ttd_nip ? `<div style="font-size:11px;margin-top:2px;">NIP. ${this.escapeHtml(u.ttd_nip)}</div>` : '';
    const ttdSrc = u.ttd_image_data || `${window.location.origin}/assets/img/ttd-basiran.png`;
    const stempelSrc = `${window.location.origin}/assets/img/stempel-uinssc.png`;
    const ttdImg = `
      <div style="position:relative;height:78px;display:flex;align-items:center;justify-content:center;">
        <img src="${stempelSrc}" alt="Stempel UINSSC" style="position:absolute;left:14px;top:-22px;width:124px;height:124px;object-fit:contain;opacity:0.9;pointer-events:none;z-index:1;" />
        <img src="${ttdSrc}" alt="TTD" style="position:relative;z-index:2;height:68px;max-width:180px;object-fit:contain;margin-left:24px;" />
      </div>
    `;
    const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return `
      <div style="margin-top:24px;display:flex;justify-content:flex-end;page-break-inside:avoid;">
        <div style="text-align:center;min-width:230px;font-size:11px;line-height:1.4;">
          <div>Cirebon, ${tgl}</div>
          <div style="font-weight:700;">Mengetahui,<br/>${jabatan}</div>
          ${ttdImg}
          <div style="font-weight:700;text-decoration:underline;">${pimpinan}</div>
          ${nip}
        </div>
      </div>
    `;
  }
};
