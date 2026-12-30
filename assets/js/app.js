window.AdmisiApp = (function () {
  const ROUTE_PATHS = {
    launcher: '/',
    dashboard: '/dashboard-eksekutif',
    keuangan: '/keuangan-rkkl',
    persuratan: '/persuratan-agenda',
    promosi: '/rekap-link-promosi',
    berita: '/buat-berita',
    pengunjung: '/pengunjung-survey',
    rekapwa: '/rekap-wa',
    pmb: '/rekap-pmb',
    duta: '/duta-kampus',
    sekolah: '/database-sekolah',
    mediakit: '/media-kit',
    inventaris: '/inventaris-promosi',
    konten: '/alur-produksi',
    kunjungan: '/kunjungan-sekolah',
    kalender: '/kalender-kegiatan',
    pengaturan: '/pengaturan-unit',
    users: '/pengaturan-user',
    audit: '/audit-log'
  };

  function getRouteFromPath(pathname) {
    const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
    const found = Object.entries(ROUTE_PATHS).find(([, p]) => p === clean);
    return found ? found[0] : 'launcher';
  }

  let currentRoute = getRouteFromPath(window.location.pathname);
  let selectedPortal = 'admin'; // 'admin' | 'superadmin'

  const ROUTE_META = {
    launcher: {
      title: 'Pusat Admisi dan Promosi',
      subtitle: 'UIN Siber Syekh Nurjati Cirebon'
    },
    dashboard: {
      title: 'Dashboard Eksekutif',
      subtitle: 'Control Tower KPI Real-Time Lintas Modul Admisi & Promosi'
    },
    keuangan: {
      title: 'Keuangan & RKKL',
      subtitle: 'Master Pagu RKKL, Pengajuan RAB & Laporan Realisasi Anggaran (LRA)'
    },
    persuratan: {
      title: 'Persuratan & Agenda Resmi',
      subtitle: 'Agenda Surat Masuk, Lembar Disposisi Digital & Penomoran Surat Keluar'
    },
    promosi: {
      title: 'Rekap Link Sosialisasi & Promosi',
      subtitle: 'Repositori Tautan Kampanye Multi-Platform & Metrik Tayangan'
    },
    berita: {
      title: 'Buat Berita Otomatis (5W+1H)',
      subtitle: 'Generator Naskah Berita dari Form 5W+1H atau Notulensi Kegiatan Lengkap dengan Upload Foto'
    },
    pengunjung: {
      title: 'Laporan Pengunjung Admisi',
      subtitle: 'Buku Tamu Digital, Atribusi Sumber Informasi & Mini-CRM Prospek'
    },
    rekapwa: {
      title: 'Rekap Nomor WA & Broadcast Informasi',
      subtitle: 'Kumpulan Nomor WhatsApp Pengunjung Terdaftar untuk Share Informasi Bersamaan'
    },
    pmb: {
      title: 'Rekap PMB',
      subtitle: 'Rekap SPAN-PTKIN, UM-PTKIN & SPMB Mandiri per Prodi, Kategori Tahun & Perbandingan'
    },
    duta: {
      title: 'Duta Kampus UINSSC',
      subtitle: 'Database Duta Kampus, Absensi Harian, Laporan Aktivitas & Ekspor Bertanda Tangan Digital'
    },
    sekolah: {
      title: 'Database Sekolah & Mitra',
      subtitle: 'CRM Sekolah Sasaran (SMA/MA/SMK/Pesantren), Kontak Guru BK & Status Kunjungan'
    },
    mediakit: {
      title: 'Media Kit & Bank Materi Promosi',
      subtitle: 'Brosur PMB, Profil Prodi, Info UKT/Beasiswa & Template Caption Siap Salin'
    },
    inventaris: {
      title: 'Inventaris Perlengkapan Promosi',
      subtitle: 'Kontrol Stok Brosur, Merchandise, Roll Banner & Peminjaman Alat Roadshow'
    },
    konten: {
      title: 'Alur Produksi Konten & Dashboard',
      subtitle: 'Tracking 8 Tahap Produksi Konten, Auto-Sync Editor Duta, Link Drive & Monitoring'
    },
    kunjungan: {
      title: 'Layanan Kunjungan Sekolah (Edu-Visit)',
      subtitle: 'Jadwal Kunjungan Sekolah ke Gedung Siber UINSSC, Ruangan & Duta Pendamping'
    },
    kalender: {
      title: 'Kalender Kegiatan Terintegrasi',
      subtitle: 'Jadwal Kegiatan RKKL & Agenda Persuratan Lintas Bulan'
    },
    pengaturan: {
      title: 'Profil Unit Kerja & Pengaturan',
      subtitle: 'Pengaturan Pejabat Pembuat Komitmen (PPK), SPI, Operator & Penanggung Jawab'
    },
    users: {
      title: 'Pengaturan User & Hak Akses',
      subtitle: 'Kelola Akun Super Admin, Admin Biasa (Uploader) & Ganti Password'
    },
    audit: {
      title: 'Audit Log & Riwayat Aktivitas',
      subtitle: 'Pantau Seluruh Riwayat Input, Edit, Approval & Penghapusan Data'
    }
  };

  const ADMIN_ALLOWED_ROUTES = ['launcher', 'persuratan', 'promosi', 'berita', 'pengunjung', 'rekapwa', 'pmb', 'duta', 'sekolah', 'mediakit', 'inventaris', 'konten', 'kunjungan'];
  const DUTA_ALLOWED_ROUTES = ['launcher', 'duta', 'persuratan', 'promosi', 'berita', 'pengunjung', 'rekapwa', 'sekolah', 'mediakit', 'konten', 'kunjungan'];

  const LAUNCHER_MODULES = [
    { id: 'dashboard', label: 'Dashboard Eksekutif', icon: 'fa-solid fa-chart-pie', accent: 'from-[#065232] to-[#B8862D]' },
    { id: 'keuangan', label: 'Keuangan & RKKL', icon: 'fa-solid fa-wallet', accent: 'from-[#046c32] to-[#B8862D]' },
    { id: 'persuratan', label: 'Persuratan & Agenda', icon: 'fa-solid fa-envelope-open-text', accent: 'from-[#065232] to-[#d99b26]' },
    { id: 'promosi', label: 'Rekap Link Promosi', icon: 'fa-solid fa-bullhorn', accent: 'from-[#00873E] to-[#B8862D]' },
    { id: 'berita', label: 'Buat Berita 5W+1H', icon: 'fa-solid fa-newspaper', accent: 'from-[#065232] to-[#B8862D]' },
    { id: 'pengunjung', label: 'Pengunjung & Survey', icon: 'fa-solid fa-users-viewfinder', accent: 'from-[#00873E] to-[#c99636]' },
    { id: 'rekapwa', label: 'Rekap WA & Share', icon: 'fa-brands fa-whatsapp', accent: 'from-[#059669] to-[#B8862D]' },
    { id: 'pmb', label: 'Rekap PMB', icon: 'fa-solid fa-graduation-cap', accent: 'from-[#042417] to-[#B8862D]' },
    { id: 'duta', label: 'Duta Kampus', icon: 'fa-solid fa-crown', accent: 'from-[#B8862D] to-[#065232]' },
    { id: 'sekolah', label: 'Database Sekolah', icon: 'fa-solid fa-school', accent: 'from-[#065232] to-[#00873E]' },
    { id: 'mediakit', label: 'Media Kit Promosi', icon: 'fa-solid fa-photo-film', accent: 'from-[#00873E] to-[#B8862D]' },
    { id: 'inventaris', label: 'Inventaris Promosi', icon: 'fa-solid fa-boxes-stacked', accent: 'from-[#042417] to-[#B8862D]' },
    { id: 'konten', label: 'Alur Produksi', icon: 'fa-solid fa-clapperboard', accent: 'from-[#065232] to-[#d99b26]' },
    { id: 'kunjungan', label: 'Kunjungan Sekolah', icon: 'fa-solid fa-bus', accent: 'from-[#046c32] to-[#B8862D]' },
    { id: 'kalender', label: 'Kalender Kegiatan', icon: 'fa-solid fa-calendar-days', accent: 'from-[#065232] to-[#d4a23d]' },
    { id: 'pengaturan', label: 'Pengaturan Unit', icon: 'fa-solid fa-sliders', accent: 'from-[#042417] to-[#00873E]' },
    { id: 'users', label: 'Pengaturan User', icon: 'fa-solid fa-users-gear', accent: 'from-[#065232] to-[#B8862D]' },
    { id: 'audit', label: 'Audit Log', icon: 'fa-solid fa-clipboard-list', accent: 'from-[#042417] to-[#8f661c]' }
  ];

  let _launcherClockTimer = null;

  function updateLauncherClock() {
    const el = document.getElementById('launcher-live-clock');
    if (!el) return;
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    el.textContent = `${dateStr} • ${timeStr} WIB`;
  }

  function getLauncherBadge(id) {
    const db = window.AdmisiStore.getDB();
    const today = new Date().toISOString().slice(0, 10);
    if (id === 'keuangan') {
      const n = (db.kegiatan_rab || []).filter((k) => k.status_approval === 'Menunggu Persetujuan').length;
      return n > 0 ? { count: n, cls: 'bg-amber-500 text-white' } : null;
    }
    if (id === 'persuratan') {
      const n = (db.surat_masuk || []).filter((s) => s.disposisi_status !== 'Selesai').length;
      return n > 0 ? { count: n, cls: 'bg-rose-500 text-white' } : null;
    }
    if (id === 'pengunjung') {
      const n = (db.pengunjung_admisi || []).filter((v) => v.status_prospek === 'Perlu Follow-up').length;
      return n > 0 ? { count: n, cls: 'bg-indigo-600 text-white' } : null;
    }
    if (id === 'duta') {
      const n = (db.duta_absensi || []).filter((a) => a.tanggal === today && a.status === 'Hadir').length;
      return n > 0 ? { count: `${n} Hadir`, cls: 'bg-emerald-600 text-white' } : null;
    }
    if (id === 'kalender') {
      const n = (db.jadwal_sosialisasi || []).filter((j) => j.tanggal === today).length +
        (db.kegiatan_rab || []).filter((k) => (k.tanggal_mulai || k.tanggal) === today).length;
      return n > 0 ? { count: n, cls: 'bg-[#B8862D] text-white' } : null;
    }
    return null;
  }

  function getTodayAgendaBanner() {
    const db = window.AdmisiStore.getDB();
    const today = new Date().toISOString().slice(0, 10);
    const { escapeHtml } = window.AdmisiUtils;
    const agendas = [];
    (db.jadwal_sosialisasi || []).filter((j) => j.tanggal === today).forEach((j) => {
      agendas.push({ text: `Sosialisasi: ${j.judul || j.sekolah || 'Kegiatan'}`, route: 'persuratan' });
    });
    (db.kegiatan_rab || []).filter((k) => (k.tanggal_mulai || k.tanggal) === today).forEach((k) => {
      agendas.push({ text: `RKKL: ${k.nama_kegiatan || 'Kegiatan'}`, route: 'keuangan' });
    });

    if (agendas.length > 0) {
      const first = agendas[0];
      const extra = agendas.length > 1 ? ` (+${agendas.length - 1} lainnya)` : '';
      return `
        <div class="max-w-2xl mx-auto px-3.5 py-2 rounded-2xl bg-amber-50/90 backdrop-blur-md border border-amber-300/80 text-amber-950 text-[11px] sm:text-xs flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2 min-w-0">
            <i class="fa-solid fa-calendar-day text-amber-600 shrink-0"></i>
            <span class="font-bold truncate">Agenda Hari Ini: ${escapeHtml(first.text)}${extra}</span>
          </div>
          <button type="button" onclick="AdmisiApp.navigate('${isRouteAllowed(first.route) ? first.route : 'duta'}')" class="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold shrink-0 cursor-pointer">Lihat</button>
        </div>
      `;
    }

    const pendingDisp = (db.surat_masuk || []).filter((s) => s.disposisi_status !== 'Selesai').length;
    if (pendingDisp > 0 && isRouteAllowed('persuratan')) {
      return `
        <div class="max-w-2xl mx-auto px-3.5 py-2 rounded-2xl bg-white/85 backdrop-blur-md border border-white/60 text-slate-800 text-[11px] sm:text-xs flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2 min-w-0">
            <i class="fa-solid fa-envelope-open-text text-[#00873E] shrink-0"></i>
            <span class="font-semibold truncate">Info Hari Ini: Ada <strong>${pendingDisp}</strong> surat masuk menunggu disposisi/tindak lanjut.</span>
          </div>
          <button type="button" onclick="AdmisiApp.navigate('persuratan')" class="px-2.5 py-1 rounded-lg bg-[#065232] hover:bg-[#042417] text-white text-[10px] font-bold shrink-0 cursor-pointer">Buka</button>
        </div>
      `;
    }
    return '';
  }

  function filterLauncherModules(query = '') {
    const q = String(query || '').trim().toLowerCase();
    document.querySelectorAll('#launcher-grid .launcher-card').forEach((card) => {
      const label = (card.getAttribute('data-label') || '').toLowerCase();
      card.classList.toggle('hidden', Boolean(q) && !label.includes(q));
    });
  }

  function renderLauncherScreen() {
    const main = document.getElementById('main-content');
    if (!main) return;
    const isDuta = Boolean(window.AdmisiStore.getDutaSessionId());
    const session = window.AdmisiStore.getSession();
    const { escapeHtml } = window.AdmisiUtils;

    let items = LAUNCHER_MODULES.filter((m) => isRouteAllowed(m.id));
    if (isDuta) {
      items = [...items.filter((m) => m.id === 'duta'), ...items.filter((m) => m.id !== 'duta')];
    }

    main.innerHTML = `
      <div class="max-w-6xl mx-auto space-y-4 sm:space-y-6 py-1 sm:py-3">
        <!-- Centered Brand Hero Header -->
        <div class="text-center space-y-2">
          <div class="w-14 h-14 sm:w-20 sm:h-20 mx-auto rounded-2xl bg-white/90 backdrop-blur-md border border-[#B8862D]/50 p-2 sm:p-2.5 shadow-lg flex items-center justify-center">
            <img src="assets/img/logo-admisi.png" alt="Logo Admisi" class="w-full h-full object-contain" />
          </div>
          <div>
            <h2 class="text-lg sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">Admisi Superapps</h2>
          </div>
          <div class="flex flex-col items-center gap-1.5">
            <div class="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white/60 text-[11px] sm:text-xs font-bold text-emerald-900 shadow-sm max-w-full truncate">
              <span class="truncate">Selamat Datang, ${escapeHtml(session?.name || 'Pengguna')}</span>
            </div>
            <div id="launcher-live-clock" class="text-[11px] sm:text-xs font-semibold text-emerald-100 drop-shadow-xs"></div>
          </div>
        </div>

        ${getTodayAgendaBanner()}

        <!-- Quick Search -->
        <div class="max-w-md mx-auto">
          <div class="relative">
            <i class="fa-solid fa-magnifying-glass text-slate-400 text-xs absolute left-3.5 top-1/2 -translate-y-1/2"></i>
            <input type="search" oninput="AdmisiApp.filterLauncherModules(this.value)" placeholder="Cari modul layanan (mis. PMB, Surat, Duta)..." class="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white/85 focus:bg-white backdrop-blur-md border border-white/60 text-xs font-medium text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        <div id="launcher-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          ${items.map((m) => {
            const badge = getLauncherBadge(m.id);
            return `
              <button type="button" data-label="${escapeHtml(m.label)}" onclick="AdmisiApp.navigate('${m.id}')" class="launcher-card relative group bg-white/85 hover:bg-white/95 active:scale-[0.98] backdrop-blur-md rounded-2xl border border-white/60 p-3.5 sm:p-5 flex flex-col items-center justify-center text-center gap-2.5 sm:gap-3.5 shadow-md hover:shadow-xl hover:border-emerald-400 hover:-translate-y-0.5 transition-all cursor-pointer min-h-[122px] sm:min-h-[152px]">
                ${badge ? `<span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs ${badge.cls}">${escapeHtml(String(badge.count))}</span>` : ''}
                <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#065232]/12 via-[#00873E]/15 to-[#B8862D]/25 border border-[#B8862D]/35 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                  <i class="${m.icon} text-xl sm:text-2xl bg-gradient-to-br ${m.accent} bg-clip-text text-transparent"></i>
                </div>
                <span class="text-[11px] sm:text-xs font-extrabold text-slate-800 group-hover:text-[#065232] leading-snug">${escapeHtml(m.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    updateLauncherClock();
    if (!_launcherClockTimer) {
      _launcherClockTimer = setInterval(updateLauncherClock, 1000);
    }
  }

  function isRouteAllowed(route) {
    if (window.AdmisiStore.getDutaSessionId()) return DUTA_ALLOWED_ROUTES.includes(route);
    if (window.AdmisiStore.isSuperAdmin()) return true;
    return ADMIN_ALLOWED_ROUTES.includes(route);
  }

  function navigate(route, pushHistory = true) {
    if (!ROUTE_META[route]) route = 'launcher';
    if (!isRouteAllowed(route)) {
      route = 'launcher';
    }
    currentRoute = route;

    const targetPath = ROUTE_PATHS[route] || '/';
    if (!isGuestbookMode() && !isSurveyMode() && !isKunjunganPortalMode() && window.location.pathname !== targetPath) {
      if (pushHistory) {
        window.history.pushState({ route }, '', targetPath);
      } else {
        window.history.replaceState({ route }, '', targetPath);
      }
    }

    // Update header titles & back-to-launcher button
    document.getElementById('page-title').textContent = ROUTE_META[route].title;
    document.getElementById('page-subtitle').textContent = ROUTE_META[route].subtitle;
    document.getElementById('print-subtitle').textContent = ROUTE_META[route].title + ' — ' + ROUTE_META[route].subtitle;

    const backBtn = document.getElementById('btn-back-launcher');
    if (backBtn) {
      if (route === 'launcher') {
        backBtn.classList.add('hidden');
        backBtn.classList.remove('inline-flex');
      } else {
        backBtn.classList.remove('hidden');
        backBtn.classList.add('inline-flex');
      }
    }

    // Update active nav state & show only Beranda + active module in sidebar
    updateSidebarVisibility();
    document.querySelectorAll('.nav-item').forEach((btn) => {
      if (btn.dataset.nav === route) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    document.querySelectorAll('.mnav-item').forEach((btn) => {
      if (btn.dataset.mnav === route) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Close mobile sidebar if open
    toggleMobileSidebar(false);

    // Render active module (with automatic on-demand script load fallback if HTML was cached)
    if (route === 'launcher') {
      renderLauncherScreen();
      return;
    }
    const mod = window.AdmisiModules[route];
    if (mod && typeof mod.render === 'function') {
      try {
        mod.render();
      } catch (err) {
        const mainEl = document.getElementById('main-content');
        if (mainEl) {
          mainEl.innerHTML = `<div class="p-6 bg-white rounded-2xl border border-rose-200 text-rose-700 text-xs font-bold">Gagal merender modul: ${window.AdmisiUtils.escapeHtml(err.message || String(err))}</div>`;
        }
      }
      return;
    }
    const main = document.getElementById('main-content');
    if (main) {
      main.innerHTML = '<div class="py-16 text-center text-xs text-slate-500"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Memuat modul...</div>';
    }
    const script = document.createElement('script');
    script.src = `/assets/js/modules/${route}.js?v=${Date.now()}`;
    script.onload = () => {
      const loadedMod = window.AdmisiModules[route];
      if (loadedMod && typeof loadedMod.render === 'function' && currentRoute === route) {
        loadedMod.render();
      }
    };
    script.onerror = () => {
      if (main && currentRoute === route) {
        main.innerHTML = '<div class="p-6 bg-white rounded-2xl border border-rose-200 text-rose-700 text-xs font-bold text-center">Gagal memuat modul. Silakan tekan Ctrl+Shift+R untuk menyegarkan aplikasi.</div>';
      }
    };
    document.body.appendChild(script);
  }

  function isGuestbookMode() {
    return new URLSearchParams(window.location.search).get('mode') === 'buku-tamu';
  }

  function isSurveyMode() {
    return new URLSearchParams(window.location.search).get('mode') === 'survey-layanan';
  }

  function isKunjunganPortalMode() {
    return new URLSearchParams(window.location.search).get('mode') === 'kunjungan-sekolah';
  }

  function renderKunjunganPortalScreen() {
    const el = document.getElementById('guestbook-screen');
    if (!el) return;
    const today = new Date().toISOString().slice(0, 10);
    el.innerHTML = `
      <div class="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-900/15 overflow-hidden">
        <div class="bg-gradient-to-r from-[#042417] via-[#065232] to-[#8f661c] p-6 text-white text-center">
          <img src="assets/img/logo-admisi.png" alt="Logo Admisi" class="w-16 h-16 mx-auto rounded-2xl bg-white p-1.5 shadow-md object-contain mb-3" />
          <h1 class="text-lg font-extrabold tracking-tight">Permohonan Kunjungan Sekolah (Edu-Visit)</h1>
          <p class="text-xs text-emerald-100 mt-1">Pusat Admisi dan Promosi &bull; UIN Siber Syekh Nurjati Cirebon</p>
        </div>
        <form id="kunjungan-portal-form" onsubmit="AdmisiApp.submitKunjunganPortal(event)" class="p-6 space-y-3.5 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Sekolah / Madrasah *</label>
            <input name="nama_sekolah" required placeholder="Contoh: MAN 2 Kota Cirebon" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Kota / Kabupaten *</label>
              <input name="kota" required placeholder="Contoh: Kota Cirebon" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">PIC / Guru Pendamping *</label>
              <input name="pic_sekolah" required placeholder="Nama Guru / Kepala Sekolah" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nomor WhatsApp PIC *</label>
              <input name="no_wa_pic" required placeholder="0812xxxxxxxx" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Perkiraan Jumlah Peserta *</label>
              <input type="number" min="1" name="jumlah_peserta" required value="50" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Rencana Tanggal Kunjungan *</label>
              <input type="date" name="tanggal" required value="${today}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Jam Kedatangan</label>
              <input type="time" name="jam" value="09:00" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Keperluan / Materi yang Diharapkan</label>
            <textarea name="keperluan" rows="2" placeholder="Contoh: Sosialisasi PMB, Campus Tour Gedung Siber, & Pengenalan Prodi" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"></textarea>
          </div>
          <button type="submit" class="w-full py-3 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold text-sm shadow-md transition cursor-pointer">
            <i class="fa-solid fa-paper-plane mr-1.5"></i>Kirim Permohonan Kunjungan
          </button>
        </form>
        <div id="kunjungan-portal-success" class="hidden p-8 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl">
            <i class="fa-solid fa-circle-check"></i>
          </div>
          <h2 class="text-base font-extrabold text-slate-900">Permohonan Kunjungan Diterima!</h2>
          <p class="text-xs text-slate-600">Data pengajuan Anda sudah masuk ke antrean Pusat Admisi dan Promosi UINSSC. Tim kami akan segera menghubungi via WhatsApp untuk konfirmasi jadwal.</p>
          <button type="button" onclick="AdmisiApp.resetKunjunganPortal()" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">Ajukan Jadwal Lain</button>
        </div>
      </div>
    `;
  }

  function submitKunjunganPortal(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.addItem('kunjungan_sekolah', {
      nama_sekolah: String(fd.get('nama_sekolah') || '').trim(),
      kota: String(fd.get('kota') || '').trim(),
      pic_sekolah: String(fd.get('pic_sekolah') || '').trim(),
      no_wa_pic: String(fd.get('no_wa_pic') || '').trim(),
      jumlah_peserta: Number(fd.get('jumlah_peserta') || 0),
      tanggal: String(fd.get('tanggal') || ''),
      jam: String(fd.get('jam') || '09:00'),
      ruangan: 'Menunggu Konfirmasi',
      duta_pendamping: '-',
      keperluan: String(fd.get('keperluan') || 'Pengajuan Online via Portal Publik'),
      status: 'Menunggu Konfirmasi'
    });
    window.AdmisiStore.addNotification({
      title: 'Pengajuan Kunjungan Baru (Portal Publik)',
      desc: `${fd.get('nama_sekolah')} mengajukan kunjungan tgl ${fd.get('tanggal')}`,
      target: 'kunjungan',
      time: 'Baru saja'
    });
    document.getElementById('kunjungan-portal-form')?.classList.add('hidden');
    document.getElementById('kunjungan-portal-success')?.classList.remove('hidden');
  }

  function resetKunjunganPortal() {
    const form = document.getElementById('kunjungan-portal-form');
    if (form) {
      form.reset();
      form.classList.remove('hidden');
    }
    document.getElementById('kunjungan-portal-success')?.classList.add('hidden');
  }

  function renderGuestbookScreen() {
    const guestEl = document.getElementById('guestbook-screen');
    if (!guestEl) return;
    const today = new Date().toISOString().slice(0, 10);
    guestEl.innerHTML = `
      <div class="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-900/15 overflow-hidden">
        <div class="bg-gradient-to-r from-[#042417] via-[#065232] to-[#8f661c] p-6 text-white text-center">
          <img src="assets/img/logo-admisi.png" alt="Logo Admisi" class="w-16 h-16 mx-auto rounded-2xl bg-white p-1.5 shadow-md object-contain mb-3" />
          <h1 class="text-lg font-extrabold tracking-tight">Buku Tamu Layanan Admisi</h1>
          <p class="text-xs text-emerald-100 mt-1">Pusat Admisi dan Promosi &bull; UIN Siber Syekh Nurjati Cirebon</p>
        </div>
        <form id="guestbook-form" onsubmit="AdmisiApp.submitGuestbook(event)" class="p-6 space-y-3.5 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
            <input name="nama_lengkap" required placeholder="Contoh: Ahmad Fauzan" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Asal Sekolah / Instansi *</label>
              <input name="asal_sekolah" required placeholder="Contoh: SMAN 1 Cirebon" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Kota / Kabupaten</label>
              <input name="kota" placeholder="Contoh: Cirebon" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nomor WhatsApp *</label>
              <input name="nomor_wa" required placeholder="08xxxxxxxxxx" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tanggal Kunjungan</label>
              <input name="tanggal_kunjungan" type="date" value="${today}" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Keperluan Kunjungan *</label>
            <input name="keperluan" required placeholder="Contoh: Konsultasi Jalur PMB / Info UKT / Beasiswa" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Mengetahui Info Dari</label>
            <select name="sumber_informasi" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600">
              <option value="Instagram">Instagram</option>
              <option value="TikTok">TikTok</option>
              <option value="Website Resmi">Website Resmi</option>
              <option value="Sosialisasi Sekolah">Sosialisasi Sekolah</option>
              <option value="Teman / Guru BK">Teman / Guru BK</option>
              <option value="Datang Langsung">Datang Langsung</option>
            </select>
          </div>
          <input type="hidden" name="status_prospek" value="Baru Konsultasi" />
          <button type="submit" class="w-full py-3 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold text-xs shadow-md transition cursor-pointer">
            <i class="fa-solid fa-paper-plane mr-1.5"></i>Kirim Data Buku Tamu
          </button>
        </form>
        <div id="guestbook-success" class="hidden p-8 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl">
            <i class="fa-solid fa-circle-check"></i>
          </div>
          <h2 class="text-base font-extrabold text-slate-900">Terima Kasih! Data Tercatat</h2>
          <p class="text-xs text-slate-500">Data kunjungan Anda sudah masuk ke sistem Layanan Pusat Admisi &amp; Promosi UINSSC.</p>
          <button type="button" onclick="AdmisiApp.resetGuestbook()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
            Isi Buku Tamu Lagi
          </button>
        </div>
      </div>
    `;
  }

  function submitGuestbook(e) {
    e.preventDefault();
    try {
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      window.AdmisiStore.addPengunjung({
        kategori: 'Calon Mahasiswa',
        petugas_pic: 'Buku Tamu QR',
        catatan_konsultasi: '',
        ...data
      });
      document.getElementById('guestbook-form')?.classList.add('hidden');
      document.getElementById('guestbook-success')?.classList.remove('hidden');
    } catch (err) {
      toast('Gagal mengirim buku tamu: ' + (err.message || err), 'error');
    }
  }

  function resetGuestbook() {
    const form = document.getElementById('guestbook-form');
    if (form) {
      form.reset();
      form.classList.remove('hidden');
    }
    document.getElementById('guestbook-success')?.classList.add('hidden');
  }

  function renderSurveyScreen() {
    const el = document.getElementById('survey-screen');
    if (!el) return;
    const renderStars = (field, defaultVal = 5) => `
      <input type="hidden" id="survey-val-${field}" name="${field}" value="${defaultVal}" />
      <div class="flex items-center gap-2 mt-1.5" id="survey-stars-${field}">
        ${[1, 2, 3, 4, 5].map((n) => `
          <button type="button" onclick="AdmisiApp.setSurveyStar('${field}', ${n})" data-star="${n}" class="w-10 h-10 rounded-xl border border-amber-300 bg-amber-50 text-amber-500 text-lg flex items-center justify-center transition cursor-pointer hover:scale-105">
            <i class="fa-solid fa-star"></i>
          </button>
        `).join('')}
        <span id="survey-label-${field}" class="ml-1 text-[11px] font-bold text-emerald-700">Sangat Puas (5/5)</span>
      </div>
    `;
    el.innerHTML = `
      <div class="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-900/15 overflow-hidden">
        <div class="bg-gradient-to-r from-[#042417] via-[#065232] to-[#8f661c] p-6 text-white text-center">
          <img src="assets/img/logo-admisi.png" alt="Logo Admisi" class="w-16 h-16 mx-auto rounded-2xl bg-white p-1.5 shadow-md object-contain mb-3" />
          <h1 class="text-lg font-extrabold tracking-tight">Survey Kepuasan Layanan Admisi</h1>
          <p class="text-xs text-emerald-100 mt-1">Pusat Admisi dan Promosi &bull; UIN Siber Syekh Nurjati Cirebon</p>
        </div>
        <form id="survey-form" onsubmit="AdmisiApp.submitSurvey(event)" class="p-6 space-y-4 text-xs">
          <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 text-[11px] leading-relaxed">
            Terima kasih telah berkunjung. Mohon luangkan waktu sejenak sebelum pulang untuk menilai pelayanan petugas kami &amp; kemudahan informasi PMB.
          </div>
          <div>
            <label class="block font-bold text-slate-800">1. Kepuasan Terhadap Layanan Petugas / Admin Admisi *</label>
            ${renderStars('layanan_petugas', 5)}
          </div>
          <div>
            <label class="block font-bold text-slate-800">2. Kemudahan Mengakses Informasi PMB *</label>
            ${renderStars('kemudahan_info_pmb', 5)}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nama Anda (Opsional)</label>
              <input name="nama_responden" placeholder="Contoh: Ahmad / Anonim" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Petugas yang Melayani (Opsional)</label>
              <input name="petugas_layanan" placeholder="Nama petugas / Duta" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Saran, Kesan &amp; Masukan (Opsional)</label>
            <textarea name="saran" rows="3" placeholder="Tuliskan masukan agar layanan kami semakin baik..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"></textarea>
          </div>
          <button type="submit" class="w-full py-3 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold text-xs shadow-md transition cursor-pointer">
            <i class="fa-solid fa-paper-plane mr-1.5"></i>Kirim Penilaian Survey
          </button>
        </form>
        <div id="survey-success" class="hidden p-8 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl">
            <i class="fa-solid fa-heart"></i>
          </div>
          <h2 class="text-base font-extrabold text-slate-900">Terima Kasih Atas Penilaian Anda!</h2>
          <p class="text-xs text-slate-500">Masukan Anda membantu Pusat Admisi &amp; Promosi UINSSC memberikan pelayanan yang lebih baik.</p>
          <button type="button" onclick="AdmisiApp.resetSurvey()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
            Isi Survey Lagi
          </button>
        </div>
      </div>
    `;
  }

  function setSurveyStar(field, val) {
    const input = document.getElementById(`survey-val-${field}`);
    if (input) input.value = String(val);
    const wrap = document.getElementById(`survey-stars-${field}`);
    if (wrap) {
      wrap.querySelectorAll('button[data-star]').forEach((btn) => {
        const star = Number(btn.getAttribute('data-star'));
        if (star <= val) {
          btn.className = 'w-10 h-10 rounded-xl border border-amber-300 bg-amber-50 text-amber-500 text-lg flex items-center justify-center transition cursor-pointer hover:scale-105';
        } else {
          btn.className = 'w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-300 text-lg flex items-center justify-center transition cursor-pointer hover:scale-105';
        }
      });
    }
    const lbl = document.getElementById(`survey-label-${field}`);
    const labels = {
      1: 'Kurang Sekali (1/5)',
      2: 'Kurang (2/5)',
      3: 'Cukup (3/5)',
      4: 'Puas (4/5)',
      5: 'Sangat Puas (5/5)'
    };
    if (lbl) lbl.textContent = labels[val] || `${val}/5`;
  }

  function submitSurvey(e) {
    e.preventDefault();
    try {
      const fd = new FormData(e.target);
      window.AdmisiStore.addSurveyKepuasan(Object.fromEntries(fd.entries()));
      document.getElementById('survey-form')?.classList.add('hidden');
      document.getElementById('survey-success')?.classList.remove('hidden');
    } catch (err) {
      toast('Gagal mengirim survey: ' + (err.message || err), 'error');
    }
  }

  function resetSurvey() {
    const form = document.getElementById('survey-form');
    if (form) {
      form.reset();
      form.classList.remove('hidden');
      setSurveyStar('layanan_petugas', 5);
      setSurveyStar('kemudahan_info_pmb', 5);
    }
    document.getElementById('survey-success')?.classList.add('hidden');
  }

  function checkAuthAndRender() {
    const guestScreen = document.getElementById('guestbook-screen');
    const surveyScreen = document.getElementById('survey-screen');
    const session = window.AdmisiStore.getSession();
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');

    if (isKunjunganPortalMode()) {
      if (guestScreen) {
        guestScreen.classList.remove('hidden');
        renderKunjunganPortalScreen();
      }
      if (surveyScreen) surveyScreen.classList.add('hidden');
      loginScreen.classList.add('hidden');
      appShell.classList.add('hidden');
      appShell.classList.remove('flex');
      return;
    }

    if (isGuestbookMode()) {
      if (guestScreen) {
        guestScreen.classList.remove('hidden');
        renderGuestbookScreen();
      }
      if (surveyScreen) surveyScreen.classList.add('hidden');
      loginScreen.classList.add('hidden');
      appShell.classList.add('hidden');
      appShell.classList.remove('flex');
      return;
    }

    if (isSurveyMode()) {
      if (surveyScreen) {
        surveyScreen.classList.remove('hidden');
        renderSurveyScreen();
      }
      if (guestScreen) guestScreen.classList.add('hidden');
      loginScreen.classList.add('hidden');
      appShell.classList.add('hidden');
      appShell.classList.remove('flex');
      return;
    }

    if (guestScreen) guestScreen.classList.add('hidden');
    if (surveyScreen) surveyScreen.classList.add('hidden');

    if (!session) {
      loginScreen.classList.remove('hidden');
      appShell.classList.add('hidden');
      appShell.classList.remove('flex');
      selectLoginPortal(selectedPortal);
      return;
    }

    loginScreen.classList.add('hidden');
    appShell.classList.remove('hidden');
    appShell.classList.add('flex');
    refreshAll();
  }

  function selectLoginPortal(portal) {
    selectedPortal = portal === 'superadmin' ? 'superadmin' : 'admin';
    const tabAdmin = document.getElementById('tab-portal-admin');
    const tabSuper = document.getElementById('tab-portal-superadmin');
    const banner = document.getElementById('login-portal-banner');
    const btn = document.getElementById('login-submit-btn');
    const errEl = document.getElementById('login-error');

    if (errEl) errEl.classList.add('hidden');

    if (selectedPortal === 'superadmin') {
      tabSuper.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer bg-[#042417]/80 text-[#f3d48b] shadow-sm backdrop-blur-xs';
      tabAdmin.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer text-slate-700 hover:text-slate-900 bg-white/30 hover:bg-white/50';
      banner.className = 'mt-3 p-3 rounded-xl border border-[#B8862D]/40 bg-[#fdf9ef]/75 text-[#5c410d] text-xs flex items-start gap-2.5 backdrop-blur-xs';
      banner.innerHTML = `<i class="fa-solid fa-user-shield text-[#B8862D] mt-0.5"></i><div><strong>Portal Login Admin:</strong> Akses penuh untuk mengelola RKKL, edit/hapus data, approval RAB, disposisi, dan pengaturan unit.</div>`;
      btn.className = 'w-full py-2.5 rounded-xl bg-gradient-to-r from-[#042417]/85 via-[#00873E]/85 to-[#B8862D]/85 hover:opacity-95 text-white text-xs font-bold shadow-md transition cursor-pointer backdrop-blur-xs';
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket mr-1.5"></i>Masuk sebagai Admin';
    } else {
      tabAdmin.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer bg-[#00873E]/80 text-white shadow-sm backdrop-blur-xs';
      tabSuper.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer text-slate-700 hover:text-slate-900 bg-white/30 hover:bg-white/50';
      banner.className = 'mt-3 p-3 rounded-xl border border-emerald-200/80 bg-emerald-50/75 text-emerald-950 text-xs flex items-start gap-2.5 backdrop-blur-xs';
      banner.innerHTML = `<i class="fa-solid fa-crown text-[#00873E] mt-0.5"></i><div><strong>Portal Login Duta:</strong> Khusus Duta Kampus &amp; penginput data (absensi, laporan harian, dan upload data baru).</div>`;
      btn.className = 'w-full py-2.5 rounded-xl bg-[#00873E]/85 hover:bg-[#00873E]/95 text-white text-xs font-bold shadow-md transition cursor-pointer backdrop-blur-xs';
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket mr-1.5"></i>Masuk sebagai Duta';
    }
  }

  function fillDemoCredentials() {
    const u = document.getElementById('login-username');
    const p = document.getElementById('login-password');
    if (selectedPortal === 'superadmin') {
      if (u) u.value = 'superadmin';
      if (p) p.value = 'superadmin123';
    } else {
      if (u) u.value = 'admin';
      if (p) p.value = 'admin123';
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await window.AdmisiStore.login(selectedPortal, fd.get('username'), fd.get('password'));
    const errEl = document.getElementById('login-error');

    if (!res.ok) {
      if (errEl) {
        errEl.textContent = res.message;
        errEl.classList.remove('hidden');
      }
      return;
    }

    if (errEl) errEl.classList.add('hidden');
    e.target.reset();
    currentRoute = 'launcher';
    toast(`Selamat datang, ${res.session.name}!`, 'success');
    checkAuthAndRender();
  }

  function logout() {
    window.AdmisiStore.logout();
    currentRoute = 'launcher';
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
    toast('Anda telah keluar dari sistem.', 'info');
    checkAuthAndRender();
  }

  window.addEventListener('popstate', () => {
    if (isGuestbookMode() || isSurveyMode() || !window.AdmisiStore.getSession()) return;
    const r = getRouteFromPath(window.location.pathname);
    navigate(r, false);
  });

  function refreshAll() {
    updateSidebarVisibility();
    updateSidebarBadges();
    updateRoleUI();
    renderNotifications();
    if (!isRouteAllowed(currentRoute)) {
      currentRoute = window.AdmisiStore.getDutaSessionId() ? 'duta' : 'persuratan';
    }
    navigate(currentRoute);
  }

  function updateSidebarVisibility() {
    const isLauncher = currentRoute === 'launcher';
    const sidebar = document.getElementById('sidebar');
    const mobileNav = document.getElementById('mobile-bottom-nav');
    const mobileMenuBtn = document.querySelector('button[onclick="AdmisiApp.toggleMobileSidebar(true)"]');
    const workspace = document.getElementById('main-workspace');
    const mainContent = document.getElementById('main-content');
    const footer = workspace?.querySelector('footer');

    if (workspace) {
      if (isLauncher) {
        workspace.style.backgroundImage = "linear-gradient(135deg, rgba(3, 29, 19, 0.58), rgba(6, 51, 33, 0.42), rgba(15, 23, 42, 0.55)), url('assets/img/gedung-siber.jpg')";
        workspace.style.backgroundSize = 'cover';
        workspace.style.backgroundPosition = 'center';
        workspace.style.backgroundAttachment = window.innerWidth >= 1024 ? 'fixed' : 'scroll';
      } else {
        workspace.style.backgroundImage = '';
        workspace.style.backgroundSize = '';
        workspace.style.backgroundPosition = '';
        workspace.style.backgroundAttachment = '';
      }
    }
    if (mainContent) {
      mainContent.classList.toggle('pb-6', isLauncher);
      mainContent.classList.toggle('pb-24', !isLauncher);
    }
    if (footer) {
      footer.classList.toggle('bg-white/80', isLauncher);
      footer.classList.toggle('backdrop-blur-md', isLauncher);
      footer.classList.toggle('bg-white', !isLauncher);
      footer.classList.toggle('pb-4', isLauncher);
      footer.classList.toggle('pb-24', !isLauncher);
    }

    if (sidebar) {
      sidebar.classList.toggle('hidden', isLauncher);
      sidebar.classList.toggle('lg:hidden', isLauncher);
    }
    if (mobileNav) {
      mobileNav.classList.toggle('hidden', isLauncher);
    }
    if (mobileMenuBtn) {
      mobileMenuBtn.classList.toggle('hidden', isLauncher);
    }

    document.querySelectorAll('.nav-item').forEach((btn) => {
      const nav = btn.dataset.nav;
      const show = nav === 'launcher' || (!isLauncher && nav === currentRoute && isRouteAllowed(nav));
      btn.classList.toggle('hidden', !show);
    });
    document.querySelectorAll('.mnav-item').forEach((btn) => {
      const nav = btn.dataset.mnav;
      btn.classList.toggle('hidden', !isRouteAllowed(nav));
    });
    const sysHeader = document.getElementById('sidebar-sys-header');
    if (sysHeader) sysHeader.classList.add('hidden');
  }

  function updateSidebarBadges() {
    const db = window.AdmisiStore.getDB();
    const pendingRab = db.kegiatan_rab.filter((k) => k.status_approval === 'Menunggu Persetujuan').length;
    const pendingDisp = db.surat_masuk.filter((s) => s.disposisi_status !== 'Selesai').length;

    const rabBadge = document.getElementById('badge-pending-rab');
    const dispBadge = document.getElementById('badge-pending-disposisi');

    if (rabBadge) {
      rabBadge.textContent = pendingRab;
      rabBadge.classList.toggle('hidden', pendingRab === 0);
    }
    if (dispBadge) {
      dispBadge.textContent = pendingDisp;
      dispBadge.classList.toggle('hidden', pendingDisp === 0);
    }
  }

  function setRole(role) {
    window.AdmisiStore.setRole(role);
    toast(`Peran aktif beralih ke ${role}.`, 'info');
    refreshAll();
  }

  function updateRoleUI() {
    const session = window.AdmisiStore.getSession();
    const prof = window.AdmisiStore.getOwnProfile ? window.AdmisiStore.getOwnProfile() : null;
    const role = window.AdmisiStore.getRole();
    const cfg = window.AdmisiStore.getRoleConfig();

    const headerName = document.getElementById('header-user-name');
    const headerRole = document.getElementById('header-user-role');
    const headerIcon = document.getElementById('header-role-icon');
    const headerAvatar = document.getElementById('header-user-avatar');
    const resetBtn = document.getElementById('btn-reset-sim');

    const displayName = prof ? prof.displayName : (session ? session.name : cfg.label);
    const displayRole = (prof && prof.isDuta) ? 'Duta Kampus' : cfg.label;
    const avatarData = prof ? prof.avatar_data : (session && session.avatar_data ? session.avatar_data : '');

    if (headerName) headerName.textContent = displayName;
    if (headerRole) {
      headerRole.textContent = displayRole;
      headerRole.className = role === 'Super Admin'
        ? 'ml-1 sm:ml-1.5 px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-bold hidden sm:inline'
        : 'ml-1 sm:ml-1.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold hidden sm:inline';
    }
    if (headerAvatar && headerIcon) {
      if (avatarData) {
        headerAvatar.src = avatarData;
        headerAvatar.classList.remove('hidden');
        headerIcon.classList.add('hidden');
      } else {
        headerAvatar.classList.add('hidden');
        headerIcon.classList.remove('hidden');
        headerIcon.className = `fa-solid ${cfg.icon} ${role === 'Super Admin' ? 'text-indigo-600' : 'text-emerald-600'} text-xs`;
      }
    }
    if (resetBtn) {
      resetBtn.classList.toggle('hidden', !cfg.canReset);
    }

    const nameEl = document.getElementById('sidebar-role-name');
    const avatarEl = document.getElementById('sidebar-role-avatar');
    const printRole = document.getElementById('print-role');
    const printDate = document.getElementById('print-date');

    if (nameEl) nameEl.textContent = displayName;
    if (avatarEl) {
      if (avatarData) {
        avatarEl.className = 'w-8 h-8 rounded-lg overflow-hidden border border-white/25 shrink-0';
        avatarEl.innerHTML = `<img src="${avatarData}" alt="Avatar" class="w-full h-full object-cover" />`;
      } else {
        avatarEl.className = `w-8 h-8 rounded-lg ${cfg.color} flex items-center justify-center font-bold text-xs shrink-0`;
        avatarEl.innerHTML = `<i class="fa-solid ${cfg.icon}"></i>`;
      }
    }
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    if (printRole) printRole.textContent = `Unit: ${unit.nama_unit || 'Pusat Admisi dan Promosi'} | Dicetak oleh: ${displayName}`;
    if (printDate) printDate.textContent = `Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}`;
  }

  let pendingAvatarData = undefined;

  function openMyProfileModal() {
    const prof = window.AdmisiStore.getOwnProfile();
    if (!prof) return;
    pendingAvatarData = undefined;
    const { escapeHtml } = window.AdmisiUtils;
    const body = `
      <form onsubmit="AdmisiApp.submitMyProfile(event)" class="space-y-4 text-xs">
        <div class="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div id="my-profile-avatar-box" class="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
            ${prof.avatar_data
              ? `<img src="${prof.avatar_data}" class="w-full h-full object-cover" />`
              : `<i class="fa-solid fa-user text-2xl"></i>`}
          </div>
          <div class="space-y-1.5 min-w-0">
            <div class="font-extrabold text-slate-900 truncate">${escapeHtml(prof.displayName)}</div>
            <div class="text-[11px] text-slate-500">Username: <code>${escapeHtml(prof.username)}</code> &bull; ${escapeHtml(prof.role)}</div>
            <div class="flex flex-wrap gap-2">
              <label class="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
                <i class="fa-solid fa-camera mr-1"></i>Upload Foto Profil
                <input type="file" accept="image/*" onchange="AdmisiApp.previewProfileAvatar(event)" class="hidden" />
              </label>
              ${prof.avatar_data ? `
                <button type="button" onclick="AdmisiApp.clearProfileAvatar()" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer">Hapus Foto</button>
              ` : ''}
            </div>
          </div>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 mb-1">Nama Pengguna *</label>
          <input name="name" value="${escapeHtml(prof.name)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>

        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
          <div class="text-[11px] font-bold text-slate-700">Ganti Password (Opsional — isi jika ingin mengubah password)</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Password Lama</label>
              <input name="old_password" type="password" placeholder="Password saat ini..." class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Password Baru</label>
              <input name="new_password" type="password" placeholder="Minimal 4 karakter..." class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
            <i class="fa-solid fa-floppy-disk mr-1.5"></i>Simpan Profil
          </button>
        </div>
      </form>
    `;
    openModal('Profil Akun & Pengaturan Keamanan', body);
  }

  function previewProfileAvatar(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 200, 200);
        pendingAvatarData = canvas.toDataURL('image/jpeg', 0.8);
        const box = document.getElementById('my-profile-avatar-box');
        if (box) box.innerHTML = `<img src="${pendingAvatarData}" class="w-full h-full object-cover" />`;
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }

  function clearProfileAvatar() {
    pendingAvatarData = '';
    const box = document.getElementById('my-profile-avatar-box');
    if (box) box.innerHTML = '<i class="fa-solid fa-user text-2xl"></i>';
  }

  async function submitMyProfile(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await window.AdmisiStore.updateOwnProfile({
      name: fd.get('name'),
      oldPassword: fd.get('old_password'),
      newPassword: fd.get('new_password'),
      avatar_data: pendingAvatarData
    });
    if (!res.ok) {
      toast(res.message, 'error');
      return;
    }
    closeModal();
    toast('Profil akun berhasil diperbarui!', 'success');
    refreshAll();
  }

  function toggleCollapseSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('is-collapsed');
  }

  function toggleMobileSidebar(open) {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (open) {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
    } else {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
    }
  }

  function toggleNotifications() {
    const dd = document.getElementById('notif-dropdown');
    dd.classList.toggle('hidden');
  }

  function getSmartReminders() {
    const db = window.AdmisiStore.getDB();
    const today = new Date().toISOString().slice(0, 10);
    const reminders = [];

    // 1. Inventaris pinjaman jatuh tempo
    (db.inventaris_promosi || []).forEach((item) => {
      if (Number(item.keluar || 0) > 0 && item.tgl_kembali && item.tgl_kembali < today) {
        reminders.push({
          title: `Inventaris Terlambat Kembali: ${item.nama_barang}`,
          desc: `${item.keluar} ${item.satuan || 'unit'} dipinjam ${item.peminjam || '-'} (Jatuh tempo ${item.tgl_kembali})`,
          target: 'inventaris',
          time: 'Pengingat Otomatis',
          read: false,
          isReminder: true
        });
      }
    });

    // 2. Surat Masuk / Proposal belum ada balasan
    const suratBelum = (db.surat_masuk || []).filter((s) => !s.surat_balasan && s.status !== 'Selesai');
    if (suratBelum.length > 0) {
      reminders.push({
        title: `${suratBelum.length} Surat Masuk Belum Dibalas / Diselesaikan`,
        desc: `Contoh: ${suratBelum[0].perihal || suratBelum[0].asal_surat || suratBelum[0].no_agenda}`,
        target: 'persuratan',
        time: 'Pengingat Otomatis',
        read: false,
        isReminder: true
      });
    }

    const propBelum = (db.arsip_proposal || []).filter((p) => !p.surat_balasan && p.status !== 'Selesai');
    if (propBelum.length > 0) {
      reminders.push({
        title: `${propBelum.length} Proposal Masuk Menunggu Balasan`,
        desc: `Contoh: ${propBelum[0].judul || propBelum[0].pengirim || 'Proposal'}`,
        target: 'persuratan',
        time: 'Pengingat Otomatis',
        read: false,
        isReminder: true
      });
    }

    // 3. Kegiatan RKKL dicairkan tanpa LPJ
    const rabNoLpj = (db.kegiatan_rab || []).filter((k) => (k.status === 'Dicairkan' || k.status === 'Disetujui') && !k.berkas_lpj_nama && !k.berkas_lpj_data);
    if (rabNoLpj.length > 0) {
      reminders.push({
        title: `${rabNoLpj.length} Kegiatan RKKL Belum Upload LPJ`,
        desc: `Contoh: ${rabNoLpj[0].nama_kegiatan || rabNoLpj[0].kode_akun}`,
        target: 'keuangan',
        time: 'Pengingat Otomatis',
        read: false,
        isReminder: true
      });
    }

    // 4. Kunjungan Sekolah Menunggu Konfirmasi
    const kunWait = (db.kunjungan_sekolah || []).filter((k) => k.status === 'Menunggu Konfirmasi');
    if (kunWait.length > 0) {
      reminders.push({
        title: `${kunWait.length} Pengajuan Kunjungan Menunggu Konfirmasi`,
        desc: `${kunWait[0].nama_sekolah} (${kunWait[0].tanggal || '-'})`,
        target: 'kunjungan',
        time: 'Pengingat Otomatis',
        read: false,
        isReminder: true
      });
    }

    return reminders;
  }

  function renderNotifications() {
    const db = window.AdmisiStore.getDB();
    const isSuper = window.AdmisiStore.isSuperAdmin();
    const smartReminders = getSmartReminders().filter((r) => isRouteAllowed(r.target));
    const storedNotifs = (db.notifications || []).filter(
      (n) => isSuper || isRouteAllowed(n.target)
    );
    const visibleNotifs = [...smartReminders, ...storedNotifs];
    const unread = visibleNotifs.filter((n) => !n.read).length;
    const dot = document.getElementById('notif-dot');
    const list = document.getElementById('notif-list');

    if (dot) {
      dot.textContent = unread;
      dot.classList.toggle('hidden', unread === 0);
      dot.classList.toggle('flex', unread > 0);
    }

    if (list) {
      if (visibleNotifs.length === 0) {
        list.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">Belum ada notifikasi.</div>`;
        return;
      }
      list.innerHTML = visibleNotifs.map((n) => `
        <div onclick="AdmisiApp.navigate('${n.target}'); AdmisiApp.toggleNotifications();" class="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-start gap-2.5 ${n.isReminder ? 'bg-amber-50/50' : (n.read ? 'opacity-70' : 'bg-indigo-50/30')}">
          <span class="w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.isReminder ? 'bg-amber-500' : (n.read ? 'bg-slate-300' : 'bg-indigo-600')}"></span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-slate-800">${window.AdmisiUtils.escapeHtml(n.title)}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">${window.AdmisiUtils.escapeHtml(n.desc)}</div>
            <div class="text-[10px] ${n.isReminder ? 'text-amber-600 font-semibold' : 'text-slate-400'} mt-1">${window.AdmisiUtils.escapeHtml(n.time)}</div>
          </div>
        </div>
      `).join('');
    }
  }

  function markAllNotificationsRead() {
    window.AdmisiStore.markAllNotificationsRead();
    renderNotifications();
    toast('Semua notifikasi ditandai sudah dibaca.', 'success');
  }

  function openGlobalSearch() {
    const modal = document.getElementById('global-search-modal');
    const input = document.getElementById('global-search-input');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 40);
    }
    runGlobalSearch('');
  }

  function closeGlobalSearch() {
    const modal = document.getElementById('global-search-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function runGlobalSearch(query = '') {
    const container = document.getElementById('global-search-results');
    if (!container) return;
    const q = String(query || '').trim().toLowerCase();
    const { escapeHtml } = window.AdmisiUtils;
    if (!q) {
      const quickModules = Object.keys(ROUTE_META)
        .filter((r) => r !== 'launcher' && isRouteAllowed(r))
        .slice(0, 8);
      container.innerHTML = `
        <div class="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Pintasan Modul Cepat</div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2">
          ${quickModules.map((r) => `
            <button type="button" onclick="AdmisiApp.closeGlobalSearch(); AdmisiApp.navigate('${r}');" class="px-3 py-2 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/60 text-left text-xs font-bold text-slate-700 cursor-pointer transition">
              ${escapeHtml(ROUTE_META[r].title)}
            </button>
          `).join('')}
        </div>
      `;
      return;
    }

    const db = window.AdmisiStore.getDB();
    const results = [];
    const pushItem = (route, badge, title, subtitle) => {
      if (!isRouteAllowed(route)) return;
      if (results.length >= 30) return;
      results.push({ route, badge, title, subtitle });
    };

    (db.sekolah_mitra || []).forEach((s) => {
      if (`${s.nama_sekolah} ${s.kota} ${s.provinsi} ${s.npsn || ''}`.toLowerCase().includes(q)) {
        pushItem('sekolah', 'Sekolah', s.nama_sekolah, `${s.kota || '-'} • ${s.provinsi || '-'}`);
      }
    });
    (db.surat_masuk || []).forEach((s) => {
      if (`${s.no_agenda} ${s.no_surat} ${s.asal_surat} ${s.perihal}`.toLowerCase().includes(q)) {
        pushItem('persuratan', 'Surat Masuk', s.perihal || s.no_surat, `${s.no_agenda || '-'} • ${s.asal_surat || '-'}`);
      }
    });
    (db.surat_keluar || []).forEach((s) => {
      if (`${s.no_surat} ${s.tujuan} ${s.perihal}`.toLowerCase().includes(q)) {
        pushItem('persuratan', 'Surat Keluar', s.perihal || s.no_surat, `${s.no_surat || '-'} • ${s.tujuan || '-'}`);
      }
    });
    (db.inventaris_promosi || []).forEach((i) => {
      if (`${i.nama_barang} ${i.kode_barang || ''} ${i.merk_type || ''} ${i.kategori || ''}`.toLowerCase().includes(q)) {
        pushItem('inventaris', 'Inventaris', i.nama_barang, `${i.kode_barang || i.kategori || '-'} • Tersedia: ${Math.max(0, Number(i.stok_total || 0) - Number(i.keluar || 0))}`);
      }
    });
    (db.kegiatan_rab || []).forEach((k) => {
      if (`${k.nama_kegiatan} ${k.kode_akun || ''} ${k.penanggung_jawab || ''}`.toLowerCase().includes(q)) {
        pushItem('keuangan', 'Keuangan/RKKL', k.nama_kegiatan, `${k.kode_akun || '-'} • ${k.status || '-'}`);
      }
    });
    (db.pengunjung_admisi || []).forEach((p) => {
      if (`${p.nama_lengkap} ${p.asal_sekolah || ''} ${p.nomor_wa || ''}`.toLowerCase().includes(q)) {
        pushItem('pengunjung', 'Pengunjung', p.nama_lengkap, `${p.asal_sekolah || '-'} • ${p.nomor_wa || '-'}`);
      }
    });
    (db.duta_kampus || []).forEach((d) => {
      if (`${d.nama} ${d.nim || ''} ${d.prodi || ''}`.toLowerCase().includes(q)) {
        pushItem('duta', 'Duta Kampus', d.nama, `${d.nim || '-'} • ${d.prodi || '-'}`);
      }
    });
    (db.kunjungan_sekolah || []).forEach((k) => {
      if (`${k.nama_sekolah} ${k.kota || ''} ${k.pic_sekolah || ''}`.toLowerCase().includes(q)) {
        pushItem('kunjungan', 'Kunjungan', k.nama_sekolah, `${k.tanggal || '-'} • ${k.status || '-'}`);
      }
    });

    if (results.length === 0) {
      container.innerHTML = `<div class="p-8 text-center text-xs text-slate-400">Tidak ditemukan hasil untuk "<strong>${escapeHtml(query)}</strong>".</div>`;
      return;
    }

    container.innerHTML = results.map((r) => `
      <button type="button" onclick="AdmisiApp.closeGlobalSearch(); AdmisiApp.navigate('${r.route}');" class="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50/70 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition">
        <div class="min-w-0">
          <div class="text-xs font-bold text-slate-800 truncate">${escapeHtml(r.title)}</div>
          <div class="text-[11px] text-slate-500 truncate">${escapeHtml(r.subtitle)}</div>
        </div>
        <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0">${escapeHtml(r.badge)}</span>
      </button>
    `).join('');
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
      if (window.AdmisiStore.getSession()) {
        e.preventDefault();
        openGlobalSearch();
      }
    } else if (e.key === 'Escape') {
      closeGlobalSearch();
    }
  });

  function openModal(title, htmlBody) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = htmlBody;
    const modal = document.getElementById('global-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function closeModal() {
    const modal = document.getElementById('global-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      info: 'bg-slate-900 text-white'
    };
    const icons = {
      success: 'fa-circle-check',
      error: 'fa-circle-exclamation',
      info: 'fa-circle-info'
    };

    const el = document.createElement('div');
    el.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-xs font-semibold animate-modal-in ${colors[type] || colors.info}`;
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info} text-sm"></i><span>${window.AdmisiUtils.escapeHtml(message)}</span>`;
    container.appendChild(el);

    setTimeout(() => {
      el.remove();
    }, 3800);
  }

  function resetSimulation() {
    if (!window.AdmisiStore.isSuperAdmin() || window.AdmisiStore.getDutaSessionId()) {
      toast('Hanya Super Admin yang dapat mereset data simulasi.', 'error');
      return;
    }
    const typed = prompt('PERINGATAN: Ini akan menghapus seluruh data terbaru dan mengembalikan ke data awal simulasi.\nKetik RESET untuk melanjutkan:');
    if (String(typed || '').trim().toUpperCase() !== 'RESET') {
      toast('Reset dibatalkan.', 'info');
      return;
    }
    window.AdmisiStore.resetSimulation();
    toast('Data simulasi berhasil di-reset ke kondisi awal.', 'success');
    refreshAll();
  }

  // Close notification & external link dropdowns when clicking outside
  document.addEventListener('click', (e) => {
    const dd = document.getElementById('notif-dropdown');
    const btn = document.getElementById('btn-notifications');
    if (dd && !dd.classList.contains('hidden') && !dd.contains(e.target) && btn && !btn.contains(e.target)) {
      dd.classList.add('hidden');
    }
    const extDd = document.getElementById('ext-links-dropdown');
    const extBtn = document.getElementById('btn-ext-links');
    if (extDd && !extDd.classList.contains('hidden') && !extDd.contains(e.target) && extBtn && !extBtn.contains(e.target)) {
      extDd.classList.add('hidden');
    }
  });

  function updateCloudBadge() {
    const el = document.getElementById('cloud-sync-status');
    if (!el) return;
    const st = window.AdmisiStore.getCloudStatus();
    if (st === 'connected') {
      el.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span><span class="text-emerald-600">Terhubung ke Firebase Firestore (Real-time)</span>`;
    } else if (st === 'connecting') {
      el.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span><span class="text-amber-600">Menghubungkan ke Firebase...</span>`;
    } else if (st === 'error') {
      el.innerHTML = `<span class="w-2 h-2 rounded-full bg-rose-500"></span><span class="text-rose-600">Gagal terhubung ke Firebase (Fallback Lokal)</span>`;
    } else {
      el.innerHTML = `<span class="w-2 h-2 rounded-full bg-slate-400"></span><span>Mode Lokal (isi firebase-config.js untuk Cloud Sync)</span>`;
    }
  }

  let deferredInstallPrompt = null;

  function detectDeviceInfo() {
    const ua = navigator.userAgent || '';
    const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    const isIOS = /iPhone|iPad|iPod|CriOS|FxiOS|EdgiOS/i.test(ua) || isIPadOS;
    const isAndroid = !isIOS && (/Android/i.test(ua) || (/Linux/i.test(navigator.platform || '') && navigator.maxTouchPoints > 1));
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      document.referrer.startsWith('android-app://');
    const isInstalled = isStandalone || localStorage.getItem('admisi_pwa_installed') === '1';
    const type = isIOS ? 'ios' : isAndroid ? 'android' : 'desktop';
    const label = isIOS ? 'iPhone / iPad (iOS)' : isAndroid ? 'Android' : 'Laptop / Desktop';
    return { type, label, isIOS, isAndroid, isDesktop: !isIOS && !isAndroid, isStandalone, isInstalled };
  }

  function markPwaInstalled(showToast = false) {
    localStorage.setItem('admisi_pwa_installed', '1');
    deferredInstallPrompt = null;
    updateInstallUi();
    const banner = document.getElementById('pwa-install-banner');
    if (banner) banner.classList.add('hidden');
    if (showToast) {
      toast('Admisi Superapps sudah terinstal. Popup tidak akan muncul lagi di perangkat ini.', 'success');
    }
  }

  function updateInstallUi() {
    const info = detectDeviceInfo();
    const loginBtn = document.getElementById('login-install-btn');
    const loginLabel = document.getElementById('login-install-label');
    const banner = document.getElementById('pwa-install-banner');
    const bannerDesc = document.getElementById('pwa-banner-desc');
    const bannerCta = document.getElementById('pwa-banner-cta');

    if (info.isInstalled) {
      if (loginBtn) loginBtn.classList.add('hidden');
      if (banner) banner.classList.add('hidden');
      return;
    }

    if (loginLabel) {
      loginLabel.textContent = info.isIOS
        ? 'Install Aplikasi di iPhone / iPad'
        : info.isAndroid
          ? 'Install Aplikasi di Android'
          : 'Install Aplikasi di Laptop / PC';
    }
    if (bannerDesc) {
      bannerDesc.textContent = info.isIOS
        ? 'Tambahkan ke Layar Utama iPhone/iPad via Safari untuk pengalaman layar penuh.'
        : info.isAndroid
          ? 'Install ke HP Android agar terbuka cepat seperti aplikasi native.'
          : 'Install di Laptop (Windows/Mac) sebagai aplikasi desktop tersendiri.';
    }
    if (bannerCta) {
      bannerCta.textContent = info.isIOS ? 'Cara Install iOS' : deferredInstallPrompt ? 'Install Sekarang' : 'Install Aplikasi';
    }
  }

  async function initPwaInstaller() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      updateInstallUi();
    });

    window.addEventListener('appinstalled', () => {
      markPwaInstalled(true);
    });

    if (typeof navigator.getInstalledRelatedApps === 'function') {
      try {
        const apps = await navigator.getInstalledRelatedApps();
        if (apps && apps.length > 0) {
          markPwaInstalled(false);
          return;
        }
      } catch (_) {}
    }

    updateInstallUi();

    const info = detectDeviceInfo();
    if (!info.isInstalled && !isGuestbookMode() && !isSurveyMode()) {
      const dismissedAt = Number(localStorage.getItem('admisi_pwa_dismissed_at') || 0);
      const threeDays = 3 * 24 * 60 * 60 * 1000;
      if (!dismissedAt || Date.now() - dismissedAt > threeDays) {
        setTimeout(() => {
          const banner = document.getElementById('pwa-install-banner');
          if (banner && !detectDeviceInfo().isInstalled) {
            updateInstallUi();
            banner.classList.remove('hidden');
          }
        }, 2500);
      }
    }
  }

  function dismissInstallBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (banner) banner.classList.add('hidden');
    localStorage.setItem('admisi_pwa_dismissed_at', String(Date.now()));
  }

  async function triggerPwaInstall() {
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          markPwaInstalled(false);
        }
        deferredInstallPrompt = null;
        updateInstallUi();
        return;
      } catch (_) {
        // Fallback to manual guide modal
      }
    }
    openInstallModal();
  }

  function openInstallModal() {
    const info = detectDeviceInfo();
    const canOneClick = !!deferredInstallPrompt;
    openModal(
      'Install Admisi Superapps',
      `
      <div class="space-y-4">
        <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white border border-emerald-200 p-1.5 flex items-center justify-center shrink-0">
              <img src="assets/img/logo-admisi.png" alt="Logo" class="w-full h-full object-contain" />
            </div>
            <div>
              <div class="text-xs font-extrabold text-slate-900">Perangkat Terdeteksi: ${info.label}</div>
              <div class="text-[11px] text-emerald-800">Kompatibel untuk Laptop (Windows/Mac), Android, &amp; iPhone/iPad</div>
            </div>
          </div>
          ${canOneClick ? `
            <button type="button" onclick="AdmisiApp.closeModal(); AdmisiApp.triggerPwaInstall();" class="px-3.5 py-2 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold shrink-0 cursor-pointer">
              <i class="fa-solid fa-download mr-1.5"></i>Install Sekarang
            </button>
          ` : ''}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <!-- Laptop / Desktop -->
          <div class="p-4 rounded-xl border ${info.isDesktop ? 'border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/30' : 'border-slate-200 bg-slate-50/50'} space-y-2">
            <div class="flex items-center gap-2 font-bold text-xs text-slate-900">
              <i class="fa-solid fa-laptop text-emerald-700"></i>
              <span>Laptop / PC (Chrome &amp; Edge)</span>
            </div>
            <ol class="text-[11px] text-slate-600 space-y-1.5 list-decimal pl-4 leading-relaxed">
              <li>Buka web ini di <strong>Google Chrome</strong> atau <strong>Microsoft Edge</strong>.</li>
              <li>Klik ikon <strong>Install (⊕ / komputer)</strong> di ujung kanan kolom alamat URL, lalu pilih <strong>Install</strong>.</li>
              <li>Atau klik menu <strong>⋮</strong> &rarr; <strong>Cast, save, and share</strong> &rarr; <strong>Install Admisi Superapps</strong>.</li>
            </ol>
          </div>

          <!-- Android -->
          <div class="p-4 rounded-xl border ${info.isAndroid ? 'border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/30' : 'border-slate-200 bg-slate-50/50'} space-y-2">
            <div class="flex items-center gap-2 font-bold text-xs text-slate-900">
              <i class="fa-brands fa-android text-emerald-600 text-sm"></i>
              <span>HP / Tablet Android</span>
            </div>
            <ol class="text-[11px] text-slate-600 space-y-1.5 list-decimal pl-4 leading-relaxed">
              <li>Buka di browser <strong>Chrome</strong> Android.</li>
              <li>Ketuk ikon titik tiga <strong>⋮</strong> di pojok kanan atas.</li>
              <li>Pilih <strong>Tambahkan ke layar utama</strong> / <strong>Install aplikasi</strong> &rarr; ketuk <strong>Install</strong>.</li>
            </ol>
          </div>

          <!-- iPhone / iPad -->
          <div class="p-4 rounded-xl border ${info.isIOS ? 'border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/30' : 'border-slate-200 bg-slate-50/50'} space-y-2">
            <div class="flex items-center gap-2 font-bold text-xs text-slate-900">
              <i class="fa-brands fa-apple text-slate-800 text-sm"></i>
              <span>iPhone / iPad (iOS Safari)</span>
            </div>
            <ol class="text-[11px] text-slate-600 space-y-1.5 list-decimal pl-4 leading-relaxed">
              <li>Pastikan membuka halaman ini menggunakan browser <strong>Safari</strong>.</li>
              <li>Ketuk ikon <strong>Bagikan (Share)</strong> <span class="inline-block px-1.5 py-0.5 rounded bg-slate-200 font-mono text-[10px]">⎙</span> di bawah/atas layar.</li>
              <li>Pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong> &rarr; ketuk <strong>Tambah</strong>.</li>
            </ol>
          </div>
        </div>
        <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-500">Sudah install aplikasi di perangkat ini?</span>
          <button type="button" onclick="AdmisiApp.markPwaInstalled(true); AdmisiApp.closeModal();" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer">
            Sudah Terinstal (Jangan Tampilkan Lagi)
          </button>
        </div>
      </div>
      `
    );
  }

  // Initialize on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    window.AdmisiStore.initCloudSync(() => {
      updateCloudBadge();
      if (window.AdmisiStore.getSession()) {
        refreshAll();
      }
    });
    checkAuthAndRender();
    updateCloudBadge();
    initPwaInstaller();
    if (window.AdmisiStore.getSession() && typeof window.AdmisiStore.checkAndRunAutoDriveBackup === 'function') {
      setTimeout(() => {
        window.AdmisiStore.checkAndRunAutoDriveBackup().then((res) => {
          if (res && res.ok) {
            toast('Backup otomatis database berhasil dikirim ke Google Drive!', 'success');
          }
        }).catch(() => {});
      }, 4000);
    }
  });

  return {
    navigate,
    refreshAll,
    selectLoginPortal,
    fillDemoCredentials,
    handleLogin,
    logout,
    toggleCollapseSidebar,
    toggleMobileSidebar,
    toggleNotifications,
    markAllNotificationsRead,
    openModal,
    closeModal,
    toast,
    resetSimulation,
    submitGuestbook,
    resetGuestbook,
    setSurveyStar,
    submitSurvey,
    resetSurvey,
    openMyProfileModal,
    previewProfileAvatar,
    clearProfileAvatar,
    submitMyProfile,
    triggerPwaInstall,
    openInstallModal,
    dismissInstallBanner,
    markPwaInstalled,
    filterLauncherModules,
    submitKunjunganPortal,
    resetKunjunganPortal,
    openGlobalSearch,
    closeGlobalSearch,
    runGlobalSearch
  };
})();
