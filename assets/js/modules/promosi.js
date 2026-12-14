window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.promosi = {
  activeTab: 'jadwal', // 'jadwal' | 'links'
  searchQuery: '',
  filterPlatform: 'Semua',
  jadwalSearch: '',
  jadwalFilterStatus: 'Semua',
  preselectedSuratId: '',

  STATUS_JADWAL: ['Mendatang', 'Dalam Proses', 'Selesai'],

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  scheduleFromSuratMasuk(smId) {
    this.activeTab = 'jadwal';
    this.preselectedSuratId = smId;
    window.AdmisiApp.navigate('promosi');
  },

  PLATFORMS: [
    { name: 'Instagram', icon: 'fa-brands fa-instagram', color: 'text-pink-600 bg-pink-50' },
    { name: 'TikTok', icon: 'fa-brands fa-tiktok', color: 'text-slate-900 bg-slate-100' },
    { name: 'YouTube', icon: 'fa-brands fa-youtube', color: 'text-rose-600 bg-rose-50' },
    { name: 'Portal Berita', icon: 'fa-regular fa-newspaper', color: 'text-sky-600 bg-sky-50' },
    { name: 'Website / Landing Page', icon: 'fa-solid fa-globe', color: 'text-indigo-600 bg-indigo-50' },
    { name: 'Dokumentasi GDrive', icon: 'fa-brands fa-google-drive', color: 'text-emerald-600 bg-emerald-50' }
  ],

  render() {
    const tabs = [
      { id: 'jadwal', label: 'Penjadwalan Sosialisasi & Promosi', icon: 'fa-calendar-plus' },
      { id: 'links', label: 'Rekap Link & Konten Promosi', icon: 'fa-bullhorn' },
      { id: 'laporan', label: 'Rekap Laporan Promosi', icon: 'fa-chart-bar' }
    ];

    const html = `
      <div class="space-y-6">
        <!-- Sub-tabs Navigation -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
          <div class="flex flex-wrap gap-2">
            ${tabs.map((t) => `
              <button onclick="AdmisiModules.promosi.setTab('${t.id}')" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                this.activeTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }">
                <i class="fa-solid ${t.icon}"></i>
                <span>${t.label}</span>
              </button>
            `).join('')}
          </div>
          <button onclick="AdmisiModules.promosi.${this.activeTab === 'jadwal' ? 'exportJadwalCSV' : 'exportCSV'}()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
            <i class="fa-solid fa-file-csv"></i>
            <span>Ekspor CSV</span>
          </button>
        </div>

        <div>
          ${this.activeTab === 'jadwal' ? this.renderJadwalTab() : this.activeTab === 'links' ? this.renderLinksTab() : this.renderLaporanTab()}
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;

    if (this.activeTab === 'jadwal' && this.preselectedSuratId) {
      const sel = document.getElementById('jadwal-surat-select');
      if (sel) {
        sel.value = this.preselectedSuratId;
        this.onSelectSuratMasuk(this.preselectedSuratId);
      }
      this.preselectedSuratId = '';
    }
  },

  renderJadwalTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const list = db.jadwal_sosialisasi || [];
    const { escapeHtml } = window.AdmisiUtils;

    const total = list.length;
    const countMendatang = list.filter((x) => x.status === 'Mendatang').length;
    const countProses = list.filter((x) => x.status === 'Dalam Proses').length;
    const countSelesai = list.filter((x) => x.status === 'Selesai').length;

    const filtered = list.filter((item) => {
      const matchSt = this.jadwalFilterStatus === 'Semua' || item.status === this.jadwalFilterStatus;
      const q = this.jadwalSearch.toLowerCase();
      const matchQ = !q ||
        (item.judul || '').toLowerCase().includes(q) ||
        (item.lokasi || '').toLowerCase().includes(q) ||
        (item.pic || '').toLowerCase().includes(q);
      return matchSt && matchQ;
    });

    return `
      <div class="space-y-6">
        <!-- 4 Status Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Jadwal</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Mendatang</div>
            <div class="text-xl font-extrabold text-indigo-600 mt-1">${countMendatang}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Dalam Proses</div>
            <div class="text-xl font-extrabold text-amber-600 mt-1">${countProses}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Selesai</div>
            <div class="text-xl font-extrabold text-emerald-600 mt-1">${countSelesai}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Penjadwalan -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Buat Jadwal Sosialisasi / Promosi</h3>
            <p class="text-xs text-slate-500 mb-4">Tarik otomatis dari Surat Masuk atau input manual.</p>

            <form onsubmit="AdmisiModules.promosi.submitJadwal(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Sumber Jadwal (Opsional dari Surat Masuk)</label>
                <select id="jadwal-surat-select" name="surat_masuk_id" onchange="AdmisiModules.promosi.onSelectSuratMasuk(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">-- Input Manual (Tanpa Surat Masuk) --</option>
                  ${db.surat_masuk.map((s) => `
                    <option value="${s.id}">${escapeHtml(s.no_agenda)} - ${escapeHtml(s.pengirim)} (${escapeHtml(s.kategori)})</option>
                  `).join('')}
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Judul / Nama Kegiatan</label>
                <input id="jadwal-judul" name="judul" required placeholder="Contoh: Sosialisasi PMB di SMAN 1 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Jenis Kegiatan</label>
                  <select id="jadwal-jenis" name="jenis" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option>Sosialisasi Sekolah</option>
                    <option>Kunjungan Kampus</option>
                    <option>Edufair / Pameran</option>
                    <option>Promosi Digital / Konten</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    ${this.STATUS_JADWAL.map((st) => `<option value="${st}">${st}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                  <input id="jadwal-tanggal" name="tanggal" type="date" value="2027-01-20" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Waktu</label>
                  <input name="waktu" value="09:00 - 12:00 WIB" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Lokasi / Tempat</label>
                  <input id="jadwal-lokasi" name="lokasi" required placeholder="Auditorium / Nama Sekolah" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">PIC Tim</label>
                  <input name="pic" value="Andi Pratama" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
              </div>
              ${window.AdmisiStore.isSuperAdmin() ? `
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tautkan Kegiatan RKKL (Opsional)</label>
                  <select name="kegiatan_id" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option value="">-- Non-RKKL / Umum --</option>
                    ${db.kegiatan_rab.map((k) => `<option value="${k.id}">${escapeHtml(k.nama_kegiatan)}</option>`).join('')}
                  </select>
                </div>
              ` : ''}
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Persiapan</label>
                <textarea id="jadwal-catatan" name="catatan" rows="2" placeholder="Kebutuhan brosur, tim presenter, konsumsi..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"></textarea>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-calendar-plus mr-1.5"></i>Simpan Jadwal Kegiatan
              </button>
            </form>
          </div>

          <!-- Daftar Jadwal -->
          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 class="text-sm font-bold text-slate-900">Agenda Penjadwalan Sosialisasi &amp; Promosi</h3>
              <div class="flex flex-wrap items-center gap-2 print:hidden">
                <input type="text" value="${escapeHtml(this.jadwalSearch)}" oninput="AdmisiModules.promosi.setJadwalSearch(this.value)" placeholder="Cari judul / lokasi / PIC..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <select onchange="AdmisiModules.promosi.setJadwalStatus(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                  <option value="Semua" ${this.jadwalFilterStatus === 'Semua' ? 'selected' : ''}>Semua Status</option>
                  ${this.STATUS_JADWAL.map((st) => `<option value="${st}" ${this.jadwalFilterStatus === st ? 'selected' : ''}>${st}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Waktu &amp; Kegiatan</th>
                    <th class="pb-2.5 pr-3">Sumber</th>
                    <th class="pb-2.5 pr-3">Status</th>
                    <th class="pb-2.5 text-right print:hidden">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  ${filtered.length === 0 ? `
                    <tr><td colspan="4" class="py-8 text-center text-slate-400">Belum ada jadwal yang sesuai filter.</td></tr>
                  ` : filtered.map((item) => {
                    const sm = db.surat_masuk.find((s) => s.id === item.surat_masuk_id);
                    const keg = db.kegiatan_rab.find((k) => k.id === item.kegiatan_id);
                    const stCls = item.status === 'Selesai'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : item.status === 'Dalam Proses'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-200';

                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-3 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(item.judul)}</div>
                          <div class="text-[11px] text-slate-500 mt-0.5">
                            <span class="font-semibold text-indigo-600">${escapeHtml(item.tanggal)}</span> (${escapeHtml(item.waktu)}) &bull; ${escapeHtml(item.lokasi)}
                          </div>
                          <div class="text-[11px] text-slate-400 mt-0.5">
                            ${escapeHtml(item.jenis)} &bull; PIC: ${escapeHtml(item.pic)}
                            ${keg ? ` &bull; <span class="text-emerald-600 font-semibold">${escapeHtml(keg.nomor_pengajuan || keg.nama_kegiatan)}</span>` : ''}
                          </div>
                          ${item.catatan ? `<div class="text-[11px] italic text-slate-400 mt-0.5">"${escapeHtml(item.catatan)}"</div>` : ''}
                        </td>
                        <td class="py-3 pr-3 whitespace-nowrap">
                          ${sm ? `
                            <span class="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[11px] font-bold">
                              <i class="fa-solid fa-envelope mr-1"></i>${escapeHtml(sm.no_agenda)}
                            </span>
                          ` : `
                            <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">Input Manual</span>
                          `}
                        </td>
                        <td class="py-3 pr-3 whitespace-nowrap">
                          ${roleCfg.canEdit ? `
                            <select onchange="AdmisiModules.promosi.changeJadwalStatus('${item.id}', this.value)" class="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${stCls}">
                              ${this.STATUS_JADWAL.map((st) => `<option value="${st}" ${item.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                            </select>
                          ` : `
                            <span class="px-2.5 py-1 rounded-full border text-[11px] font-bold ${stCls}">${escapeHtml(item.status)}</span>
                          `}
                        </td>
                        <td class="py-3 text-right whitespace-nowrap print:hidden">
                          ${roleCfg.canDelete ? `
                            <button onclick="AdmisiModules.promosi.removeJadwal('${item.id}')" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Hapus Jadwal">
                              <i class="fa-solid fa-trash-can text-xs"></i>
                            </button>
                          ` : `<span class="text-[11px] text-slate-300">-</span>`}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderLaporanTab() {
    const db = window.AdmisiStore.getDB();
    const { formatNumber, escapeHtml } = window.AdmisiUtils;
    const links = db.rekap_link_promosi || [];
    const jadwal = db.jadwal_sosialisasi || [];
    const totalViews = links.reduce((s, p) => s + (Number(p.views_reach) || 0), 0);

    return `
      <div class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Total Konten Terarsip</div>
            <div class="text-2xl font-extrabold text-indigo-600 mt-1">${links.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Total Views / Reach</div>
            <div class="text-2xl font-extrabold text-emerald-600 mt-1">${formatNumber(totalViews)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Total Agenda Sosialisasi</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${jadwal.length} <span class="text-xs font-medium text-slate-400">(${jadwal.filter((j) => j.status === 'Selesai').length} Selesai)</span></div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-sm font-bold text-slate-900">Rekap Konten per Platform</h3>
              <button onclick="AdmisiModules.promosi.exportCSV()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer print:hidden">Ekspor Link CSV</button>
            </div>
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2">Platform</th>
                  <th class="pb-2 text-right">Jumlah Konten</th>
                  <th class="pb-2 text-right">Total Views / Reach</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${this.PLATFORMS.map((p) => {
                  const items = links.filter((x) => x.platform === p.name);
                  const views = items.reduce((s, x) => s + (Number(x.views_reach) || 0), 0);
                  return `
                    <tr>
                      <td class="py-2.5 font-semibold text-slate-800">${escapeHtml(p.name)}</td>
                      <td class="py-2.5 text-right text-slate-600">${items.length}</td>
                      <td class="py-2.5 text-right font-bold text-indigo-700">${formatNumber(views)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-sm font-bold text-slate-900">Rekap Jadwal Sosialisasi</h3>
              <button onclick="AdmisiModules.promosi.exportJadwalCSV()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer print:hidden">Ekspor Jadwal CSV</button>
            </div>
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2">Status</th>
                  <th class="pb-2 text-right">Jumlah Kegiatan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${this.STATUS_JADWAL.map((st) => `
                  <tr>
                    <td class="py-2.5 font-semibold text-slate-800">${escapeHtml(st)}</td>
                    <td class="py-2.5 text-right font-bold text-slate-900">${jadwal.filter((j) => j.status === st).length}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderLinksTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { formatNumber, escapeHtml } = window.AdmisiUtils;

    const filtered = db.rekap_link_promosi.filter((item) => {
      const matchPlatform = this.filterPlatform === 'Semua' || item.platform === this.filterPlatform;
      const q = this.searchQuery.toLowerCase();
      const matchSearch = !q || item.judul.toLowerCase().includes(q) || item.pic.toLowerCase().includes(q);
      return matchPlatform && matchSearch;
    });

    return `
      <div class="space-y-6">
        <!-- Platform Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          ${this.PLATFORMS.map((p) => {
            const items = db.rekap_link_promosi.filter((x) => x.platform === p.name);
            const views = items.reduce((s, x) => s + (Number(x.views_reach) || 0), 0);
            return `
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer" onclick="AdmisiModules.promosi.setPlatform('${p.name}')">
                <div class="w-8 h-8 rounded-xl ${p.color} flex items-center justify-center mb-2.5">
                  <i class="${p.icon}"></i>
                </div>
                <div class="text-[11px] font-bold text-slate-500 truncate">${p.name}</div>
                <div class="text-base font-extrabold text-slate-900 mt-0.5">${formatNumber(views)}</div>
                <div class="text-[11px] text-slate-400">${items.length} konten</div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Arsip Link -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Arsipkan Link Sosialisasi &amp; Promosi</h3>
            <p class="text-xs text-slate-500 mb-4">Hubungkan konten kampanye dengan kegiatan RKKL terkait.</p>
            <form onsubmit="AdmisiModules.promosi.submit(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Konten / Kampanye</label>
                <input name="judul" required placeholder="Contoh: Reels Highlight Campus Tour" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">URL / Tautan</label>
                <input name="url" type="url" required placeholder="https://www.instagram.com/reel/..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Platform</label>
                  <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    ${this.PLATFORMS.map((p) => `<option>${p.name}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Upload</label>
                  <input name="tanggal_upload" type="date" value="2026-12-14" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">PIC Konten</label>
                  <input name="pic" required placeholder="Dimas Nugraha" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Views / Reach</label>
                  <input name="views_reach" type="number" min="0" value="0" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              ${window.AdmisiStore.isSuperAdmin() ? `
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tautkan Kegiatan RKKL</label>
                  <select name="kegiatan_id" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">-- Umum / Non-RKKL --</option>
                    ${db.kegiatan_rab.map((k) => `<option value="${k.id}">${escapeHtml(k.nama_kegiatan)}</option>`).join('')}
                  </select>
                </div>
              ` : ''}
              <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-bookmark mr-1.5"></i>Arsipkan Link Promosi
              </button>
            </form>
          </div>

          <!-- Repositori Link -->
          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 class="text-sm font-bold text-slate-900">Repositori Tautan Kampanye</h3>
              <div class="flex flex-wrap items-center gap-2 print:hidden">
                <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.promosi.setSearch(this.value)" placeholder="Cari judul / PIC..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <select onchange="AdmisiModules.promosi.setPlatform(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                  <option value="Semua" ${this.filterPlatform === 'Semua' ? 'selected' : ''}>Semua Platform</option>
                  ${this.PLATFORMS.map((p) => `<option value="${p.name}" ${this.filterPlatform === p.name ? 'selected' : ''}>${p.name}</option>`).join('')}
                </select>
                <button onclick="AdmisiModules.promosi.exportCSV()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                  <i class="fa-solid fa-file-csv mr-1"></i>CSV
                </button>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Konten &amp; Tautan</th>
                    <th class="pb-2.5 pr-3">Platform</th>
                    <th class="pb-2.5 pr-3 text-right">Views / Reach</th>
                    <th class="pb-2.5 text-right print:hidden">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  ${filtered.length === 0 ? `
                    <tr><td colspan="4" class="py-8 text-center text-slate-400">Tidak ada tautan yang sesuai filter.</td></tr>
                  ` : filtered.map((item) => {
                    const keg = db.kegiatan_rab.find((k) => k.id === item.kegiatan_id);
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-3 pr-3">
                          <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="font-bold text-indigo-600 hover:underline flex items-center gap-1.5">
                            <span>${escapeHtml(item.judul)}</span>
                            <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                          </a>
                          <div class="text-[11px] text-slate-500 mt-0.5">PIC: ${escapeHtml(item.pic)} &bull; ${escapeHtml(item.tanggal_upload)}</div>
                          ${keg ? `<div class="text-[11px] text-emerald-600 mt-0.5"><i class="fa-solid fa-link mr-1"></i>${escapeHtml(keg.nama_kegiatan)}</div>` : ''}
                        </td>
                        <td class="py-3 pr-3 whitespace-nowrap">
                          <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">${escapeHtml(item.platform)}</span>
                        </td>
                        <td class="py-3 pr-3 text-right font-extrabold text-slate-800 whitespace-nowrap">${formatNumber(item.views_reach)}</td>
                        <td class="py-3 text-right whitespace-nowrap print:hidden">
                          ${roleCfg.canDelete ? `
                            <button onclick="AdmisiModules.promosi.remove('${item.id}')" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Hapus">
                              <i class="fa-solid fa-trash-can text-xs"></i>
                            </button>
                          ` : `<span class="text-[11px] text-slate-300">-</span>`}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  onSelectSuratMasuk(smId) {
    if (!smId) return;
    const db = window.AdmisiStore.getDB();
    const sm = db.surat_masuk.find((s) => s.id === smId);
    if (!sm) return;

    const judulEl = document.getElementById('jadwal-judul');
    const lokasiEl = document.getElementById('jadwal-lokasi');
    const catatanEl = document.getElementById('jadwal-catatan');
    const jenisEl = document.getElementById('jadwal-jenis');

    if (judulEl) judulEl.value = `${sm.perihal} (${sm.pengirim})`;
    if (lokasiEl) {
      lokasiEl.value = sm.kategori === 'Permohonan Kunjungan Kampus'
        ? 'Auditorium UIN Siber Syekh Nurjati Cirebon'
        : sm.pengirim;
    }
    if (catatanEl) catatanEl.value = sm.disposisi_catatan || `Berdasarkan surat ${sm.no_surat_asal}`;
    if (jenisEl) {
      if (sm.kategori === 'Permohonan Kunjungan Kampus') jenisEl.value = 'Kunjungan Kampus';
      else if (sm.kategori === 'Undangan Edufair') jenisEl.value = 'Edufair / Pameran';
    }
  },

  setJadwalSearch(val) {
    this.jadwalSearch = val;
    this.render();
  },

  setJadwalStatus(val) {
    this.jadwalFilterStatus = val;
    this.render();
  },

  submitJadwal(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.addJadwalSosialisasi(Object.fromEntries(fd.entries()));
    window.AdmisiApp.toast('Jadwal sosialisasi & promosi berhasil disimpan.', 'success');
    window.AdmisiApp.refreshAll();
  },

  changeJadwalStatus(id, status) {
    window.AdmisiStore.updateStatusJadwalSosialisasi(id, status);
    window.AdmisiApp.toast(`Status jadwal diubah menjadi "${status}".`, 'success');
    window.AdmisiApp.refreshAll();
  },

  removeJadwal(id) {
    window.AdmisiStore.deleteJadwalSosialisasi(id);
    window.AdmisiApp.toast('Jadwal sosialisasi dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  exportJadwalCSV() {
    const db = window.AdmisiStore.getDB();
    const headers = ['Judul Kegiatan', 'Jenis', 'Tanggal', 'Waktu', 'Lokasi', 'PIC', 'Sumber', 'Status', 'Catatan'];
    const rows = (db.jadwal_sosialisasi || []).map((j) => [
      j.judul, j.jenis, j.tanggal, j.waktu, j.lokasi, j.pic, j.sumber, j.status, j.catatan
    ]);
    window.AdmisiUtils.exportCSV('Jadwal_Sosialisasi_Promosi.csv', headers, rows);
    window.AdmisiApp.toast('File Jadwal_Sosialisasi_Promosi.csv berhasil diunduh.', 'success');
  },

  setSearch(val) {
    this.searchQuery = val;
    this.render();
  },

  setPlatform(val) {
    this.filterPlatform = val;
    this.render();
  },

  submit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.addLinkPromosi(Object.fromEntries(fd.entries()));
    window.AdmisiApp.toast('Link promosi berhasil diarsipkan.', 'success');
    window.AdmisiApp.refreshAll();
  },

  remove(id) {
    window.AdmisiStore.deleteLinkPromosi(id);
    window.AdmisiApp.toast('Tautan promosi dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  exportCSV() {
    const db = window.AdmisiStore.getDB();
    const headers = ['Judul Konten', 'Platform', 'URL', 'Tanggal Upload', 'PIC', 'Views / Reach', 'Kegiatan RKKL'];
    const rows = db.rekap_link_promosi.map((p) => {
      const keg = db.kegiatan_rab.find((k) => k.id === p.kegiatan_id);
      return [p.judul, p.platform, p.url, p.tanggal_upload, p.pic, p.views_reach, keg ? keg.nama_kegiatan : '-'];
    });
    window.AdmisiUtils.exportCSV('Rekap_Link_Sosialisasi_Promosi.csv', headers, rows);
    window.AdmisiApp.toast('File Rekap_Link_Sosialisasi_Promosi.csv berhasil diunduh.', 'success');
  }
};
