window.AdmisiApp = (function () {
  let currentRoute = 'dashboard';
  let selectedPortal = 'admin'; // 'admin' | 'superadmin'

  const ROUTE_META = {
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
    pengunjung: {
      title: 'Laporan Pengunjung Admisi',
      subtitle: 'Buku Tamu Digital, Atribusi Sumber Informasi & Mini-CRM Prospek'
    },
    rekapwa: {
      title: 'Rekap Nomor WA & Broadcast Informasi',
      subtitle: 'Kumpulan Nomor WhatsApp Pengunjung Terdaftar untuk Share Informasi Bersamaan'
    },
    pmb: {
      title: 'Rekap PMB 2026 & Perbandingan 2027',
      subtitle: 'SPAN-PTKIN, UM-PTKIN & SPMB Mandiri per Prodi beserta Impor Excel'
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

  const ADMIN_ALLOWED_ROUTES = ['persuratan', 'promosi', 'pengunjung', 'rekapwa'];

  function isRouteAllowed(route) {
    if (window.AdmisiStore.isSuperAdmin()) return true;
    return ADMIN_ALLOWED_ROUTES.includes(route);
  }

  function navigate(route) {
    if (!ROUTE_META[route]) route = 'dashboard';
    if (!isRouteAllowed(route)) route = 'persuratan';
    currentRoute = route;

    // Update header titles
    document.getElementById('page-title').textContent = ROUTE_META[route].title;
    document.getElementById('page-subtitle').textContent = ROUTE_META[route].subtitle;
    document.getElementById('print-subtitle').textContent = ROUTE_META[route].title + ' — ' + ROUTE_META[route].subtitle;

    // Update active nav state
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

    // Render active module
    const mod = window.AdmisiModules[route];
    if (mod && typeof mod.render === 'function') {
      mod.render();
    }
  }

  function checkAuthAndRender() {
    const session = window.AdmisiStore.getSession();
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');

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
    const hint = document.getElementById('login-demo-hint');
    const errEl = document.getElementById('login-error');

    if (errEl) errEl.classList.add('hidden');

    if (selectedPortal === 'superadmin') {
      tabSuper.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer bg-[#042417] text-[#f3d48b] shadow-sm';
      tabAdmin.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer text-slate-600 hover:text-slate-900';
      banner.className = 'mt-3 p-3 rounded-xl border border-[#B8862D]/40 bg-[#fdf9ef] text-[#5c410d] text-xs flex items-start gap-2.5';
      banner.innerHTML = `<i class="fa-solid fa-user-shield text-[#B8862D] mt-0.5"></i><div><strong>Portal Super Admin:</strong> Akses penuh untuk mengelola RKKL, edit/hapus data, approval RAB, disposisi, dan pengaturan unit.</div>`;
      btn.className = 'w-full py-2.5 rounded-xl bg-gradient-to-r from-[#042417] via-[#00873E] to-[#B8862D] hover:opacity-95 text-white text-xs font-bold shadow-md transition cursor-pointer';
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket mr-1.5"></i>Masuk sebagai Super Admin';
      hint.innerHTML = 'Demo: <code>superadmin</code> / <code>superadmin123</code>';
    } else {
      tabAdmin.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer bg-[#00873E] text-white shadow-sm';
      tabSuper.className = 'py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer text-slate-600 hover:text-slate-900';
      banner.className = 'mt-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/80 text-emerald-950 text-xs flex items-start gap-2.5';
      banner.innerHTML = `<i class="fa-solid fa-cloud-arrow-up text-[#00873E] mt-0.5"></i><div><strong>Portal Admin Biasa (Uploader):</strong> Khusus untuk menginput dan mengupload data baru. Tidak dapat mengedit, mengubah status, atau menghapus data.</div>`;
      btn.className = 'w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold shadow-md transition cursor-pointer';
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket mr-1.5"></i>Masuk sebagai Admin Biasa';
      hint.innerHTML = 'Demo: <code>admin</code> / <code>admin123</code>';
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
    toast(`Selamat datang, ${res.session.name}!`, 'success');
    checkAuthAndRender();
  }

  function logout() {
    window.AdmisiStore.logout();
    toast('Anda telah keluar dari sistem.', 'info');
    checkAuthAndRender();
  }

  function refreshAll() {
    updateSidebarVisibility();
    updateSidebarBadges();
    updateRoleUI();
    renderNotifications();
    if (!isRouteAllowed(currentRoute)) {
      currentRoute = 'persuratan';
    }
    navigate(currentRoute);
  }

  function updateSidebarVisibility() {
    const isSuper = window.AdmisiStore.isSuperAdmin();
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const nav = btn.dataset.nav;
      const allowed = isSuper || ADMIN_ALLOWED_ROUTES.includes(nav);
      btn.classList.toggle('hidden', !allowed);
    });
    document.querySelectorAll('.mnav-item').forEach((btn) => {
      const nav = btn.dataset.mnav;
      const allowed = isSuper || ADMIN_ALLOWED_ROUTES.includes(nav);
      btn.classList.toggle('hidden', !allowed);
    });
    const sysHeader = document.getElementById('sidebar-sys-header');
    if (sysHeader) sysHeader.classList.toggle('hidden', !isSuper);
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
    const role = window.AdmisiStore.getRole();
    const cfg = window.AdmisiStore.getRoleConfig();

    const headerName = document.getElementById('header-user-name');
    const headerRole = document.getElementById('header-user-role');
    const headerIcon = document.getElementById('header-role-icon');
    const resetBtn = document.getElementById('btn-reset-sim');

    if (headerName) headerName.textContent = session ? session.name : cfg.label;
    if (headerRole) {
      headerRole.textContent = cfg.label;
      headerRole.className = role === 'Super Admin'
        ? 'ml-1.5 px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-bold'
        : 'ml-1.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold';
    }
    if (headerIcon) {
      headerIcon.className = `fa-solid ${cfg.icon} ${role === 'Super Admin' ? 'text-indigo-600' : 'text-emerald-600'} text-xs`;
    }
    if (resetBtn) {
      resetBtn.classList.toggle('hidden', !cfg.canReset);
    }

    const nameEl = document.getElementById('sidebar-role-name');
    const descEl = document.getElementById('sidebar-role-desc');
    const avatarEl = document.getElementById('sidebar-role-avatar');
    const printRole = document.getElementById('print-role');
    const printDate = document.getElementById('print-date');

    if (nameEl) nameEl.textContent = session ? session.name : cfg.label;
    if (descEl) descEl.textContent = cfg.desc;
    if (avatarEl) {
      avatarEl.className = `w-8 h-8 rounded-lg ${cfg.color} flex items-center justify-center font-bold text-xs shrink-0`;
      avatarEl.innerHTML = `<i class="fa-solid ${cfg.icon}"></i>`;
    }
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    if (printRole) printRole.textContent = `Unit: ${unit.nama_unit || 'Pusat Admisi dan Promosi'} | Dicetak oleh: ${cfg.label}`;
    if (printDate) printDate.textContent = `Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}`;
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

  function renderNotifications() {
    const db = window.AdmisiStore.getDB();
    const isSuper = window.AdmisiStore.isSuperAdmin();
    const visibleNotifs = (db.notifications || []).filter(
      (n) => isSuper || ADMIN_ALLOWED_ROUTES.includes(n.target)
    );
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
        <div onclick="AdmisiApp.navigate('${n.target}'); AdmisiApp.toggleNotifications();" class="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-start gap-2.5 ${n.read ? 'opacity-70' : 'bg-indigo-50/30'}">
          <span class="w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-slate-300' : 'bg-indigo-600'}"></span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-slate-800">${window.AdmisiUtils.escapeHtml(n.title)}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">${window.AdmisiUtils.escapeHtml(n.desc)}</div>
            <div class="text-[10px] text-slate-400 mt-1">${window.AdmisiUtils.escapeHtml(n.time)}</div>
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
    if (!confirm('Reset seluruh data ke kondisi simulasi awal? Perubahan yang tersimpan di localStorage akan dihapus.')) return;
    window.AdmisiStore.resetSimulation();
    toast('Data simulasi berhasil di-reset ke kondisi awal.', 'success');
    refreshAll();
  }

  // Close notification dropdown when clicking outside
  document.addEventListener('click', (e) => {
    const dd = document.getElementById('notif-dropdown');
    const btn = document.getElementById('btn-notifications');
    if (dd && !dd.classList.contains('hidden') && !dd.contains(e.target) && btn && !btn.contains(e.target)) {
      dd.classList.add('hidden');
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
    resetSimulation
  };
})();
