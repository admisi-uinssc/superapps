window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.pengunjung = {
  STATUS_LIST: ['Baru Konsultasi', 'Perlu Follow-up', 'Ambil Formulir', 'Sudah Mendaftar'],
  activeTab: 'tamu', // 'tamu' | 'survey'
  dateFrom: '',
  dateTo: '',
  currentPage: 1,
  pageSize: 50,
  surveyRatingFilter: 'Semua', // 'Semua' | 'high' (>=4) | 'low' (<=3)
  surveySearch: '',

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  setDateFilter(field, val) {
    this[field] = val;
    this.render();
  },

  getFilteredByDate() {
    const db = window.AdmisiStore.getDB();
    return (db.pengunjung_admisi || []).filter((v) => {
      const d = v.tanggal_kunjungan || '';
      if (this.dateFrom && d < this.dateFrom) return false;
      if (this.dateTo && d > this.dateTo) return false;
      return true;
    });
  },

  statusBadge(status) {
    const map = {
      'Sudah Mendaftar': 'bg-emerald-50 text-emerald-700',
      'Ambil Formulir': 'bg-indigo-50 text-indigo-700',
      'Perlu Follow-up': 'bg-amber-50 text-amber-700',
      'Baru Konsultasi': 'bg-slate-100 text-slate-700'
    };
    const cls = map[status] || 'bg-slate-100 text-slate-700';
    return `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cls}">${window.AdmisiUtils.escapeHtml(status)}</span>`;
  },

  getTopField(list, field) {
    if (!list.length) return '-';
    const counts = {};
    list.forEach((x) => {
      const k = x[field] || '-';
      counts[k] = (counts[k] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const visitors = db.pengunjung_admisi;
    const total = visitors.length;
    const followUp = visitors.filter((v) => v.status_prospek === 'Perlu Follow-up').length;
    const converted = visitors.filter((v) => v.status_prospek === 'Sudah Mendaftar').length;
    const convRate = total > 0 ? Math.round((converted / total) * 100) : 0;
    const topSchool = this.getTopField(visitors, 'asal_sekolah');
    const topSource = this.getTopField(visitors, 'sumber_informasi');
    const { escapeHtml, formatWaLink } = window.AdmisiUtils;
    const surveys = window.AdmisiStore.getDB().survey_kepuasan || [];

    const html = `
      <div class="space-y-6">
        <!-- Tab Switcher + Quick QR Actions -->
        <div class="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div class="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-xs gap-1">
            <button type="button" onclick="AdmisiModules.pengunjung.setTab('tamu')" class="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition cursor-pointer ${this.activeTab === 'tamu' ? 'bg-[#065232] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'}">
              <i class="fa-solid fa-users-viewfinder"></i>
              <span>Buku Tamu &amp; Prospek</span>
            </button>
            <button type="button" onclick="AdmisiModules.pengunjung.setTab('survey')" class="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition cursor-pointer ${this.activeTab === 'survey' ? 'bg-[#065232] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'}">
              <i class="fa-solid fa-star"></i>
              <span>Survey Kepuasan (${surveys.length})</span>
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.pengunjung.openQrModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
              <i class="fa-solid fa-qrcode"></i>
              <span>QR Buku Tamu</span>
            </button>
            <button type="button" onclick="AdmisiModules.pengunjung.openSurveyQrModal()" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
              <i class="fa-solid fa-star-half-stroke"></i>
              <span>QR Survey Kepuasan</span>
            </button>
          </div>
        </div>

        ${this.activeTab === 'survey' ? this.renderSurveyTab() : `
        <!-- Stats Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Kunjungan</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Perlu Follow-up</div>
            <div class="text-xl font-extrabold text-amber-600 mt-1">${followUp}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sudah Mendaftar</div>
            <div class="text-xl font-extrabold text-emerald-600 mt-1">${converted}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Rasio Konversi</div>
            <div class="text-xl font-extrabold text-indigo-600 mt-1">${convRate}%</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sekolah Terbanyak</div>
            <div class="text-xs font-extrabold text-slate-800 mt-1.5 truncate" title="${escapeHtml(topSchool)}">${escapeHtml(topSchool)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sumber Utama</div>
            <div class="text-xs font-extrabold text-indigo-700 mt-1.5 truncate">${escapeHtml(topSource)}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Quick Check-in -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Quick Check-in Buku Tamu Digital</h3>
            <p class="text-xs text-slate-500 mb-4">Catat pengunjung meja layanan admisi &amp; prospek pendaftar.</p>
            <form onsubmit="AdmisiModules.pengunjung.submit(event)" class="space-y-3">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                  <input name="tanggal_kunjungan" type="date" value="2026-12-14" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                  <input name="nomor_wa" required placeholder="081234567890" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input name="nama_lengkap" required placeholder="Nama pengunjung..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option>Calon Mahasiswa/Siswa</option>
                    <option>Orang Tua/Wali</option>
                    <option>Guru/Sekolah</option>
                    <option>Umum</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Sumber Info</label>
                  <select name="sumber_informasi" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option>Instagram</option>
                    <option>TikTok</option>
                    <option>Website</option>
                    <option>Roadshow Sekolah</option>
                    <option>Teman/Keluarga</option>
                    <option>Spanduk</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Asal Sekolah</label>
                  <input name="asal_sekolah" required placeholder="SMAN 1 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Kota</label>
                  <input name="kota" required placeholder="Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan</label>
                  <select name="keperluan" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option>Konsultasi Prodi</option>
                    <option>Info Biaya &amp; Beasiswa</option>
                    <option>Ambil Formulir</option>
                    <option>Campus Tour</option>
                    <option>Kerja Sama</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Status Prospek</label>
                  <select name="status_prospek" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    ${this.STATUS_LIST.map((st) => `<option>${st}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Petugas PIC</label>
                <input name="petugas_pic" value="Rina Marlina" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Konsultasi</label>
                <textarea name="catatan_konsultasi" rows="2" placeholder="Minat prodi, pertanyaan beasiswa..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"></textarea>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-user-check mr-1.5"></i>Check-in Pengunjung
              </button>
            </form>
          </div>

          <!-- Tabel Daftar Pengunjung -->
          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between gap-3 mb-4">
              <h3 class="text-sm font-bold text-slate-900">Daftar Pengunjung &amp; Mini-CRM Prospek</h3>
              <div class="flex flex-wrap items-center gap-2 print:hidden">
                <button onclick="AdmisiModules.pengunjung.exportExcel()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
                  <i class="fa-solid fa-file-excel"></i>
                  <span>Ekspor Excel (.xlsx)</span>
                </button>
                <button onclick="AdmisiModules.pengunjung.exportCSV()" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
                  <i class="fa-solid fa-file-csv"></i>
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Pengunjung &amp; Asal</th>
                    <th class="pb-2.5 pr-3">Keperluan &amp; Sumber</th>
                    <th class="pb-2.5 pr-3">Status Prospek</th>
                    <th class="pb-2.5 text-right print:hidden">Follow-up</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  ${visitors.map((v) => `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(v.nama_lengkap)}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(v.kategori)} &bull; ${escapeHtml(v.asal_sekolah)} (${escapeHtml(v.kota)})</div>
                        <div class="text-[11px] text-slate-400">${escapeHtml(v.tanggal_kunjungan)} &bull; PIC: ${escapeHtml(v.petugas_pic)}</div>
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-800">${escapeHtml(v.keperluan)}</div>
                        <div class="text-[11px] text-indigo-600 font-medium">Sumber: ${escapeHtml(v.sumber_informasi)}</div>
                        ${v.catatan_konsultasi ? `<div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(v.catatan_konsultasi)}</div>` : ''}
                      </td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        ${roleCfg.canEdit ? `
                          <select onchange="AdmisiModules.pengunjung.changeStatus('${v.id}', this.value)" class="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-bold bg-white cursor-pointer">
                            ${this.STATUS_LIST.map((st) => `<option value="${st}" ${v.status_prospek === st ? 'selected' : ''}>${st}</option>`).join('')}
                          </select>
                        ` : this.statusBadge(v.status_prospek)}
                      </td>
                      <td class="py-3 text-right whitespace-nowrap print:hidden">
                        <div class="inline-flex items-center gap-1.5">
                          <a href="${formatWaLink(v.nomor_wa, v.nama_lengkap, v.keperluan)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold transition">
                            <i class="fa-brands fa-whatsapp text-sm"></i>
                            <span>WA</span>
                          </a>
                          ${roleCfg.canEdit ? `
                            <button onclick="AdmisiModules.pengunjung.openEditPengunjungModal('${v.id}')" class="w-7 h-7 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer" title="Edit Pengunjung">
                              <i class="fa-solid fa-pen-to-square text-xs"></i>
                            </button>
                          ` : ''}
                          ${roleCfg.canDelete ? `
                            <button onclick="AdmisiModules.pengunjung.deletePengunjung('${v.id}')" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Hapus Pengunjung">
                              <i class="fa-solid fa-trash-can text-xs"></i>
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Rekap Laporan Pengunjung -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Rekap Laporan Pengunjung &amp; Konversi</h3>
              <p class="text-xs text-slate-500">Ringkasan distribusi sumber informasi, keperluan kunjungan, dan status prospek</p>
            </div>
            <div class="flex items-center gap-2 print:hidden">
              <button onclick="AdmisiModules.pengunjung.printOfficialReport()" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1"></i>Cetak Buku Tamu
              </button>
              <button onclick="AdmisiModules.pengunjung.exportExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel (.xlsx)
              </button>
              <button onclick="AdmisiModules.pengunjung.exportCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1"></i>CSV
              </button>
            </div>
          </div>

          <!-- Filter Periode Tanggal -->
          <div class="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs mb-5 print:hidden">
            <span class="font-bold text-slate-600"><i class="fa-regular fa-calendar mr-1"></i>Periode Tanggal:</span>
            <input type="date" value="${this.dateFrom}" onchange="AdmisiModules.pengunjung.setDateFilter('dateFrom', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            <span class="text-slate-400">s/d</span>
            <input type="date" value="${this.dateTo}" onchange="AdmisiModules.pengunjung.setDateFilter('dateTo', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            ${(this.dateFrom || this.dateTo) ? `
              <button onclick="AdmisiModules.pengunjung.setDateFilter('dateFrom',''); AdmisiModules.pengunjung.setDateFilter('dateTo','');" class="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold cursor-pointer">Reset</button>
            ` : ''}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs mb-6 print:hidden">
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div class="font-bold text-slate-800 mb-2">Berdasarkan Status Prospek</div>
              <div class="space-y-1.5">
                ${this.STATUS_LIST.map((st) => `
                  <div class="flex items-center justify-between">
                    <span class="text-slate-600">${escapeHtml(st)}</span>
                    <span class="font-bold text-slate-900">${visitors.filter((v) => v.status_prospek === st).length}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div class="font-bold text-slate-800 mb-2">Berdasarkan Sumber Informasi</div>
              <div class="space-y-1.5">
                ${['Instagram', 'TikTok', 'Website', 'Roadshow Sekolah', 'Teman/Keluarga', 'Spanduk'].map((src) => `
                  <div class="flex items-center justify-between">
                    <span class="text-slate-600">${escapeHtml(src)}</span>
                    <span class="font-bold text-indigo-700">${visitors.filter((v) => v.sumber_informasi === src).length}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div class="font-bold text-slate-800 mb-2">Berdasarkan Keperluan</div>
              <div class="space-y-1.5">
                ${['Konsultasi Prodi', 'Info Biaya & Beasiswa', 'Ambil Formulir', 'Campus Tour', 'Kerja Sama'].map((kep) => `
                  <div class="flex items-center justify-between">
                    <span class="text-slate-600">${escapeHtml(kep)}</span>
                    <span class="font-bold text-emerald-700">${visitors.filter((v) => v.keperluan === kep).length}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Template Resmi Buku Tamu / Daftar Pengunjung -->
          ${this.buildOfficialTableHtml(true)}
        </div>
        `}
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
  },

  submit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.addPengunjung(Object.fromEntries(fd.entries()));
    window.AdmisiApp.toast('Data pengunjung berhasil dicatat.', 'success');
    window.AdmisiApp.refreshAll();
  },

  changeStatus(id, status) {
    window.AdmisiStore.updateStatusProspek(id, status);
    window.AdmisiApp.toast(`Status prospek diubah menjadi "${status}".`, 'success');
    window.AdmisiApp.refreshAll();
  },

  buildOfficialTableHtml(paged = false) {
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    const namaUnit = (unit.nama_unit || 'PUSAT ADMISI DAN PROMOSI').toUpperCase();
    const instansi = (unit.instansi || 'UIN SIBER SYEKH NURJATI CIREBON').toUpperCase();
    const visitors = this.getFilteredByDate();
    const { escapeHtml } = window.AdmisiUtils;
    const totalPages = Math.max(1, Math.ceil(visitors.length / this.pageSize));
    if (this.currentPage > totalPages) this.currentPage = totalPages;
    const startIdx = paged ? (this.currentPage - 1) * this.pageSize : 0;
    const displayVisitors = paged ? visitors.slice(startIdx, startIdx + this.pageSize) : visitors;

    return `
      <div class="bg-white p-4 sm:p-6 border border-slate-200 rounded-2xl">
        <div class="text-center mb-4 leading-snug">
          <div class="text-sm font-extrabold text-slate-900 tracking-wide uppercase">BUKU TAMU/DAFTAR PENGUNJUNG</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(namaUnit)}</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(instansi)}</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse border border-slate-800 text-xs">
            <thead>
              <tr class="bg-slate-50 text-slate-900 font-bold text-center">
                <th class="border border-slate-800 px-2.5 py-2 w-12">NO</th>
                <th class="border border-slate-800 px-3 py-2">TANGGAL</th>
                <th class="border border-slate-800 px-3 py-2">NAMA</th>
                <th class="border border-slate-800 px-3 py-2">ALAMAT/ASAL</th>
                <th class="border border-slate-800 px-3 py-2">KEPERLUAN/SUMBER</th>
                <th class="border border-slate-800 px-3 py-2">STATUS/PROSPEK</th>
                <th class="border border-slate-800 px-3 py-2">NO.WA</th>
              </tr>
            </thead>
            <tbody>
              ${displayVisitors.length === 0 ? `
                <tr>
                  <td colspan="7" class="border border-slate-800 px-3 py-6 text-center text-slate-400 italic">Belum ada data pengunjung.</td>
                </tr>
              ` : displayVisitors.map((v, idx) => `
                <tr class="hover:bg-slate-50/70">
                  <td class="border border-slate-800 px-2.5 py-2 text-center font-medium text-slate-800">${startIdx + idx + 1}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(v.tanggal_kunjungan)}</td>
                  <td class="border border-slate-800 px-3 py-2 font-semibold text-slate-900">${escapeHtml(v.nama_lengkap)}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(v.asal_sekolah)}${v.kota ? `, ${escapeHtml(v.kota)}` : ''}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(v.keperluan)} / ${escapeHtml(v.sumber_informasi)}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(v.status_prospek)}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(v.nomor_wa)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ${paged && visitors.length > 0 ? `
          <div class="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 text-xs print:hidden">
            <div class="text-slate-500">Menampilkan <strong>${startIdx + 1}–${Math.min(visitors.length, startIdx + this.pageSize)}</strong> dari <strong>${visitors.length}</strong> pengunjung</div>
            <div class="flex items-center gap-2">
              <select onchange="AdmisiModules.pengunjung.pageSize=Number(this.value); AdmisiModules.pengunjung.currentPage=1; AdmisiModules.pengunjung.render();" class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs">
                <option value="50" ${this.pageSize === 50 ? 'selected' : ''}>50 / hal</option>
                <option value="100" ${this.pageSize === 100 ? 'selected' : ''}>100 / hal</option>
                <option value="250" ${this.pageSize === 250 ? 'selected' : ''}>250 / hal</option>
              </select>
              <button type="button" ${this.currentPage <= 1 ? 'disabled' : ''} onclick="AdmisiModules.pengunjung.currentPage--; AdmisiModules.pengunjung.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Prev</button>
              <span class="font-bold text-slate-700">${this.currentPage} / ${totalPages}</span>
              <button type="button" ${this.currentPage >= totalPages ? 'disabled' : ''} onclick="AdmisiModules.pengunjung.currentPage++; AdmisiModules.pengunjung.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Next</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  },

  printOfficialReport() {
    const content = this.buildOfficialTableHtml();
    const w = window.open('', '_blank', 'width=960,height=720');
    if (!w) {
      window.print();
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Cetak Buku Tamu / Daftar Pengunjung</title>
        <style>
          @page { margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 14mm 16mm; }
          .text-center { text-align: center; }
          .mb-4 { margin-bottom: 16px; }
          .uppercase { text-transform: uppercase; }
          .font-extrabold { font-weight: 800; font-size: 15px; }
          .font-bold { font-weight: 700; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
          th, td { border: 1px solid #1e293b; padding: 6px 8px; text-align: left; }
          th { background: #f8fafc; text-align: center; font-weight: 700; }
          td:first-child { text-align: center; width: 36px; }
          @media print { body { margin: 12px; } }
        </style>
      </head>
      <body>${content}${window.AdmisiUtils.buildPrintSignatureHtml()}</body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  },

  openEditPengunjungModal(id) {
    const db = window.AdmisiStore.getDB();
    const v = db.pengunjung_admisi.find((x) => x.id === id);
    if (!v) return;
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.pengunjung.submitEditPengunjung(event, '${v.id}')" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
            <input name="tanggal_kunjungan" type="date" value="${escapeHtml(v.tanggal_kunjungan)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
            <input name="nomor_wa" value="${escapeHtml(v.nomor_wa)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
          <input name="nama_lengkap" value="${escapeHtml(v.nama_lengkap)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Calon Mahasiswa/Siswa', 'Orang Tua/Wali', 'Guru/Sekolah', 'Umum'].map((opt) =>
                `<option ${v.kategori === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Sumber Informasi</label>
            <select name="sumber_informasi" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Instagram', 'TikTok', 'Website', 'Roadshow Sekolah', 'Teman/Keluarga', 'Spanduk'].map((opt) =>
                `<option ${v.sumber_informasi === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Asal Sekolah</label>
            <input name="asal_sekolah" value="${escapeHtml(v.asal_sekolah)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kota</label>
            <input name="kota" value="${escapeHtml(v.kota)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan</label>
            <select name="keperluan" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Konsultasi Prodi', 'Info Biaya & Beasiswa', 'Ambil Formulir', 'Campus Tour', 'Kerja Sama'].map((opt) =>
                `<option ${v.keperluan === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Prospek</label>
            <select name="status_prospek" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${this.STATUS_LIST.map((st) => `<option ${v.status_prospek === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Petugas PIC</label>
          <input name="petugas_pic" value="${escapeHtml(v.petugas_pic)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Konsultasi</label>
          <textarea name="catatan_konsultasi" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(v.catatan_konsultasi)}</textarea>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`Edit Pengunjung: ${v.nama_lengkap}`, body);
  },

  submitEditPengunjung(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.updatePengunjung(id, Object.fromEntries(fd.entries()));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data pengunjung berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  deletePengunjung(id) {
    if (!confirm('Yakin ingin menghapus data pengunjung ini?')) return;
    const res = window.AdmisiStore.deletePengunjung(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Data pengunjung dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  exportCSV() {
    const visitors = this.getFilteredByDate();
    const headers = ['NO', 'TANGGAL', 'NAMA', 'ALAMAT/ASAL', 'KEPERLUAN/SUMBER', 'STATUS/PROSPEK', 'NO.WA'];
    const rows = visitors.map((v, idx) => [
      idx + 1,
      v.tanggal_kunjungan,
      v.nama_lengkap,
      `${v.asal_sekolah}${v.kota ? ', ' + v.kota : ''}`,
      `${v.keperluan} / ${v.sumber_informasi}`,
      v.status_prospek,
      v.nomor_wa
    ]);
    window.AdmisiUtils.exportCSV('Laporan_Pengunjung_Admisi.csv', headers, rows);
    window.AdmisiApp.toast('File Laporan_Pengunjung_Admisi.csv berhasil diunduh.', 'success');
  },

  async exportExcel() {
    const visitors = this.getFilteredByDate();
    const headers = ['NO', 'TANGGAL', 'NAMA', 'ALAMAT/ASAL', 'KEPERLUAN/SUMBER', 'STATUS/PROSPEK', 'NO.WA'];
    const rows = visitors.map((v, idx) => [
      idx + 1,
      v.tanggal_kunjungan,
      v.nama_lengkap,
      `${v.asal_sekolah}${v.kota ? ', ' + v.kota : ''}`,
      `${v.keperluan} / ${v.sumber_informasi}`,
      v.status_prospek,
      v.nomor_wa
    ]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: 'Laporan_Pengunjung_Admisi.xlsx',
      sheetName: 'Daftar Pengunjung',
      title: 'BUKU TAMU / DAFTAR PENGUNJUNG',
      headers, rows, colWidths: [5, 13, 24, 28, 30, 18, 16]
    });
    window.AdmisiApp.toast('File Laporan_Pengunjung_Admisi.xlsx (berborder rapi) berhasil diunduh.', 'success');
  },

  openQrModal() {
    const guestUrl = `${window.location.origin}/?mode=buku-tamu`;
    const body = `
      <div class="space-y-4 text-center text-xs">
        <p class="text-slate-600">Scan QR Code atau bagikan tautan di bawah agar tamu/pengunjung dapat mengisi <strong>Buku Tamu Layanan Admisi</strong> secara mandiri dari HP:</p>
        <div id="pengunjung-qr-box" class="inline-flex p-4 rounded-2xl bg-white border border-slate-200 shadow-xs mx-auto"></div>
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700 break-all select-all">${window.AdmisiUtils.escapeHtml(guestUrl)}</div>
        <div class="flex flex-wrap justify-center gap-2">
          <button type="button" onclick="navigator.clipboard?.writeText('${guestUrl}'); AdmisiApp.toast('Link Buku Tamu disalin!', 'success');" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
            <i class="fa-regular fa-copy mr-1.5"></i>Salin Link
          </button>
          <a href="${guestUrl}" target="_blank" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <i class="fa-solid fa-arrow-up-right-from-square mr-1.5"></i>Buka Form
          </a>
          <button type="button" onclick="AdmisiModules.pengunjung.printQrPoster('${guestUrl}')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold cursor-pointer">
            <i class="fa-solid fa-print mr-1.5"></i>Cetak Poster QR
          </button>
        </div>
      </div>
    `;
    window.AdmisiApp.openModal('QR Code & Link Buku Tamu Mandiri', body);
    setTimeout(() => {
      const box = document.getElementById('pengunjung-qr-box');
      if (box && typeof QRCode !== 'undefined') {
        box.innerHTML = '';
        new QRCode(box, { text: guestUrl, width: 180, height: 180, colorDark: '#042417', colorLight: '#ffffff' });
      }
    }, 50);
  },

  printQrPoster(guestUrl) {
    const qrCanvas = document.querySelector('#pengunjung-qr-box canvas');
    const qrImg = document.querySelector('#pengunjung-qr-box img');
    const dataUrl = qrCanvas ? qrCanvas.toDataURL('image/png') : (qrImg ? qrImg.src : '');
    const logoUrl = `${window.location.origin}/assets/img/logo-admisi.png`;
    const w = window.open('', '_blank', 'width=820,height=1050');
    if (!w) {
      window.AdmisiApp.toast('Pop-up diblokir browser.', 'warning');
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Poster A4 QR Buku Tamu Admisi UINSSC</title>
        <style>
          @page { size: A4 portrait; margin: 0; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body { font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif; margin: 0; padding: 12mm; background: #f8fafc; color: #0f172a; display: flex; justify-content: center; }
          .poster { width: 100%; max-width: 680px; background: #ffffff; border: 4px solid #065232; border-radius: 28px; overflow: hidden; box-shadow: 0 20px 45px rgba(4, 36, 23, 0.12); }
          .header { background: linear-gradient(135deg, #042417 0%, #065232 60%, #8f661c 100%); color: #ffffff; padding: 34px 28px 28px; text-align: center; border-bottom: 5px solid #B8862D; }
          .logo-box { width: 84px; height: 84px; margin: 0 auto 14px; background: #ffffff; border-radius: 20px; padding: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 18px rgba(0,0,0,0.18); }
          .logo-box img { width: 100%; height: 100%; object-fit: contain; }
          .header h1 { font-size: 26px; font-weight: 800; margin: 0 0 6px; letter-spacing: 0.4px; }
          .header p { font-size: 13px; color: #e2e8f0; margin: 0; font-weight: 600; letter-spacing: 0.3px; }
          .body { padding: 34px 32px 28px; text-align: center; }
          .badge { display: inline-block; padding: 6px 16px; border-radius: 999px; background: #ecfdf5; border: 1.5px solid #10b981; color: #065f46; font-size: 12px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 18px; }
          .qr-frame { display: inline-block; padding: 20px; border-radius: 24px; background: #ffffff; border: 3px solid #B8862D; box-shadow: 0 10px 28px rgba(184, 134, 45, 0.15); margin-bottom: 18px; }
          .qr-frame img.qr { width: 280px; height: 280px; display: block; }
          .cta { font-size: 18px; font-weight: 800; color: #042417; margin: 4px 0 18px; }
          .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; text-align: left; margin-bottom: 22px; }
          .step { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 12px 14px; }
          .step-num { display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 999px; background: #065232; color: #ffffff; font-size: 11px; font-weight: 800; margin-bottom: 6px; }
          .step-title { font-size: 12px; font-weight: 800; color: #0f172a; margin-bottom: 2px; }
          .step-desc { font-size: 11px; color: #475569; line-height: 1.35; }
          .footer { background: #f1f5f9; padding: 14px 24px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #475569; text-align: center; }
          .url { font-family: monospace; font-size: 10.5px; color: #065232; word-break: break-all; margin-top: 4px; font-weight: 700; }
          @media print { body { background: #ffffff; padding: 0; } .poster { box-shadow: none; max-width: 100%; } }
        </style>
      </head>
      <body>
        <div class="poster">
          <div class="header">
            <div class="logo-box"><img src="${logoUrl}" alt="Logo Admisi UINSSC" /></div>
            <h1>BUKU TAMU LAYANAN ADMISI</h1>
            <p>PUSAT ADMISI DAN PROMOSI &bull; UIN SIBER SYEKH NURJATI CIREBON</p>
          </div>
          <div class="body">
            <div class="badge">Scan QR Code Pengunjung</div>
            <div>
              <div class="qr-frame">
                ${dataUrl ? `<img class="qr" src="${dataUrl}" alt="QR Buku Tamu" />` : ''}
              </div>
            </div>
            <div class="cta">Silakan Scan untuk Mengisi Daftar Hadir Pengunjung</div>
            <div class="steps">
              <div class="step">
                <div class="step-num">1</div>
                <div class="step-title">Buka Kamera / Scanner</div>
                <div class="step-desc">Arahkan kamera HP atau aplikasi QR Scanner ke kode di atas.</div>
              </div>
              <div class="step">
                <div class="step-num">2</div>
                <div class="step-title">Isi Form Singkat</div>
                <div class="step-desc">Lengkapi nama, asal sekolah/instansi, nomor WA, dan keperluan.</div>
              </div>
              <div class="step">
                <div class="step-num">3</div>
                <div class="step-title">Kirim Data</div>
                <div class="step-desc">Tekan tombol Kirim Data Buku Tamu hingga muncul tanda berhasil.</div>
              </div>
            </div>
          </div>
          <div class="footer">
            <div>Gedung Siber UIN Siber Syekh Nurjati Cirebon &bull; Layanan Admisi &amp; Promosi</div>
            <div class="url">${guestUrl}</div>
          </div>
        </div>
        <script>window.onload = () => { setTimeout(() => window.print(), 250); };</script>
      </body>
      </html>
    `);
    w.document.close();
  },

  renderSurveyTab() {
    const allSurveys = window.AdmisiStore.getDB().survey_kepuasan || [];
    const q = (this.surveySearch || '').toLowerCase().trim();
    const surveys = allSurveys.filter((s) => {
      const avg = ((Number(s.layanan_petugas) || 0) + (Number(s.kemudahan_info_pmb) || 0)) / 2;
      const matchRating = this.surveyRatingFilter === 'Semua'
        || (this.surveyRatingFilter === 'high' && avg >= 4)
        || (this.surveyRatingFilter === 'low' && avg <= 3);
      const matchQ = !q
        || (s.nama_responden || '').toLowerCase().includes(q)
        || (s.petugas_layanan || '').toLowerCase().includes(q)
        || (s.saran || '').toLowerCase().includes(q);
      return matchRating && matchQ;
    });
    const total = allSurveys.length;
    const avgAdmin = total ? (allSurveys.reduce((s, r) => s + (Number(r.layanan_petugas) || 0), 0) / total).toFixed(2) : '0.00';
    const avgPmb = total ? (allSurveys.reduce((s, r) => s + (Number(r.kemudahan_info_pmb) || 0), 0) / total).toFixed(2) : '0.00';
    const isSuper = window.AdmisiStore.isSuperAdmin();
    const { escapeHtml } = window.AdmisiUtils;
    const stars = (n) => Array.from({ length: 5 }, (_, i) => `<i class="fa-solid fa-star ${i < Number(n) ? 'text-amber-400' : 'text-slate-200'}"></i>`).join('');

    return `
      <div class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Responden Survey</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Kepuasan Layanan Admin</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${avgAdmin} <span class="text-xs font-semibold text-amber-500">/ 5.00</span></div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Kemudahan Informasi PMB</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${avgPmb} <span class="text-xs font-semibold text-amber-500">/ 5.00</span></div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Rekap Survey Kepuasan Layanan Pengunjung</h3>
              <p class="text-xs text-slate-500">Diisi oleh pengunjung setelah mendapatkan layanan di Pusat Admisi &amp; Promosi.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 print:hidden">
              <input type="text" value="${escapeHtml(this.surveySearch)}" oninput="AdmisiModules.pengunjung.surveySearch=this.value;AdmisiModules.pengunjung.render()" placeholder="Cari responden / petugas / saran..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <select onchange="AdmisiModules.pengunjung.surveyRatingFilter=this.value;AdmisiModules.pengunjung.render()" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                <option value="Semua" ${this.surveyRatingFilter === 'Semua' ? 'selected' : ''}>Semua Rating</option>
                <option value="high" ${this.surveyRatingFilter === 'high' ? 'selected' : ''}>Puas (≥ 4 ★)</option>
                <option value="low" ${this.surveyRatingFilter === 'low' ? 'selected' : ''}>Perlu Evaluasi (≤ 3 ★)</option>
              </select>
              <button type="button" onclick="AdmisiModules.pengunjung.openSurveyQrModal()" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-qrcode mr-1.5"></i>QR &amp; Cetak Poster Survey
              </button>
              <button type="button" onclick="AdmisiModules.pengunjung.exportSurveyCSV()" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1.5"></i>Export CSV
              </button>
            </div>
          </div>

          ${total === 0 ? `
            <div class="py-12 text-center text-slate-400 text-xs">
              <i class="fa-solid fa-star text-2xl mb-2 block"></i>
              Belum ada data survey kepuasan masuk. Cetak poster QR Survey untuk meja layanan.
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Tanggal</th>
                    <th class="pb-2.5 pr-3">Responden &amp; Petugas</th>
                    <th class="pb-2.5 pr-3">Layanan Admin</th>
                    <th class="pb-2.5 pr-3">Info PMB</th>
                    <th class="pb-2.5 pr-3">Saran &amp; Masukan</th>
                    ${isSuper ? '<th class="pb-2.5 text-right print:hidden">Aksi</th>' : ''}
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${surveys.map((s) => `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3 whitespace-nowrap text-slate-600">
                        <div class="font-semibold">${escapeHtml(s.tanggal)}</div>
                        <div class="text-[10px] text-slate-400">${escapeHtml(s.waktu || '')}</div>
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(s.nama_responden || 'Anonim')}</div>
                        ${s.petugas_layanan ? `<div class="text-[10px] text-slate-500">Petugas: ${escapeHtml(s.petugas_layanan)}</div>` : ''}
                      </td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        <div class="text-xs">${stars(s.layanan_petugas)}</div>
                        <div class="text-[10px] font-bold text-slate-500 mt-0.5">${s.layanan_petugas}/5</div>
                      </td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        <div class="text-xs">${stars(s.kemudahan_info_pmb)}</div>
                        <div class="text-[10px] font-bold text-slate-500 mt-0.5">${s.kemudahan_info_pmb}/5</div>
                      </td>
                      <td class="py-3 pr-3 text-slate-600 max-w-xs">${escapeHtml(s.saran || '-')}</td>
                      ${isSuper ? `
                        <td class="py-3 text-right print:hidden">
                          <button type="button" onclick="AdmisiModules.pengunjung.deleteSurvey('${s.id}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold cursor-pointer" title="Hapus">
                            <i class="fa-solid fa-trash-can"></i>
                          </button>
                        </td>
                      ` : ''}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  },

  deleteSurvey(id) {
    if (!confirm('Hapus data survey kepuasan ini?')) return;
    const res = window.AdmisiStore.deleteSurveyKepuasan(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Data survey dihapus.', 'success');
    this.render();
  },

  exportSurveyCSV() {
    const surveys = window.AdmisiStore.getDB().survey_kepuasan || [];
    if (!surveys.length) {
      window.AdmisiApp.toast('Belum ada data survey untuk diekspor.', 'warning');
      return;
    }
    const headers = ['Tanggal', 'Waktu', 'Nama Responden', 'Petugas Layanan', 'Kepuasan Admin (1-5)', 'Kemudahan Info PMB (1-5)', 'Saran'];
    const rows = surveys.map((s) => [s.tanggal, s.waktu || '', s.nama_responden || 'Anonim', s.petugas_layanan || '', s.layanan_petugas, s.kemudahan_info_pmb, s.saran || '']);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Rekap_Survey_Kepuasan_Admisi_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.AdmisiApp.toast('CSV Survey Kepuasan diunduh!', 'success');
  },

  openSurveyQrModal() {
    const surveyUrl = `${window.location.origin}/?mode=survey-layanan`;
    const body = `
      <div class="space-y-4 text-center text-xs">
        <p class="text-slate-600">Scan QR Code di bawah setelah pengunjung selesai dilayani untuk mengisi <strong>Survey Kepuasan Layanan Admin &amp; Kemudahan Informasi PMB</strong>:</p>
        <div id="survey-qr-box" class="inline-flex p-4 rounded-2xl bg-white border border-amber-300 shadow-xs mx-auto"></div>
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700 break-all select-all">${window.AdmisiUtils.escapeHtml(surveyUrl)}</div>
        <div class="flex flex-wrap justify-center gap-2">
          <button type="button" onclick="navigator.clipboard?.writeText('${surveyUrl}'); AdmisiApp.toast('Link Survey Kepuasan disalin!', 'success');" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
            <i class="fa-regular fa-copy mr-1.5"></i>Salin Link
          </button>
          <a href="${surveyUrl}" target="_blank" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <i class="fa-solid fa-arrow-up-right-from-square mr-1.5"></i>Buka Form
          </a>
          <button type="button" onclick="AdmisiModules.pengunjung.printSurveyQrPoster('${surveyUrl}')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold cursor-pointer">
            <i class="fa-solid fa-print mr-1.5"></i>Cetak Poster QR Survey (A4)
          </button>
        </div>
      </div>
    `;
    window.AdmisiApp.openModal('QR Code & Poster Survey Kepuasan Layanan', body);
    setTimeout(() => {
      const box = document.getElementById('survey-qr-box');
      if (box && typeof QRCode !== 'undefined') {
        box.innerHTML = '';
        new QRCode(box, { text: surveyUrl, width: 180, height: 180, colorDark: '#042417', colorLight: '#ffffff' });
      }
    }, 50);
  },

  printSurveyQrPoster(surveyUrl) {
    const qrCanvas = document.querySelector('#survey-qr-box canvas');
    const qrImg = document.querySelector('#survey-qr-box img');
    const dataUrl = qrCanvas ? qrCanvas.toDataURL('image/png') : (qrImg ? qrImg.src : '');
    const logoUrl = `${window.location.origin}/assets/img/logo-admisi.png`;
    const w = window.open('', '_blank', 'width=820,height=1050');
    if (!w) {
      window.AdmisiApp.toast('Pop-up diblokir browser.', 'warning');
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Poster A4 QR Survey Kepuasan Admisi UINSSC</title>
        <style>
          @page { size: A4 portrait; margin: 0; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body { font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif; margin: 0; padding: 12mm; background: #f8fafc; color: #0f172a; display: flex; justify-content: center; }
          .poster { width: 100%; max-width: 680px; background: #ffffff; border: 4px solid #B8862D; border-radius: 28px; overflow: hidden; box-shadow: 0 20px 45px rgba(4, 36, 23, 0.12); }
          .header { background: linear-gradient(135deg, #042417 0%, #065232 55%, #B8862D 100%); color: #ffffff; padding: 34px 28px 28px; text-align: center; border-bottom: 5px solid #B8862D; }
          .logo-box { width: 84px; height: 84px; margin: 0 auto 14px; background: #ffffff; border-radius: 20px; padding: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 18px rgba(0,0,0,0.18); }
          .logo-box img { width: 100%; height: 100%; object-fit: contain; }
          .header h1 { font-size: 25px; font-weight: 800; margin: 0 0 6px; letter-spacing: 0.4px; }
          .header p { font-size: 13px; color: #e2e8f0; margin: 0; font-weight: 600; letter-spacing: 0.3px; }
          .body { padding: 34px 32px 28px; text-align: center; }
          .badge { display: inline-block; padding: 6px 16px; border-radius: 999px; background: #fef3c7; border: 1.5px solid #d97706; color: #92400e; font-size: 12px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 18px; }
          .qr-frame { display: inline-block; padding: 20px; border-radius: 24px; background: #ffffff; border: 3px solid #065232; box-shadow: 0 10px 28px rgba(6, 82, 50, 0.15); margin-bottom: 18px; }
          .qr-frame img.qr { width: 280px; height: 280px; display: block; }
          .cta { font-size: 18px; font-weight: 800; color: #042417; margin: 4px 0 18px; }
          .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; text-align: left; margin-bottom: 22px; }
          .step { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 12px 14px; }
          .step-num { display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 999px; background: #B8862D; color: #ffffff; font-size: 11px; font-weight: 800; margin-bottom: 6px; }
          .step-title { font-size: 12px; font-weight: 800; color: #0f172a; margin-bottom: 2px; }
          .step-desc { font-size: 11px; color: #475569; line-height: 1.35; }
          .footer { background: #f1f5f9; padding: 14px 24px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #475569; text-align: center; }
          .url { font-family: monospace; font-size: 10.5px; color: #065232; word-break: break-all; margin-top: 4px; font-weight: 700; }
          @media print { body { background: #ffffff; padding: 0; } .poster { box-shadow: none; max-width: 100%; } }
        </style>
      </head>
      <body>
        <div class="poster">
          <div class="header">
            <div class="logo-box"><img src="${logoUrl}" alt="Logo Admisi UINSSC" /></div>
            <h1>SURVEY KEPUASAN LAYANAN ADMISI</h1>
            <p>PUSAT ADMISI DAN PROMOSI &bull; UIN SIBER SYEKH NURJATI CIREBON</p>
          </div>
          <div class="body">
            <div class="badge">Scan Sebelum Pulang &bull; Beri Penilaian</div>
            <div>
              <div class="qr-frame">
                ${dataUrl ? `<img class="qr" src="${dataUrl}" alt="QR Survey Kepuasan" />` : ''}
              </div>
            </div>
            <div class="cta">Bantu Kami Menilai Pelayanan Petugas &amp; Kemudahan Informasi PMB</div>
            <div class="steps">
              <div class="step">
                <div class="step-num">1</div>
                <div class="step-title">Scan QR Code</div>
                <div class="step-desc">Arahkan kamera HP Anda ke QR Code di atas setelah selesai dilayani.</div>
              </div>
              <div class="step">
                <div class="step-num">2</div>
                <div class="step-title">Beri Bintang (1–5)</div>
                <div class="step-desc">Nilai kepuasan layanan admin/petugas dan kemudahan akses info PMB.</div>
              </div>
              <div class="step">
                <div class="step-num">3</div>
                <div class="step-title">Kirim Penilaian</div>
                <div class="step-desc">Tambahkan saran singkat (opsional) lalu tekan tombol Kirim.</div>
              </div>
            </div>
          </div>
          <div class="footer">
            <div>Gedung Siber UIN Siber Syekh Nurjati Cirebon &bull; Layanan Admisi &amp; Promosi</div>
            <div class="url">${surveyUrl}</div>
          </div>
        </div>
        <script>window.onload = () => { setTimeout(() => window.print(), 250); };</script>
      </body>
      </html>
    `);
    w.document.close();
  }
};
