window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.persuratan = {
  activeTab: 'masuk',
  laporanMode: 'masuk', // 'masuk' | 'keluar' | 'semua'
  dateFrom: '',
  dateTo: '',

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  setLaporanMode(mode) {
    this.laporanMode = mode;
    this.render();
  },

  setDateFilter(field, val) {
    this[field] = val;
    this.render();
  },

  filterByDate(list, dateField) {
    return list.filter((item) => {
      const d = item[dateField] || '';
      if (this.dateFrom && d < this.dateFrom) return false;
      if (this.dateTo && d > this.dateTo) return false;
      return true;
    });
  },

  render() {
    const tabs = [
      { id: 'masuk', label: 'Surat Masuk & Disposisi', icon: 'fa-inbox' },
      { id: 'keluar', label: 'Surat Keluar & Penomoran', icon: 'fa-paper-plane' },
      { id: 'laporan', label: 'Laporan Persuratan', icon: 'fa-chart-column' }
    ];

    const html = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
          <div class="flex flex-wrap gap-2">
            ${tabs.map((t) => `
              <button onclick="AdmisiModules.persuratan.setTab('${t.id}')" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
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
            <button onclick="AdmisiModules.persuratan.exportExcel()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 transition cursor-pointer">
              <i class="fa-solid fa-file-excel"></i>
              <span>Ekspor Excel (.xlsx)</span>
            </button>
            <button onclick="AdmisiModules.persuratan.exportCSV()" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-2 transition cursor-pointer">
              <i class="fa-solid fa-file-csv"></i>
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div>
          ${this.activeTab === 'masuk' ? this.renderMasukTab() : ''}
          ${this.activeTab === 'keluar' ? this.renderKeluarTab() : ''}
          ${this.activeTab === 'laporan' ? this.renderLaporanTab() : ''}
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
    if (this.activeTab === 'laporan') {
      window.AdmisiCharts.renderPersuratanMonthlyChart('persuratan-monthly-chart');
    }
  },

  renderMasukTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const nextAgenda = window.AdmisiStore.getNextAgendaNumber();
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <!-- Form Surat Masuk -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-slate-900">Catat Surat Masuk</h3>
            <span class="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">${nextAgenda}</span>
          </div>
          <form onsubmit="AdmisiModules.persuratan.submitMasuk(event)" class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Surat Asal</label>
              <input name="no_surat_asal" required placeholder="421.3/105/SMAN1/2026" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Terima</label>
                <input name="tanggal_terima" type="date" value="2026-12-14" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option>Permohonan Kunjungan Kampus</option>
                  <option>Undangan Edufair</option>
                  <option>Kerja Sama Beasiswa</option>
                  <option>Administrasi Umum</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Pengirim / Instansi</label>
              <input name="pengirim" required placeholder="SMAN 1 Bandung" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Perihal Surat</label>
              <textarea name="perihal" rows="2" required placeholder="Ringkasan isi surat..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Surat (PDF/Gambar, maks 400 KB)</label>
              <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
              <i class="fa-solid fa-plus mr-1.5"></i>Simpan Surat Masuk
            </button>
          </form>
        </div>

        <!-- Tabel Surat Masuk -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 class="text-sm font-bold text-slate-900 mb-4">Agenda Surat Masuk &amp; Lembar Disposisi</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">No. Agenda &amp; Pengirim</th>
                  <th class="pb-2.5 pr-3">Perihal</th>
                  <th class="pb-2.5 pr-3">Status Disposisi</th>
                  <th class="pb-2.5 text-right print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${db.surat_masuk.map((s) => {
                  const statusCls = s.disposisi_status === 'Selesai'
                    ? 'bg-emerald-50 text-emerald-700'
                    : s.disposisi_status === 'Dalam Proses'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700';

                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-indigo-700">${escapeHtml(s.no_agenda)}</div>
                        <div class="font-semibold text-slate-800">${escapeHtml(s.pengirim)}</div>
                        <div class="text-[11px] text-slate-400">${escapeHtml(s.no_surat_asal)} &bull; ${escapeHtml(s.tanggal_terima)}</div>
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-medium text-slate-800">${escapeHtml(s.perihal)}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">PIC: ${escapeHtml(s.disposisi_pic)}</div>
                        ${s.disposisi_catatan ? `<div class="text-[11px] italic text-slate-400 mt-0.5">"${escapeHtml(s.disposisi_catatan)}"</div>` : ''}
                        ${s.berkas_nama ? `
                          <button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('masuk', '${s.id}')" class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold cursor-pointer print:hidden">
                            <i class="fa-solid fa-paperclip"></i>
                            <span class="truncate max-w-[160px]">${escapeHtml(s.berkas_nama)}</span>
                          </button>
                        ` : ''}
                      </td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${statusCls}">${escapeHtml(s.disposisi_status)}</span>
                      </td>
                      <td class="py-3 text-right whitespace-nowrap print:hidden">
                        <div class="inline-flex items-center gap-1.5">
                          ${roleCfg.canDisposisi ? `
                            <button onclick="AdmisiModules.persuratan.openDisposisiModal('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold transition cursor-pointer">
                              <i class="fa-solid fa-stamp mr-1"></i>Disposisi
                            </button>
                          ` : ''}
                          <button onclick="AdmisiModules.promosi.scheduleFromSuratMasuk('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 text-[11px] font-semibold transition cursor-pointer" title="Buat Jadwal Sosialisasi / Kunjungan dari Surat Ini">
                            <i class="fa-solid fa-calendar-plus mr-1"></i>Jadwalkan
                          </button>
                          ${roleCfg.canEdit ? `
                            <button onclick="AdmisiModules.persuratan.openEditMasukModal('${s.id}')" class="w-7 h-7 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer" title="Edit Surat Masuk">
                              <i class="fa-solid fa-pen-to-square text-xs"></i>
                            </button>
                          ` : ''}
                          ${roleCfg.canDelete ? `
                            <button onclick="AdmisiModules.persuratan.deleteMasuk('${s.id}')" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Hapus Surat Masuk">
                              <i class="fa-solid fa-trash-can text-xs"></i>
                            </button>
                          ` : ''}
                        </div>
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

  renderKeluarTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const nextNo = window.AdmisiStore.getNextSuratKeluarNumber('2026-12-14');
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <!-- Form Surat Keluar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-slate-900">Buat Surat Keluar</h3>
            <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">Format Resmi Un.30</span>
          </div>
          <form onsubmit="AdmisiModules.persuratan.submitKeluar(event)" class="space-y-3">
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-semibold text-slate-700">Nomor Surat (Otomatis / Input Manual)</label>
                <button type="button" onclick="AdmisiModules.persuratan.fillAutoNomorKeluar()" class="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer">
                  <i class="fa-solid fa-wand-magic-sparkles mr-0.5"></i>Auto
                </button>
              </div>
              <input id="sk-nomor-input" name="nomor_surat" value="${escapeHtml(nextNo)}" required placeholder="B-0119/Un.30/L.II.6/PP.006/12/2026" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Surat</label>
                <input id="sk-tanggal-input" name="tanggal_surat" type="date" value="2026-12-14" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Status Kirim</label>
                <select name="status_kirim" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option>Menunggu Kirim</option>
                  <option>Terkirim</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tujuan Surat</label>
              <input name="tujuan" required placeholder="Kepala SMAN 3 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Perihal</label>
              <input name="perihal" required placeholder="Permohonan Izin Sosialisasi PMB" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Penandatangan</label>
              <input name="penandatangan" value="Kepala Biro Admisi" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            ${window.AdmisiStore.isSuperAdmin() ? `
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Tautkan ke Kegiatan RKKL (Opsional)</label>
                <select name="kegiatan_id" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">-- Tidak Ditautkan --</option>
                  ${db.kegiatan_rab.map((k) => `<option value="${k.id}">${escapeHtml(k.nama_kegiatan)}</option>`).join('')}
                </select>
              </div>
            ` : ''}
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Surat (PDF/Gambar, maks 400 KB)</label>
              <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
              <i class="fa-solid fa-file-signature mr-1.5"></i>Simpan Surat Keluar
            </button>
          </form>
        </div>

        <!-- Tabel Surat Keluar -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 class="text-sm font-bold text-slate-900 mb-4">Daftar Surat Keluar &amp; Penomoran Otomatis</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Nomor Surat &amp; Tujuan</th>
                  <th class="pb-2.5 pr-3">Perihal &amp; Kegiatan</th>
                  <th class="pb-2.5 pr-3">Penandatangan</th>
                  <th class="pb-2.5 pr-3 text-right">Status</th>
                  <th class="pb-2.5 text-right print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${db.surat_keluar.map((s) => {
                  const keg = db.kegiatan_rab.find((k) => k.id === s.kegiatan_id);
                  const sent = s.status_kirim === 'Terkirim';
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-indigo-700">${escapeHtml(s.nomor_surat)}</div>
                        <div class="font-semibold text-slate-800">${escapeHtml(s.tujuan)}</div>
                        <div class="text-[11px] text-slate-400">${escapeHtml(s.tanggal_surat)}</div>
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-medium text-slate-800">${escapeHtml(s.perihal)}</div>
                        ${keg ? `<div class="text-[11px] text-emerald-600 mt-0.5"><i class="fa-solid fa-link mr-1"></i>${escapeHtml(keg.nama_kegiatan)}</div>` : ''}
                        ${s.berkas_nama ? `
                          <button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('keluar', '${s.id}')" class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold cursor-pointer print:hidden">
                            <i class="fa-solid fa-paperclip"></i>
                            <span class="truncate max-w-[160px]">${escapeHtml(s.berkas_nama)}</span>
                          </button>
                        ` : ''}
                      </td>
                      <td class="py-3 pr-3 text-slate-600">${escapeHtml(s.penandatangan)}</td>
                      <td class="py-3 pr-3 text-right whitespace-nowrap">
                        ${roleCfg.canEdit ? `
                          <button onclick="AdmisiModules.persuratan.toggleKirim('${s.id}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                            sent ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }" title="Klik untuk ubah status kirim">
                            ${escapeHtml(s.status_kirim)}
                          </button>
                        ` : `
                          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${sent ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}">
                            ${escapeHtml(s.status_kirim)}
                          </span>
                        `}
                      </td>
                      <td class="py-3 text-right whitespace-nowrap print:hidden">
                        ${roleCfg.canEdit ? `
                          <button onclick="AdmisiModules.persuratan.openEditKeluarModal('${s.id}')" class="w-7 h-7 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer" title="Edit Surat Keluar">
                            <i class="fa-solid fa-pen-to-square text-xs"></i>
                          </button>
                        ` : ''}
                        ${roleCfg.canDelete ? `
                          <button onclick="AdmisiModules.persuratan.deleteKeluar('${s.id}')" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Hapus Surat Keluar">
                            <i class="fa-solid fa-trash-can text-xs"></i>
                          </button>
                        ` : ''}
                        ${!roleCfg.canEdit && !roleCfg.canDelete ? `<span class="text-[11px] text-slate-300">-</span>` : ''}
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

  buildOfficialTableHtml(mode) {
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    const namaUnit = (unit.nama_unit || 'PUSAT ADMISI DAN PROMOSI').toUpperCase();
    const instansi = (unit.instansi || 'UIN SIBER SYEKH NURJATI CIREBON').toUpperCase();
    const { escapeHtml } = window.AdmisiUtils;

    const isMasuk = mode === 'masuk';
    const title = isMasuk ? 'LAPORAN SURAT MASUK' : 'LAPORAN SURAT KELUAR';
    const col3Header = isMasuk ? 'INSTANSI/PENGIRIM' : 'TUJUAN';
    const rawList = isMasuk ? db.surat_masuk : db.surat_keluar;
    const list = this.filterByDate(rawList, isMasuk ? 'tanggal_terima' : 'tanggal_surat');

    return `
      <div class="bg-white p-4 sm:p-6 border border-slate-200 rounded-2xl">
        <div class="text-center mb-4 leading-snug">
          <div class="text-sm font-extrabold text-slate-900 tracking-wide uppercase">${title}</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(namaUnit)}</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(instansi)}</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse border border-slate-800 text-xs">
            <thead>
              <tr class="bg-slate-50 text-slate-900 font-bold text-center">
                <th class="border border-slate-800 px-2.5 py-2 w-12">NO</th>
                <th class="border border-slate-800 px-3 py-2">NOMOR SURAT</th>
                <th class="border border-slate-800 px-3 py-2">${col3Header}</th>
                <th class="border border-slate-800 px-3 py-2">PERIHAL</th>
                <th class="border border-slate-800 px-3 py-2">KETERANGAN</th>
              </tr>
            </thead>
            <tbody>
              ${list.length === 0 ? `
                <tr>
                  <td colspan="5" class="border border-slate-800 px-3 py-6 text-center text-slate-400 italic">Belum ada data ${isMasuk ? 'surat masuk' : 'surat keluar'}.</td>
                </tr>
              ` : list.map((item, idx) => {
                const nomor = isMasuk ? (item.no_surat_asal || item.no_agenda) : item.nomor_surat;
                const pihak = isMasuk ? item.pengirim : item.tujuan;
                const ket = isMasuk
                  ? `${item.tanggal_terima} • ${item.disposisi_status}${item.disposisi_catatan ? ` (${item.disposisi_catatan})` : ''}`
                  : `${item.tanggal_surat} • ${item.status_kirim} (${item.penandatangan})`;
                return `
                  <tr class="hover:bg-slate-50/70">
                    <td class="border border-slate-800 px-2.5 py-2 text-center font-medium text-slate-800">${idx + 1}</td>
                    <td class="border border-slate-800 px-3 py-2 font-semibold text-slate-900 whitespace-nowrap">${escapeHtml(nomor)}</td>
                    <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(pihak)}</td>
                    <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(item.perihal)}</td>
                    <td class="border border-slate-800 px-3 py-2 text-slate-700">${escapeHtml(ket)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderLaporanTab() {
    const db = window.AdmisiStore.getDB();
    const masukCount = db.surat_masuk.length;
    const keluarCount = db.surat_keluar.length;
    const selesaiDisposisi = db.surat_masuk.filter((s) => s.disposisi_status === 'Selesai').length;
    const rasio = masukCount > 0 ? Math.round((selesaiDisposisi / masukCount) * 100) : 0;
    const mode = this.laporanMode || 'masuk';

    return `
      <div class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Total Surat Masuk</div>
            <div class="text-2xl font-extrabold text-indigo-600 mt-1">${masukCount}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Total Surat Keluar</div>
            <div class="text-2xl font-extrabold text-emerald-600 mt-1">${keluarCount}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="text-xs font-semibold text-slate-500">Rasio Penyelesaian Disposisi</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${rasio}% <span class="text-xs font-medium text-slate-400">(${selesaiDisposisi}/${masukCount})</span></div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs print:hidden">
          <h3 class="text-sm font-bold text-slate-900 mb-1">Tren Surat Masuk vs Surat Keluar Bulanan</h3>
          <p class="text-xs text-slate-500 mb-4">Volume korespondensi resmi Admisi semester berjalan (Jul - Des 2026)</p>
          <div class="h-64">
            <canvas id="persuratan-monthly-chart"></canvas>
          </div>
        </div>

        <!-- Template Resmi Laporan Surat Masuk / Keluar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 print:hidden">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-bold text-slate-600 mr-1">Pilih Laporan:</span>
              <button onclick="AdmisiModules.persuratan.setLaporanMode('masuk')" class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                mode === 'masuk' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">Surat Masuk Saja</button>
              <button onclick="AdmisiModules.persuratan.setLaporanMode('keluar')" class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                mode === 'keluar' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">Surat Keluar Saja</button>
              <button onclick="AdmisiModules.persuratan.setLaporanMode('semua')" class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                mode === 'semua' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">Keduanya (Masuk &amp; Keluar)</button>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button onclick="AdmisiModules.persuratan.printOfficialReport('${mode}')" class="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1.5"></i>Cetak ${mode === 'masuk' ? 'Surat Masuk' : mode === 'keluar' ? 'Surat Keluar' : 'Semua'}
              </button>
              <button onclick="AdmisiModules.persuratan.exportExcel('${mode}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1.5"></i>Ekspor Excel ${mode === 'masuk' ? 'Surat Masuk' : mode === 'keluar' ? 'Surat Keluar' : 'Semua'}
              </button>
              <button onclick="AdmisiModules.persuratan.exportCSV('${mode}')" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1.5"></i>CSV
              </button>
            </div>
          </div>

          <!-- Filter Periode Tanggal -->
          <div class="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs print:hidden">
            <span class="font-bold text-slate-600"><i class="fa-regular fa-calendar mr-1"></i>Periode Tanggal:</span>
            <input type="date" value="${this.dateFrom}" onchange="AdmisiModules.persuratan.setDateFilter('dateFrom', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            <span class="text-slate-400">s/d</span>
            <input type="date" value="${this.dateTo}" onchange="AdmisiModules.persuratan.setDateFilter('dateTo', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            ${(this.dateFrom || this.dateTo) ? `
              <button onclick="AdmisiModules.persuratan.setDateFilter('dateFrom',''); AdmisiModules.persuratan.setDateFilter('dateTo','');" class="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold cursor-pointer">Reset</button>
            ` : ''}
          </div>

          <div class="space-y-6">
            ${(mode === 'masuk' || mode === 'semua') ? this.buildOfficialTableHtml('masuk') : ''}
            ${(mode === 'keluar' || mode === 'semua') ? this.buildOfficialTableHtml('keluar') : ''}
          </div>
        </div>
      </div>
    `;
  },

  openDisposisiModal(id) {
    const db = window.AdmisiStore.getDB();
    const sm = db.surat_masuk.find((s) => s.id === id);
    if (!sm) return;
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.persuratan.saveDisposisi(event, '${sm.id}')" class="space-y-3">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="font-bold text-indigo-700">${escapeHtml(sm.no_agenda)} &bull; ${escapeHtml(sm.pengirim)}</div>
          <div class="text-slate-700 mt-1">${escapeHtml(sm.perihal)}</div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Teruskan ke PIC / Unit</label>
          <select name="disposisi_pic" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
            ${['Staf Layanan Admisi (Front Office)', 'Tim Promosi & Roadshow', 'Kepala Biro Admisi', 'Tim Keuangan & RKKL'].map((opt) =>
              `<option ${sm.disposisi_pic === opt ? 'selected' : ''}>${opt}</option>`
            ).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Status Disposisi</label>
          <select name="disposisi_status" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
            ${['Belum Disposisi', 'Dalam Proses', 'Selesai'].map((opt) =>
              `<option ${sm.disposisi_status === opt ? 'selected' : ''}>${opt}</option>`
            ).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Instruksi / Catatan Pimpinan</label>
          <textarea name="disposisi_catatan" rows="3" placeholder="Tuliskan instruksi tindak lanjut..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(sm.disposisi_catatan)}</textarea>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Disposisi</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal('Lembar Disposisi Digital', body);
  },

  saveDisposisi(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.updateDisposisi(id, fd.get('disposisi_pic'), fd.get('disposisi_status'), fd.get('disposisi_catatan'));
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Lembar disposisi berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  async submitMasuk(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'persuratan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    payload.berkas_nama = attach.nama;
    payload.berkas_data = attach.data;
    window.AdmisiStore.addSuratMasuk(payload);
    window.AdmisiApp.toast('Surat masuk baru berhasil dicatat.', 'success');
    window.AdmisiApp.refreshAll();
  },

  openEditMasukModal(id) {
    const db = window.AdmisiStore.getDB();
    const sm = db.surat_masuk.find((s) => s.id === id);
    if (!sm) return;
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.persuratan.submitEditMasuk(event, '${sm.id}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Surat Asal</label>
          <input name="no_surat_asal" value="${escapeHtml(sm.no_surat_asal)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Terima</label>
            <input name="tanggal_terima" type="date" value="${escapeHtml(sm.tanggal_terima)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Permohonan Kunjungan Kampus', 'Undangan Edufair', 'Kerja Sama Beasiswa', 'Administrasi Umum'].map((k) =>
                `<option ${sm.kategori === k ? 'selected' : ''}>${k}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Pengirim / Instansi</label>
          <input name="pengirim" value="${escapeHtml(sm.pengirim)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Perihal Surat</label>
          <textarea name="perihal" rows="2" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(sm.perihal)}</textarea>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Ganti / Upload Berkas Surat (Opsional)</label>
          <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700" />
          ${sm.berkas_nama ? `<div class="text-[11px] text-emerald-600 mt-1">Berkas saat ini: ${escapeHtml(sm.berkas_nama)}</div>` : ''}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`Edit Surat Masuk ${sm.no_agenda}`, body);
  },

  async submitEditMasuk(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'persuratan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    if (attach.nama) {
      payload.berkas_nama = attach.nama;
      payload.berkas_data = attach.data;
    }
    const res = window.AdmisiStore.updateSuratMasuk(id, payload);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Surat masuk berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  deleteMasuk(id) {
    if (!confirm('Hapus surat masuk ini?')) return;
    const res = window.AdmisiStore.deleteSuratMasuk(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Surat masuk dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  fillAutoNomorKeluar() {
    const tgl = document.getElementById('sk-tanggal-input')?.value || '2026-12-14';
    const input = document.getElementById('sk-nomor-input');
    if (input) input.value = window.AdmisiStore.getNextSuratKeluarNumber(tgl);
  },

  openEditKeluarModal(id) {
    const db = window.AdmisiStore.getDB();
    const sk = db.surat_keluar.find((s) => s.id === id);
    if (!sk) return;
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.persuratan.submitEditKeluar(event, '${sk.id}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Surat</label>
          <input name="nomor_surat" value="${escapeHtml(sk.nomor_surat)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-indigo-700" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Surat</label>
            <input name="tanggal_surat" type="date" value="${escapeHtml(sk.tanggal_surat)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Kirim</label>
            <select name="status_kirim" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              <option ${sk.status_kirim === 'Menunggu Kirim' ? 'selected' : ''}>Menunggu Kirim</option>
              <option ${sk.status_kirim === 'Terkirim' ? 'selected' : ''}>Terkirim</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Tujuan Surat</label>
          <input name="tujuan" value="${escapeHtml(sk.tujuan)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Perihal</label>
          <input name="perihal" value="${escapeHtml(sk.perihal)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Penandatangan</label>
          <input name="penandatangan" value="${escapeHtml(sk.penandatangan)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Tautkan ke Kegiatan RKKL (Opsional)</label>
          <select name="kegiatan_id" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="">-- Tidak Ditautkan --</option>
            ${db.kegiatan_rab.map((k) => `<option value="${k.id}" ${sk.kegiatan_id === k.id ? 'selected' : ''}>${escapeHtml(k.nama_kegiatan)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Ganti / Upload Berkas Surat (Opsional, maks 400 KB)</label>
          <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700" />
          ${sk.berkas_nama ? `<div class="text-[11px] text-emerald-600 mt-1">Berkas saat ini: ${escapeHtml(sk.berkas_nama)}</div>` : ''}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal('Edit Surat Keluar', body);
  },

  async submitEditKeluar(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'persuratan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    if (attach.nama) {
      payload.berkas_nama = attach.nama;
      payload.berkas_data = attach.data;
    }
    const res = window.AdmisiStore.updateSuratKeluar(id, payload);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Surat keluar berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  deleteKeluar(id) {
    if (!confirm('Hapus surat keluar ini?')) return;
    window.AdmisiStore.deleteSuratKeluar(id);
    window.AdmisiApp.toast('Surat keluar dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  async submitKeluar(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'persuratan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    payload.berkas_nama = attach.nama;
    payload.berkas_data = attach.data;
    window.AdmisiStore.addSuratKeluar(payload);
    window.AdmisiApp.toast('Surat keluar berhasil disimpan.', 'success');
    window.AdmisiApp.refreshAll();
  },

  openAttachmentModal(type, id) {
    const db = window.AdmisiStore.getDB();
    const list = type === 'masuk' ? db.surat_masuk : db.surat_keluar;
    const item = list.find((x) => x.id === id);
    if (!item || !item.berkas_data) return;
    const { escapeHtml } = window.AdmisiUtils;
    const isImg = item.berkas_data.startsWith('data:image/') || /\.(png|jpe?g|gif|webp)(\?|$)/i.test(item.berkas_nama || item.berkas_data);
    const isPdf = item.berkas_data.startsWith('data:application/pdf') || /\.pdf(\?|$)/i.test(item.berkas_nama || item.berkas_data);

    const body = `
      <div class="space-y-3 text-xs">
        <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="font-bold text-slate-800 truncate">${escapeHtml(item.berkas_nama)}</div>
          <a href="${item.berkas_data}" download="${escapeHtml(item.berkas_nama)}" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0">
            <i class="fa-solid fa-download mr-1"></i>Unduh
          </a>
        </div>
        ${isImg ? `<img src="${item.berkas_data}" alt="Lampiran Surat" class="max-h-[60vh] mx-auto rounded-xl border border-slate-200" />` : ''}
        ${isPdf ? `<iframe src="${item.berkas_data}" class="w-full h-[60vh] rounded-xl border border-slate-200"></iframe>` : ''}
        ${!isImg && !isPdf ? `<div class="p-6 text-center text-slate-500 border border-dashed border-slate-200 rounded-xl">Pratinjau langsung tidak tersedia untuk format ini. Silakan klik tombol <strong>Unduh</strong> di atas.</div>` : ''}
      </div>
    `;
    window.AdmisiApp.openModal('Lampiran Berkas Surat', body);
  },

  toggleKirim(id) {
    window.AdmisiStore.toggleStatusSuratKeluar(id);
    window.AdmisiApp.refreshAll();
  },

  printOfficialReport(mode) {
    const content = (mode === 'semua')
      ? `${this.buildOfficialTableHtml('masuk')}<div style="page-break-before: always;"></div>${this.buildOfficialTableHtml('keluar')}`
      : this.buildOfficialTableHtml(mode === 'keluar' ? 'keluar' : 'masuk');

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
        <title>Cetak Laporan Persuratan</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 24px; }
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

  exportCSV(mode = 'semua') {
    const db = window.AdmisiStore.getDB();
    const masukList = this.filterByDate(db.surat_masuk, 'tanggal_terima');
    const keluarList = this.filterByDate(db.surat_keluar, 'tanggal_surat');
    if (mode === 'masuk') {
      const headers = ['NO', 'NOMOR SURAT', 'INSTANSI/PENGIRIM', 'PERIHAL', 'KETERANGAN'];
      const rows = masukList.map((s, i) => [
        i + 1,
        s.no_surat_asal || s.no_agenda,
        s.pengirim,
        s.perihal,
        `${s.tanggal_terima} • ${s.disposisi_status}${s.disposisi_catatan ? ` (${s.disposisi_catatan})` : ''}`
      ]);
      window.AdmisiUtils.exportCSV('Laporan_Surat_Masuk_Admisi.csv', headers, rows);
      window.AdmisiApp.toast('File Laporan_Surat_Masuk_Admisi.csv berhasil diunduh.', 'success');
      return;
    }
    if (mode === 'keluar') {
      const headers = ['NO', 'NOMOR SURAT', 'TUJUAN', 'PERIHAL', 'KETERANGAN'];
      const rows = keluarList.map((s, i) => [
        i + 1,
        s.nomor_surat,
        s.tujuan,
        s.perihal,
        `${s.tanggal_surat} • ${s.status_kirim} (${s.penandatangan})`
      ]);
      window.AdmisiUtils.exportCSV('Laporan_Surat_Keluar_Admisi.csv', headers, rows);
      window.AdmisiApp.toast('File Laporan_Surat_Keluar_Admisi.csv berhasil diunduh.', 'success');
      return;
    }

    const headers = ['Jenis', 'NO', 'NOMOR SURAT', 'INSTANSI/TUJUAN', 'PERIHAL', 'KETERANGAN'];
    const rows = [
      ...masukList.map((s, i) => ['Surat Masuk', i + 1, s.no_surat_asal || s.no_agenda, s.pengirim, s.perihal, `${s.tanggal_terima} • ${s.disposisi_status}`]),
      ...keluarList.map((s, i) => ['Surat Keluar', i + 1, s.nomor_surat, s.tujuan, s.perihal, `${s.tanggal_surat} • ${s.status_kirim}`])
    ];
    window.AdmisiUtils.exportCSV('Agenda_Persuratan_Admisi.csv', headers, rows);
    window.AdmisiApp.toast('File Agenda_Persuratan_Admisi.csv berhasil diunduh.', 'success');
  },

  async exportExcel(mode = 'semua') {
    const db = window.AdmisiStore.getDB();
    const masukList = this.filterByDate(db.surat_masuk, 'tanggal_terima');
    const keluarList = this.filterByDate(db.surat_keluar, 'tanggal_surat');
    if (mode === 'masuk') {
      const headers = ['NO', 'NOMOR SURAT', 'INSTANSI/PENGIRIM', 'PERIHAL', 'KETERANGAN'];
      const rows = masukList.map((s, i) => [
        i + 1, s.no_surat_asal || s.no_agenda, s.pengirim, s.perihal,
        `${s.tanggal_terima} • ${s.disposisi_status}${s.disposisi_catatan ? ` (${s.disposisi_catatan})` : ''}`
      ]);
      await window.AdmisiUtils.exportStyledExcel({
        filename: 'Laporan_Surat_Masuk_Admisi.xlsx',
        sheetName: 'Surat Masuk',
        title: 'LAPORAN SURAT MASUK',
        headers, rows, colWidths: [6, 26, 28, 36, 32]
      });
      window.AdmisiApp.toast('File Laporan_Surat_Masuk_Admisi.xlsx berhasil diunduh.', 'success');
      return;
    }
    if (mode === 'keluar') {
      const headers = ['NO', 'NOMOR SURAT', 'TUJUAN', 'PERIHAL', 'KETERANGAN'];
      const rows = keluarList.map((s, i) => [
        i + 1, s.nomor_surat, s.tujuan, s.perihal,
        `${s.tanggal_surat} • ${s.status_kirim} (${s.penandatangan})`
      ]);
      await window.AdmisiUtils.exportStyledExcel({
        filename: 'Laporan_Surat_Keluar_Admisi.xlsx',
        sheetName: 'Surat Keluar',
        title: 'LAPORAN SURAT KELUAR',
        headers, rows, colWidths: [6, 30, 28, 36, 32]
      });
      window.AdmisiApp.toast('File Laporan_Surat_Keluar_Admisi.xlsx berhasil diunduh.', 'success');
      return;
    }
    const headers = ['Jenis', 'NO', 'NOMOR SURAT', 'INSTANSI/TUJUAN', 'PERIHAL', 'KETERANGAN'];
    const rows = [
      ...masukList.map((s, i) => ['Surat Masuk', i + 1, s.no_surat_asal || s.no_agenda, s.pengirim, s.perihal, `${s.tanggal_terima} • ${s.disposisi_status}`]),
      ...keluarList.map((s, i) => ['Surat Keluar', i + 1, s.nomor_surat, s.tujuan, s.perihal, `${s.tanggal_surat} • ${s.status_kirim}`])
    ];
    await window.AdmisiUtils.exportStyledExcel({
      filename: 'Agenda_Persuratan_Admisi.xlsx',
      sheetName: 'Agenda Persuratan',
      title: 'LAPORAN AGENDA PERSURATAN (SURAT MASUK & KELUAR)',
      headers, rows, colWidths: [14, 6, 28, 28, 34, 28]
    });
    window.AdmisiApp.toast('File Agenda_Persuratan_Admisi.xlsx berhasil diunduh.', 'success');
  }
};
