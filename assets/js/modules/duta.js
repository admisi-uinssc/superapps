window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.duta = {
  activeTab: 'daftar', // 'daftar' | 'absensi' | 'laporan'
  viewMode: 'cards', // 'cards' | 'table'
  searchQuery: '',
  filterFakultas: 'Semua',
  filterNegara: 'Semua',
  absensiDate: new Date().toISOString().slice(0, 10),
  laporanFilterDate: '',
  laporanFilterDateTo: '',
  laporanFilterDuta: 'Semua',

  // Titik Koordinat Gedung Siber UIN Siber Syekh Nurjati Cirebon
  TARGET_LAT: -6.737112045288086,
  TARGET_LNG: 108.53284454345703,
  MAX_RADIUS_M: 1000,
  _camStream: null,
  _gpsState: null,
  _capturedPhoto: '',

  calcDistanceMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  getCountryFlagHtml(country, sizeClass = 'w-5 h-3.5') {
    const c = (country || 'Indonesia').trim().toLowerCase();
    const wrap = (svg) => `<span class="inline-flex items-center shrink-0 ${sizeClass} rounded-[2px] overflow-hidden shadow-xs ring-1 ring-slate-300/80">${svg}</span>`;

    if (c === 'indonesia' || c === 'id') {
      return wrap(`<svg viewBox="0 0 3 2" class="w-full h-full"><rect width="3" height="1" fill="#CE1126"/><rect y="1" width="3" height="1" fill="#FFFFFF"/></svg>`);
    }
    if (c === 'filipina' || c === 'philippines' || c === 'ph') {
      return wrap(`<svg viewBox="0 0 36 24" class="w-full h-full"><rect width="36" height="12" fill="#0038A8"/><rect y="12" width="36" height="12" fill="#CE1126"/><polygon points="0,0 18,12 0,24" fill="#FFFFFF"/><circle cx="6.5" cy="12" r="2.6" fill="#FCD116"/><circle cx="2" cy="4" r="1" fill="#FCD116"/><circle cx="2" cy="20" r="1" fill="#FCD116"/><circle cx="14" cy="12" r="1" fill="#FCD116"/></svg>`);
    }
    if (c === 'malaysia' || c === 'my') {
      return wrap(`<svg viewBox="0 0 28 14" class="w-full h-full"><rect width="28" height="14" fill="#CC0001"/><rect y="1" width="28" height="1" fill="#FFF"/><rect y="3" width="28" height="1" fill="#FFF"/><rect y="5" width="28" height="1" fill="#FFF"/><rect y="7" width="28" height="1" fill="#FFF"/><rect y="9" width="28" height="1" fill="#FFF"/><rect y="11" width="28" height="1" fill="#FFF"/><rect y="13" width="28" height="1" fill="#FFF"/><rect width="14" height="8" fill="#010066"/><circle cx="6.5" cy="4" r="2.2" fill="#FFCC00"/><circle cx="7.4" cy="4" r="1.8" fill="#010066"/></svg>`);
    }
    if (c === 'thailand' || c === 'th') {
      return wrap(`<svg viewBox="0 0 30 20" class="w-full h-full"><rect width="30" height="20" fill="#A51931"/><rect y="3.3" width="30" height="13.4" fill="#F4F5F8"/><rect y="6.7" width="30" height="6.6" fill="#2D2A4A"/></svg>`);
    }
    if (c === 'singapura' || c === 'singapore' || c === 'sg') {
      return wrap(`<svg viewBox="0 0 30 20" class="w-full h-full"><rect width="30" height="10" fill="#EF3340"/><rect y="10" width="30" height="10" fill="#FFFFFF"/><circle cx="7" cy="5" r="3" fill="#FFF"/><circle cx="8.2" cy="5" r="2.5" fill="#EF3340"/></svg>`);
    }
    return wrap(`<svg viewBox="0 0 24 16" class="w-full h-full"><rect width="24" height="16" fill="#065232"/><circle cx="12" cy="8" r="4" fill="#B8862D"/></svg>`);
  },

  getCountryBadge(country) {
    const label = window.AdmisiUtils.escapeHtml(country || 'Indonesia');
    return `
      <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
        ${this.getCountryFlagHtml(country, 'w-4 h-3')}
        <span>${label}</span>
      </span>
    `;
  },

  getGelarBadge(gelar) {
    const g = (gelar || '').toLowerCase();
    let cls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (g.includes('utama')) cls = 'bg-amber-50 text-amber-800 border-amber-300';
    else if (g.includes('wakil')) cls = 'bg-indigo-50 text-indigo-700 border-indigo-200';
    else if (g.includes('intercultural')) cls = 'bg-sky-50 text-sky-700 border-sky-200';
    else if (g.includes('digital')) cls = 'bg-violet-50 text-violet-700 border-violet-200';
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${cls}"><i class="fa-solid fa-award"></i>${window.AdmisiUtils.escapeHtml(gelar)}</span>`;
  },

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  setViewMode(mode) {
    this.viewMode = mode;
    this.render();
  },

  setFilter(key, val) {
    this[key] = val;
    this.render();
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const dutas = (db.duta_kampus || []).filter((d) => !dutaSessionId || d.id === dutaSessionId);
    const absensiAll = (db.duta_absensi || []).filter((a) => !dutaSessionId || a.duta_id === dutaSessionId);
    const laporanAll = (db.duta_laporan || []).filter((l) => !dutaSessionId || l.duta_id === dutaSessionId);
    const today = new Date().toISOString().slice(0, 10);
    const hadirToday = absensiAll.filter((a) => a.tanggal === today && a.status === 'Hadir').length;
    const intlCount = dutas.filter((d) => (d.kewarganegaraan || '').toLowerCase() !== 'indonesia').length;

    const waDutas = dutas.filter((d) => d.no_hp && d.no_hp !== '-' && d.no_hp.replace(/\D/g, '').length >= 8);
    const tabs = [
      { id: 'daftar', label: dutaSessionId ? 'Profil Duta Saya' : `Daftar Duta Kampus (${dutas.length})`, icon: 'fa-id-card' },
      { id: 'absensi', label: 'Absensi Harian', icon: 'fa-clipboard-user' },
      { id: 'laporan', label: `Laporan Harian (${laporanAll.length})`, icon: 'fa-file-lines' },
      { id: 'leaderboard', label: 'Leaderboard & Surat Tugas', icon: 'fa-trophy' },
      ...(!dutaSessionId ? [{ id: 'wa', label: `Daftar WA & Share (${waDutas.length})`, icon: 'fa-comments' }] : [])
    ];

    const html = `
      <div class="space-y-6">
        <!-- Hero Banner Elegan -->
        <div class="bg-gradient-to-r from-[#042417] via-[#065232] to-[#8f661c] rounded-2xl p-6 text-white shadow-lg border border-[#B8862D]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#f7dfa4] text-[11px] font-bold mb-2">
              <i class="fa-solid fa-crown"></i> Duta Kampus UIN Siber Syekh Nurjati Cirebon &bull; 2026
            </div>
            <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">Portal Duta Kampus &amp; Presensi Harian</h2>
            <p class="text-xs sm:text-sm text-emerald-50/90 mt-1">Manajemen profil Duta Kampus lintas negara, absensi piket harian, laporan aktivitas, serta cetak &amp; ekspor Excel bertanda tangan digital.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button onclick="AdmisiModules.duta.openDigitalAbsenModal('masuk')" class="px-3.5 py-2 rounded-xl bg-white text-[#042417] hover:bg-emerald-50 text-xs font-extrabold shadow-md cursor-pointer">
              <i class="fa-solid fa-camera mr-1.5"></i>Absen Masuk / Pulang (GPS + Wajah)
            </button>
            <button onclick="AdmisiModules.duta.setTab('laporan')" class="px-3.5 py-2 rounded-xl bg-[#B8862D] hover:bg-[#9e7122] text-white text-xs font-bold shadow-md cursor-pointer">
              <i class="fa-solid fa-pen-nib mr-1.5"></i>Input Laporan
            </button>
          </div>
        </div>

        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-lg shrink-0"><i class="fa-solid fa-user-graduate"></i></div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Total Duta Kampus</div>
              <div class="text-xl font-extrabold text-slate-900">${dutas.length}</div>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center text-lg shrink-0"><i class="fa-solid fa-earth-asia"></i></div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Duta Internasional</div>
              <div class="text-xl font-extrabold text-sky-700">${intlCount} <span class="text-xs font-semibold text-slate-400">Negara</span></div>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center text-lg shrink-0"><i class="fa-solid fa-calendar-check"></i></div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Hadir Hari Ini</div>
              <div class="text-xl font-extrabold text-amber-700">${hadirToday} <span class="text-xs font-semibold text-slate-400">/ ${dutas.length}</span></div>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-lg shrink-0"><i class="fa-solid fa-file-signature"></i></div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Laporan Harian</div>
              <div class="text-xl font-extrabold text-indigo-700">${laporanAll.length}</div>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-xs flex-wrap gap-1">
          ${tabs.map((t) => `
            <button onclick="AdmisiModules.duta.setTab('${t.id}')" class="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              this.activeTab === t.id ? 'bg-[#065232] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }">
              <i class="fa-solid ${t.icon}"></i>
              <span>${t.label}</span>
            </button>
          `).join('')}
        </div>

        <div>
          ${this.activeTab === 'daftar' ? this.renderDaftarTab() : ''}
          ${this.activeTab === 'absensi' ? this.renderAbsensiTab() : ''}
          ${this.activeTab === 'laporan' ? this.renderLaporanTab() : ''}
          ${this.activeTab === 'leaderboard' ? this.renderLeaderboardTab() : ''}
          ${this.activeTab === 'wa' && !dutaSessionId ? this.renderWaTab() : ''}
        </div>
      </div>
    `;
    document.getElementById('main-content').innerHTML = html;
    this.startWaReminderWatcher();
  },

  getFilteredDutas() {
    const dutas = window.AdmisiStore.getDB().duta_kampus || [];
    const q = (this.searchQuery || '').toLowerCase();
    return dutas.filter((d) => {
      const matchQ = !q ||
        (d.nama_lengkap || '').toLowerCase().includes(q) ||
        (d.nim || '').toLowerCase().includes(q) ||
        (d.gelar || '').toLowerCase().includes(q) ||
        (d.jurusan || '').toLowerCase().includes(q);
      const matchFak = this.filterFakultas === 'Semua' || d.fakultas === this.filterFakultas;
      const matchNeg = this.filterNegara === 'Semua' || d.kewarganegaraan === this.filterNegara;
      return matchQ && matchFak && matchNeg;
    });
  },

  renderDaftarTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const isSuper = window.AdmisiStore.isSuperAdmin();
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const allDutas = db.duta_kampus || [];
    const list = this.getFilteredDutas().filter((d) => !dutaSessionId || d.id === dutaSessionId);
    const countries = ['Semua', ...new Set(allDutas.map((d) => d.kewarganegaraan || 'Indonesia'))];
    const faculties = ['Semua', ...new Set(allDutas.map((d) => d.fakultas).filter(Boolean))];
    const { escapeHtml, formatWaLink } = window.AdmisiUtils;

    return `
      <div class="space-y-4">
        <!-- Toolbar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            ${!dutaSessionId ? `
              <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.duta.setFilter('searchQuery', this.value)" placeholder="Cari nama, NIM, prodi, gelar..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600" />
              <select onchange="AdmisiModules.duta.setFilter('filterFakultas', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                ${faculties.map((f) => `<option value="${escapeHtml(f)}" ${this.filterFakultas === f ? 'selected' : ''}>${f === 'Semua' ? '- Semua Fakultas -' : escapeHtml(f)}</option>`).join('')}
              </select>
              <select onchange="AdmisiModules.duta.setFilter('filterNegara', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                ${countries.map((c) => `<option value="${escapeHtml(c)}" ${this.filterNegara === c ? 'selected' : ''}>${c === 'Semua' ? '- Semua Negara -' : escapeHtml(c)}</option>`).join('')}
              </select>
            ` : '<span class="text-xs font-bold text-emerald-700"><i class="fa-solid fa-user-check mr-1.5"></i>Profil Duta Kampus Anda</span>'}
            <div class="inline-flex rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <button onclick="AdmisiModules.duta.setViewMode('cards')" class="px-2.5 py-1.5 text-xs font-bold cursor-pointer ${this.viewMode === 'cards' ? 'bg-[#065232] text-white' : 'text-slate-600'}" title="Tampilan Kartu"><i class="fa-solid fa-grip"></i></button>
              <button onclick="AdmisiModules.duta.setViewMode('table')" class="px-2.5 py-1.5 text-xs font-bold cursor-pointer ${this.viewMode === 'table' ? 'bg-[#065232] text-white' : 'text-slate-600'}" title="Tampilan Tabel"><i class="fa-solid fa-table-list"></i></button>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${!dutaSessionId ? `
              <button onclick="AdmisiModules.duta.openDutaModal(null)" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-plus mr-1"></i>Tambah Duta
              </button>
            ` : ''}
            <button onclick="AdmisiModules.duta.exportDaftarExcel('${dutaSessionId || 'all'}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Excel (.xlsx + TTD)
            </button>
            <button onclick="AdmisiModules.duta.exportDaftarCSV('${dutaSessionId || 'all'}')" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV
            </button>
            <button onclick="AdmisiModules.duta.openPrintOptionModal('daftar')" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak (+ TTD)
            </button>
          </div>
        </div>

        ${this.viewMode === 'cards' ? `
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            ${list.map((d) => {
              const initials = (d.nama_lengkap || 'DK').split(' ').slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
              const isMale = d.jenis_kelamin === 'Laki-laki';
              return `
                <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-3">
                  <div>
                    <div class="flex items-start justify-between gap-2">
                      <div class="flex items-center gap-3 min-w-0">
                        ${d.avatar_data ? `
                          <img src="${d.avatar_data}" alt="${escapeHtml(d.nama_lengkap)}" class="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-xs" />
                        ` : `
                          <div class="w-11 h-11 rounded-2xl ${isMale ? 'bg-gradient-to-br from-[#065232] to-emerald-700' : 'bg-gradient-to-br from-[#8f661c] to-amber-600'} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                            ${escapeHtml(initials)}
                          </div>
                        `}
                        <div class="min-w-0">
                          <h4 class="text-sm font-extrabold text-slate-900 truncate">${escapeHtml(d.nama_lengkap)}</h4>
                          <div class="text-[11px] font-mono text-slate-500">NIM: ${escapeHtml(d.nim)} &bull; Sem ${escapeHtml(d.semester)}</div>
                        </div>
                      </div>
                      ${this.getCountryBadge(d.kewarganegaraan)}
                    </div>
                    <div class="mt-3 flex flex-wrap items-center gap-1.5">
                      ${this.getGelarBadge(d.gelar)}
                      <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">${escapeHtml(d.fakultas)}</span>
                    </div>
                    <div class="text-xs text-slate-600 mt-2"><i class="fa-solid fa-book-open text-slate-400 mr-1.5"></i>${escapeHtml(d.jurusan)}</div>
                  </div>
                  <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                    <div class="flex items-center gap-2 min-w-0">
                      ${d.no_hp && d.no_hp !== '-' ? `
                        <a href="${this.buildDutaWaUrl(d.no_hp, "Assalamu'alaikum Wr. Wb.\n")}" target="_blank" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">
                          <i class="fa-brands fa-whatsapp"></i>${escapeHtml(d.no_hp)}
                        </a>
                      ` : '<span class="text-slate-400">-</span>'}
                    </div>
                    <div class="flex items-center gap-1">
                      ${roleCfg.canEdit ? `
                        <button onclick="AdmisiModules.duta.openDutaModal('${d.id}')" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
                      ` : ''}
                      ${roleCfg.canDelete ? `
                        <button onclick="AdmisiModules.duta.deleteDuta('${d.id}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>
                      ` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs whitespace-nowrap">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">No</th>
                  <th class="pb-2.5 pr-3">Nama Lengkap</th>
                  <th class="pb-2.5 pr-3">Gelar Duta</th>
                  <th class="pb-2.5 pr-3">NIM</th>
                  <th class="pb-2.5 pr-3">Fakultas / Prodi</th>
                  <th class="pb-2.5 pr-3">Asal / Bendera</th>
                  <th class="pb-2.5 pr-3">No. WA &amp; Email</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${list.map((d, idx) => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="py-2.5 pr-3 text-slate-500">${idx + 1}</td>
                    <td class="py-2.5 pr-3 font-bold text-slate-900">${escapeHtml(d.nama_lengkap)}</td>
                    <td class="py-2.5 pr-3">${this.getGelarBadge(d.gelar)}</td>
                    <td class="py-2.5 pr-3 font-mono text-slate-600">${escapeHtml(d.nim)}</td>
                    <td class="py-2.5 pr-3">${escapeHtml(d.fakultas)} - ${escapeHtml(d.jurusan)} (Sem ${escapeHtml(d.semester)})</td>
                    <td class="py-2.5 pr-3">${this.getCountryBadge(d.kewarganegaraan)}</td>
                    <td class="py-2.5 pr-3">
                      <div class="flex items-center gap-1.5">
                        ${d.no_hp && d.no_hp !== '-' ? `
                          <a href="${this.buildDutaWaUrl(d.no_hp, "Assalamu'alaikum Wr. Wb.\n")}" target="_blank" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold" title="Chat WhatsApp">
                            <i class="fa-brands fa-whatsapp"></i><span>${escapeHtml(d.no_hp)}</span>
                          </a>
                        ` : '<span class="text-slate-400">-</span>'}
                      </div>
                      <div class="text-[10px] text-slate-400 mt-0.5">${escapeHtml(d.email)}</div>
                    </td>
                    <td class="py-2.5 text-right">
                      ${roleCfg.canEdit ? `<button onclick="AdmisiModules.duta.openDutaModal('${d.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                      ${roleCfg.canDelete ? `<button onclick="AdmisiModules.duta.deleteDuta('${d.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  },

  renderAbsensiTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const dutas = (db.duta_kampus || []).filter((d) => !dutaSessionId || d.id === dutaSessionId);
    const absensiAll = db.duta_absensi || [];
    const dayRecords = absensiAll.filter((a) => a.tanggal === this.absensiDate);
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <label class="font-bold text-slate-700">Tanggal:</label>
            <input type="date" value="${this.absensiDate}" onchange="AdmisiModules.duta.setFilter('absensiDate', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 font-semibold" />
            <button type="button" onclick="AdmisiModules.duta.openDigitalAbsenModal('masuk')" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
              <i class="fa-solid fa-camera mr-1"></i>Absen Masuk (Wajah + GPS)
            </button>
            <button type="button" onclick="AdmisiModules.duta.openDigitalAbsenModal('pulang')" class="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer">
              <i class="fa-solid fa-right-from-bracket mr-1"></i>Absen Pulang (Wajah + GPS)
            </button>
            ${!dutaSessionId ? `
              <button type="button" onclick="AdmisiModules.duta.markAllHadir()" class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer">
                <i class="fa-solid fa-check-double mr-1"></i>Tandai Semua Hadir
              </button>
            ` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${!dutaSessionId ? `
              <button onclick="AdmisiModules.duta.syncAbsensiDrive()" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-brands fa-google-drive mr-1"></i>Sinkron Drive
              </button>
            ` : ''}
            <button onclick="AdmisiModules.duta.exportAbsensiExcel('${dutaSessionId || 'all'}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Excel (.xlsx + TTD)
            </button>
            <button onclick="AdmisiModules.duta.exportAbsensiCSV('${dutaSessionId || 'all'}')" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV
            </button>
            <button onclick="AdmisiModules.duta.openPrintOptionModal('absensi')" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak (+ TTD)
            </button>
          </div>
        </div>

        <div class="p-3 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-900 flex flex-wrap items-center justify-between gap-2">
          <div>
            <i class="fa-solid fa-location-dot text-sky-600 mr-1.5"></i>
            <strong>Area Geofencing Gedung Siber UINSSC:</strong> Koordinat <code>${this.TARGET_LAT.toFixed(6)}, ${this.TARGET_LNG.toFixed(6)}</code> &bull; Maksimal Radius <strong>${this.MAX_RADIUS_M} meter</strong> (Wajib Rekam Wajah).
          </div>
          <a href="https://www.bing.com/maps?cp=${this.TARGET_LAT}~${this.TARGET_LNG}&lvl=17" target="_blank" class="font-bold text-sky-700 underline">Lihat Peta Kampus &rarr;</a>
        </div>

        <form onsubmit="AdmisiModules.duta.submitAbsensi(event)" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">No</th>
                  <th class="pb-2.5 pr-3">Nama Duta &amp; Asal</th>
                  <th class="pb-2.5 pr-3">Status</th>
                  <th class="pb-2.5 pr-3">Absen Masuk (Wajah &amp; GPS)</th>
                  <th class="pb-2.5 pr-3">Absen Pulang (Wajah &amp; GPS)</th>
                  <th class="pb-2.5 pr-3">Keterangan / Lokasi Piket</th>
                  ${(roleCfg.canEdit || roleCfg.canDelete) ? '<th class="pb-2.5 text-right">Aksi</th>' : ''}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${dutas.map((d, idx) => {
                  const rec = dayRecords.find((r) => r.duta_id === d.id) || { status: 'Hadir', jam_masuk: '', jam_pulang: '', keterangan: '' };
                  return `
                    <tr class="hover:bg-slate-50/70" data-duta-row="${d.id}">
                      <td class="py-2.5 pr-3 text-slate-500">${idx + 1}</td>
                      <td class="py-2.5 pr-3">
                        <div class="font-bold text-slate-900 flex items-center gap-1.5">
                          ${this.getCountryFlagHtml(d.kewarganegaraan, 'w-4 h-3')}
                          <span>${escapeHtml(d.nama_lengkap)}</span>
                        </div>
                        <div class="text-[10px] text-slate-400">${escapeHtml(d.nim)} &bull; ${escapeHtml(d.gelar)}</div>
                      </td>
                      <td class="py-2.5 pr-3">
                        <select name="status_${d.id}" class="duta-abs-status px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold text-xs">
                          ${['Hadir', 'Izin', 'Sakit', 'Alpa'].map((st) =>
                            `<option value="${st}" ${rec.status === st ? 'selected' : ''}>${st}</option>`
                          ).join('')}
                        </select>
                      </td>
                      <td class="py-2.5 pr-3">
                        <div class="flex items-center gap-2">
                          ${rec.foto_masuk ? `
                            <img src="${rec.foto_masuk}" onclick="AdmisiModules.duta.viewSelfieModal('Masuk: ${escapeHtml(d.nama_lengkap)}', '${rec.foto_masuk}', '${escapeHtml(rec.jam_masuk || '')} • ${rec.jarak_masuk ?? '-'}m (${escapeHtml(rec.coord_masuk || '')})')" class="w-9 h-9 rounded-lg object-cover border border-emerald-300 cursor-pointer shrink-0" title="Klik perbesar foto" />
                          ` : ''}
                          <div>
                            <input name="jam_${d.id}" type="time" value="${escapeHtml(rec.jam_masuk || '')}" class="px-2 py-1 rounded-lg border border-slate-200 text-xs" />
                            ${rec.jarak_masuk !== undefined ? `<div class="text-[10px] text-emerald-700 font-semibold mt-0.5">${rec.jarak_masuk}m dari Siber</div>` : ''}
                          </div>
                        </div>
                      </td>
                      <td class="py-2.5 pr-3">
                        <div class="flex items-center gap-2">
                          ${rec.foto_pulang ? `
                            <img src="${rec.foto_pulang}" onclick="AdmisiModules.duta.viewSelfieModal('Pulang: ${escapeHtml(d.nama_lengkap)}', '${rec.foto_pulang}', '${escapeHtml(rec.jam_pulang || '')} • ${rec.jarak_pulang ?? '-'}m (${escapeHtml(rec.coord_pulang || '')})')" class="w-9 h-9 rounded-lg object-cover border border-amber-300 cursor-pointer shrink-0" title="Klik perbesar foto" />
                          ` : ''}
                          <div>
                            <input name="jam_pulang_${d.id}" type="time" value="${escapeHtml(rec.jam_pulang || '')}" class="px-2 py-1 rounded-lg border border-slate-200 text-xs" />
                            ${rec.jarak_pulang !== undefined ? `<div class="text-[10px] text-amber-700 font-semibold mt-0.5">${rec.jarak_pulang}m dari Siber</div>` : ''}
                          </div>
                        </div>
                      </td>
                      <td class="py-2.5 pr-3">
                        <input name="ket_${d.id}" type="text" value="${escapeHtml(rec.keterangan || '')}" placeholder="Contoh: Piket Ruang Admisi" class="w-full min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                      </td>
                      ${(roleCfg.canEdit || roleCfg.canDelete) ? `
                        <td class="py-2.5 text-right whitespace-nowrap">
                          <div class="inline-flex items-center gap-1">
                            ${roleCfg.canEdit ? `
                              <button type="button" onclick="AdmisiModules.duta.openEditAbsensiModal('${d.id}')" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer" title="Edit Absensi">
                                <i class="fa-solid fa-pen-to-square"></i>
                              </button>
                            ` : ''}
                            ${roleCfg.canDelete ? `
                              <button type="button" onclick="AdmisiModules.duta.deleteAbsensiRow('${d.id}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus Absensi">
                                <i class="fa-solid fa-trash-can"></i>
                              </button>
                            ` : ''}
                          </div>
                        </td>
                      ` : ''}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${!dutaSessionId ? `
            <div class="flex justify-end pt-2 border-t border-slate-100">
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold shadow-sm cursor-pointer">
                <i class="fa-solid fa-floppy-disk mr-1.5"></i>Simpan Perubahan Absensi (${this.absensiDate})
              </button>
            </div>
          ` : ''}
        </form>
      </div>
    `;
  },

  renderLaporanTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const dutas = (db.duta_kampus || []).filter((d) => !dutaSessionId || d.id === dutaSessionId);
    const laporan = (db.duta_laporan || []).filter((l) => {
      if (dutaSessionId && l.duta_id !== dutaSessionId) return false;
      const d = l.tanggal || '';
      if (this.laporanFilterDate && !this.laporanFilterDateTo && d !== this.laporanFilterDate) return false;
      if (this.laporanFilterDate && this.laporanFilterDateTo && (d < this.laporanFilterDate || d > this.laporanFilterDateTo)) return false;
      if (!this.laporanFilterDate && this.laporanFilterDateTo && d > this.laporanFilterDateTo) return false;
      if (!dutaSessionId && this.laporanFilterDuta !== 'Semua' && l.duta_id !== this.laporanFilterDuta) return false;
      return true;
    });
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <!-- Form Laporan Harian -->
        <div class="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs self-start">
          <h3 class="text-sm font-bold text-slate-900 mb-1">Input Laporan Harian Duta</h3>
          <p class="text-xs text-slate-500 mb-4">Catat aktivitas harian, piket layanan, atau tugas promosi Duta Kampus.</p>
          <form onsubmit="AdmisiModules.duta.submitLaporan(event)" class="space-y-3 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Pilih Duta Kampus</label>
              <select name="duta_id" required class="w-full px-3 py-2 rounded-xl border border-slate-200">
                ${dutas.map((d) => `<option value="${d.id}">${escapeHtml(d.nama_lengkap)} (${escapeHtml(d.gelar)})</option>`).join('')}
              </select>
            </div>
            <div class="grid grid-cols-3 gap-2">
              <div class="col-span-3 sm:col-span-1">
                <label class="block font-semibold text-slate-700 mb-1">Tanggal</label>
                <input name="tanggal" type="date" value="${new Date().toISOString().slice(0, 10)}" required class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Mulai</label>
                <input name="jam_mulai" type="time" value="08:00" required class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Selesai</label>
                <input name="jam_selesai" type="time" value="16:00" required class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Lokasi / Pos Tugas</label>
              <input name="lokasi_tugas" required placeholder="Contoh: Meja Layanan Admisi / Studio Konten" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Uraian Kegiatan Harian</label>
              <textarea name="uraian_kegiatan" rows="3" required placeholder="Detail aktivitas yang dilakukan..." class="w-full px-3 py-2 rounded-xl border border-slate-200"></textarea>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Output / Capaian</label>
              <input name="output_capaian" placeholder="Contoh: Melayani 15 tamu & 2 video Reels" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Dokumentasi (Foto/PDF, maks 10 MB ke Cloud)</label>
              <input name="berkas_file" type="file" accept="image/*,.pdf" class="w-full text-[11px] text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:font-semibold file:bg-emerald-50 file:text-emerald-700 cursor-pointer" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold shadow-xs cursor-pointer">
              <i class="fa-solid fa-paper-plane mr-1.5"></i>Simpan Laporan Harian
            </button>
          </form>
        </div>

        <!-- Daftar Laporan Harian -->
        <div class="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Rekap Laporan Harian Duta Kampus</h3>
              <p class="text-xs text-slate-500">Menampilkan ${laporan.length} laporan kegiatan harian</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button onclick="AdmisiModules.duta.exportLaporanExcel('${dutaSessionId || 'all'}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1"></i>Excel (.xlsx + TTD)
              </button>
              <button onclick="AdmisiModules.duta.exportLaporanCSV('${dutaSessionId || 'all'}')" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1"></i>CSV
              </button>
              <button onclick="AdmisiModules.duta.openPrintOptionModal('laporan')" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1"></i>Cetak (+ TTD)
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span class="font-bold text-slate-600">Tanggal:</span>
            <input type="date" value="${this.laporanFilterDate}" onchange="AdmisiModules.duta.setFilter('laporanFilterDate', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white" title="Tanggal / Dari Tanggal" />
            <span class="text-slate-400">s.d.</span>
            <input type="date" value="${this.laporanFilterDateTo}" onchange="AdmisiModules.duta.setFilter('laporanFilterDateTo', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white" title="Sampai Tanggal (Opsional)" />
            <select onchange="AdmisiModules.duta.setFilter('laporanFilterDuta', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
              <option value="Semua">- Semua Duta Kampus -</option>
              ${dutas.map((d) => `<option value="${d.id}" ${this.laporanFilterDuta === d.id ? 'selected' : ''}>${escapeHtml(d.nama_lengkap)}</option>`).join('')}
            </select>
            ${(this.laporanFilterDate || this.laporanFilterDateTo || this.laporanFilterDuta !== 'Semua') ? `
              <button onclick="AdmisiModules.duta.laporanFilterDate=''; AdmisiModules.duta.laporanFilterDateTo=''; AdmisiModules.duta.laporanFilterDuta='Semua'; AdmisiModules.duta.render();" class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-slate-600 cursor-pointer">Semua Hari</button>
            ` : ''}
          </div>

          <div class="overflow-x-auto border border-slate-200 rounded-xl">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <th class="px-3 py-2.5 text-center w-10">No</th>
                  <th class="px-3 py-2.5 whitespace-nowrap">Tanggal &amp; Jam</th>
                  <th class="px-3 py-2.5">Nama Duta</th>
                  <th class="px-3 py-2.5">Asal</th>
                  <th class="px-3 py-2.5">Lokasi Tugas</th>
                  <th class="px-3 py-2.5">Uraian Kegiatan</th>
                  <th class="px-3 py-2.5">Output / Capaian</th>
                  <th class="px-3 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${laporan.length === 0 ? `
                  <tr>
                    <td colspan="8" class="px-4 py-8 text-center text-slate-400">
                      Belum ada laporan harian untuk filter ini. Isi form di samping atau saat <strong>Absen Pulang</strong> agar langsung muncul di tabel ini.
                    </td>
                  </tr>
                ` : laporan.map((l, idx) => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="px-3 py-2.5 text-center text-slate-500">${idx + 1}</td>
                    <td class="px-3 py-2.5 whitespace-nowrap">
                      <div class="font-bold text-slate-800">${escapeHtml(l.tanggal)}</div>
                      <div class="text-[10px] text-slate-400">${escapeHtml(l.jam_mulai)} - ${escapeHtml(l.jam_selesai)}</div>
                    </td>
                    <td class="px-3 py-2.5 font-bold text-slate-900">${escapeHtml(l.nama_duta)}</td>
                    <td class="px-3 py-2.5">${escapeHtml(l.kewarganegaraan || 'Indonesia')}</td>
                    <td class="px-3 py-2.5"><span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-bold">${escapeHtml(l.lokasi_tugas)}</span></td>
                    <td class="px-3 py-2.5 min-w-[180px] text-slate-700">${escapeHtml(l.uraian_kegiatan)}</td>
                    <td class="px-3 py-2.5 text-indigo-700 font-semibold">${escapeHtml(l.output_capaian || '-')}</td>
                    <td class="px-3 py-2.5 text-right whitespace-nowrap">
                      ${l.berkas_data ? `<a href="${l.berkas_data}" target="_blank" class="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-[10px] mr-1" title="Lihat Dokumentasi"><i class="fa-solid fa-paperclip"></i></a>` : ''}
                      ${roleCfg.canDelete ? `<button onclick="AdmisiModules.duta.deleteLaporan('${l.id}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderWaTab() {
    const dutas = window.AdmisiStore.getDB().duta_kampus || [];
    const validDutas = dutas.filter((d) => d.no_hp && d.no_hp !== '-' && d.no_hp.replace(/\D/g, '').length >= 8);
    const { escapeHtml } = window.AdmisiUtils;
    const autoCfg = this.getWaAutoConfig();

    return `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <!-- Left: Compose & Broadcast WA Duta + Auto Reminder -->
        <div class="xl:col-span-5 space-y-5 self-start">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Share Informasi WhatsApp ke Duta Kampus</h3>
              <p class="text-xs text-slate-500 mt-0.5">Tulis pesan sekali, lalu kirim ke <strong>semua Duta</strong> terpilih atau klik ikon WA untuk kirim <strong>personal</strong>.</p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="AdmisiModules.duta.applyWaTemplate('piket')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold cursor-pointer">Template Jadwal Piket</button>
              <button type="button" onclick="AdmisiModules.duta.applyWaTemplate('rapat')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[11px] font-bold cursor-pointer">Template Undangan Rapat</button>
              <button type="button" onclick="AdmisiModules.duta.applyWaTemplate('absen')" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer">Pengingat Absen &amp; Laporan</button>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Isi Pesan Informasi</label>
              <textarea id="duta-wa-message" rows="4" placeholder="Assalamu'alaikum rekan-rekan Duta Kampus UINSSC..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600">Assalamu'alaikum Wr. Wb.
Informasi untuk seluruh Duta Kampus UIN Siber Syekh Nurjati Cirebon:
Jangan lupa melakukan Absen Masuk/Pulang (GPS + Rekam Wajah) serta mengisi Laporan Harian di Admisi Superapps. Terima kasih.</textarea>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onclick="AdmisiModules.duta.broadcastWaSelected(false)" class="py-2.5 px-3 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
                <i class="fa-brands fa-whatsapp mr-1.5"></i>Share ke Duta Terpilih
              </button>
              <button type="button" onclick="AdmisiModules.duta.broadcastWaSelected(true)" class="py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-bullhorn mr-1.5"></i>Share ke Semua (${validDutas.length})
              </button>
            </div>
            <div class="flex flex-wrap gap-2 pt-1">
              <button type="button" onclick="AdmisiModules.duta.copyAllWaNumbers()" class="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                <i class="fa-regular fa-copy mr-1"></i>Salin Semua No. WA
              </button>
              <button type="button" onclick="AdmisiModules.duta.copyWaMessage()" class="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                <i class="fa-regular fa-paste mr-1"></i>Salin Pesan
              </button>
            </div>
          </div>

          <!-- Auto Reminder Schedule Card -->
          <div class="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <i class="fa-solid fa-clock text-emerald-600"></i>Pengingat Otomatis WA
                </h3>
                <p class="text-[11px] text-slate-500 mt-0.5">
                  Jadwal: <strong>07:30 WIB</strong> (Absen Masuk) &amp; <strong>16:00 WIB</strong> (Absen Pulang) &bull; Senin–Jumat (Sabtu &amp; Minggu libur).
                </p>
              </div>
              <label class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 cursor-pointer shrink-0">
                <input id="duta-auto-enabled" type="checkbox" ${autoCfg.enabled ? 'checked' : ''} class="accent-emerald-600 w-4 h-4" />
                <span>Aktif</span>
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Provider WA Gateway</label>
                <select id="duta-auto-provider" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="fonnte" ${autoCfg.provider === 'fonnte' ? 'selected' : ''}>Fonnte (api.fonnte.com)</option>
                  <option value="wablas" ${autoCfg.provider === 'wablas' ? 'selected' : ''}>Wablas</option>
                  <option value="webhook" ${autoCfg.provider === 'webhook' ? 'selected' : ''}>Custom Webhook</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">API Token / Webhook URL</label>
                <input id="duta-auto-token" type="password" value="${escapeHtml(autoCfg.token)}" placeholder="Token Fonnte / URL Webhook" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs" />
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 mb-1">Pesan Otomatis Pagi (07:30 WIB - Absen Masuk)</label>
              <textarea id="duta-auto-msg-pagi" rows="2" class="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-[11px]">${escapeHtml(autoCfg.msgPagi)}</textarea>
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 mb-1">Pesan Otomatis Sore (16:00 WIB - Absen Pulang)</label>
              <textarea id="duta-auto-msg-sore" rows="2" class="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-[11px]">${escapeHtml(autoCfg.msgSore)}</textarea>
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 mb-1">Kontak Tujuan Test (agar tidak mengganggu Duta lain)</label>
              <select id="duta-auto-test-target" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                ${validDutas.map((d) => `<option value="${escapeHtml(d.no_hp)}">${escapeHtml(d.nama_lengkap)} (${escapeHtml(d.no_hp)})</option>`).join('')}
                <option value="__checked__">-- Sesuai yang dicentang di tabel --</option>
              </select>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="AdmisiModules.duta.saveWaAutoConfig()" class="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer">
                <i class="fa-solid fa-floppy-disk mr-1"></i>Simpan Jadwal
              </button>
              <button type="button" onclick="AdmisiModules.duta.sendAutoWaReminder('pagi', true)" class="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold cursor-pointer">
                Test Pagi
              </button>
              <button type="button" onclick="AdmisiModules.duta.sendAutoWaReminder('sore', true)" class="py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer">
                Test Sore
              </button>
            </div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[10px] text-slate-600 leading-relaxed space-y-1">
              <div><strong>Sinkronisasi Otomatis Server 24/7:</strong> Jadwal Vercel (<code class="font-mono">07:30</code> &amp; <code class="font-mono">16:00 WIB</code>, Senin–Jumat) otomatis membaca nomor WA Duta dari Firestore (jika <em>Anonymous Auth</em> Firebase aktif) atau <code class="font-mono">DUTA_WA_NUMBERS</code> di Vercel.</div>
              <div class="flex flex-wrap items-center gap-3">
                <button type="button" onclick="AdmisiModules.duta.checkServerWaSync()" class="text-indigo-700 font-bold underline cursor-pointer">Cek Status Sinkronisasi Server</button>
                <button type="button" onclick="AdmisiModules.duta.copyEnvWaNumbers()" class="text-emerald-700 font-bold underline cursor-pointer">Salin format DUTA_WA_NUMBERS</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Daftar Nomor WA Duta -->
        <div class="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Daftar Kontak WhatsApp Duta Kampus (${validDutas.length} Aktif)</h3>
              <p class="text-xs text-slate-500">Klik tombol WhatsApp hijau pada tiap Duta untuk kirim pesan personal secara langsung.</p>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <button type="button" onclick="AdmisiModules.duta.toggleAllWaChecks(true)" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer">Pilih Semua</button>
              <button type="button" onclick="AdmisiModules.duta.toggleAllWaChecks(false)" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer">Batal</button>
            </div>
          </div>
          <div class="overflow-x-auto max-h-[520px] overflow-y-auto border border-slate-200 rounded-xl">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="sticky top-0 bg-slate-100 z-10">
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <th class="px-3 py-2.5 w-8 text-center">Pilih</th>
                  <th class="px-3 py-2.5">Nama Duta &amp; Gelar</th>
                  <th class="px-3 py-2.5">No. WhatsApp</th>
                  <th class="px-3 py-2.5 text-right">Chat Personal</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${dutas.map((d) => {
                  const hasWa = d.no_hp && d.no_hp !== '-' && d.no_hp.replace(/\D/g, '').length >= 8;
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="px-3 py-2.5 text-center">
                        ${hasWa ? `<input type="checkbox" class="duta-wa-check accent-emerald-600" value="${escapeHtml(d.no_hp)}" data-name="${escapeHtml(d.nama_lengkap)}" checked />` : '<span class="text-slate-300">-</span>'}
                      </td>
                      <td class="px-3 py-2.5">
                        <div class="font-bold text-slate-900">${escapeHtml(d.nama_lengkap)}</div>
                        <div class="text-[10px] text-slate-500">${escapeHtml(d.gelar)} &bull; ${escapeHtml(d.fakultas)}</div>
                      </td>
                      <td class="px-3 py-2.5 font-mono text-slate-700">${escapeHtml(d.no_hp || '-')}</td>
                      <td class="px-3 py-2.5 text-right whitespace-nowrap">
                        ${hasWa ? `
                          <button type="button" onclick="AdmisiModules.duta.sendWaPersonal('${escapeHtml(d.no_hp)}', '${escapeHtml(d.nama_lengkap).replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer">
                            <i class="fa-brands fa-whatsapp text-sm"></i>Kirim WA
                          </button>
                        ` : '<span class="text-[11px] text-slate-400 italic">No. belum diisi</span>'}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  applyWaTemplate(type) {
    const box = document.getElementById('duta-wa-message');
    if (!box) return;
    if (type === 'piket') {
      box.value = "Assalamu'alaikum Wr. Wb.\nDiinformasikan kepada Duta Kampus UINSSC yang bertugas piket hari ini di Ruang Layanan Admisi Gedung Siber agar hadir tepat waktu dan melakukan Absen Masuk (GPS + Wajah). Terima kasih.";
    } else if (type === 'rapat') {
      box.value = "Assalamu'alaikum Wr. Wb.\nMengundang seluruh Duta Kampus UIN Siber Syekh Nurjati Cirebon untuk menghadiri Rapat Koordinasi Promosi & Admisi.\nHari/Tanggal: ...\nWaktu: ...\nTempat: Ruang Admisi Gedung Siber.\nMohon kehadirannya tepat waktu.";
    } else {
      box.value = "Assalamu'alaikum Wr. Wb.\nPengingat untuk seluruh Duta Kampus yang bertugas hari ini: sebelum Absen Pulang, pastikan sudah mengisi Laporan Harian di aplikasi Admisi Superapps. Terima kasih.";
    }
  },

  toggleAllWaChecks(checked) {
    document.querySelectorAll('.duta-wa-check').forEach((cb) => { cb.checked = checked; });
  },

  buildDutaWaUrl(phone, text = '') {
    let cleaned = String(phone || '').replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = '62' + cleaned.slice(1);
    if (!cleaned.startsWith('62') && cleaned.length > 0) cleaned = '62' + cleaned;
    if (!cleaned || cleaned.length < 8) return '';
    return text ? `https://wa.me/${cleaned}?text=${encodeURIComponent(text)}` : `https://wa.me/${cleaned}`;
  },

  sendWaPersonal(phone, name) {
    const msg = document.getElementById('duta-wa-message')?.value || '';
    const personalized = msg.replace(/\{nama\}/gi, name || '');
    const url = this.buildDutaWaUrl(phone, personalized);
    if (!url) {
      window.AdmisiApp.toast('Nomor WhatsApp tidak valid.', 'warning');
      return;
    }
    window.open(url, '_blank');
  },

  broadcastWaSelected(sendAll = false) {
    const msg = document.getElementById('duta-wa-message')?.value || '';
    const checks = Array.from(document.querySelectorAll('.duta-wa-check')).filter((cb) => sendAll || cb.checked);
    if (checks.length === 0) {
      window.AdmisiApp.toast('Pilih minimal 1 nomor WA Duta Kampus.', 'warning');
      return;
    }
    if (checks.length > 3 && !confirm(`Akan membuka ${checks.length} tab WhatsApp untuk mengirim pesan ke Duta terpilih. Pastikan pop-up diizinkan browser. Lanjutkan?`)) {
      return;
    }
    checks.forEach((cb, idx) => {
      const url = this.buildDutaWaUrl(cb.value, msg);
      if (!url) return;
      setTimeout(() => window.open(url, '_blank'), idx * 350);
    });
    window.AdmisiApp.toast(`Membuka WhatsApp untuk ${checks.length} Duta Kampus.`, 'success');
  },

  copyAllWaNumbers() {
    const dutas = window.AdmisiStore.getDB().duta_kampus || [];
    const nums = dutas.map((d) => d.no_hp).filter((n) => n && n !== '-' && n.replace(/\D/g, '').length >= 8);
    navigator.clipboard?.writeText(nums.join(', '));
    window.AdmisiApp.toast(`${nums.length} nomor WA Duta disalin ke clipboard!`, 'success');
  },

  copyWaMessage() {
    const msg = document.getElementById('duta-wa-message')?.value || '';
    navigator.clipboard?.writeText(msg);
    window.AdmisiApp.toast('Teks pesan disalin ke clipboard!', 'success');
  },

  getWaAutoConfig() {
    const def = {
      enabled: true,
      provider: 'fonnte',
      token: '',
      msgPagi: "Assalamu'alaikum Wr. Wb.\nPengingat Absen Masuk Duta Kampus UIN Siber Syekh Nurjati Cirebon (07:30 WIB).\nSilakan segera melakukan Absen Masuk (GPS + Rekam Wajah) melalui Admisi Superapps. Semangat bertugas!",
      msgSore: "Assalamu'alaikum Wr. Wb.\nPengingat Absen Pulang Duta Kampus UIN Siber Syekh Nurjati Cirebon (16:00 WIB).\nJangan lupa mengisi Laporan Harian terlebih dahulu sebelum melakukan Absen Pulang di Admisi Superapps. Terima kasih.",
    };
    try {
      const saved = JSON.parse(localStorage.getItem('admisi_duta_wa_auto_cfg') || 'null');
      return saved ? { ...def, ...saved } : def;
    } catch (_) {
      return def;
    }
  },

  saveWaAutoConfig() {
    const cfg = {
      enabled: !!document.getElementById('duta-auto-enabled')?.checked,
      provider: document.getElementById('duta-auto-provider')?.value || 'fonnte',
      token: (document.getElementById('duta-auto-token')?.value || '').trim(),
      msgPagi: document.getElementById('duta-auto-msg-pagi')?.value || '',
      msgSore: document.getElementById('duta-auto-msg-sore')?.value || '',
    };
    localStorage.setItem('admisi_duta_wa_auto_cfg', JSON.stringify(cfg));
    window.AdmisiApp.toast('Pengaturan pengingat otomatis WA (07:30 & 16:00 WIB, Senin–Jumat) disimpan!', 'success');
  },

  copyEnvWaNumbers() {
    const dutas = window.AdmisiStore.getDB().duta_kampus || [];
    const nums = dutas
      .map((d) => String(d.no_hp || '').replace(/\D/g, ''))
      .map((n) => (n.startsWith('0') ? '62' + n.slice(1) : !n.startsWith('62') && n ? '62' + n : n))
      .filter((n) => n.length >= 9);
    const unique = Array.from(new Set(nums));
    navigator.clipboard?.writeText(unique.join(','));
    window.AdmisiApp.toast(`${unique.length} nomor format 628xxx disalin untuk DUTA_WA_NUMBERS!`, 'success');
  },

  async checkServerWaSync() {
    try {
      const res = await fetch('/api/duta-wa-reminder?dryrun=1&force=1');
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        window.AdmisiApp.toast('Gagal mengecek endpoint server.', 'error');
        return;
      }
      if (json.source === 'firestore') {
        window.AdmisiApp.toast(`Sinkronisasi Otomatis Aktif! Server membaca ${json.recipientCount} nomor WA langsung dari Firestore (Token Fonnte: ${json.hasToken ? 'Siap' : 'Belum diset'}).`, 'success');
      } else if (json.source === 'env') {
        window.AdmisiApp.toast(`Server memakai DUTA_WA_NUMBERS (${json.recipientCount} nomor). Aktifkan Anonymous Auth di Firebase agar otomatis tanpa update Vercel.`, 'info');
      } else {
        window.AdmisiApp.toast('Belum ada nomor terbaca di server. Aktifkan Anonymous Auth di Firebase atau isi DUTA_WA_NUMBERS di Vercel.', 'warning');
      }
    } catch (err) {
      window.AdmisiApp.toast(`Gagal cek sinkronisasi: ${err.message}`, 'error');
    }
  },

  async sendAutoWaReminder(slot = 'pagi', isTest = false) {
    const cfg = this.getWaAutoConfig();
    const normalize = (raw) => {
      let n = String(raw || '').replace(/\D/g, '');
      if (n.startsWith('0')) n = '62' + n.slice(1);
      if (!n.startsWith('62') && n) n = '62' + n;
      return n.length >= 9 ? n : '';
    };
    const dutas = window.AdmisiStore.getDB().duta_kampus || [];
    let nums = [];
    if (isTest) {
      const targetVal = document.getElementById('duta-auto-test-target')?.value || '';
      if (targetVal === '__checked__') {
        nums = Array.from(document.querySelectorAll('.duta-wa-check:checked')).map((cb) => normalize(cb.value)).filter(Boolean);
      } else if (targetVal) {
        const single = normalize(targetVal);
        if (single) nums = [single];
      }
    } else {
      nums = dutas.map((d) => normalize(d.no_hp)).filter(Boolean);
    }
    nums = Array.from(new Set(nums));
    if (nums.length === 0) {
      window.AdmisiApp.toast('Pilih minimal 1 nomor WA tujuan yang valid.', 'warning');
      return;
    }
    const message = slot === 'sore' ? cfg.msgSore : cfg.msgPagi;
    const liveToken = (document.getElementById('duta-auto-token')?.value || cfg.token || '').trim();
    const liveProvider = document.getElementById('duta-auto-provider')?.value || cfg.provider || 'fonnte';
    const liveMsg = slot === 'sore'
      ? (document.getElementById('duta-auto-msg-sore')?.value || cfg.msgSore)
      : (document.getElementById('duta-auto-msg-pagi')?.value || cfg.msgPagi);

    try {
      const res = await fetch('/api/duta-wa-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slot,
          force: true,
          targets: nums,
          message: liveMsg || message,
          provider: liveProvider,
          token: liveToken,
        }),
      });
      const json = await res.json().catch(() => ({}));
      const ok = res.ok && json?.ok === true;
      window.AdmisiApp.toast(
        ok
          ? `Pengingat WA (${slot === 'pagi' ? '07:30 Masuk' : '16:00 Pulang'}) terkirim ke ${json.recipientCount || nums.length} Duta!`
          : `Gagal mengirim: ${json?.error || json?.data?.reason || 'Periksa Token Fonnte / status Device Connect.'}`,
        ok ? 'success' : 'error'
      );
    } catch (err) {
      window.AdmisiApp.toast(`Gagal koneksi ke server /api/duta-wa-reminder: ${err.message}`, 'error');
    }
  },

  startWaReminderWatcher() {
    if (this._waWatcherStarted) return;
    this._waWatcherStarted = true;
    const checkSchedule = () => {
      const cfg = this.getWaAutoConfig();
      if (!cfg.enabled) return;
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Jakarta',
        weekday: 'short',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
      if (parts.weekday === 'Sat' || parts.weekday === 'Sun') return; // Sabtu & Minggu libur
      const hhmm = Number(parts.hour) * 60 + Number(parts.minute);
      let slot = '';
      if (hhmm >= 7 * 60 + 30 && hhmm <= 7 * 60 + 35) slot = 'pagi';
      if (hhmm >= 16 * 60 && hhmm <= 16 * 60 + 5) slot = 'sore';
      if (!slot) return;

      const sentKey = `admisi_duta_wa_sent_${parts.year}-${parts.month}-${parts.day}_${slot}`;
      if (localStorage.getItem(sentKey)) return;
      localStorage.setItem(sentKey, new Date().toISOString());

      if (cfg.token) {
        this.sendAutoWaReminder(slot, false);
      } else {
        window.AdmisiApp.toast(
          `Waktunya pengingat WA Duta (${slot === 'pagi' ? '07:30 Absen Masuk' : '16:00 Absen Pulang'}). Buka tab Daftar WA & Share untuk mengirim.`,
          'info'
        );
      }
    };
    setInterval(checkSchedule, 30000);
  },

  markAllHadir() {
    document.querySelectorAll('.duta-abs-status').forEach((sel) => { sel.value = 'Hadir'; });
    window.AdmisiApp.toast('Semua Duta ditandai Hadir. Klik Simpan Absensi untuk menyimpan.', 'info');
  },

  openEditAbsensiModal(dutaId) {
    const db = window.AdmisiStore.getDB();
    const duta = (db.duta_kampus || []).find((d) => d.id === dutaId);
    if (!duta) return;
    const rec = (db.duta_absensi || []).find((a) => a.tanggal === this.absensiDate && a.duta_id === dutaId) || {
      status: 'Hadir', jam_masuk: '', jam_pulang: '', keterangan: ''
    };
    const { escapeHtml } = window.AdmisiUtils;
    const body = `
      <form onsubmit="AdmisiModules.duta.submitEditAbsensi(event, '${dutaId}')" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="font-extrabold text-slate-900">${escapeHtml(duta.nama_lengkap)}</div>
          <div class="text-[11px] text-slate-500">Tanggal: ${this.absensiDate} &bull; ${escapeHtml(duta.gelar)}</div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Status Kehadiran</label>
          <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200">
            ${['Hadir', 'Izin', 'Sakit', 'Alpa'].map((st) =>
              `<option value="${st}" ${rec.status === st ? 'selected' : ''}>${st}</option>`
            ).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jam Masuk</label>
            <input name="jam_masuk" type="time" value="${escapeHtml(rec.jam_masuk || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jam Pulang</label>
            <input name="jam_pulang" type="time" value="${escapeHtml(rec.jam_pulang || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Keterangan / Lokasi Piket</label>
          <input name="keterangan" value="${escapeHtml(rec.keterangan || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal('Edit Absensi Duta (Super Admin)', body);
  },

  submitEditAbsensi(e, dutaId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.updateSingleDutaAbsensi(this.absensiDate, dutaId, Object.fromEntries(fd.entries()));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data absensi diperbarui & disinkronkan ke Database + Google Drive.', 'success');
    this.render();
  },

  deleteAbsensiRow(dutaId) {
    if (!confirm(`Hapus data absensi tanggal ${this.absensiDate} untuk Duta ini?`)) return;
    const res = window.AdmisiStore.deleteDutaAbsensi(this.absensiDate, dutaId);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Data absensi berhasil dihapus.', 'info');
    this.render();
  },

  syncAbsensiDrive() {
    const res = window.AdmisiStore.syncAbsensiDayToGoogleDrive(this.absensiDate);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'warning');
      return;
    }
    window.AdmisiApp.toast(`Rekap absensi ${this.absensiDate} (${res.count} data) dikirim ke Google Drive!`, 'success');
  },

  submitAbsensi(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const dutas = window.AdmisiStore.getDB().duta_kampus || [];
    const records = dutas.map((d) => ({
      duta_id: d.id,
      status: fd.get(`status_${d.id}`) || 'Hadir',
      jam_masuk: fd.get(`jam_${d.id}`) || '',
      jam_pulang: fd.get(`jam_pulang_${d.id}`) || '',
      keterangan: fd.get(`ket_${d.id}`) || ''
    }));
    window.AdmisiStore.saveDutaAbsensi(this.absensiDate, records);
    window.AdmisiApp.toast(`Absensi tanggal ${this.absensiDate} berhasil disimpan.`, 'success');
    this.render();
  },

  stopCameraStream() {
    if (this._camStream) {
      this._camStream.getTracks().forEach((t) => t.stop());
      this._camStream = null;
    }
  },

  viewSelfieModal(title, imgData, metaText) {
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(title, `
      <div class="space-y-3 text-center text-xs">
        <img src="${imgData}" alt="Selfie Absensi" class="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200 mx-auto" />
        <div class="text-slate-600 font-semibold">${escapeHtml(metaText)}</div>
      </div>
    `);
  },

  hasLaporanOnDate(dutaId, tanggal) {
    const laporan = window.AdmisiStore.getDB().duta_laporan || [];
    return laporan.some((l) => l.duta_id === dutaId && l.tanggal === tanggal);
  },

  refreshCheckoutReportBox() {
    const box = document.getElementById('duta-checkout-report-box');
    if (!box) return;
    const tipe = document.getElementById('duta-abs-tipe')?.value || 'masuk';
    const dutaId = document.getElementById('duta-abs-select')?.value || '';
    if (tipe !== 'pulang') {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    box.classList.remove('hidden');
    const sudahIsi = this.hasLaporanOnDate(dutaId, this.absensiDate);
    if (sudahIsi) {
      box.innerHTML = `
        <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-2">
          <i class="fa-solid fa-circle-check text-emerald-600 text-sm"></i>
          <span>Laporan harian tanggal ${this.absensiDate} sudah tercatat. Anda dapat langsung mengirim Absen Pulang.</span>
        </div>
      `;
    } else {
      box.innerHTML = `
        <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5">
          <div class="text-[11px] font-extrabold text-amber-900 flex items-center gap-1.5">
            <i class="fa-solid fa-triangle-exclamation text-amber-600"></i>
            <span>Belum ada laporan hari ini! Silakan isi laporan harian untuk dapat Absen Pulang:</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 mb-1">Lokasi / Pos Tugas *</label>
              <input name="lokasi_tugas" value="Ruang Layanan Admisi Gedung Siber" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 mb-1">Jam Mulai Tugas</label>
              <input name="jam_mulai" type="time" value="08:00" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            </div>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-700 mb-1">Uraian Kegiatan Harian *</label>
            <textarea id="duta-checkout-uraian" name="uraian_kegiatan" rows="2" placeholder="Wajib diisi: detail kegiatan hari ini..." class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"></textarea>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 mb-1">Output / Capaian</label>
              <input name="output_capaian" placeholder="Contoh: Melayani tamu & konten" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 mb-1">Foto Dokumentasi (Opsional)</label>
              <input name="laporan_file" type="file" accept="image/*,.pdf" class="w-full text-[10px] text-slate-600 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-amber-100 file:text-amber-800 file:font-semibold" />
            </div>
          </div>
        </div>
      `;
    }
  },

  openDigitalAbsenModal(defaultTipe = 'masuk') {
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const dutas = (window.AdmisiStore.getDB().duta_kampus || []).filter((d) => !dutaSessionId || d.id === dutaSessionId);
    const { escapeHtml } = window.AdmisiUtils;
    this._capturedPhoto = '';
    this._gpsState = null;

    const body = `
      <form onsubmit="AdmisiModules.duta.submitDigitalAbsen(event)" class="space-y-3.5 text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Duta Kampus *</label>
            <select id="duta-abs-select" name="duta_id" onchange="AdmisiModules.duta.refreshCheckoutReportBox()" required class="w-full px-3 py-2 rounded-xl border border-slate-200">
              ${dutas.map((d) => `<option value="${d.id}">${escapeHtml(d.nama_lengkap)} (${escapeHtml(d.gelar)})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jenis Absensi *</label>
            <select id="duta-abs-tipe" name="tipe" onchange="AdmisiModules.duta.refreshCheckoutReportBox()" required class="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold">
              <option value="masuk" ${defaultTipe === 'masuk' ? 'selected' : ''}>Absen Masuk</option>
              <option value="pulang" ${defaultTipe === 'pulang' ? 'selected' : ''}>Absen Pulang</option>
            </select>
          </div>
        </div>

        <!-- GPS Status Box -->
        <div id="duta-gps-box" class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <div id="duta-gps-text" class="text-[11px] text-slate-600">
            <i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Mendeteksi koordinat GPS Anda...
          </div>
          <button type="button" onclick="AdmisiModules.duta.detectLocation()" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-bold shrink-0 cursor-pointer">
            <i class="fa-solid fa-crosshairs mr-1"></i>Refresh GPS
          </button>
        </div>

        <!-- Camera Face Capture -->
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="font-semibold text-slate-700">Rekam Wajah (Webcam / Kamera Eksternal) *</label>
            <div class="flex flex-wrap items-center gap-1.5">
              <select id="duta-cam-device" onchange="AdmisiModules.duta.startCamera(this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold max-w-[190px]">
                <option value="">Kamera Default</option>
              </select>
              <button type="button" onclick="AdmisiModules.duta.startCamera(document.getElementById('duta-cam-device')?.value || '')" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold cursor-pointer" title="Muat Ulang Kamera">
                <i class="fa-solid fa-rotate-right mr-1"></i>Ulangi
              </button>
              <button type="button" onclick="AdmisiModules.duta.captureFaceSnapshot()" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
                <i class="fa-solid fa-camera mr-1"></i>Ambil Foto Wajah
              </button>
              <label class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">
                <i class="fa-solid fa-mobile-screen-button mr-1"></i>Kamera HP / Upload Selfie
                <input type="file" accept="image/*" capture="user" onchange="AdmisiModules.duta.handleFallbackPhoto(event)" class="hidden" />
              </label>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="rounded-xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center relative">
              <video id="duta-cam-video" autoplay playsinline muted class="w-full h-full object-cover"></video>
              <div id="duta-cam-error" class="hidden absolute inset-0 bg-slate-900/90 text-white p-3 flex flex-col items-center justify-center text-center text-[11px] gap-1.5">
                <i class="fa-solid fa-video-slash text-amber-400 text-lg"></i>
                <div class="font-bold">Kamera browser diblokir / tidak ditemukan</div>
                <div class="text-slate-300">Klik ikon gembok di address bar untuk izinkan Kamera, atau klik <strong>Kamera HP / Upload Selfie</strong>.</div>
              </div>
              <span class="absolute bottom-1.5 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px]">Live Kamera</span>
            </div>
            <div class="rounded-xl overflow-hidden bg-slate-100 border border-slate-200 aspect-video flex items-center justify-center relative">
              <img id="duta-cam-preview" class="hidden w-full h-full object-cover" />
              <div id="duta-cam-placeholder" class="text-[11px] text-slate-400 text-center px-3">
                <i class="fa-solid fa-user-check text-xl mb-1 block"></i>
                Klik <strong>Ambil Foto Wajah</strong> atau <strong>Kamera HP / Upload Selfie</strong>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 mb-1">Keterangan / Lokasi Piket (Opsional)</label>
          <input name="keterangan" placeholder="Contoh: Piket Ruang Admisi Gedung Siber" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>

        <!-- Inline Laporan Harian Wajib saat Absen Pulang -->
        <div id="duta-checkout-report-box" class="hidden"></div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiModules.duta.stopCameraStream(); AdmisiApp.closeModal();" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
            <i class="fa-solid fa-check-circle mr-1.5"></i>Kirim Absensi Digital
          </button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal('Absensi Digital Duta Kampus (GPS + Rekam Wajah)', body);

    setTimeout(() => {
      this.refreshCheckoutReportBox();
      this.detectLocation();
      this.startCamera();
    }, 80);
  },

  async populateCameraDevices(activeId = '') {
    const sel = document.getElementById('duta-cam-device');
    if (!sel || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === 'videoinput');
      if (cams.length === 0) return;
      const { escapeHtml } = window.AdmisiUtils;
      sel.innerHTML = cams.map((c, idx) => {
        const label = c.label || `Kamera ${idx + 1}`;
        const isSel = activeId ? c.deviceId === activeId : idx === 0;
        return `<option value="${escapeHtml(c.deviceId)}" ${isSel ? 'selected' : ''}>${escapeHtml(label)}</option>`;
      }).join('');
    } catch (_) {}
  },

  async startCamera(deviceId = '') {
    this.stopCameraStream();
    const video = document.getElementById('duta-cam-video');
    const errBox = document.getElementById('duta-cam-error');
    if (errBox) errBox.classList.add('hidden');
    if (!video || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (errBox) errBox.classList.remove('hidden');
      return;
    }

    const attempts = deviceId
      ? [
          { video: { deviceId: { exact: deviceId }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
          { video: { deviceId: { ideal: deviceId } }, audio: false },
          { video: true, audio: false }
        ]
      : [
          { video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
          { video: { facingMode: 'user' }, audio: false },
          { video: true, audio: false }
        ];

    let stream = null;
    let lastErr = null;
    for (const constraints of attempts) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (stream) break;
      } catch (err) {
        lastErr = err;
        if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
          break; // Izin ditolak user, tidak perlu retry constraint lain
        }
      }
    }

    if (!stream) {
      if (errBox) {
        errBox.classList.remove('hidden');
        const reason = lastErr?.name === 'NotAllowedError'
          ? 'Izin kamera ditolak. Klik ikon gembok di address bar lalu izinkan Kamera, atau gunakan Kamera HP / Upload Selfie.'
          : 'Kamera sedang dipakai aplikasi lain atau tidak didukung browser ini. Gunakan tombol Kamera HP / Upload Selfie.';
        const descEl = errBox.querySelector('div:nth-child(3)');
        if (descEl) descEl.textContent = reason;
      }
      window.AdmisiApp.toast('Kamera live tidak terbuka. Gunakan tombol hijau "Kamera HP / Upload Selfie".', 'warning');
      return;
    }

    this._camStream = stream;
    video.setAttribute('playsinline', '');
    video.muted = true;
    video.srcObject = stream;
    await video.play().catch(() => {});
    const track = stream.getVideoTracks()[0];
    const activeId = track?.getSettings?.().deviceId || deviceId || '';
    await this.populateCameraDevices(activeId);
  },

  detectLocation() {
    const box = document.getElementById('duta-gps-box');
    const txt = document.getElementById('duta-gps-text');
    if (!navigator.geolocation) {
      if (txt) txt.innerHTML = '<span class="text-rose-600 font-bold">Browser tidak mendukung GPS/Geolocation.</span>';
      return;
    }
    if (txt) txt.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Mengambil titik koordinat GPS...';

    const onSuccess = (pos, modeLabel = 'GPS') => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const dist = this.calcDistanceMeters(lat, lng, this.TARGET_LAT, this.TARGET_LNG);
      const valid = dist <= this.MAX_RADIUS_M;
      this._gpsState = { lat, lng, dist, valid, accuracy: Math.round(pos.coords.accuracy || 0) };
      if (box) {
        box.className = `p-3 rounded-xl border flex items-center justify-between gap-2 ${
          valid ? 'border-emerald-300 bg-emerald-50' : 'border-rose-300 bg-rose-50'
        }`;
      }
      if (txt) {
        txt.innerHTML = valid
          ? `<div class="text-emerald-800 font-bold"><i class="fa-solid fa-circle-check mr-1"></i>Di Dalam Area Gedung Siber UINSSC (${Math.round(dist)} m)</div><div class="text-[10px] text-emerald-700">${lat.toFixed(6)}, ${lng.toFixed(6)} (${modeLabel} ±${Math.round(pos.coords.accuracy || 0)}m)</div>`
          : `<div class="text-rose-700 font-bold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Di Luar Radius Kampus (${Math.round(dist)} m &gt; ${this.MAX_RADIUS_M} m)</div><div class="text-[10px] text-rose-600">${lat.toFixed(6)}, ${lng.toFixed(6)} — Mendekat ke Gedung Siber UINSSC</div>`;
      }
    };

    const onFinalError = (err) => {
      this._gpsState = null;
      if (box) box.className = 'p-3 rounded-xl border border-rose-300 bg-rose-50 flex items-center justify-between gap-2';
      let msg = err?.message || 'Lokasi tidak terbaca.';
      if (err?.code === 1) {
        msg = 'Izin Lokasi diblokir. Aktifkan Lokasi di ikon gembok browser / Pengaturan HP, lalu klik Refresh GPS.';
      } else if (err?.code === 3) {
        msg = 'Sinyal GPS/Jaringan lambat (timeout). Pastikan GPS HP aktif lalu klik Refresh GPS.';
      } else if (err?.code === 2) {
        msg = 'Lokasi tidak tersedia. Nyalakan GPS / Wi-Fi pada perangkat lalu klik Refresh GPS.';
      }
      if (txt) txt.innerHTML = `<span class="text-rose-700 font-bold">${msg}</span>`;
    };

    // Tahap 1: Akurasi tinggi (GPS); jika timeout/unavailable di dalam gedung, otomatis fallback ke Wi-Fi/Seluler
    navigator.geolocation.getCurrentPosition(
      (pos) => onSuccess(pos, 'GPS'),
      (err) => {
        if (err && err.code === 1) {
          onFinalError(err);
          return;
        }
        if (txt) txt.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Sinyal GPS lemah di dalam gedung, mencoba deteksi via Wi-Fi / Jaringan...';
        navigator.geolocation.getCurrentPosition(
          (pos) => onSuccess(pos, 'Wi-Fi/Jaringan'),
          (err2) => onFinalError(err2),
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  },

  drawWatermarkedSnapshot(sourceEl) {
    const preview = document.getElementById('duta-cam-preview');
    const placeholder = document.getElementById('duta-cam-placeholder');
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(sourceEl, 0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(4, 36, 23, 0.72)';
    ctx.fillRect(0, canvas.height - 32, canvas.width, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Arial';
    const sel = document.getElementById('duta-abs-select');
    const tipe = document.getElementById('duta-abs-tipe')?.value === 'pulang' ? 'PULANG' : 'MASUK';
    const dutaName = sel ? sel.options[sel.selectedIndex]?.text.split(' (')[0] : 'Duta';
    const nowStr = new Date().toLocaleString('id-ID');
    const gpsText = this._gpsState ? `${this._gpsState.lat.toFixed(5)}, ${this._gpsState.lng.toFixed(5)} (${Math.round(this._gpsState.dist)}m)` : 'GPS Menunggu';
    ctx.fillText(`[${tipe}] ${dutaName}`, 8, canvas.height - 18);
    ctx.font = '9px Arial';
    ctx.fillText(`${nowStr} | ${gpsText}`, 8, canvas.height - 6);

    this._capturedPhoto = canvas.toDataURL('image/jpeg', 0.55);
    if (preview) {
      preview.src = this._capturedPhoto;
      preview.classList.remove('hidden');
    }
    if (placeholder) placeholder.classList.add('hidden');
    window.AdmisiApp.toast('Foto wajah berhasil direkam!', 'success');
  },

  captureFaceSnapshot() {
    const video = document.getElementById('duta-cam-video');
    if (!video || !video.videoWidth) {
      window.AdmisiApp.toast('Kamera live belum siap. Gunakan tombol Kamera HP / Upload Selfie.', 'warning');
      return;
    }
    this.drawWatermarkedSnapshot(video);
  },

  handleFallbackPhoto(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => this.drawWatermarkedSnapshot(img);
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  },

  async submitDigitalAbsen(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const origBtnHtml = submitBtn ? submitBtn.innerHTML : '';

    try {
      const fd = new FormData(form);
      const dutaId = fd.get('duta_id');
      const tipe = fd.get('tipe') || 'masuk';
      const targetDate = this.absensiDate || new Date().toISOString().slice(0, 10);

      if (!dutaId) {
        window.AdmisiApp.toast('Data Duta Kampus tidak ditemukan. Silakan login ulang.', 'error');
        return;
      }

      if (tipe === 'pulang') {
        const alreadyHasReport = this.hasLaporanOnDate(dutaId, targetDate);
        const uraian = (fd.get('uraian_kegiatan') || '').trim();
        if (!alreadyHasReport && !uraian) {
          window.AdmisiApp.toast('Silakan isi laporan harian terlebih dahulu sebelum absen pulang!', 'warning');
          document.getElementById('duta-checkout-uraian')?.focus();
          return;
        }
      }

      if (!this._gpsState) {
        window.AdmisiApp.toast('Koordinat GPS belum terdeteksi. Klik Refresh GPS dan izinkan lokasi.', 'error');
        return;
      }
      if (!this._gpsState.valid) {
        window.AdmisiApp.toast(`Lokasi Anda berjarak ${Math.round(this._gpsState.dist)}m dari Gedung Siber UINSSC (maks ${this.MAX_RADIUS_M}m).`, 'error');
        return;
      }
      if (!this._capturedPhoto) {
        window.AdmisiApp.toast('Silakan klik Ambil Foto Wajah terlebih dahulu.', 'error');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Menyimpan Absensi...';
      }

      if (tipe === 'pulang' && !this.hasLaporanOnDate(dutaId, targetDate)) {
        const fileInput = form.querySelector('input[name="laporan_file"]');
        const file = fileInput && fileInput.files ? fileInput.files[0] : null;
        const attach = await window.AdmisiStore.uploadAttachment(file, 'duta_kampus');
        if (!attach.ok) {
          window.AdmisiApp.toast(attach.message, 'error');
          return;
        }
        window.AdmisiStore.addDutaLaporan({
          duta_id: dutaId,
          tanggal: targetDate,
          jam_mulai: fd.get('jam_mulai') || '08:00',
          jam_selesai: new Date().toTimeString().slice(0, 5),
          lokasi_tugas: fd.get('lokasi_tugas') || 'Ruang Layanan Admisi Gedung Siber',
          uraian_kegiatan: fd.get('uraian_kegiatan'),
          output_capaian: fd.get('output_capaian') || '',
          berkas_nama: attach.nama,
          berkas_data: attach.data
        });
      }

      const res = window.AdmisiStore.recordDutaFaceAbsensi({
        duta_id: dutaId,
        tanggal: targetDate,
        tipe,
        lat: this._gpsState.lat,
        lng: this._gpsState.lng,
        jarak_m: this._gpsState.dist,
        foto_data: this._capturedPhoto,
        keterangan: fd.get('keterangan')
      });
      if (!res.ok) {
        window.AdmisiApp.toast(res.message, 'error');
        return;
      }
      this.stopCameraStream();
      window.AdmisiApp.closeModal();
      window.AdmisiApp.toast(`Absen ${tipe === 'pulang' ? 'Pulang & Laporan Harian' : 'Masuk'} berhasil direkam!`, 'success');
      this.render();
    } catch (err) {
      window.AdmisiApp.toast('Gagal menyimpan absensi: ' + (err.message || err), 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnHtml;
      }
    }
  },

  async submitLaporan(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'duta_kampus');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    payload.berkas_nama = attach.nama;
    payload.berkas_data = attach.data;
    window.AdmisiStore.addDutaLaporan(payload);
    window.AdmisiApp.toast('Laporan harian Duta Kampus berhasil disimpan.', 'success');
    this.render();
  },

  deleteLaporan(id) {
    if (!confirm('Yakin ingin menghapus laporan harian ini?')) return;
    const res = window.AdmisiStore.deleteDutaLaporan(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    this.render();
  },

  openDutaModal(id) {
    const duta = id ? (window.AdmisiStore.getDB().duta_kampus || []).find((d) => d.id === id) : {};
    const d = duta || {};
    const { escapeHtml } = window.AdmisiUtils;
    const body = `
      <form onsubmit="AdmisiModules.duta.submitDuta(event, '${id || ''}')" class="space-y-3 text-xs">
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
            <input name="nama_lengkap" value="${escapeHtml(d.nama_lengkap || '')}" required class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">NIM *</label>
            <input name="nim" value="${escapeHtml(d.nim || '')}" required class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Gelar Duta</label>
            <input name="gelar" value="${escapeHtml(d.gelar || 'Duta Kampus')}" required class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kewarganegaraan / Asal</label>
            <select name="kewarganegaraan" class="w-full px-3 py-2 rounded-xl border border-slate-200">
              ${['Indonesia', 'Filipina', 'Malaysia', 'Thailand', 'Singapura', 'Lainnya'].map((c) =>
                `<option value="${c}" ${(d.kewarganegaraan || 'Indonesia') === c ? 'selected' : ''}>${c}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Fakultas</label>
            <input name="fakultas" value="${escapeHtml(d.fakultas || 'FITK')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Semester</label>
            <input name="semester" value="${escapeHtml(d.semester || '3')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
            <select name="jenis_kelamin" class="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="Laki-laki" ${d.jenis_kelamin === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
              <option value="Perempuan" ${d.jenis_kelamin === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Jurusan / Prodi</label>
          <input name="jurusan" value="${escapeHtml(d.jurusan || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">No. HP / WhatsApp</label>
            <input name="no_hp" value="${escapeHtml(d.no_hp || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Email</label>
            <input name="email" type="email" value="${escapeHtml(d.email || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Simpan Data Duta</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(id ? 'Edit Data Duta Kampus' : 'Tambah Duta Kampus', body);
  },

  submitDuta(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.upsertDuta({ id: id || undefined, ...Object.fromEntries(fd.entries()) });
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data Duta Kampus berhasil disimpan.', 'success');
    this.render();
  },

  deleteDuta(id) {
    if (!confirm('Yakin ingin menghapus data Duta Kampus ini?')) return;
    const res = window.AdmisiStore.deleteDuta(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    this.render();
  },

  openResetPassModal(dutaId) {
    const duta = (window.AdmisiStore.getDB().duta_kampus || []).find((d) => d.id === dutaId);
    if (!duta) return;
    const { escapeHtml } = window.AdmisiUtils;
    const body = `
      <form onsubmit="AdmisiModules.duta.submitResetPass(event, '${duta.id}')" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="font-extrabold text-slate-900">${escapeHtml(duta.nama_lengkap)}</div>
          <div>Username: <code class="font-bold text-indigo-700">${escapeHtml(duta.nama_lengkap)}</code></div>
          <div>Password Saat Ini: <code class="font-bold text-emerald-700">${escapeHtml(duta.password_plain || duta.nim)}</code></div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Password Baru (Kosongkan untuk reset ke NIM: ${escapeHtml(duta.nim)})</label>
          <input name="new_password" placeholder="Minimal 4 karakter atau kosongkan = NIM" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer">Simpan / Reset Password</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal('Password Login Duta Kampus', body);
  },

  submitResetPass(e, dutaId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.resetDutaPassword(dutaId, fd.get('new_password'));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Password login berhasil diperbarui menjadi: ${res.password}`, 'success');
    window.AdmisiApp.refreshAll();
  },

  // === EXPORTS (WITH DIGITAL SIGNATURE) & PRINTS ===
  openPrintOptionModal(section) {
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const dutas = (window.AdmisiStore.getDB().duta_kampus || []).filter((d) => !dutaSessionId || d.id === dutaSessionId);
    const { escapeHtml } = window.AdmisiUtils;
    const today = new Date().toISOString().slice(0, 10);
    const titleMap = {
      daftar: 'Cetak & Ekspor Daftar Duta Kampus',
      absensi: 'Cetak & Ekspor Absensi Duta Kampus',
      laporan: 'Cetak & Ekspor Laporan Harian Duta'
    };
    const showDateFilter = section === 'laporan' || section === 'absensi';
    const body = `
      <div class="space-y-4 text-xs">
        ${dutaSessionId ? `
          <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
            Akun Duta: ${escapeHtml(dutas[0]?.nama_lengkap || '')}
          </div>
          <input type="hidden" id="duta-print-select" value="${dutaSessionId}" />
        ` : `
          <div>
            <label class="block font-bold text-slate-700 mb-2">1. Pilih Cakupan Nama Duta</label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input type="radio" name="duta_print_scope" value="all" checked onchange="document.getElementById('duta-print-name-wrap').classList.add('hidden')" class="accent-emerald-600" />
                <span class="font-bold text-slate-800">Semua Duta (${dutas.length})</span>
              </label>
              <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input type="radio" name="duta_print_scope" value="single" onchange="document.getElementById('duta-print-name-wrap').classList.remove('hidden')" class="accent-emerald-600" />
                <span class="font-bold text-slate-800">Berdasarkan Nama Duta</span>
              </label>
            </div>
          </div>
          <div id="duta-print-name-wrap" class="hidden">
            <label class="block font-semibold text-slate-700 mb-1">Pilih Nama Duta Kampus</label>
            <select id="duta-print-select" class="w-full px-3 py-2 rounded-xl border border-slate-200">
              ${dutas.map((d) => `<option value="${d.id}">${escapeHtml(d.nama_lengkap)} (${escapeHtml(d.gelar)})</option>`).join('')}
            </select>
          </div>
        `}

        ${showDateFilter ? `
          <div class="pt-2 border-t border-slate-100 space-y-2">
            <label class="block font-bold text-slate-700">2. Pilih Filter Hari / Tanggal</label>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input type="radio" name="duta_print_datemode" value="all_dates" ${section === 'laporan' ? 'checked' : ''} onchange="AdmisiModules.duta.togglePrintDateInputs()" class="accent-emerald-600" />
                <span class="font-bold text-slate-800">Semua Hari &amp; Tanggal</span>
              </label>
              <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input type="radio" name="duta_print_datemode" value="single_date" ${section === 'absensi' ? 'checked' : ''} onchange="AdmisiModules.duta.togglePrintDateInputs()" class="accent-emerald-600" />
                <span class="font-bold text-slate-800">Per Hari / Tanggal</span>
              </label>
              <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input type="radio" name="duta_print_datemode" value="range" onchange="AdmisiModules.duta.togglePrintDateInputs()" class="accent-emerald-600" />
                <span class="font-bold text-slate-800">Rentang Tanggal</span>
              </label>
            </div>
            <div id="duta-print-single-date-wrap" class="${section === 'absensi' ? '' : 'hidden'}">
              <label class="block font-semibold text-slate-700 mb-1">Pilih Tanggal</label>
              <input id="duta-print-date" type="date" value="${section === 'absensi' ? this.absensiDate : (this.laporanFilterDate || today)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div id="duta-print-range-wrap" class="hidden grid grid-cols-2 gap-2">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Dari Tanggal</label>
                <input id="duta-print-from" type="date" value="${this.laporanFilterDate || today}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Sampai Tanggal</label>
                <input id="duta-print-to" type="date" value="${this.laporanFilterDateTo || today}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
          </div>
        ` : ''}

        <div class="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-3.5 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="button" onclick="AdmisiModules.duta.runPrintOrExport('${section}', 'csv')" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold cursor-pointer">
            <i class="fa-solid fa-file-csv mr-1"></i>CSV
          </button>
          <button type="button" onclick="AdmisiModules.duta.runPrintOrExport('${section}', 'excel')" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">
            <i class="fa-solid fa-file-excel mr-1"></i>Excel (.xlsx + TTD)
          </button>
          <button type="button" onclick="AdmisiModules.duta.runPrintOrExport('${section}', 'print')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold cursor-pointer">
            <i class="fa-solid fa-print mr-1"></i>Cetak (+ TTD)
          </button>
        </div>
      </div>
    `;
    window.AdmisiApp.openModal(titleMap[section] || 'Opsi Cetak & Ekspor', body);
  },

  togglePrintDateInputs() {
    const mode = document.querySelector('input[name="duta_print_datemode"]:checked')?.value || 'all_dates';
    const singleWrap = document.getElementById('duta-print-single-date-wrap');
    const rangeWrap = document.getElementById('duta-print-range-wrap');
    if (singleWrap) singleWrap.classList.toggle('hidden', mode !== 'single_date');
    if (rangeWrap) rangeWrap.classList.toggle('hidden', mode !== 'range');
  },

  runPrintOrExport(section, action) {
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const scope = document.querySelector('input[name="duta_print_scope"]:checked')?.value || 'all';
    const dutaId = dutaSessionId || (scope === 'single' ? (document.getElementById('duta-print-select')?.value || 'all') : 'all');
    const dateMode = document.querySelector('input[name="duta_print_datemode"]:checked')?.value || 'all_dates';
    const dateOpts = {
      mode: dateMode,
      date: document.getElementById('duta-print-date')?.value || this.absensiDate,
      from: document.getElementById('duta-print-from')?.value || '',
      to: document.getElementById('duta-print-to')?.value || ''
    };
    window.AdmisiApp.closeModal();
    if (section === 'daftar') {
      if (action === 'print') this.printDaftar(dutaId);
      else if (action === 'excel') this.exportDaftarExcel(dutaId);
      else this.exportDaftarCSV(dutaId);
    } else if (section === 'absensi') {
      if (action === 'print') this.printAbsensi(dutaId, dateOpts);
      else if (action === 'excel') this.exportAbsensiExcel(dutaId, dateOpts);
      else this.exportAbsensiCSV(dutaId, dateOpts);
    } else {
      if (action === 'print') this.printLaporan(dutaId, dateOpts);
      else if (action === 'excel') this.exportLaporanExcel(dutaId, dateOpts);
      else this.exportLaporanCSV(dutaId, dateOpts);
    }
  },

  exportDaftarCSV(dutaId = 'all') {
    const list = this.getFilteredDutas().filter((d) => dutaId === 'all' || d.id === dutaId);
    const headers = ['No', 'Nama Lengkap', 'Gelar Duta', 'NIM', 'Fakultas', 'Jurusan/Prodi', 'Semester', 'Jenis Kelamin', 'Kewarganegaraan', 'No. HP/WA', 'Email'];
    const rows = list.map((d, i) => [i + 1, d.nama_lengkap, d.gelar, d.nim, d.fakultas, d.jurusan, d.semester, d.jenis_kelamin, d.kewarganegaraan, d.no_hp, d.email]);
    window.AdmisiUtils.exportCSV('Daftar_Duta_Kampus_UINSSC.csv', headers, rows);
  },

  async exportDaftarExcel(dutaId = 'all') {
    const list = this.getFilteredDutas().filter((d) => dutaId === 'all' || d.id === dutaId);
    const headers = ['No', 'Nama Lengkap', 'Gelar Duta', 'NIM', 'Fakultas', 'Jurusan / Prodi', 'Sem', 'L/P', 'Kewarganegaraan', 'No. HP / WA', 'Email'];
    const rows = list.map((d, i) => [i + 1, d.nama_lengkap, d.gelar, d.nim, d.fakultas, d.jurusan, d.semester, d.jenis_kelamin, d.kewarganegaraan, d.no_hp, d.email]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: 'Daftar_Duta_Kampus_UINSSC_TTD.xlsx',
      sheetName: 'Daftar Duta Kampus',
      title: 'DATABASE DUTA KAMPUS UIN SIBER SYEKH NURJATI CIREBON TAHUN 2026',
      headers, rows, includeSignature: true,
      colWidths: [5, 28, 28, 14, 9, 28, 6, 12, 16, 16, 28]
    });
    window.AdmisiApp.toast('File Daftar_Duta_Kampus_UINSSC_TTD.xlsx (dengan TTD Digital) diunduh.', 'success');
  },

  printDaftar(dutaId = 'all') {
    const list = this.getFilteredDutas().filter((d) => dutaId === 'all' || d.id === dutaId);
    const { escapeHtml } = window.AdmisiUtils;
    this.openPrintWindow('Database Duta Kampus UINSSC 2026', 'DATABASE DUTA KAMPUS TAHUN 2026', `
      <table>
        <thead>
          <tr><th>No</th><th>Nama Lengkap</th><th>Gelar Duta</th><th>NIM</th><th>Fakultas / Prodi</th><th>Asal / Negara</th><th>No. WA</th></tr>
        </thead>
        <tbody>
          ${list.map((d, i) => `
            <tr>
              <td class="ctr">${i + 1}</td>
              <td><strong>${escapeHtml(d.nama_lengkap)}</strong></td>
              <td>${escapeHtml(d.gelar)}</td>
              <td class="ctr">${escapeHtml(d.nim)}</td>
              <td>${escapeHtml(d.fakultas)} - ${escapeHtml(d.jurusan)} (Sem ${escapeHtml(d.semester)})</td>
              <td>${escapeHtml(d.kewarganegaraan)}</td>
              <td>${escapeHtml(d.no_hp)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `);
  },

  getFilteredAbsensiRows(dutaId = 'all', dateOpts = null) {
    const db = window.AdmisiStore.getDB();
    const dutas = (db.duta_kampus || []).filter((d) => dutaId === 'all' || d.id === dutaId);
    const mode = dateOpts?.mode || 'single_date';
    if (mode === 'single_date') {
      const targetDate = dateOpts?.date || this.absensiDate;
      const recs = (db.duta_absensi || []).filter((a) => a.tanggal === targetDate);
      return {
        label: `TANGGAL ${targetDate}`,
        suffix: targetDate,
        rows: dutas.map((d) => ({ duta: d, rec: recs.find((x) => x.duta_id === d.id) || { tanggal: targetDate, status: '-', jam_masuk: '-', jam_pulang: '-', keterangan: '-' } }))
      };
    }
    const allRecs = (db.duta_absensi || []).filter((a) => {
      if (dutaId !== 'all' && a.duta_id !== dutaId) return false;
      if (mode === 'range') {
        if (dateOpts?.from && a.tanggal < dateOpts.from) return false;
        if (dateOpts?.to && a.tanggal > dateOpts.to) return false;
      }
      return true;
    }).sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
    const label = mode === 'range'
      ? `PERIODE ${dateOpts?.from || '-'} s.d. ${dateOpts?.to || '-'}`
      : 'SEMUA HARI & TANGGAL';
    const suffix = mode === 'range' ? `${dateOpts?.from || 'awal'}_sd_${dateOpts?.to || 'akhir'}` : 'Semua_Hari';
    return {
      label,
      suffix,
      rows: allRecs.map((r) => ({
        duta: dutas.find((d) => d.id === r.duta_id) || { nama_lengkap: r.duta_id, nim: '-', gelar: '-', kewarganegaraan: 'Indonesia' },
        rec: r
      }))
    };
  },

  exportAbsensiCSV(dutaId = 'all', dateOpts = null) {
    const { suffix, rows: list } = this.getFilteredAbsensiRows(dutaId, dateOpts);
    const headers = ['No', 'Tanggal', 'Nama Duta', 'NIM', 'Gelar', 'Asal', 'Status', 'Jam Masuk', 'Jarak Masuk', 'Jam Pulang', 'Jarak Pulang', 'Keterangan'];
    const rows = list.map(({ duta: d, rec: r }, i) => [
      i + 1, r.tanggal || this.absensiDate, d.nama_lengkap, d.nim, d.gelar, d.kewarganegaraan, r.status,
      r.jam_masuk || '-', r.jarak_masuk !== undefined ? `${r.jarak_masuk}m` : '-',
      r.jam_pulang || '-', r.jarak_pulang !== undefined ? `${r.jarak_pulang}m` : '-',
      r.keterangan || '-'
    ]);
    window.AdmisiUtils.exportCSV(`Absensi_Duta_Kampus_${suffix}.csv`, headers, rows);
  },

  async exportAbsensiExcel(dutaId = 'all', dateOpts = null) {
    const { label, suffix, rows: list } = this.getFilteredAbsensiRows(dutaId, dateOpts);
    const headers = ['No', 'Tanggal', 'Nama Duta', 'NIM', 'Gelar Duta', 'Asal', 'Status', 'Jam Masuk', 'GPS Masuk', 'Jam Pulang', 'GPS Pulang', 'Keterangan'];
    const rows = list.map(({ duta: d, rec: r }, i) => [
      i + 1, r.tanggal || this.absensiDate, d.nama_lengkap, d.nim, d.gelar, d.kewarganegaraan, r.status,
      r.jam_masuk || '-', r.jarak_masuk !== undefined ? `${r.jarak_masuk}m (${r.coord_masuk || ''})` : '-',
      r.jam_pulang || '-', r.jarak_pulang !== undefined ? `${r.jarak_pulang}m (${r.coord_pulang || ''})` : '-',
      r.keterangan || '-'
    ]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Absensi_Duta_Kampus_${suffix}_TTD.xlsx`,
      sheetName: 'Absensi Duta',
      title: `DAFTAR HADIR DIGITAL DUTA KAMPUS (${label}) • GEDUNG SIBER UINSSC`,
      headers, rows, includeSignature: true,
      colWidths: [5, 12, 26, 14, 24, 14, 9, 10, 22, 10, 22, 24]
    });
    window.AdmisiApp.toast(`File Absensi_Duta_Kampus_${suffix}_TTD.xlsx diunduh.`, 'success');
  },

  printAbsensi(dutaId = 'all', dateOpts = null) {
    const { label, rows: list } = this.getFilteredAbsensiRows(dutaId, dateOpts);
    const { escapeHtml } = window.AdmisiUtils;
    this.openPrintWindow(`Absensi Duta Kampus (${label})`, `DAFTAR HADIR DIGITAL DUTA KAMPUS (${label})`, `
      <table>
        <thead>
          <tr><th>No</th><th>Tanggal</th><th>Nama Lengkap &amp; NIM</th><th>Gelar Duta</th><th>Asal</th><th>Status</th><th>Masuk &amp; Wajah</th><th>Pulang &amp; Wajah</th><th>Keterangan</th></tr>
        </thead>
        <tbody>
          ${list.length === 0 ? `
            <tr><td colspan="9" class="ctr">Tidak ada data absensi untuk periode/filter ini.</td></tr>
          ` : list.map(({ duta: d, rec: r }, i) => `
              <tr>
                <td class="ctr">${i + 1}</td>
                <td class="ctr">${escapeHtml(r.tanggal || this.absensiDate)}</td>
                <td><strong>${escapeHtml(d.nama_lengkap)}</strong><br/><span style="font-size:9px;color:#475569;">${escapeHtml(d.nim)}</span></td>
                <td>${escapeHtml(d.gelar)}</td>
                <td>${escapeHtml(d.kewarganegaraan)}</td>
                <td class="ctr"><strong>${escapeHtml(r.status)}</strong></td>
                <td class="ctr">
                  ${r.foto_masuk ? `<img src="${r.foto_masuk}" style="width:42px;height:32px;object-fit:cover;border-radius:4px;display:block;margin:0 auto 2px;" />` : ''}
                  <strong>${escapeHtml(r.jam_masuk || '-')}</strong>
                  ${r.jarak_masuk !== undefined ? `<br/><span style="font-size:8px;">${r.jarak_masuk}m</span>` : ''}
                </td>
                <td class="ctr">
                  ${r.foto_pulang ? `<img src="${r.foto_pulang}" style="width:42px;height:32px;object-fit:cover;border-radius:4px;display:block;margin:0 auto 2px;" />` : ''}
                  <strong>${escapeHtml(r.jam_pulang || '-')}</strong>
                  ${r.jarak_pulang !== undefined ? `<br/><span style="font-size:8px;">${r.jarak_pulang}m</span>` : ''}
                </td>
                <td>${escapeHtml(r.keterangan || '-')}</td>
              </tr>
          `).join('')}
        </tbody>
      </table>
    `);
  },

  getFilteredLaporanForExport(dutaId = 'all', dateOpts = null) {
    const scopeId = dutaId !== 'all' ? dutaId : (this.laporanFilterDuta !== 'Semua' ? this.laporanFilterDuta : 'all');
    return (window.AdmisiStore.getDB().duta_laporan || []).filter((l) => {
      if (scopeId !== 'all' && l.duta_id !== scopeId) return false;
      const d = l.tanggal || '';
      if (dateOpts) {
        if (dateOpts.mode === 'single_date' && dateOpts.date && d !== dateOpts.date) return false;
        if (dateOpts.mode === 'range') {
          if (dateOpts.from && d < dateOpts.from) return false;
          if (dateOpts.to && d > dateOpts.to) return false;
        }
        return true;
      }
      if (this.laporanFilterDate && !this.laporanFilterDateTo && d !== this.laporanFilterDate) return false;
      if (this.laporanFilterDate && this.laporanFilterDateTo && (d < this.laporanFilterDate || d > this.laporanFilterDateTo)) return false;
      return true;
    });
  },

  exportLaporanCSV(dutaId = 'all', dateOpts = null) {
    const laporan = this.getFilteredLaporanForExport(dutaId, dateOpts);
    const headers = ['No', 'Tanggal', 'Nama Duta', 'Asal', 'Jam', 'Lokasi Tugas', 'Uraian Kegiatan', 'Output'];
    const rows = laporan.map((l, i) => [i + 1, l.tanggal, l.nama_duta, l.kewarganegaraan, `${l.jam_mulai}-${l.jam_selesai}`, l.lokasi_tugas, l.uraian_kegiatan, l.output_capaian || '-']);
    window.AdmisiUtils.exportCSV('Laporan_Harian_Duta_Kampus.csv', headers, rows);
  },

  async exportLaporanExcel(dutaId = 'all', dateOpts = null) {
    const laporan = this.getFilteredLaporanForExport(dutaId, dateOpts);
    const headers = ['No', 'Tanggal', 'Nama Duta', 'Asal', 'Jam Tugas', 'Lokasi Tugas', 'Uraian Kegiatan', 'Output / Capaian'];
    const rows = laporan.map((l, i) => [i + 1, l.tanggal, l.nama_duta, l.kewarganegaraan, `${l.jam_mulai}-${l.jam_selesai}`, l.lokasi_tugas, l.uraian_kegiatan, l.output_capaian || '-']);
    await window.AdmisiUtils.exportStyledExcel({
      filename: 'Laporan_Harian_Duta_Kampus_TTD.xlsx',
      sheetName: 'Laporan Harian Duta',
      title: 'LAPORAN KEGIATAN HARIAN DUTA KAMPUS',
      headers, rows, includeSignature: true,
      colWidths: [5, 12, 26, 14, 14, 24, 38, 26]
    });
    window.AdmisiApp.toast('File Laporan_Harian_Duta_Kampus_TTD.xlsx diunduh.', 'success');
  },

  printLaporan(dutaId = 'all', dateOpts = null) {
    const laporan = this.getFilteredLaporanForExport(dutaId, dateOpts);
    const { escapeHtml } = window.AdmisiUtils;
    const periodeLabel = dateOpts?.mode === 'single_date'
      ? `TANGGAL ${dateOpts.date}`
      : dateOpts?.mode === 'range'
        ? `PERIODE ${dateOpts.from || '-'} s.d. ${dateOpts.to || '-'}`
        : 'SEMUA HARI & TANGGAL';
    this.openPrintWindow('Laporan Harian Duta Kampus', `LAPORAN KEGIATAN HARIAN DUTA KAMPUS (${periodeLabel})`, `
      <table>
        <thead>
          <tr><th>No</th><th>Tanggal &amp; Jam</th><th>Nama Duta</th><th>Asal</th><th>Lokasi Tugas</th><th>Uraian Kegiatan</th><th>Output / Capaian</th></tr>
        </thead>
        <tbody>
          ${laporan.length === 0 ? `
            <tr><td colspan="7" class="ctr">Tidak ada data laporan harian untuk periode/filter ini.</td></tr>
          ` : laporan.map((l, i) => `
            <tr>
              <td class="ctr">${i + 1}</td>
              <td class="ctr">${escapeHtml(l.tanggal)}<br/>${escapeHtml(l.jam_mulai)}-${escapeHtml(l.jam_selesai)}</td>
              <td><strong>${escapeHtml(l.nama_duta)}</strong></td>
              <td>${escapeHtml(l.kewarganegaraan || 'Indonesia')}</td>
              <td>${escapeHtml(l.lokasi_tugas)}</td>
              <td>${escapeHtml(l.uraian_kegiatan)}</td>
              <td>${escapeHtml(l.output_capaian || '-')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `);
  },

  openPrintWindow(docTitle, heading, tableHtml) {
    const w = window.open('', '_blank', 'width=1100,height=780');
    if (!w) {
      window.AdmisiApp.toast('Pop-up diblokir browser. Izinkan pop-up untuk mencetak.', 'warning');
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${docTitle}</title>
        <style>
          @page { size: landscape; margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 10mm 12mm; }
          .header { text-align: center; margin-bottom: 14px; }
          .header h1 { font-size: 14px; margin: 0; font-weight: 800; }
          .header p { font-size: 11px; margin: 3px 0 0; font-weight: 600; color: #334155; }
          table { width: 100%; border-collapse: collapse; font-size: 10px; }
          th, td { border: 1px solid #334155; padding: 5px 6px; text-align: left; vertical-align: middle; }
          th { background: #e2e8f0; text-align: center; font-weight: 700; }
          td.ctr { text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${heading}</h1>
          <p>PUSAT ADMISI DAN PROMOSI &bull; UIN SIBER SYEKH NURJATI CIREBON</p>
        </div>
        ${tableHtml}
        ${window.AdmisiUtils.buildPrintSignatureHtml()}
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `);
    w.document.close();
  },

  leaderboardMonth: new Date().toISOString().slice(0, 7),

  renderLeaderboardTab() {
    const db = window.AdmisiStore.getDB();
    const dutaSessionId = window.AdmisiStore.getDutaSessionId();
    const dutas = (db.duta_kampus || []).filter((d) => !dutaSessionId || d.id === dutaSessionId);
    const ym = this.leaderboardMonth || '';
    const absenAll = (db.duta_absensi || []).filter((a) => !ym || (a.tanggal || '').startsWith(ym));
    const lapAll = (db.duta_laporan || []).filter((l) => !ym || (l.tanggal || '').startsWith(ym));
    const { escapeHtml } = window.AdmisiUtils;

    const ranked = dutas.map((d) => {
      const hadir = absenAll.filter((a) => a.duta_id === d.id && a.status === 'Hadir').length;
      const laporan = lapAll.filter((l) => l.duta_id === d.id).length;
      const skor = (hadir * 2) + (laporan * 3);
      return { ...d, hadir, laporan, skor };
    }).sort((a, b) => b.skor - a.skor || b.hadir - a.hadir);

    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Leaderboard Keaktifan, Surat Tugas &amp; Sertifikat Duta Kampus</h3>
            <p class="text-xs text-slate-500">Skor dihitung otomatis dari Presensi Hadir (×2) + Laporan Harian (×3). Cetak Surat Tugas atau Sertifikat 1 klik.</p>
          </div>
          <div class="flex items-center gap-2">
            <label class="text-xs font-semibold text-slate-600">Periode Bulan:</label>
            <input type="month" value="${escapeHtml(ym)}" onchange="AdmisiModules.duta.leaderboardMonth=this.value;AdmisiModules.duta.render()" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
            <button type="button" onclick="AdmisiModules.duta.leaderboardMonth='';AdmisiModules.duta.render()" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer">Semua</button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500 bg-slate-50">
                <th class="py-2.5 px-3 text-center w-14">Rank</th>
                <th class="py-2.5 px-3">Nama Duta &amp; NIM</th>
                <th class="py-2.5 px-3">Gelar / Divisi</th>
                <th class="py-2.5 px-3 text-center">Hadir</th>
                <th class="py-2.5 px-3 text-center">Laporan</th>
                <th class="py-2.5 px-3 text-center">Skor Aktif</th>
                <th class="py-2.5 px-3 text-right">Cetak Dokumen</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${ranked.map((d, idx) => {
                const badge = idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`;
                return `
                  <tr class="hover:bg-slate-50">
                    <td class="py-2.5 px-3 text-center font-extrabold">${badge}</td>
                    <td class="py-2.5 px-3">
                      <div class="font-bold text-slate-900">${escapeHtml(d.nama_lengkap)}</div>
                      <div class="text-[10px] text-slate-500">NIM: ${escapeHtml(d.nim || '-')} • ${escapeHtml(d.prodi || '-')}</div>
                    </td>
                    <td class="py-2.5 px-3">${this.getGelarBadge(d.gelar || d.divisi || 'Duta Kampus')}</td>
                    <td class="py-2.5 px-3 text-center font-bold text-emerald-700">${d.hadir}</td>
                    <td class="py-2.5 px-3 text-center font-bold text-indigo-700">${d.laporan}</td>
                    <td class="py-2.5 px-3 text-center"><span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-extrabold">${d.skor}</span></td>
                    <td class="py-2.5 px-3 text-right whitespace-nowrap">
                      <button type="button" onclick="AdmisiModules.duta.printSuratTugas('${d.id}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold mr-1 cursor-pointer">
                        <i class="fa-solid fa-file-signature mr-1"></i>Surat Tugas
                      </button>
                      <button type="button" onclick="AdmisiModules.duta.printSertifikatDuta('${d.id}')" class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer">
                        <i class="fa-solid fa-certificate mr-1"></i>Sertifikat
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  printSuratTugas(dutaId) {
    const db = window.AdmisiStore.getDB();
    const d = (db.duta_kampus || []).find((x) => x.id === dutaId);
    if (!d) return;
    const { escapeHtml } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const tugas = prompt('Masukkan keterangan tugas / lokasi piket atau roadshow:', 'Piket Layanan Informasi PMB & Pendampingan Kunjungan Sekolah di Pusat Admisi dan Promosi');
    if (tugas === null) return;
    const html = `
      <div style="max-width:740px;margin:0 auto;font-family:'Times New Roman',serif;font-size:13px;line-height:1.55;">
        <p style="text-align:center;font-weight:bold;text-decoration:underline;font-size:15px;margin:10px 0 4px;">SURAT TUGAS</p>
        <p style="text-align:center;margin:0 0 18px;font-size:12px;">Nomor: B-ST/Un.30/Admisi/${new Date().getFullYear()}</p>
        <p>Kepala Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon dengan ini menugaskan kepada:</p>
        <table style="border:none;margin:10px 0 14px;font-size:13px;">
          <tr><td style="border:none;width:150px;padding:3px 0;">Nama Lengkap</td><td style="border:none;width:16px;">:</td><td style="border:none;"><b>${escapeHtml(d.nama_lengkap)}</b></td></tr>
          <tr><td style="border:none;padding:3px 0;">NIM</td><td style="border:none;">:</td><td style="border:none;">${escapeHtml(d.nim || '-')}</td></tr>
          <tr><td style="border:none;padding:3px 0;">Program Studi</td><td style="border:none;">:</td><td style="border:none;">${escapeHtml(d.prodi || '-')}</td></tr>
          <tr><td style="border:none;padding:3px 0;">Jabatan / Gelar</td><td style="border:none;">:</td><td style="border:none;">${escapeHtml(d.gelar || d.divisi || 'Duta Kampus UINSSC')}</td></tr>
          <tr><td style="border:none;padding:3px 0;vertical-align:top;">Tugas</td><td style="border:none;vertical-align:top;">:</td><td style="border:none;">${escapeHtml(tugas)}</td></tr>
        </table>
        <p>Demikian Surat Tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab serta melaporkan hasilnya melalui portal Admisi Superapps.</p>
      </div>
    `;
    this.openPrintWindow(`Surat Tugas - ${d.nama_lengkap}`, 'SURAT TUGAS DUTA KAMPUS', html);
  },

  printSertifikatDuta(dutaId) {
    const db = window.AdmisiStore.getDB();
    const d = (db.duta_kampus || []).find((x) => x.id === dutaId);
    if (!d) return;
    const { escapeHtml } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const hadirCount = (db.duta_absensi || []).filter((a) => a.duta_id === d.id && a.status === 'Hadir').length;
    const lapCount = (db.duta_laporan || []).filter((l) => l.duta_id === d.id).length;
    const w = window.open('', '_blank', 'width=1050,height=740');
    if (!w) return;
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Sertifikat - ${escapeHtml(d.nama_lengkap)}</title>
      <style>@page{size:landscape;margin:0;} body{font-family:Georgia,serif;margin:0;padding:12mm 14mm;color:#0f172a;} .cert{border:10px double #065232;padding:34px 44px;text-align:center;background:#fffdf7;}</style>
      </head><body>
      <div class="cert">
        <div style="font-size:13px;font-weight:bold;letter-spacing:2px;color:#8f661c;">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
        <div style="font-size:20px;font-weight:bold;color:#065232;margin-top:4px;">UIN SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:12px;font-weight:bold;color:#334155;">PUSAT ADMISI DAN PROMOSI</div>
        <hr style="border:none;border-top:2px solid #b8862d;width:240px;margin:16px auto;">
        <div style="font-size:30px;font-weight:bold;letter-spacing:3px;color:#042417;">SERTIFIKAT PENGHARGAAN</div>
        <p style="font-size:13px;margin:10px 0 6px;">Diberikan dengan hormat kepada:</p>
        <div style="font-size:26px;font-weight:bold;color:#065232;margin:6px 0;">${escapeHtml(d.nama_lengkap)}</div>
        <div style="font-size:13px;color:#475569;margin-bottom:14px;">NIM: ${escapeHtml(d.nim || '-')} &bull; ${escapeHtml(d.prodi || '-')} &bull; <b>${escapeHtml(d.gelar || 'Duta Kampus')}</b></div>
        <p style="font-size:13px;max-width:680px;margin:0 auto 18px;line-height:1.6;">Atas dedikasi, keaktifan, dan kontribusi aktif dalam melaksanakan tugas promosi Penerimaan Mahasiswa Baru (PMB), layanan informasi pengunjung, serta pendampingan kegiatan Pusat Admisi dan Promosi (${hadirCount} Presensi Hadir &amp; ${lapCount} Laporan Aktivitas).</p>
        ${sigHtml}
      </div>
      <script>window.onload=()=>window.print();</script>
      </body></html>`);
    w.document.close();
  }
};
