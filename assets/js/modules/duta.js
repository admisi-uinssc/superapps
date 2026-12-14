window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.duta = {
  activeTab: 'daftar', // 'daftar' | 'absensi' | 'laporan'
  viewMode: 'cards', // 'cards' | 'table'
  searchQuery: '',
  filterFakultas: 'Semua',
  filterNegara: 'Semua',
  absensiDate: new Date().toISOString().slice(0, 10),
  laporanFilterDate: '',
  laporanFilterDuta: 'Semua',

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
    const dutas = db.duta_kampus || [];
    const absensiAll = db.duta_absensi || [];
    const laporanAll = db.duta_laporan || [];
    const today = new Date().toISOString().slice(0, 10);
    const hadirToday = absensiAll.filter((a) => a.tanggal === today && a.status === 'Hadir').length;
    const intlCount = dutas.filter((d) => (d.kewarganegaraan || '').toLowerCase() !== 'indonesia').length;

    const tabs = [
      { id: 'daftar', label: `Daftar Duta Kampus (${dutas.length})`, icon: 'fa-id-card' },
      { id: 'absensi', label: 'Absensi Harian', icon: 'fa-clipboard-user' },
      { id: 'laporan', label: `Laporan Harian (${laporanAll.length})`, icon: 'fa-file-lines' }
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
            <button onclick="AdmisiModules.duta.setTab('absensi')" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer">
              <i class="fa-solid fa-clipboard-check mr-1.5"></i>Isi Absensi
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
        </div>
      </div>
    `;
    document.getElementById('main-content').innerHTML = html;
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
    const allDutas = db.duta_kampus || [];
    const list = this.getFilteredDutas();
    const countries = ['Semua', ...new Set(allDutas.map((d) => d.kewarganegaraan || 'Indonesia'))];
    const faculties = ['Semua', ...new Set(allDutas.map((d) => d.fakultas).filter(Boolean))];
    const { escapeHtml, formatWaLink } = window.AdmisiUtils;

    return `
      <div class="space-y-4">
        <!-- Toolbar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.duta.setFilter('searchQuery', this.value)" placeholder="Cari nama, NIM, prodi, gelar..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            <select onchange="AdmisiModules.duta.setFilter('filterFakultas', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
              ${faculties.map((f) => `<option value="${escapeHtml(f)}" ${this.filterFakultas === f ? 'selected' : ''}>${f === 'Semua' ? '- Semua Fakultas -' : escapeHtml(f)}</option>`).join('')}
            </select>
            <select onchange="AdmisiModules.duta.setFilter('filterNegara', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
              ${countries.map((c) => `<option value="${escapeHtml(c)}" ${this.filterNegara === c ? 'selected' : ''}>${c === 'Semua' ? '- Semua Negara -' : escapeHtml(c)}</option>`).join('')}
            </select>
            <div class="inline-flex rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <button onclick="AdmisiModules.duta.setViewMode('cards')" class="px-2.5 py-1.5 text-xs font-bold cursor-pointer ${this.viewMode === 'cards' ? 'bg-[#065232] text-white' : 'text-slate-600'}" title="Tampilan Kartu"><i class="fa-solid fa-grip"></i></button>
              <button onclick="AdmisiModules.duta.setViewMode('table')" class="px-2.5 py-1.5 text-xs font-bold cursor-pointer ${this.viewMode === 'table' ? 'bg-[#065232] text-white' : 'text-slate-600'}" title="Tampilan Tabel"><i class="fa-solid fa-table-list"></i></button>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="AdmisiModules.duta.openDutaModal(null)" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-plus mr-1"></i>Tambah Duta
            </button>
            <button onclick="AdmisiModules.duta.exportDaftarExcel()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Excel (.xlsx + TTD)
            </button>
            <button onclick="AdmisiModules.duta.exportDaftarCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV
            </button>
            <button onclick="AdmisiModules.duta.printDaftar()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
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
                        <div class="w-11 h-11 rounded-2xl ${isMale ? 'bg-gradient-to-br from-[#065232] to-emerald-700' : 'bg-gradient-to-br from-[#8f661c] to-amber-600'} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                          ${escapeHtml(initials)}
                        </div>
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
                        <a href="${formatWaLink(d.no_hp)}" target="_blank" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">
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
                      <div>${escapeHtml(d.no_hp)}</div>
                      <div class="text-[10px] text-slate-400">${escapeHtml(d.email)}</div>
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
    const dutas = db.duta_kampus || [];
    const absensiAll = db.duta_absensi || [];
    const dayRecords = absensiAll.filter((a) => a.tanggal === this.absensiDate);
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5 text-xs">
            <label class="font-bold text-slate-700">Tanggal Absensi:</label>
            <input type="date" value="${this.absensiDate}" onchange="AdmisiModules.duta.setFilter('absensiDate', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 font-semibold" />
            <button type="button" onclick="AdmisiModules.duta.markAllHadir()" class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer">
              <i class="fa-solid fa-check-double mr-1"></i>Tandai Semua Hadir
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="AdmisiModules.duta.exportAbsensiExcel()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Excel (.xlsx + TTD)
            </button>
            <button onclick="AdmisiModules.duta.exportAbsensiCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV
            </button>
            <button onclick="AdmisiModules.duta.printAbsensi()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak (+ TTD)
            </button>
          </div>
        </div>

        <form onsubmit="AdmisiModules.duta.submitAbsensi(event)" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">No</th>
                  <th class="pb-2.5 pr-3">Nama Duta &amp; Asal</th>
                  <th class="pb-2.5 pr-3">Gelar</th>
                  <th class="pb-2.5 pr-3">Status Kehadiran</th>
                  <th class="pb-2.5 pr-3">Jam Masuk</th>
                  <th class="pb-2.5">Keterangan / Lokasi Piket</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${dutas.map((d, idx) => {
                  const rec = dayRecords.find((r) => r.duta_id === d.id) || { status: 'Hadir', jam_masuk: '08:00', keterangan: '' };
                  return `
                    <tr class="hover:bg-slate-50/70" data-duta-row="${d.id}">
                      <td class="py-2.5 pr-3 text-slate-500">${idx + 1}</td>
                      <td class="py-2.5 pr-3">
                        <div class="font-bold text-slate-900 flex items-center gap-1.5">
                          ${this.getCountryFlagHtml(d.kewarganegaraan, 'w-4 h-3')}
                          <span>${escapeHtml(d.nama_lengkap)}</span>
                        </div>
                        <div class="text-[10px] text-slate-400">${escapeHtml(d.nim)} &bull; ${escapeHtml(d.fakultas)}</div>
                      </td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">${this.getGelarBadge(d.gelar)}</td>
                      <td class="py-2.5 pr-3">
                        <select name="status_${d.id}" class="duta-abs-status px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold text-xs">
                          ${['Hadir', 'Izin', 'Sakit', 'Alpa'].map((st) =>
                            `<option value="${st}" ${rec.status === st ? 'selected' : ''}>${st}</option>`
                          ).join('')}
                        </select>
                      </td>
                      <td class="py-2.5 pr-3">
                        <input name="jam_${d.id}" type="time" value="${escapeHtml(rec.jam_masuk || '08:00')}" class="px-2 py-1 rounded-lg border border-slate-200 text-xs" />
                      </td>
                      <td class="py-2.5">
                        <input name="ket_${d.id}" type="text" value="${escapeHtml(rec.keterangan || '')}" placeholder="Contoh: Piket Ruang Admisi / Konten" class="w-full min-w-[180px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="flex justify-end pt-2 border-t border-slate-100">
            <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold shadow-sm cursor-pointer">
              <i class="fa-solid fa-floppy-disk mr-1.5"></i>Simpan Absensi Tanggal ${this.absensiDate}
            </button>
          </div>
        </form>
      </div>
    `;
  },

  renderLaporanTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const dutas = db.duta_kampus || [];
    const laporan = (db.duta_laporan || []).filter((l) =>
      (!this.laporanFilterDate || l.tanggal === this.laporanFilterDate) &&
      (this.laporanFilterDuta === 'Semua' || l.duta_id === this.laporanFilterDuta)
    );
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
              <button onclick="AdmisiModules.duta.exportLaporanExcel()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1"></i>Excel (.xlsx + TTD)
              </button>
              <button onclick="AdmisiModules.duta.exportLaporanCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1"></i>CSV
              </button>
              <button onclick="AdmisiModules.duta.printLaporan()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1"></i>Cetak (+ TTD)
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <input type="date" value="${this.laporanFilterDate}" onchange="AdmisiModules.duta.setFilter('laporanFilterDate', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white" />
            <select onchange="AdmisiModules.duta.setFilter('laporanFilterDuta', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
              <option value="Semua">- Semua Duta Kampus -</option>
              ${dutas.map((d) => `<option value="${d.id}" ${this.laporanFilterDuta === d.id ? 'selected' : ''}>${escapeHtml(d.nama_lengkap)}</option>`).join('')}
            </select>
            ${(this.laporanFilterDate || this.laporanFilterDuta !== 'Semua') ? `
              <button onclick="AdmisiModules.duta.laporanFilterDate=''; AdmisiModules.duta.laporanFilterDuta='Semua'; AdmisiModules.duta.render();" class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-slate-600 cursor-pointer">Reset</button>
            ` : ''}
          </div>

          ${laporan.length === 0 ? `
            <div class="py-12 text-center text-xs text-slate-400">
              <i class="fa-solid fa-clipboard-list text-3xl text-slate-300 mb-2"></i>
              <p>Belum ada laporan harian untuk filter ini.</p>
            </div>
          ` : `
            <div class="space-y-3">
              ${laporan.map((l) => `
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="flex flex-wrap items-center gap-2">
                        ${this.getCountryFlagHtml(l.kewarganegaraan, 'w-4 h-3')}
                        <span class="font-extrabold text-slate-900">${escapeHtml(l.nama_duta)}</span>
                        <span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">${escapeHtml(l.lokasi_tugas)}</span>
                      </div>
                      <div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(l.tanggal)} &bull; ${escapeHtml(l.jam_mulai)} - ${escapeHtml(l.jam_selesai)}</div>
                    </div>
                    ${roleCfg.canDelete ? `
                      <button onclick="AdmisiModules.duta.deleteLaporan('${l.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>
                    ` : ''}
                  </div>
                  <div class="text-slate-700">${escapeHtml(l.uraian_kegiatan)}</div>
                  <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                    ${l.output_capaian ? `<span class="text-[11px] font-semibold text-indigo-700"><i class="fa-solid fa-check-circle mr-1"></i>Output: ${escapeHtml(l.output_capaian)}</span>` : '<span></span>'}
                    ${l.berkas_data ? `<a href="${l.berkas_data}" target="_blank" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-indigo-700 font-bold text-[11px]"><i class="fa-solid fa-paperclip mr-1"></i>${escapeHtml(l.berkas_nama || 'Dokumentasi')}</a>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  },

  markAllHadir() {
    document.querySelectorAll('.duta-abs-status').forEach((sel) => { sel.value = 'Hadir'; });
    window.AdmisiApp.toast('Semua Duta ditandai Hadir. Klik Simpan Absensi untuk menyimpan.', 'info');
  },

  submitAbsensi(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const dutas = window.AdmisiStore.getDB().duta_kampus || [];
    const records = dutas.map((d) => ({
      duta_id: d.id,
      status: fd.get(`status_${d.id}`) || 'Hadir',
      jam_masuk: fd.get(`jam_${d.id}`) || '08:00',
      keterangan: fd.get(`ket_${d.id}`) || ''
    }));
    window.AdmisiStore.saveDutaAbsensi(this.absensiDate, records);
    window.AdmisiApp.toast(`Absensi tanggal ${this.absensiDate} berhasil disimpan.`, 'success');
    this.render();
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

  // === EXPORTS (WITH DIGITAL SIGNATURE) & PRINTS ===
  exportDaftarCSV() {
    const list = this.getFilteredDutas();
    const headers = ['No', 'Nama Lengkap', 'Gelar Duta', 'NIM', 'Fakultas', 'Jurusan/Prodi', 'Semester', 'Jenis Kelamin', 'Kewarganegaraan', 'No. HP/WA', 'Email'];
    const rows = list.map((d, i) => [i + 1, d.nama_lengkap, d.gelar, d.nim, d.fakultas, d.jurusan, d.semester, d.jenis_kelamin, d.kewarganegaraan, d.no_hp, d.email]);
    window.AdmisiUtils.exportCSV('Daftar_Duta_Kampus_UINSSC.csv', headers, rows);
  },

  async exportDaftarExcel() {
    const list = this.getFilteredDutas();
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

  printDaftar() {
    const list = this.getFilteredDutas();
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
              <td>${this.getCountryFlagHtml(d.kewarganegaraan, 'w-4 h-3')} ${escapeHtml(d.kewarganegaraan)}</td>
              <td>${escapeHtml(d.no_hp)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `);
  },

  exportAbsensiCSV() {
    const db = window.AdmisiStore.getDB();
    const dutas = db.duta_kampus || [];
    const recs = (db.duta_absensi || []).filter((a) => a.tanggal === this.absensiDate);
    const headers = ['No', 'Tanggal', 'Nama Duta', 'NIM', 'Gelar', 'Asal', 'Status', 'Jam Masuk', 'Keterangan'];
    const rows = dutas.map((d, i) => {
      const r = recs.find((x) => x.duta_id === d.id) || { status: '-', jam_masuk: '-', keterangan: '' };
      return [i + 1, this.absensiDate, d.nama_lengkap, d.nim, d.gelar, d.kewarganegaraan, r.status, r.jam_masuk, r.keterangan || '-'];
    });
    window.AdmisiUtils.exportCSV(`Absensi_Duta_Kampus_${this.absensiDate}.csv`, headers, rows);
  },

  async exportAbsensiExcel() {
    const db = window.AdmisiStore.getDB();
    const dutas = db.duta_kampus || [];
    const recs = (db.duta_absensi || []).filter((a) => a.tanggal === this.absensiDate);
    const headers = ['No', 'Tanggal', 'Nama Duta', 'NIM', 'Gelar Duta', 'Kewarganegaraan', 'Status', 'Jam Masuk', 'Keterangan'];
    const rows = dutas.map((d, i) => {
      const r = recs.find((x) => x.duta_id === d.id) || { status: '-', jam_masuk: '-', keterangan: '' };
      return [i + 1, this.absensiDate, d.nama_lengkap, d.nim, d.gelar, d.kewarganegaraan, r.status, r.jam_masuk, r.keterangan || '-'];
    });
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Absensi_Duta_Kampus_${this.absensiDate}_TTD.xlsx`,
      sheetName: 'Absensi Duta',
      title: `DAFTAR HADIR / ABSENSI DUTA KAMPUS (${this.absensiDate})`,
      headers, rows, includeSignature: true,
      colWidths: [5, 12, 28, 14, 26, 16, 10, 11, 28]
    });
    window.AdmisiApp.toast(`File Absensi_Duta_Kampus_${this.absensiDate}_TTD.xlsx diunduh.`, 'success');
  },

  printAbsensi() {
    const db = window.AdmisiStore.getDB();
    const dutas = db.duta_kampus || [];
    const recs = (db.duta_absensi || []).filter((a) => a.tanggal === this.absensiDate);
    const { escapeHtml } = window.AdmisiUtils;
    this.openPrintWindow(`Absensi Duta Kampus ${this.absensiDate}`, `DAFTAR HADIR DUTA KAMPUS TANGGAL ${this.absensiDate}`, `
      <table>
        <thead>
          <tr><th>No</th><th>Nama Lengkap</th><th>NIM</th><th>Gelar Duta</th><th>Asal / Negara</th><th>Status</th><th>Jam</th><th>Keterangan</th></tr>
        </thead>
        <tbody>
          ${dutas.map((d, i) => {
            const r = recs.find((x) => x.duta_id === d.id) || { status: '-', jam_masuk: '-', keterangan: '-' };
            return `
              <tr>
                <td class="ctr">${i + 1}</td>
                <td><strong>${escapeHtml(d.nama_lengkap)}</strong></td>
                <td class="ctr">${escapeHtml(d.nim)}</td>
                <td>${escapeHtml(d.gelar)}</td>
                <td>${this.getCountryFlagHtml(d.kewarganegaraan, 'w-4 h-3')} ${escapeHtml(d.kewarganegaraan)}</td>
                <td class="ctr"><strong>${escapeHtml(r.status)}</strong></td>
                <td class="ctr">${escapeHtml(r.jam_masuk)}</td>
                <td>${escapeHtml(r.keterangan || '-')}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `);
  },

  exportLaporanCSV() {
    const laporan = window.AdmisiStore.getDB().duta_laporan || [];
    const headers = ['No', 'Tanggal', 'Nama Duta', 'Asal', 'Jam', 'Lokasi Tugas', 'Uraian Kegiatan', 'Output'];
    const rows = laporan.map((l, i) => [i + 1, l.tanggal, l.nama_duta, l.kewarganegaraan, `${l.jam_mulai}-${l.jam_selesai}`, l.lokasi_tugas, l.uraian_kegiatan, l.output_capaian || '-']);
    window.AdmisiUtils.exportCSV('Laporan_Harian_Duta_Kampus.csv', headers, rows);
  },

  async exportLaporanExcel() {
    const laporan = window.AdmisiStore.getDB().duta_laporan || [];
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

  printLaporan() {
    const laporan = window.AdmisiStore.getDB().duta_laporan || [];
    const { escapeHtml } = window.AdmisiUtils;
    this.openPrintWindow('Laporan Harian Duta Kampus', 'LAPORAN KEGIATAN HARIAN DUTA KAMPUS', `
      <table>
        <thead>
          <tr><th>No</th><th>Tanggal &amp; Jam</th><th>Nama Duta</th><th>Lokasi Tugas</th><th>Uraian Kegiatan</th><th>Output / Capaian</th></tr>
        </thead>
        <tbody>
          ${laporan.map((l, i) => `
            <tr>
              <td class="ctr">${i + 1}</td>
              <td class="ctr">${escapeHtml(l.tanggal)}<br/>${escapeHtml(l.jam_mulai)}-${escapeHtml(l.jam_selesai)}</td>
              <td>${this.getCountryFlagHtml(l.kewarganegaraan, 'w-4 h-3')} <strong>${escapeHtml(l.nama_duta)}</strong></td>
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
          @page { size: landscape; margin: 10mm; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 12px; }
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
  }
};
