window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.promosi = {
  activeTab: 'jadwal', // 'jadwal' | 'links' | 'berita' | 'laporan'
  searchQuery: '',
  filterPlatform: 'Semua',
  filterKategori: 'Semua',
  beritaSearch: '',
  beritaDateFrom: '',
  beritaDateTo: '',
  linksDateFrom: '2026-11-14',
  linksDateTo: '',
  linksOnlyReels: false,
  linksPage: 1,
  linksPageSize: 50,
  _pmbSyncing: false,
  _lastPmbSync: 0,
  reportPlatform: 'Semua',
  reportKategori: 'Semua',
  reportDateFrom: '',
  reportDateTo: '',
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
      { id: 'berita', label: 'Rekap Link Berita', icon: 'fa-newspaper' },
      { id: 'laporan', label: 'Rekap Laporan Promosi', icon: 'fa-chart-bar' }
    ];

    const excelFn = this.activeTab === 'jadwal' ? 'exportJadwalExcel' : this.activeTab === 'berita' ? 'exportBeritaExcel' : 'exportExcel';
    const csvFn = this.activeTab === 'jadwal' ? 'exportJadwalCSV' : this.activeTab === 'berita' ? 'exportBeritaCSV' : 'exportCSV';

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
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="AdmisiModules.promosi.${excelFn}()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
              <i class="fa-solid fa-file-excel"></i>
              <span>Ekspor Excel (.xlsx)</span>
            </button>
            <button onclick="AdmisiModules.promosi.${csvFn}()" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
              <i class="fa-solid fa-file-csv"></i>
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div>
          ${this.activeTab === 'jadwal' ? this.renderJadwalTab() : this.activeTab === 'links' ? this.renderLinksTab() : this.activeTab === 'berita' ? this.renderBeritaTab() : this.renderLaporanTab()}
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
                </div>` : ''}
              <div class="grid grid-cols-3 gap-2">
                <div class="col-span-2">
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Pinjam Alat Inventaris (Opsional)</label>
                  <select name="inventaris_id" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                    <option value="">-- Tidak Pinjam Alat --</option>
                    ${(db.inventaris_promosi || []).filter((inv) => Math.max(0, Number(inv.stok_total || 0) - Number(inv.keluar || 0)) > 0).map((inv) => `<option value="${inv.id}">${escapeHtml(inv.nama_barang)} (Sisa: ${Math.max(0, Number(inv.stok_total || 0) - Number(inv.keluar || 0))})</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Qty</label>
                  <input type="number" name="inventaris_qty" min="1" value="1" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
              </div>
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

  setReportFilter(field, val) {
    this[field] = val;
    this.render();
  },

  getFilteredReportLinks() {
    const db = window.AdmisiStore.getDB();
    return (db.rekap_link_promosi || []).filter((p) => {
      const matchPlat = this.reportPlatform === 'Semua' || p.platform === this.reportPlatform;
      const kat = p.kategori || 'Promosi';
      const matchKat = this.reportKategori === 'Semua' || kat === this.reportKategori;
      const d = p.tanggal_upload || '';
      if (this.reportDateFrom && d < this.reportDateFrom) return false;
      if (this.reportDateTo && d > this.reportDateTo) return false;
      return matchPlat && matchKat;
    });
  },

  buildOfficialLinksTableHtml() {
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    const namaUnit = (unit.nama_unit || 'PUSAT ADMISI DAN PROMOSI').toUpperCase();
    const instansi = (unit.instansi || 'UIN SIBER SYEKH NURJATI CIREBON').toUpperCase();
    const list = this.getFilteredReportLinks();
    const { escapeHtml, formatNumber } = window.AdmisiUtils;

    return `
      <div class="bg-white p-4 sm:p-6 border border-slate-200 rounded-2xl">
        <div class="text-center mb-4 leading-snug">
          <div class="text-sm font-extrabold text-slate-900 tracking-wide uppercase">REKAP LINK SOSIALISASI DAN PROMOSI</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(namaUnit)}</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(instansi)}</div>
          ${this.reportPlatform !== 'Semua' ? `<div class="text-[11px] font-semibold text-indigo-700 mt-1">Platform: ${escapeHtml(this.reportPlatform)}</div>` : ''}
        </div>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse border border-slate-800 text-xs">
            <thead>
              <tr class="bg-slate-50 text-slate-900 font-bold text-center">
                <th class="border border-slate-800 px-2 py-2 w-10">NO</th>
                <th class="border border-slate-800 px-2.5 py-2">TANGGAL</th>
                <th class="border border-slate-800 px-3 py-2">JUDUL KONTEN</th>
                <th class="border border-slate-800 px-2.5 py-2">SOSIALISASI/PROMOSI</th>
                <th class="border border-slate-800 px-2.5 py-2">PLATFORM</th>
                <th class="border border-slate-800 px-2.5 py-2">TANGGAL UPLOAD</th>
                <th class="border border-slate-800 px-2.5 py-2">PIC</th>
                <th class="border border-slate-800 px-3 py-2">KETERANGAN</th>
              </tr>
            </thead>
            <tbody>
              ${list.length === 0 ? `
                <tr>
                  <td colspan="8" class="border border-slate-800 px-3 py-6 text-center text-slate-400 italic">Tidak ada data link sesuai filter.</td>
                </tr>
              ` : list.map((p, idx) => `
                <tr class="hover:bg-slate-50/70">
                  <td class="border border-slate-800 px-2 py-2 text-center font-medium text-slate-800">${idx + 1}</td>
                  <td class="border border-slate-800 px-2.5 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(p.tanggal_upload)}</td>
                  <td class="border border-slate-800 px-3 py-2 font-semibold text-slate-900">${escapeHtml(p.judul)}</td>
                  <td class="border border-slate-800 px-2.5 py-2 text-center text-slate-800">${escapeHtml(p.kategori || 'Promosi')}</td>
                  <td class="border border-slate-800 px-2.5 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(p.platform)}</td>
                  <td class="border border-slate-800 px-2.5 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(p.tanggal_upload)}</td>
                  <td class="border border-slate-800 px-2.5 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(p.pic)}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-700">${formatNumber(p.views_reach)} views &bull; ${escapeHtml(p.url)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  printOfficialReport() {
    const content = this.buildOfficialLinksTableHtml();
    const w = window.open('', '_blank', 'width=1080,height=720');
    if (!w) {
      window.print();
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Cetak Rekap Link Sosialisasi dan Promosi</title>
        <style>
          @page { margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 12mm 14mm; }
          .text-center { text-align: center; }
          .mb-4 { margin-bottom: 14px; }
          .uppercase { text-transform: uppercase; }
          .font-extrabold { font-weight: 800; font-size: 15px; }
          .font-bold { font-weight: 700; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; }
          th, td { border: 1px solid #1e293b; padding: 5px 7px; text-align: left; word-break: break-word; }
          th { background: #f8fafc; text-align: center; font-weight: 700; }
          td:first-child { text-align: center; width: 32px; }
          @media print { body { padding: 12mm 14mm; } }
        </style>
      </head>
      <body>${content}${window.AdmisiUtils.buildPrintSignatureHtml()}</body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  },

  renderLaporanTab() {
    const db = window.AdmisiStore.getDB();
    const { formatNumber, escapeHtml } = window.AdmisiUtils;
    const links = db.rekap_link_promosi || [];
    const jadwal = db.jadwal_sosialisasi || [];
    const totalViews = links.reduce((s, p) => s + (Number(p.views_reach) || 0), 0);

    return `
      <div class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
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

        <!-- Template Resmi Rekap Link Sosialisasi dan Promosi -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 print:hidden">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <select onchange="AdmisiModules.promosi.setReportFilter('reportPlatform', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold">
                <option value="Semua" ${this.reportPlatform === 'Semua' ? 'selected' : ''}>Semua Platform</option>
                ${this.PLATFORMS.map((p) => `<option value="${p.name}" ${this.reportPlatform === p.name ? 'selected' : ''}>${p.name}</option>`).join('')}
              </select>
              <select onchange="AdmisiModules.promosi.setReportFilter('reportKategori', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold">
                <option value="Semua" ${this.reportKategori === 'Semua' ? 'selected' : ''}>Semua Kategori</option>
                <option value="Sosialisasi" ${this.reportKategori === 'Sosialisasi' ? 'selected' : ''}>Sosialisasi</option>
                <option value="Promosi" ${this.reportKategori === 'Promosi' ? 'selected' : ''}>Promosi</option>
                <option value="Berita" ${this.reportKategori === 'Berita' ? 'selected' : ''}>Berita</option>
              </select>
              <input type="date" value="${this.reportDateFrom}" onchange="AdmisiModules.promosi.setReportFilter('reportDateFrom', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white" />
              <span class="text-slate-400">s/d</span>
              <input type="date" value="${this.reportDateTo}" onchange="AdmisiModules.promosi.setReportFilter('reportDateTo', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white" />
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button onclick="AdmisiModules.promosi.printOfficialReport()" class="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1.5"></i>Cetak ${this.reportPlatform === 'Semua' ? 'Semua' : escapeHtml(this.reportPlatform)}
              </button>
              <button onclick="AdmisiModules.promosi.exportExcel()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1.5"></i>Ekspor Excel ${this.reportPlatform === 'Semua' ? 'Semua' : escapeHtml(this.reportPlatform)}
              </button>
              <button onclick="AdmisiModules.promosi.exportCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1.5"></i>CSV
              </button>
            </div>
          </div>

          ${this.buildOfficialLinksTableHtml()}
        </div>
      </div>
    `;
  },

  getFilteredBeritaLinks() {
    const list = (window.AdmisiStore.getDB().rekap_link_promosi || []).filter(
      (x) => x.kategori === 'Berita' || x.platform === 'Portal Berita'
    );
    const q = (this.beritaSearch || '').toLowerCase();
    return list.filter((item) => {
      const mQ = !q ||
        (item.judul || '').toLowerCase().includes(q) ||
        (item.nama_media || '').toLowerCase().includes(q) ||
        (item.pic || '').toLowerCase().includes(q) ||
        (item.url || '').toLowerCase().includes(q);
      const tgl = item.tanggal_upload || '';
      const mFrom = !this.beritaDateFrom || tgl >= this.beritaDateFrom;
      const mTo = !this.beritaDateTo || tgl <= this.beritaDateTo;
      return mQ && mFrom && mTo;
    });
  },

  renderBeritaTab() {
    if (!this._pmbSyncing && Date.now() - this._lastPmbSync > 30000) {
      setTimeout(() => this.syncPmbNews(true), 50);
    }
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { formatNumber, escapeHtml } = window.AdmisiUtils;
    const allBerita = (db.rekap_link_promosi || []).filter((x) => x.kategori === 'Berita' || x.platform === 'Portal Berita');
    const filtered = this.getFilteredBeritaLinks();
    const mediaCount = new Set(allBerita.map((x) => (x.nama_media || x.platform || 'Portal Berita').trim())).size;
    const totalViews = allBerita.reduce((s, x) => s + (Number(x.views_reach) || 0), 0);
    const today = new Date().toISOString().slice(0, 10);

    return `
      <div class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Total Link Berita Terarsip</div>
            <div class="text-2xl font-extrabold text-sky-600 mt-1">${allBerita.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Media / Portal Berita</div>
            <div class="text-2xl font-extrabold text-indigo-600 mt-1">${mediaCount}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Total Pembaca / Views</div>
            <div class="text-2xl font-extrabold text-emerald-600 mt-1">${formatNumber(totalViews)}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Input Link Berita -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
            <h3 class="text-sm font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <i class="fa-regular fa-newspaper text-sky-600"></i>Arsipkan Link Berita
            </h3>
            <p class="text-xs text-slate-500 mb-4">Rekap berita rilis media eksternal maupun website resmi UINSSC.</p>
            <form onsubmit="AdmisiModules.promosi.submitBerita(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Berita *</label>
                <input name="judul" required placeholder="Contoh: UINSSC Buka Jalur PMB Mandiri 2027" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Media / Portal Berita *</label>
                <input name="nama_media" required placeholder="Contoh: Radar Cirebon / Website UINSSC" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">URL / Link Berita *</label>
                <input name="url" type="url" required placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Terbit *</label>
                  <input name="tanggal_upload" type="date" value="${today}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Pembaca / Views</label>
                  <input name="views_reach" type="number" min="0" value="0" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Penulis / Reporter / PIC *</label>
                <input name="pic" required placeholder="Nama Penulis / PIC" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              ${window.AdmisiStore.isSuperAdmin() ? `
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tautkan Kegiatan RKKL</label>
                  <select name="kegiatan_id" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500">
                    <option value="">-- Umum / Non-RKKL --</option>
                    ${db.kegiatan_rab.map((k) => `<option value="${k.id}">${escapeHtml(k.nama_kegiatan)}</option>`).join('')}
                  </select>
                </div>
              ` : ''}
              <button type="submit" class="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-plus mr-1.5"></i>Simpan Link Berita
              </button>
            </form>
          </div>

          <!-- Daftar Rekap Link Berita -->
          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <h3 class="text-sm font-bold text-slate-900">Daftar Rekap Link Berita (${filtered.length})</h3>
              <div class="flex flex-wrap items-center gap-2 print:hidden">
                <input type="search" value="${escapeHtml(this.beritaSearch)}" oninput="AdmisiModules.promosi.beritaSearch=this.value; AdmisiModules.promosi.render();" placeholder="Cari judul, media, penulis..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
                <input type="date" value="${this.beritaDateFrom}" onchange="AdmisiModules.promosi.beritaDateFrom=this.value; AdmisiModules.promosi.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs" title="Dari Tanggal" />
                <span class="text-slate-400 text-xs">s/d</span>
                <input type="date" value="${this.beritaDateTo}" onchange="AdmisiModules.promosi.beritaDateTo=this.value; AdmisiModules.promosi.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs" title="Sampai Tanggal" />
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-100 print:hidden">
              <button type="button" onclick="AdmisiModules.promosi.syncPmbNews(false)" class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-arrows-rotate ${this._pmbSyncing ? 'fa-spin' : ''} mr-1"></i>${this._pmbSyncing ? 'Menyinkronkan...' : 'Sinkronkan Website PMB'}
              </button>
              <button type="button" onclick="AdmisiModules.promosi.openBulkBeritaModal()" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-import mr-1"></i>Impor Massal Link
              </button>
              <button type="button" onclick="AdmisiModules.promosi.copyBeritaLinks()" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">
                <i class="fa-regular fa-copy mr-1"></i>Salin Semua Link Berita
              </button>
              <button type="button" onclick="AdmisiModules.promosi.printBeritaReport()" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1"></i>Cetak Rekap Berita
              </button>
              <button type="button" onclick="AdmisiModules.promosi.exportBeritaExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1"></i>Excel
              </button>
              <button type="button" onclick="AdmisiModules.promosi.exportBeritaCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1"></i>CSV
              </button>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Judul &amp; Link Berita</th>
                    <th class="pb-2.5 pr-3">Media / Portal</th>
                    <th class="pb-2.5 pr-3">Tanggal</th>
                    <th class="pb-2.5 pr-3">Penulis / PIC</th>
                    <th class="pb-2.5 text-right print:hidden">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filtered.length === 0 ? `
                    <tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada rekap link berita sesuai filter.</td></tr>
                  ` : filtered.map((item) => {
                    const mediaName = item.nama_media || item.platform || 'Portal Berita';
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-3 pr-3">
                          <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="font-bold text-sky-700 hover:underline inline-flex items-center gap-1.5">
                            <span>${escapeHtml(item.judul)}</span>
                            <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                          </a>
                          <div class="text-[11px] text-slate-400 truncate max-w-md mt-0.5">${escapeHtml(item.url)}</div>
                        </td>
                        <td class="py-3 pr-3 whitespace-nowrap">
                          <span class="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold">${escapeHtml(mediaName)}</span>
                        </td>
                        <td class="py-3 pr-3 whitespace-nowrap text-slate-700">${escapeHtml(item.tanggal_upload)}</td>
                        <td class="py-3 pr-3 whitespace-nowrap text-slate-700 font-medium">${escapeHtml(item.pic)}</td>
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

  submitBerita(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    data.kategori = 'Berita';
    data.platform = 'Portal Berita';
    window.AdmisiStore.addLinkPromosi(data);
    window.AdmisiApp.toast('Link berita berhasil diarsipkan!', 'success');
    window.AdmisiApp.refreshAll();
  },

  copyBeritaLinks() {
    const list = this.getFilteredBeritaLinks();
    if (list.length === 0) {
      window.AdmisiApp.toast('Belum ada link berita untuk disalin.', 'warning');
      return;
    }
    const text = list.map((b, i) => `${i + 1}. ${b.judul} (${b.nama_media || b.platform || 'Portal Berita'} - ${b.tanggal_upload})\n   ${b.url}`).join('\n\n');
    navigator.clipboard?.writeText(text);
    window.AdmisiApp.toast(`${list.length} link berita disalin ke clipboard!`, 'success');
  },

  printBeritaReport() {
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    const namaUnit = (unit.nama_unit || 'PUSAT ADMISI DAN PROMOSI').toUpperCase();
    const instansi = (unit.instansi || 'UIN SIBER SYEKH NURJATI CIREBON').toUpperCase();
    const list = this.getFilteredBeritaLinks();
    const { escapeHtml } = window.AdmisiUtils;
    const rowsHtml = list.length === 0
      ? '<tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:16px;">Belum ada data link berita.</td></tr>'
      : list.map((b, i) => `
          <tr>
            <td style="text-align:center;">${i + 1}</td>
            <td>${escapeHtml(b.tanggal_upload)}</td>
            <td><strong>${escapeHtml(b.judul)}</strong></td>
            <td>${escapeHtml(b.nama_media || b.platform || 'Portal Berita')}</td>
            <td>${escapeHtml(b.pic)}</td>
            <td>${escapeHtml(b.url)}</td>
          </tr>
        `).join('');

    const w = window.open('', '_blank', 'width=1080,height=720');
    if (!w) { window.print(); return; }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Cetak Rekap Link Berita</title>
        <style>
          @page { margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 12mm 14mm; }
          .head { text-align: center; margin-bottom: 14px; }
          .head h2 { margin: 0; font-size: 15px; text-transform: uppercase; }
          .head p { margin: 2px 0 0; font-size: 12px; font-weight: 700; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; }
          th, td { border: 1px solid #1e293b; padding: 5px 7px; text-align: left; word-break: break-word; }
          th { background: #f8fafc; text-align: center; font-weight: 700; }
          @media print { body { padding: 12mm 14mm; } }
        </style>
      </head>
      <body>
        <div class="head">
          <h2>REKAP LINK BERITA &amp; PUBLIKASI MEDIA</h2>
          <p>${escapeHtml(namaUnit)} &bull; ${escapeHtml(instansi)}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width:32px;">NO</th>
              <th>TANGGAL TERBIT</th>
              <th>JUDUL BERITA</th>
              <th>MEDIA / PORTAL</th>
              <th>PENULIS / PIC</th>
              <th>LINK BERITA</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        ${window.AdmisiUtils.buildPrintSignatureHtml()}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  },

  exportBeritaCSV() {
    const list = this.getFilteredBeritaLinks();
    const headers = ['NO', 'TANGGAL TERBIT', 'JUDUL BERITA', 'MEDIA / PORTAL', 'PENULIS / PIC', 'VIEWS', 'LINK BERITA'];
    const rows = list.map((b, i) => [
      i + 1, b.tanggal_upload, b.judul, b.nama_media || b.platform || 'Portal Berita', b.pic, Number(b.views_reach) || 0, b.url
    ]);
    window.AdmisiUtils.exportCSV(`Rekap_Link_Berita_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    window.AdmisiApp.toast('File Rekap Link Berita (CSV) berhasil diunduh.', 'success');
  },

  async exportBeritaExcel() {
    const list = this.getFilteredBeritaLinks();
    const headers = ['NO', 'TANGGAL TERBIT', 'JUDUL BERITA', 'MEDIA / PORTAL', 'PENULIS / PIC', 'VIEWS', 'LINK BERITA'];
    const rows = list.map((b, i) => [
      i + 1, b.tanggal_upload, b.judul, b.nama_media || b.platform || 'Portal Berita', b.pic, Number(b.views_reach) || 0, b.url
    ]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Rekap_Link_Berita_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheetName: 'Rekap Link Berita',
      title: 'REKAP LINK BERITA & PUBLIKASI MEDIA',
      headers,
      rows,
      colWidths: [5, 14, 34, 22, 18, 10, 42]
    });
    window.AdmisiApp.toast('File Rekap Link Berita (.xlsx) berhasil diunduh.', 'success');
  },

  normalizeNewsUrl(u) {
    return String(u || '').trim().replace(/\/+$/, '').toLowerCase();
  },

  async syncPmbNews(silent = false) {
    if (this._pmbSyncing) return;
    this._pmbSyncing = true;
    this._lastPmbSync = Date.now();
    if (!silent && this.activeTab === 'berita') this.render();

    try {
      let posts = [];
      try {
        const res = await fetch('/api/pmb-news?per_page=20');
        const json = await res.json();
        if (json?.ok && Array.isArray(json.posts)) posts = json.posts;
      } catch (_) {}

      if (posts.length === 0) {
        const direct = await fetch('https://pmb.uinssc.ac.id/wp-json/wp/v2/posts?per_page=20&_embed=author');
        if (direct.ok) {
          const raw = await direct.json();
          if (Array.isArray(raw)) {
            const tmp = document.createElement('textarea');
            posts = raw.map((p) => {
              tmp.innerHTML = p.title?.rendered || '';
              return {
                judul: tmp.value.trim(),
                url: p.link || '',
                tanggal_upload: String(p.date || '').slice(0, 10),
                pic: p._embedded?.author?.[0]?.name || 'Website PMB UINSSC',
                nama_media: 'Website PMB UINSSC'
              };
            }).filter((p) => p.judul && p.url);
          }
        }
      }

      const existing = window.AdmisiStore.getDB().rekap_link_promosi || [];
      const existingUrls = new Set(existing.map((x) => this.normalizeNewsUrl(x.url)));
      let added = 0;

      // Tambahkan dari yang paling lama ke terbaru agar urutan unshift tetap terbaru di atas
      const batch = [];
      [...posts].reverse().forEach((p) => {
        const norm = this.normalizeNewsUrl(p.url);
        if (!norm || existingUrls.has(norm)) return;
        existingUrls.add(norm);
        batch.push({
          judul: p.judul,
          kategori: 'Berita',
          url: p.url,
          platform: 'Portal Berita',
          nama_media: p.nama_media || 'Website PMB UINSSC',
          tanggal_upload: p.tanggal_upload || new Date().toISOString().slice(0, 10),
          pic: p.pic || 'Website PMB UINSSC',
          views_reach: 0
        });
      });
      if (batch.length > 0 && typeof window.AdmisiStore.addLinkPromosiBatch === 'function') {
        window.AdmisiStore.addLinkPromosiBatch(batch);
      } else {
        batch.forEach((b) => window.AdmisiStore.addLinkPromosi(b));
      }
      added = batch.length;

      if (added > 0) {
        window.AdmisiApp.toast(`${added} berita baru dari Website PMB otomatis terekap ke Rekap Link Berita!`, 'success');
        if (this.activeTab === 'berita' || this.activeTab === 'links' || this.activeTab === 'laporan') {
          this.render();
        }
      } else if (!silent) {
        window.AdmisiApp.toast('Rekap Link Berita sudah sinkron dengan Website PMB terbaru.', 'info');
      }
    } catch (err) {
      if (!silent) {
        window.AdmisiApp.toast('Gagal menyinkronkan berita dari Website PMB.', 'warning');
      }
    } finally {
      this._pmbSyncing = false;
      if (!silent && this.activeTab === 'berita') this.render();
    }
  },

  openBulkBeritaModal() {
    const today = new Date().toISOString().slice(0, 10);
    window.AdmisiApp.openModal(
      'Impor Massal Link Berita',
      `
      <form onsubmit="AdmisiModules.promosi.submitBulkBerita(event)" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 space-y-1">
          <div class="font-bold"><i class="fa-solid fa-lightbulb mr-1"></i>Cara Cepat Impor dari Halaman Berita PMB:</div>
          <div>1. Buka <a href="https://pmb.uinssc.ac.id/berita-dan-informasi-2/" target="_blank" class="underline font-bold">pmb.uinssc.ac.id/berita-dan-informasi-2</a> di browser Anda.</div>
          <div>2. Tekan <strong>Ctrl+A</strong> lalu <strong>Ctrl+C</strong> pada halaman tersebut, kemudian <strong>Ctrl+V</strong> di kotak bawah (judul &amp; link otomatis terekstrak!), atau tempel daftar URL satu per baris.</div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Daftar Link / Hasil Copy Halaman Berita *</label>
          <textarea name="raw_text" rows="7" required onpaste="AdmisiModules.promosi.handleBulkBeritaPaste(event)" placeholder="Tempel (Ctrl+V) hasil copy halaman berita atau daftar URL:&#10;Judul Berita 1 | https://pmb.uinssc.ac.id/...&#10;https://pmb.uinssc.ac.id/..." class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-[11px]"></textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Media / Portal</label>
            <input name="nama_media" value="Website PMB UINSSC" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tanggal</label>
            <input name="tanggal_upload" type="date" value="${today}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Penulis / PIC</label>
            <input name="pic" value="Tim Redaksi Admisi" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"><i class="fa-solid fa-file-import mr-1"></i>Impor Sekarang</button>
        </div>
      </form>
      `
    );
  },

  handleBulkBeritaPaste(e) {
    const html = e.clipboardData ? e.clipboardData.getData('text/html') : '';
    if (!html || !html.includes('<a ')) return;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const seen = new Set();
    const lines = [];
    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = (a.getAttribute('href') || '').trim();
      const text = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!/^https?:\/\//i.test(href)) return;
      // Abaikan tautan navigasi pendek/kategori/tag/halaman
      if (/\/(category|tag|page|wp-content|wp-admin|feed|author)\//i.test(href)) return;
      if (text.length < 12) return;
      const norm = this.normalizeNewsUrl(href);
      if (seen.has(norm)) return;
      seen.add(norm);
      lines.push(`${text} | ${href}`);
    });
    if (lines.length > 0) {
      e.preventDefault();
      const ta = e.target;
      const prefix = ta.value && !ta.value.endsWith('\n') ? '\n' : '';
      ta.value += prefix + lines.join('\n');
      window.AdmisiApp.toast(`${lines.length} tautan berita terdeteksi dari clipboard!`, 'info');
    }
  },

  submitBulkBerita(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target).entries());
    const rawLines = String(fd.raw_text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const existing = window.AdmisiStore.getDB().rekap_link_promosi || [];
    const existingUrls = new Set(existing.map((x) => this.normalizeNewsUrl(x.url)));
    let added = 0;
    let skipped = 0;

    const batch = [];
    rawLines.forEach((line) => {
      let judul = '';
      let url = '';
      if (line.includes('|')) {
        const parts = line.split('|');
        url = (parts.pop() || '').trim();
        judul = parts.join('|').trim();
      } else {
        const m = line.match(/https?:\/\/\S+/i);
        if (m) {
          url = m[0].replace(/[),.;]+$/, '');
          judul = line.replace(m[0], '').replace(/^[\s\-–•|]+|[\s\-–•|]+$/g, '').trim();
        }
      }
      if (!/^https?:\/\//i.test(url)) return;
      const norm = this.normalizeNewsUrl(url);
      if (!norm || existingUrls.has(norm)) {
        skipped++;
        return;
      }
      existingUrls.add(norm);
      if (!judul) {
        const slug = url.replace(/\/+$/, '').split('/').pop() || 'Berita Admisi';
        judul = slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      }
      batch.push({
        judul,
        kategori: 'Berita',
        url,
        platform: 'Portal Berita',
        nama_media: fd.nama_media || 'Website PMB UINSSC',
        tanggal_upload: fd.tanggal_upload || new Date().toISOString().slice(0, 10),
        pic: fd.pic || 'Tim Redaksi Admisi',
        views_reach: 0
      });
    });
    if (batch.length > 0 && typeof window.AdmisiStore.addLinkPromosiBatch === 'function') {
      window.AdmisiStore.addLinkPromosiBatch(batch);
    } else {
      batch.forEach((b) => window.AdmisiStore.addLinkPromosi(b));
    }
    added = batch.length;

    if (added === 0 && skipped === 0) {
      window.AdmisiApp.toast('Tidak ada URL berita yang valid ditemukan.', 'warning');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`${added} berita berhasil diimpor${skipped > 0 ? ` (${skipped} duplikat dilewati)` : ''}!`, 'success');
    this.render();
  },

  openBulkPromosiModal() {
    const today = new Date().toISOString().slice(0, 10);
    window.AdmisiApp.openModal(
      'Impor Massal Link Instagram & Medsos',
      `
      <form onsubmit="AdmisiModules.promosi.submitBulkPromosi(event)" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-pink-50 border border-pink-200 text-pink-950 space-y-1">
          <div class="font-bold"><i class="fa-brands fa-instagram mr-1"></i>Cara Cepat Impor Reels / Konten per Tanggal Upload:</div>
          <div>1. Buka <a href="https://www.instagram.com/admisi.uinssc/reels/" target="_blank" class="underline font-bold">instagram.com/admisi.uinssc/reels</a> di browser Anda lalu gulir agar seluruh Reels/video mulai Desember 2026 termuat.</div>
          <div>2. Tekan <strong>Ctrl+A</strong> lalu <strong>Ctrl+C</strong>, kemudian <strong>Ctrl+V</strong> di kotak bawah (link <code>/p/...</code> &amp; <code>/reel/...</code> otomatis terekstrak!), atau tulis per baris format: <code>YYYY-MM-DD | Judul Reels | URL</code>.</div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Daftar Link / Hasil Copy Halaman *</label>
          <textarea name="raw_text" rows="7" required onpaste="AdmisiModules.promosi.handleBulkPromosiPaste(event)" placeholder="Contoh per tanggal upload:&#10;2026-12-28 | Reels PMB UINSSC | https://www.instagram.com/reel/...&#10;2026-12-27 | Info Beasiswa | https://www.instagram.com/p/..." class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-[11px]"></textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Platform</label>
            <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${this.PLATFORMS.map((p) => `<option value="${p.name}" ${p.name === 'Instagram' ? 'selected' : ''}>${p.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              <option value="Promosi" selected>Promosi</option>
              <option value="Sosialisasi">Sosialisasi</option>
              <option value="Berita">Berita</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tanggal Upload</label>
            <input name="tanggal_upload" type="date" value="${today}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">PIC Konten</label>
          <input name="pic" value="Tim Medsos Admisi" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold cursor-pointer"><i class="fa-solid fa-file-import mr-1"></i>Impor Sekarang</button>
        </div>
      </form>
      `
    );
  },

  handleBulkPromosiPaste(e) {
    const html = e.clipboardData ? e.clipboardData.getData('text/html') : '';
    if (!html || !html.includes('<a ')) return;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const seen = new Set();
    const lines = [];
    doc.querySelectorAll('a[href]').forEach((a) => {
      let href = (a.getAttribute('href') || '').trim();
      if (href.startsWith('/')) href = 'https://www.instagram.com' + href;
      if (!/^https?:\/\//i.test(href)) return;
      if (/instagram\.com/i.test(href) && !/\/(p|reel|reels|tv)\//i.test(href)) return;
      const imgAlt = a.querySelector('img')?.getAttribute('alt') || '';
      const rawTitle = (a.textContent || imgAlt || '').replace(/\s+/g, ' ').trim();
      const title = rawTitle.slice(0, 100);
      const timeEl = a.querySelector('time[datetime]') || a.parentElement?.querySelector('time[datetime]');
      const dt = timeEl ? String(timeEl.getAttribute('datetime') || '').slice(0, 10) : '';
      const norm = this.normalizeNewsUrl(href.split('?')[0]);
      if (seen.has(norm)) return;
      seen.add(norm);
      const parts = [];
      if (/^\d{4}-\d{2}-\d{2}$/.test(dt)) parts.push(dt);
      if (title) parts.push(title);
      parts.push(href.split('?')[0]);
      lines.push(parts.join(' | '));
    });
    if (lines.length > 0) {
      e.preventDefault();
      const ta = e.target;
      const prefix = ta.value && !ta.value.endsWith('\n') ? '\n' : '';
      ta.value += prefix + lines.join('\n');
      window.AdmisiApp.toast(`${lines.length} tautan konten terdeteksi dari clipboard!`, 'info');
    }
  },

  submitBulkPromosi(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target).entries());
    const rawLines = String(fd.raw_text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const existing = window.AdmisiStore.getDB().rekap_link_promosi || [];
    const existingUrls = new Set(existing.map((x) => this.normalizeNewsUrl(String(x.url || '').split('?')[0])));
    let added = 0;
    let skipped = 0;

    const batch = [];
    rawLines.forEach((line, idx) => {
      let judul = '';
      let url = '';
      let rowDate = '';
      if (line.includes('|')) {
        const parts = line.split('|').map((p) => p.trim()).filter(Boolean);
        const urlIdx = parts.findIndex((p) => /^https?:\/\//i.test(p));
        if (urlIdx !== -1) {
          url = parts[urlIdx];
          parts.splice(urlIdx, 1);
        }
        const dateIdx = parts.findIndex((p) => /^\d{4}-\d{2}-\d{2}$/.test(p));
        if (dateIdx !== -1) {
          rowDate = parts[dateIdx];
          parts.splice(dateIdx, 1);
        }
        judul = parts.join(' | ').trim();
      } else {
        const dm = line.match(/\b(\d{4}-\d{2}-\d{2})\b/);
        if (dm) rowDate = dm[1];
        const m = line.match(/https?:\/\/\S+/i);
        if (m) {
          url = m[0].replace(/[),.;]+$/, '');
          judul = line.replace(m[0], '').replace(rowDate, '').replace(/^[\s\-–•|]+|[\s\-–•|]+$/g, '').trim();
        }
      }
      if (!/^https?:\/\//i.test(url)) return;
      const cleanUrl = url.split('?')[0];
      const norm = this.normalizeNewsUrl(cleanUrl);
      if (!norm || existingUrls.has(norm)) {
        skipped++;
        return;
      }
      existingUrls.add(norm);
      if (!judul) {
        const seg = cleanUrl.replace(/\/+$/, '').split('/').pop() || `${idx + 1}`;
        judul = `Konten ${fd.platform || 'Instagram'} (${seg})`;
      }
      batch.push({
        judul,
        kategori: fd.kategori || 'Promosi',
        url: cleanUrl,
        platform: fd.platform || 'Instagram',
        tanggal_upload: rowDate || fd.tanggal_upload || new Date().toISOString().slice(0, 10),
        pic: fd.pic || 'Tim Medsos Admisi',
        views_reach: 0
      });
    });
    if (batch.length > 0 && typeof window.AdmisiStore.addLinkPromosiBatch === 'function') {
      window.AdmisiStore.addLinkPromosiBatch(batch);
    } else {
      batch.forEach((b) => window.AdmisiStore.addLinkPromosi(b));
    }
    added = batch.length;

    if (added === 0 && skipped === 0) {
      window.AdmisiApp.toast('Tidak ada URL konten yang valid ditemukan.', 'warning');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`${added} link ${fd.platform || 'Instagram'} berhasil diimpor${skipped > 0 ? ` (${skipped} duplikat dilewati)` : ''}!`, 'success');
    this.render();
  },

  renderLinksTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { formatNumber, escapeHtml } = window.AdmisiUtils;

    const dFrom = this.linksDateFrom !== undefined ? this.linksDateFrom : '2026-11-14';
    const dTo = this.linksDateTo || '';
    const onlyReels = Boolean(this.linksOnlyReels);
    const filtered = db.rekap_link_promosi.filter((item) => {
      const matchPlatform = this.filterPlatform === 'Semua' || item.platform === this.filterPlatform;
      const kat = item.kategori || 'Promosi';
      const matchKat = this.filterKategori === 'Semua' || kat === this.filterKategori;
      const q = this.searchQuery.toLowerCase();
      const matchSearch = !q || item.judul.toLowerCase().includes(q) || item.pic.toLowerCase().includes(q);
      const tgl = String(item.tanggal_upload || '');
      const matchFrom = !dFrom || (tgl && tgl >= dFrom);
      const matchTo = !dTo || (tgl && tgl <= dTo);
      const isReelOrVideo = /\/(reel|reels|video|shorts)\//i.test(String(item.url || '')) || item.platform === 'TikTok' || item.platform === 'YouTube';
      const matchReels = !onlyReels || isReelOrVideo;
      return matchPlatform && matchKat && matchSearch && matchFrom && matchTo && matchReels;
    }).sort((a, b) => String(b.tanggal_upload || '').localeCompare(String(a.tanggal_upload || '')));
    this._lastFilteredLinks = filtered;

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
            <div class="flex items-start justify-between gap-2 mb-1">
              <h3 class="text-sm font-bold text-slate-900">Arsipkan Link Sosialisasi &amp; Promosi</h3>
              <button type="button" onclick="AdmisiModules.promosi.openBulkPromosiModal()" class="px-2.5 py-1 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-[11px] font-bold shrink-0 cursor-pointer" title="Impor banyak link Instagram / Medsos sekaligus">
                <i class="fa-solid fa-file-import mr-1"></i>Impor Massal
              </button>
            </div>
            <p class="text-xs text-slate-500 mb-4">Hubungkan konten kampanye dengan kegiatan RKKL terkait.</p>
            <form onsubmit="AdmisiModules.promosi.submit(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Konten / Kampanye</label>
                <input name="judul" required placeholder="Contoh: Reels Highlight Campus Tour" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="Sosialisasi">Sosialisasi</option>
                  <option value="Promosi">Promosi</option>
                  <option value="Berita">Berita</option>
                </select>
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
                <input type="date" value="${escapeHtml(dFrom)}" onchange="AdmisiModules.promosi.linksDateFrom=this.value; AdmisiModules.promosi.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs" title="Dari Tanggal Upload" />
                <input type="date" value="${escapeHtml(dTo)}" onchange="AdmisiModules.promosi.linksDateTo=this.value; AdmisiModules.promosi.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs" title="Sampai Tanggal Upload" />
                <select onchange="AdmisiModules.promosi.setKategori(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                  <option value="Semua" ${this.filterKategori === 'Semua' ? 'selected' : ''}>Semua Kategori</option>
                  <option value="Sosialisasi" ${this.filterKategori === 'Sosialisasi' ? 'selected' : ''}>Sosialisasi</option>
                  <option value="Promosi" ${this.filterKategori === 'Promosi' ? 'selected' : ''}>Promosi</option>
                  <option value="Berita" ${this.filterKategori === 'Berita' ? 'selected' : ''}>Berita</option>
                </select>
                <select onchange="AdmisiModules.promosi.setPlatform(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                  <option value="Semua" ${this.filterPlatform === 'Semua' ? 'selected' : ''}>Semua Platform</option>
                  ${this.PLATFORMS.map((p) => `<option value="${p.name}" ${this.filterPlatform === p.name ? 'selected' : ''}>${p.name}</option>`).join('')}
                </select>
                <button type="button" onclick="AdmisiModules.promosi.linksOnlyReels=!AdmisiModules.promosi.linksOnlyReels; AdmisiModules.promosi.render();" class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${onlyReels ? 'bg-pink-600 text-white' : 'bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100'}">
                  <i class="fa-solid fa-clapperboard mr-1"></i>Reels / Video
                </button>
                <button type="button" onclick="AdmisiModules.promosi.exportLinksExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                  <i class="fa-solid fa-file-excel mr-1"></i>Excel
                </button>
                <button onclick="AdmisiModules.promosi.exportCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer">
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
                  ` : (() => {
                    const pSize = this.linksPageSize || 50;
                    const totalP = Math.max(1, Math.ceil(filtered.length / pSize));
                    if ((this.linksPage || 1) > totalP) this.linksPage = totalP;
                    const sIdx = ((this.linksPage || 1) - 1) * pSize;
                    const pagedLinks = filtered.slice(sIdx, sIdx + pSize);
                    let prevDate = '';
                    return pagedLinks.map((item) => {
                      const keg = db.kegiatan_rab.find((k) => k.id === item.kegiatan_id);
                      const tgl = item.tanggal_upload || '-';
                      const dateHeader = tgl !== prevDate
                        ? `<tr class="bg-slate-50 border-y border-slate-200"><td colspan="4" class="py-1.5 px-2.5 text-[11px] font-extrabold text-slate-700"><i class="fa-regular fa-calendar mr-1.5 text-pink-600"></i>Tanggal Upload: ${escapeHtml(tgl)}</td></tr>`
                        : '';
                      prevDate = tgl;
                      return dateHeader + `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-3 pr-3">
                          <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="font-bold text-indigo-600 hover:underline flex items-center gap-1.5">
                            <span>${escapeHtml(item.judul)}</span>
                            <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                          </a>
                          <div class="text-[11px] text-slate-500 mt-0.5">
                            <span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px] mr-1">${escapeHtml(item.kategori || 'Promosi')}</span>
                            PIC: ${escapeHtml(item.pic)} &bull; ${escapeHtml(item.tanggal_upload)}
                          </div>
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
                  }).join('');
                  })()}
                </tbody>
              </table>
            </div>
            ${filtered.length > 0 ? (() => {
              const pSize = this.linksPageSize || 50;
              const curP = this.linksPage || 1;
              const totalP = Math.max(1, Math.ceil(filtered.length / pSize));
              const sIdx = (curP - 1) * pSize;
              return `
                <div class="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 text-xs print:hidden">
                  <div class="text-slate-500">Menampilkan <strong>${sIdx + 1}–${Math.min(filtered.length, sIdx + pSize)}</strong> dari <strong>${filtered.length}</strong> tautan</div>
                  <div class="flex items-center gap-2">
                    <button type="button" ${curP <= 1 ? 'disabled' : ''} onclick="AdmisiModules.promosi.linksPage=${curP - 1}; AdmisiModules.promosi.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Prev</button>
                    <span class="font-bold text-slate-700">${curP} / ${totalP}</span>
                    <button type="button" ${curP >= totalP ? 'disabled' : ''} onclick="AdmisiModules.promosi.linksPage=${curP + 1}; AdmisiModules.promosi.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Next</button>
                  </div>
                </div>
              `;
            })() : ''}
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
    const data = Object.fromEntries(fd.entries());
    const invId = String(data.inventaris_id || '').trim();
    const invQty = Math.max(1, Number(data.inventaris_qty || 1));
    if (invId) {
      const db = window.AdmisiStore.getDB();
      const inv = (db.inventaris_promosi || []).find((x) => x.id === invId);
      if (inv) {
        const tersedia = Math.max(0, Number(inv.stok_total || 0) - Number(inv.keluar || 0));
        const pinjam = Math.min(invQty, tersedia);
        if (pinjam > 0) {
          window.AdmisiStore.updateItem('inventaris_promosi', inv.id, {
            keluar: Number(inv.keluar || 0) + pinjam,
            peminjam: data.pic || inv.peminjam || 'Tim Promosi',
            keperluan: `${data.judul || 'Sosialisasi'} (${data.lokasi || '-'})`,
            tgl_kembali: data.tanggal || inv.tgl_kembali || ''
          });
          data.catatan = `${data.catatan ? data.catatan + ' | ' : ''}Pinjam: ${inv.nama_barang} (${pinjam} ${inv.satuan || 'unit'})`;
        }
      }
    }
    window.AdmisiStore.addJadwalSosialisasi(data);
    window.AdmisiApp.toast('Jadwal sosialisasi & peminjaman inventaris berhasil disimpan.', 'success');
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

  setKategori(val) {
    this.filterKategori = val;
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

  async exportLinksExcel() {
    const list = this._lastFilteredLinks || [];
    const headers = ['NO', 'TANGGAL UPLOAD', 'JUDUL KONTEN / REELS', 'KATEGORI', 'PLATFORM', 'LINK URL', 'PIC', 'VIEWS / REACH'];
    const rows = list.map((p, idx) => [
      idx + 1,
      p.tanggal_upload || '-',
      p.judul || '-',
      p.kategori || 'Promosi',
      p.platform || '-',
      p.url || '-',
      p.pic || '-',
      Number(p.views_reach) || 0
    ]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Rekap_Link_Reels_Promosi_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheetName: 'Rekap_Link_Promosi',
      title: 'REKAP LINK REELS & KONTEN PROMOSI PER TANGGAL UPLOAD',
      subtitle: `UIN Siber Syekh Nurjati Cirebon • Mulai: ${this.linksDateFrom || 'Semua'}`,
      headers,
      rows,
      colWidths: [6, 15, 36, 14, 14, 46, 20, 14]
    });
    window.AdmisiApp.toast('File Excel Rekap Link per tanggal upload berhasil diunduh.', 'success');
  },

  exportCSV() {
    const list = this.activeTab === 'laporan'
      ? this.getFilteredReportLinks()
      : window.AdmisiStore.getDB().rekap_link_promosi.filter((p) =>
          (this.filterPlatform === 'Semua' || p.platform === this.filterPlatform) &&
          (this.filterKategori === 'Semua' || (p.kategori || 'Promosi') === this.filterKategori)
        );
    const platSuffix = (this.activeTab === 'laporan' ? this.reportPlatform : this.filterPlatform);
    const safeName = platSuffix === 'Semua' ? 'Semua' : platSuffix.replace(/[^a-zA-Z0-9]/g, '_');

    const headers = ['NO', 'TANGGAL', 'JUDUL KONTEN', 'SOSIALISASI/PROMOSI', 'PLATFORM', 'TANGGAL UPLOAD', 'PIC', 'KETERANGAN'];
    const rows = list.map((p, idx) => [
      idx + 1,
      p.tanggal_upload,
      p.judul,
      p.kategori || 'Promosi',
      p.platform,
      p.tanggal_upload,
      p.pic,
      `${p.views_reach} views | ${p.url}`
    ]);
    window.AdmisiUtils.exportCSV(`Rekap_Link_${safeName}_Admisi.csv`, headers, rows);
    window.AdmisiApp.toast(`File Rekap_Link_${safeName}_Admisi.csv berhasil diunduh.`, 'success');
  },

  async exportJadwalExcel() {
    const db = window.AdmisiStore.getDB();
    const headers = ['No', 'Judul Kegiatan', 'Jenis', 'Tanggal', 'Waktu', 'Lokasi', 'PIC', 'Sumber', 'Status', 'Catatan'];
    const rows = (db.jadwal_sosialisasi || []).map((j, i) => [
      i + 1, j.judul, j.jenis, j.tanggal, j.waktu, j.lokasi, j.pic, j.sumber, j.status, j.catatan || '-'
    ]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: 'Jadwal_Sosialisasi_Promosi.xlsx',
      sheetName: 'Jadwal Sosialisasi',
      title: 'JADWAL KEGIATAN SOSIALISASI & PROMOSI',
      headers, rows, colWidths: [5, 30, 14, 12, 12, 24, 16, 16, 14, 24]
    });
    window.AdmisiApp.toast('File Jadwal_Sosialisasi_Promosi.xlsx berhasil diunduh.', 'success');
  },

  async exportExcel() {
    const list = this.activeTab === 'laporan'
      ? this.getFilteredReportLinks()
      : window.AdmisiStore.getDB().rekap_link_promosi.filter((p) =>
          (this.filterPlatform === 'Semua' || p.platform === this.filterPlatform) &&
          (this.filterKategori === 'Semua' || (p.kategori || 'Promosi') === this.filterKategori)
        );
    const platSuffix = (this.activeTab === 'laporan' ? this.reportPlatform : this.filterPlatform);
    const safeName = platSuffix === 'Semua' ? 'Semua' : platSuffix.replace(/[^a-zA-Z0-9]/g, '_');

    const headers = ['NO', 'TANGGAL', 'JUDUL KONTEN', 'SOSIALISASI/PROMOSI', 'PLATFORM', 'TANGGAL UPLOAD', 'PIC', 'KETERANGAN'];
    const rows = list.map((p, idx) => [
      idx + 1,
      p.tanggal_upload,
      p.judul,
      p.kategori || 'Promosi',
      p.platform,
      p.tanggal_upload,
      p.pic,
      `${p.views_reach} views | ${p.url}`
    ]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Rekap_Link_${safeName}_Admisi.xlsx`,
      sheetName: 'Rekap Link Promosi',
      title: `REKAP LINK SOSIALISASI DAN PROMOSI (${platSuffix.toUpperCase()})`,
      headers, rows, colWidths: [5, 13, 30, 20, 14, 14, 18, 38]
    });
    window.AdmisiApp.toast(`File Rekap_Link_${safeName}_Admisi.xlsx berhasil diunduh.`, 'success');
  }
};

window.addEventListener('focus', () => {
  try {
    if (sessionStorage.getItem('admisi_pending_pmb_sync') === '1') {
      sessionStorage.removeItem('admisi_pending_pmb_sync');
      window.AdmisiModules?.promosi?.syncPmbNews(false);
    }
  } catch (_) {}
});
