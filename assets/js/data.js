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

  readFileForAttachment(file, maxKb = 400) {
    return new Promise((resolve) => {
      if (!file) {
        resolve({ ok: true, nama: '', data: '' });
        return;
      }
      if (file.size > maxKb * 1024) {
        resolve({
          ok: false,
          message: `Ukuran berkas "${file.name}" (${Math.round(file.size / 1024)} KB) melebihi batas ${maxKb} KB untuk penyimpanan cloud.`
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
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};
