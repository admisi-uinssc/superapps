window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.konten = {
  activeTab: 'tracker', // 'tracker' | 'dashboard' | 'laporan' | 'panduan'
  filterPlatform: 'Semua',
  filterStatus: 'Semua',
  filterTrackerEditor: 'Semua',
  filterEditor: 'Semua',
  filterLaporanEditor: 'Semua',
  filterLaporanStatus: 'Semua',
  searchQuery: '',

  STAGES: ['Proses Editing', 'Revisi', 'Selesai', 'Siap Tayang', 'Sudah Tayang'],

  PLATFORMS: ['Instagram', 'TikTok', 'YouTube', 'Website', 'WhatsApp Channel'],

  isFinalStage(st) {
    return st === 'Selesai' || st === 'Siap Tayang' || st === 'Sudah Tayang';
  },

  getStatusBadge(st) {
    if (st === 'Sudah Tayang') return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    if (st === 'Siap Tayang') return 'bg-sky-100 text-sky-800 border-sky-200';
    if (st === 'Selesai') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (st === 'Revisi') return 'bg-rose-100 text-rose-800 border-rose-200';
    return 'bg-amber-100 text-amber-800 border-amber-200';
  },

  normalizeStage(st) {
    if (st === 'Sudah Tayang' || st === 'Tayang') return 'Sudah Tayang';
    if (st === 'Siap Tayang') return 'Siap Tayang';
    if (st === 'Selesai' || st === 'Sudah Direvisi' || st === 'Sudah di Revisi') return 'Selesai';
    if (st === 'Revisi') return 'Revisi';
    return 'Proses Editing';
  },

  getNextKodeKonten() {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const yr = new Date().getFullYear();
    const nums = list
      .map((k) => {
        const m = String(k.kode_konten || '').match(/(\d+)$/);
        return m ? parseInt(m[1], 10) : 0;
      })
      .filter((n) => !Number.isNaN(n));
    const next = (nums.length ? Math.max(...nums) : list.length) + 1;
    return `KNT-${yr}-${String(next).padStart(3, '0')}`;
  },

  getDutaEditors() {
    const db = window.AdmisiStore.getDB();
    return (db.duta_kampus || []).map((d) => ({
      id: d.id,
      nim: d.nim || d.id,
      nama: d.nama_lengkap || d.nama || '-',
      gelar: d.gelar || 'Duta Kampus',
      wa: d.no_hp || d.no_wa || ''
    }));
  },

  onEditorSelect(selectEl) {
    const opt = selectEl.options[selectEl.selectedIndex];
    const form = selectEl.closest('form');
    if (!form || !opt) return;
    const nimEl = form.querySelector('[name="editor_id"]');
    const waEl = form.querySelector('[name="editor_wa"]');
    if (nimEl) nimEl.value = opt.getAttribute('data-nim') || '';
    if (waEl) waEl.value = opt.getAttribute('data-wa') || '';
  },

  onStatusChange(selectEl) {
    const form = selectEl.closest('form');
    if (!form) return;
    const val = selectEl.value;
    const revWrap = form.querySelector('[data-revisi-wrap]');
    const revInput = form.querySelector('[name="catatan"]');
    const finalInput = form.querySelector('[name="link_hasil"]');
    const finalBadge = form.querySelector('[data-file-jadi-req]');

    if (revWrap && revInput) {
      if (val === 'Revisi') {
        revWrap.classList.remove('hidden');
        revInput.required = true;
      } else {
        revWrap.classList.add('hidden');
        revInput.required = false;
      }
    }
    if (finalInput) {
      const reqFinal = this.isFinalStage(val);
      finalInput.required = reqFinal;
      if (finalBadge) finalBadge.classList.toggle('hidden', !reqFinal);
    }
  },

  waEditorUrl(phone, kode, judul, status, catatan) {
    const cleaned = String(phone || '').replace(/\D/g, '');
    if (!cleaned) return '';
    const waNum = cleaned.startsWith('0') ? '62' + cleaned.slice(1) : cleaned;
    const msg = `Halo Tim Editor Admisi,\nUpdate tugas konten *${kode || ''} - ${judul || ''}*\nStatus: *${status || ''}*${catatan ? `\nCatatan Revisi: ${catatan}` : ''}\nMohon ditindaklanjuti. Terima kasih.`;
    return `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
  },

  getLatestDriveLink(k) {
    return k.link_hasil || k.link_bank_konten || k.link_naskah || '';
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const list = (db.kalender_konten || []).map((k, idx) => ({
      ...k,
      kode_konten: k.kode_konten || `KNT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
      status_norm: this.normalizeStage(k.status)
    }));

    const total = list.length;
    const cntEditing = list.filter((k) => k.status_norm === 'Proses Editing').length;
    const cntRevisi = list.filter((k) => k.status_norm === 'Revisi').length;
    const cntSelesai = list.filter((k) => k.status_norm === 'Selesai').length;
    const cntSiapTayang = list.filter((k) => k.status_norm === 'Siap Tayang').length;
    const cntSudahTayang = list.filter((k) => k.status_norm === 'Sudah Tayang').length;

    const isSuperAdmin = typeof window.AdmisiStore.isSuperAdmin === 'function'
      ? window.AdmisiStore.isSuperAdmin()
      : window.AdmisiStore.getRoleConfig().canEdit;
    if (!isSuperAdmin && this.activeTab === 'laporan') {
      this.activeTab = 'dashboard';
    }

    const tabs = [
      { id: 'tracker', label: 'Tracker Alur Produksi', icon: 'fa-diagram-project' },
      { id: 'dashboard', label: 'Dashboard Editor & Prioritas', icon: 'fa-gauge-high' },
      ...(isSuperAdmin ? [{ id: 'laporan', label: `Laporan Tayang (${cntSiapTayang + cntSudahTayang})`, icon: 'fa-file-contract' }] : []),
      { id: 'panduan', label: 'Panduan Alur & Rumus', icon: 'fa-folder-tree' }
    ];

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-5">
        <!-- 6 KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Konten</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-amber-200 bg-amber-50/30 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-amber-700">Proses Editing</div>
            <div class="text-2xl font-extrabold text-amber-700 mt-1">${cntEditing}</div>
          </div>
          <div class="bg-white rounded-2xl border border-rose-200 bg-rose-50/30 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-rose-600">Revisi</div>
            <div class="text-2xl font-extrabold text-rose-700 mt-1">${cntRevisi}</div>
          </div>
          <div class="bg-white rounded-2xl border border-emerald-200 bg-emerald-50/30 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-emerald-700">Selesai (Editor)</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${cntSelesai}</div>
          </div>
          <div class="bg-white rounded-2xl border border-sky-200 bg-sky-50/30 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-sky-700">Siap Tayang</div>
            <div class="text-2xl font-extrabold text-sky-700 mt-1">${cntSiapTayang}</div>
          </div>
          <div class="bg-white rounded-2xl border border-indigo-200 bg-indigo-50/30 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-indigo-700">Sudah Tayang</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${cntSudahTayang}</div>
          </div>
        </div>

        <!-- Sub-Tab Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div class="flex flex-wrap gap-2">
            ${tabs.map((t) => `
              <button type="button" onclick="AdmisiModules.konten.activeTab='${t.id}'; AdmisiModules.konten.render();" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                this.activeTab === t.id
                  ? 'bg-[#065232] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }">
                <i class="fa-solid ${t.icon}"></i>
                <span>${t.label}</span>
              </button>
            `).join('')}
          </div>
          ${isSuperAdmin ? `
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.konten.activeTab === 'laporan' ? AdmisiModules.konten.exportLaporanExcel() : AdmisiModules.konten.exportExcel()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel
            </button>
            <button type="button" onclick="AdmisiModules.konten.activeTab === 'laporan' ? AdmisiModules.konten.exportLaporanPDF() : AdmisiModules.konten.exportPDF()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-pdf mr-1"></i>Ekspor PDF
            </button>
            <button type="button" onclick="AdmisiModules.konten.exportCSV()" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV
            </button>
          </div>
          ` : ''}
        </div>

        ${this.activeTab === 'tracker' ? this.renderTrackerTab(list) : ''}
        ${this.activeTab === 'dashboard' ? this.renderDashboardTab(list) : ''}
        ${isSuperAdmin && this.activeTab === 'laporan' ? this.renderLaporanTab(list) : ''}
        ${this.activeTab === 'panduan' ? this.renderPanduanTab() : ''}
      </div>
    `;
  },

  getFilteredTrackerList(rawList) {
    const db = window.AdmisiStore.getDB();
    const list = (rawList || db.kalender_konten || []).map((k, idx) => ({
      ...k,
      kode_konten: k.kode_konten || `KNT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
      status_norm: k.status_norm || this.normalizeStage(k.status)
    }));
    const q = (this.searchQuery || '').toLowerCase();
    return list.filter((k) => {
      const ed = k.editor_nama || k.pic || '';
      const mPlat = this.filterPlatform === 'Semua' || k.platform === this.filterPlatform;
      const mSt = this.filterStatus === 'Semua' || k.status_norm === this.filterStatus;
      const mEd = this.filterTrackerEditor === 'Semua' || ed === this.filterTrackerEditor;
      const mQ = !q || `${k.kode_konten} ${k.judul} ${ed} ${k.reviewer || ''}`.toLowerCase().includes(q);
      return mPlat && mSt && mEd && mQ;
    });
  },

  getLaporanList(rawList) {
    const db = window.AdmisiStore.getDB();
    const list = (rawList || db.kalender_konten || []).map((k, idx) => ({
      ...k,
      kode_konten: k.kode_konten || `KNT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
      status_norm: k.status_norm || this.normalizeStage(k.status)
    }));
    return list.filter((k) => {
      const isTayangReady = k.status_norm === 'Siap Tayang' || k.status_norm === 'Sudah Tayang';
      if (!isTayangReady) return false;
      const ed = k.editor_nama || k.pic || '';
      const mEd = this.filterLaporanEditor === 'Semua' || ed === this.filterLaporanEditor;
      const mSt = this.filterLaporanStatus === 'Semua' || k.status_norm === this.filterLaporanStatus;
      return mEd && mSt;
    });
  },

  renderTrackerTab(list) {
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;
    const editors = this.getDutaEditors();
    const filtered = this.getFilteredTrackerList(list);

    return `
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <!-- Form Input Alur Produksi (Sederhana & Kondisional) -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
          <div class="flex items-center justify-between mb-1">
            <h3 class="text-sm font-bold text-slate-900">Form Input Alur Konten</h3>
            <span class="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold font-mono">${escapeHtml(this.getNextKodeKonten())}</span>
          </div>
          <p class="text-xs text-slate-500 mb-4">Script &rarr; Bank Konten &rarr; Editor &rarr; Reviewer &rarr; Status.</p>
          <form onsubmit="AdmisiModules.konten.submit(event)" class="space-y-3 text-xs">
            <input type="hidden" name="kode_konten" value="${escapeHtml(this.getNextKodeKonten())}" />
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Kode / Judul Konten *</label>
              <input name="judul" required placeholder="Contoh: Promo Pendaftaran Gelombang 1" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Script (Link Google Drive)</label>
              <input name="link_naskah" type="url" placeholder="https://docs.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Bank Konten / File Raw (Link Google Drive)</label>
              <input name="link_bank_konten" type="url" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Editor (Auto-Sync Data Duta Kampus)</label>
              <select name="editor_nama" onchange="AdmisiModules.konten.onEditorSelect(this)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                <option value="">-- Pilih Editor dari Data Duta --</option>
                ${editors.map((d) => `<option value="${escapeHtml(d.nama)}" data-nim="${escapeHtml(d.nim)}" data-wa="${escapeHtml(d.wa)}">${escapeHtml(d.nama)} (${escapeHtml(d.gelar)})</option>`).join('')}
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">ID / NIM Editor</label>
                <input name="editor_id" readonly placeholder="Otomatis" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">No. WA Editor</label>
                <input name="editor_wa" placeholder="Otomatis / 08..." class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Reviewer / PIC</label>
                <input name="reviewer" placeholder="Nama Reviewer" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Platform</label>
                <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  ${this.PLATFORMS.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Status *</label>
                <select name="status" onchange="AdmisiModules.konten.onStatusChange(this)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                  ${this.STAGES.map((st) => `<option value="${escapeHtml(st)}">${escapeHtml(st)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Target Tayang</label>
                <input name="tanggal_tayang" type="date" value="${new Date().toISOString().slice(0, 10)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div data-revisi-wrap class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200">
              <label class="block font-bold text-rose-800 mb-1">Catatan Revisi *</label>
              <textarea name="catatan" rows="2" placeholder="Tuliskan poin perbaikan spesifik (wajib saat Status = Revisi)..." class="w-full px-3 py-2 rounded-xl border border-rose-300 bg-white"></textarea>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
              <i class="fa-solid fa-plus mr-1.5"></i>Simpan Konten
            </button>
          </form>
        </div>

        <!-- Tabel Tracker Alur Produksi -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Tracker Alur Produksi Konten</h3>
              <p class="text-xs text-slate-500">Alur: Proses Editing &rarr; Revisi &rarr; Selesai (Editor) &rarr; Siap Tayang &rarr; Sudah Tayang (Reviewer/Super Admin).</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.konten.searchQuery=this.value; AdmisiModules.konten.render();" placeholder="Cari kode, judul, editor..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-36" />
              <select onchange="AdmisiModules.konten.filterTrackerEditor=this.value; AdmisiModules.konten.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                <option value="Semua" ${this.filterTrackerEditor === 'Semua' ? 'selected' : ''}>Semua Editor</option>
                ${editors.map((d) => `<option value="${escapeHtml(d.nama)}" ${this.filterTrackerEditor === d.nama ? 'selected' : ''}>${escapeHtml(d.nama)}</option>`).join('')}
              </select>
              <select onchange="AdmisiModules.konten.filterStatus=this.value; AdmisiModules.konten.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                <option value="Semua" ${this.filterStatus === 'Semua' ? 'selected' : ''}>Semua Status</option>
                ${this.STAGES.map((st) => `<option value="${escapeHtml(st)}" ${this.filterStatus === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
              </select>
              <select onchange="AdmisiModules.konten.filterPlatform=this.value; AdmisiModules.konten.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                <option value="Semua" ${this.filterPlatform === 'Semua' ? 'selected' : ''}>Semua Platform</option>
                ${this.PLATFORMS.map((p) => `<option value="${escapeHtml(p)}" ${this.filterPlatform === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Kode &amp; Judul Konten</th>
                  <th class="pb-2.5 pr-3">Editor (Duta) &amp; Reviewer</th>
                  <th class="pb-2.5 pr-3">Link Drive</th>
                  <th class="pb-2.5 pr-3">Status</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filtered.length === 0 ? '<tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada data alur produksi konten.</td></tr>' : filtered.map((k) => {
                  const editorName = k.editor_nama || k.pic || '-';
                  const waHref = this.waEditorUrl(k.editor_wa, k.kode_konten, k.judul, k.status_norm, k.catatan);
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="flex items-center gap-1.5">
                          <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">${escapeHtml(k.kode_konten)}</span>
                          <span class="text-[10px] font-bold text-indigo-700">${escapeHtml(k.platform || '-')}</span>
                          <span class="text-[10px] text-slate-400">&bull; ${escapeHtml(k.tanggal_tayang || '-')}</span>
                        </div>
                        <div class="font-bold text-slate-900 mt-0.5">${escapeHtml(k.judul)}</div>
                        ${k.catatan ? `<div class="text-[11px] ${k.status_norm === 'Revisi' ? 'text-rose-600 font-semibold' : 'text-slate-500'} mt-0.5"><i class="fa-solid fa-comment-dots mr-1"></i>${escapeHtml(k.catatan)}</div>` : ''}
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-800">${escapeHtml(editorName)}</div>
                        ${k.editor_id ? `<div class="text-[10px] font-mono text-slate-400">${escapeHtml(k.editor_id)}</div>` : ''}
                        ${k.reviewer ? `<div class="text-[10px] text-slate-500">Reviewer: ${escapeHtml(k.reviewer)}</div>` : ''}
                        ${waHref ? `<a href="${waHref}" target="_blank" class="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:underline mt-0.5"><i class="fa-brands fa-whatsapp"></i>Chat Editor</a>` : ''}
                      </td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        <div class="flex flex-col gap-1 text-[10px] font-bold">
                          ${k.link_naskah ? `<a href="${escapeHtml(k.link_naskah)}" target="_blank" class="text-sky-700 hover:underline"><i class="fa-solid fa-file-lines mr-1"></i>Script</a>` : ''}
                          ${k.link_bank_konten ? `<a href="${escapeHtml(k.link_bank_konten)}" target="_blank" class="text-amber-700 hover:underline"><i class="fa-solid fa-folder-open mr-1"></i>Bank Konten</a>` : ''}
                          ${(k.status_norm === 'Siap Tayang' || k.status_norm === 'Sudah Tayang')
                            ? `${(k.link_hasil || k.link_revisi) ? `<a href="${escapeHtml(k.link_hasil || k.link_revisi)}" target="_blank" class="text-emerald-700 hover:underline"><i class="fa-solid fa-circle-check mr-1"></i>File Jadi</a>` : ''}`
                            : `${k.link_revisi ? `<a href="${escapeHtml(k.link_revisi)}" target="_blank" class="text-violet-700 hover:underline"><i class="fa-solid fa-code-branch mr-1"></i>Link Revisi</a>` : ''}${k.link_hasil && k.link_hasil !== k.link_revisi ? `<a href="${escapeHtml(k.link_hasil)}" target="_blank" class="text-emerald-700 hover:underline"><i class="fa-solid fa-circle-check mr-1"></i>File Jadi</a>` : (k.link_hasil && !k.link_revisi ? `<a href="${escapeHtml(k.link_hasil)}" target="_blank" class="text-emerald-700 hover:underline"><i class="fa-solid fa-circle-check mr-1"></i>File Jadi</a>` : '')}`
                          }
                          ${!k.link_naskah && !k.link_bank_konten && !k.link_hasil && !k.link_revisi ? '<span class="text-slate-300 font-normal">-</span>' : ''}
                        </div>
                      </td>
                      <td class="py-3 pr-3">
                        <select onchange="AdmisiModules.konten.quickChangeStatus('${k.id}', this.value)" class="px-2 py-1 rounded-full border text-[10px] font-bold cursor-pointer ${this.getStatusBadge(k.status_norm)}">
                          ${this.STAGES.map((st) => {
                            const disabled = !roleCfg.canEdit && (st === 'Siap Tayang' || st === 'Sudah Tayang');
                            return `<option value="${escapeHtml(st)}" ${k.status_norm === st ? 'selected' : ''} ${disabled ? 'disabled' : ''}>${escapeHtml(st)}</option>`;
                          }).join('')}
                        </select>
                      </td>
                      <td class="py-3 text-right whitespace-nowrap">
                        ${!roleCfg.canEdit && (k.status_norm === 'Revisi' || k.status_norm === 'Proses Editing') ? `<button type="button" onclick="AdmisiModules.konten.openRevisionLinkModal('${k.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold mr-1 cursor-pointer" title="Upload Link Revisi &amp; Kirim ke Reviewer"><i class="fa-solid fa-paper-plane mr-1"></i>Kirim Link Revisi</button>` : ''}
                        ${roleCfg.canEdit && (k.status_norm === 'Revisi' || k.status_norm === 'Proses Editing' || k.status_norm === 'Selesai') ? `<button type="button" onclick="AdmisiModules.konten.openSendToEditorModal('${k.id}')" class="px-2.5 py-1 rounded-lg ${k.status_norm === 'Revisi' ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'} text-[10px] font-bold mr-1 cursor-pointer" title="Kirim Catatan Revisi ke Editor"><i class="fa-solid fa-paper-plane mr-1"></i>Kirim ke Editor</button>` : ''}
                        ${roleCfg.canEdit && k.status_norm === 'Selesai' ? `<button type="button" onclick="AdmisiModules.konten.quickChangeStatus('${k.id}', 'Siap Tayang')" class="px-2 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-bold mr-1 cursor-pointer" title="Reviewer: ACC Siap Tayang"><i class="fa-solid fa-check-double mr-1"></i>Siap Tayang</button>` : ''}
                        ${roleCfg.canEdit && k.status_norm === 'Siap Tayang' ? `<button type="button" onclick="AdmisiModules.konten.quickChangeStatus('${k.id}', 'Sudah Tayang')" class="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold mr-1 cursor-pointer" title="Reviewer: Tandai Sudah Tayang"><i class="fa-solid fa-bullhorn mr-1"></i>Sudah Tayang</button>` : ''}
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.konten.openModal('${k.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.konten.remove('${k.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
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

  renderDashboardTab(list) {
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;
    const editors = this.getDutaEditors();

    const workload = editors.map((d) => {
      const tasks = list.filter((k) => {
        const nm = String(k.editor_nama || k.pic || '').trim().toLowerCase();
        return (k.editor_id && String(k.editor_id) === String(d.nim)) || (nm && nm === d.nama.trim().toLowerCase());
      });
      const editing = tasks.filter((t) => t.status_norm === 'Proses Editing').length;
      const revisi = tasks.filter((t) => t.status_norm === 'Revisi').length;
      const selesai = tasks.filter((t) => t.status_norm === 'Selesai').length;
      const siapTayang = tasks.filter((t) => t.status_norm === 'Siap Tayang').length;
      const sudahTayang = tasks.filter((t) => t.status_norm === 'Sudah Tayang').length;
      return { ...d, editing, revisi, selesai, siapTayang, sudahTayang, total: tasks.length };
    });

    const stageOrder = { 'Revisi': 0, 'Proses Editing': 1, 'Selesai': 2, 'Siap Tayang': 3 };
    const priorityList = [...list]
      .filter((k) => k.status_norm !== 'Sudah Tayang')
      .filter((k) => this.filterEditor === 'Semua' || (k.editor_nama || k.pic) === this.filterEditor)
      .sort((a, b) => {
        const oa = stageOrder[a.status_norm] ?? 9;
        const ob = stageOrder[b.status_norm] ?? 9;
        if (oa !== ob) return oa - ob;
        return String(a.tanggal_tayang || '9999').localeCompare(String(b.tanggal_tayang || '9999'));
      });

    return `
      <div class="space-y-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Beban Kerja Editor (Auto-Sync Data Duta Kampus)</h3>
            <p class="text-xs text-slate-500">Rekap konten berstatus Proses Editing, Revisi, dan Selesai per Duta Kampus.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <th class="p-2.5">ID / NIM Duta</th>
                  <th class="p-2.5">Nama Editor</th>
                  <th class="p-2.5">Peran / Gelar</th>
                  <th class="p-2.5 text-center">Proses Editing</th>
                  <th class="p-2.5 text-center">Revisi</th>
                  <th class="p-2.5 text-center">Selesai</th>
                  <th class="p-2.5 text-center">Siap Tayang</th>
                  <th class="p-2.5 text-center">Sudah Tayang</th>
                  <th class="p-2.5 text-center">Total Tugas</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${workload.length === 0 ? '<tr><td colspan="9" class="py-6 text-center text-slate-400">Belum ada data Duta Kampus.</td></tr>' : workload.map((w) => `
                  <tr class="hover:bg-slate-50">
                    <td class="p-2.5 font-mono text-indigo-700 font-bold">${escapeHtml(w.nim)}</td>
                    <td class="p-2.5 font-bold text-slate-900">${escapeHtml(w.nama)}</td>
                    <td class="p-2.5 text-slate-600">${escapeHtml(w.gelar)}</td>
                    <td class="p-2.5 text-center font-bold text-amber-700">${w.editing}</td>
                    <td class="p-2.5 text-center font-bold ${w.revisi > 0 ? 'text-rose-600' : 'text-slate-400'}">${w.revisi}</td>
                    <td class="p-2.5 text-center font-bold text-emerald-700">${w.selesai}</td>
                    <td class="p-2.5 text-center font-bold text-sky-700">${w.siapTayang}</td>
                    <td class="p-2.5 text-center font-bold text-indigo-700">${w.sudahTayang}</td>
                    <td class="p-2.5 text-center font-extrabold text-slate-900">${w.total}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Daftar Tugas Editor &amp; Kirim Link Revisi ke Reviewer</h3>
              <p class="text-xs text-slate-500">Editor dapat langsung klik <strong>Kirim ke Reviewer</strong> untuk mengunggah link Google Drive hasil revisi tanpa mengisi ulang form.</p>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <label class="font-semibold text-slate-600">Filter Editor:</label>
              <select onchange="AdmisiModules.konten.filterEditor=this.value; AdmisiModules.konten.render();" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold">
                <option value="Semua" ${this.filterEditor === 'Semua' ? 'selected' : ''}>Semua Editor</option>
                ${editors.map((d) => `<option value="${escapeHtml(d.nama)}" ${this.filterEditor === d.nama ? 'selected' : ''}>${escapeHtml(d.nama)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <th class="p-2.5">Kode</th>
                  <th class="p-2.5">Judul Konten</th>
                  <th class="p-2.5">Status</th>
                  <th class="p-2.5">Editor</th>
                  <th class="p-2.5">Reviewer</th>
                  <th class="p-2.5">Link Drive Terbaru</th>
                  <th class="p-2.5">Catatan Revisi</th>
                  <th class="p-2.5 text-right">Kirim ke Reviewer</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${priorityList.length === 0 ? '<tr><td colspan="8" class="py-8 text-center text-slate-400">Tidak ada tugas editing atau revisi yang aktif.</td></tr>' : priorityList.map((k) => {
                  const link = this.getLatestDriveLink(k);
                  const waHref = this.waEditorUrl(k.editor_wa, k.kode_konten, k.judul, k.status_norm, k.catatan);
                  return `
                    <tr class="hover:bg-slate-50">
                      <td class="p-2.5 font-mono font-bold text-indigo-700">${escapeHtml(k.kode_konten)}</td>
                      <td class="p-2.5 font-bold text-slate-900">${escapeHtml(k.judul)}</td>
                      <td class="p-2.5"><span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${this.getStatusBadge(k.status_norm)}">${escapeHtml(k.status_norm)}</span></td>
                      <td class="p-2.5">
                        <div class="font-semibold">${escapeHtml(k.editor_nama || k.pic || '-')}</div>
                        ${waHref ? `<a href="${waHref}" target="_blank" class="text-[10px] text-emerald-700 font-bold hover:underline"><i class="fa-brands fa-whatsapp mr-1"></i>${escapeHtml(k.editor_wa)}</a>` : ''}
                      </td>
                      <td class="p-2.5 font-semibold text-slate-700">${escapeHtml(k.reviewer || '-')}</td>
                      <td class="p-2.5">${link ? `<a href="${escapeHtml(link)}" target="_blank" class="text-indigo-600 font-bold hover:underline">Buka Tautan</a>` : '-'}</td>
                      <td class="p-2.5">
                        ${k.catatan ? `<div class="text-rose-600 font-medium">${escapeHtml(k.catatan)}</div>` : '<span class="text-slate-400">—</span>'}
                        ${k.catatan_editor ? `<div class="text-[10px] text-emerald-700 mt-0.5"><i class="fa-solid fa-reply mr-1"></i>Editor: ${escapeHtml(k.catatan_editor)}</div>` : ''}
                      </td>
                      <td class="p-2.5 text-right whitespace-nowrap">
                        ${k.status_norm === 'Selesai' || k.status_norm === 'Siap Tayang' ? `
                          ${roleCfg.canEdit && k.status_norm === 'Selesai' ? `<button type="button" onclick="AdmisiModules.konten.quickChangeStatus('${k.id}', 'Siap Tayang')" class="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-bold cursor-pointer"><i class="fa-solid fa-check-double mr-1"></i>ACC Siap Tayang</button>` : ''}
                          ${roleCfg.canEdit && k.status_norm === 'Siap Tayang' ? `<button type="button" onclick="AdmisiModules.konten.quickChangeStatus('${k.id}', 'Sudah Tayang')" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"><i class="fa-solid fa-bullhorn mr-1"></i>Tandai Sudah Tayang</button>` : ''}
                          ${!roleCfg.canEdit ? `<span class="text-[10px] font-semibold text-emerald-700">Selesai (Menunggu Reviewer)</span>` : ''}
                        ` : `
                          <button type="button" onclick="AdmisiModules.konten.openRevisionLinkModal('${k.id}')" class="px-2.5 py-1.5 rounded-lg ${k.status_norm === 'Revisi' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'} text-[10px] font-bold cursor-pointer">
                            <i class="fa-solid fa-paper-plane mr-1"></i>${k.status_norm === 'Revisi' ? 'Kirim Revisi' : 'Upload Link Jadi'}
                          </button>
                        `}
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

  renderLaporanTab(list) {
    const { escapeHtml } = window.AdmisiUtils;
    const editors = this.getDutaEditors();
    const rows = this.getLaporanList(list);

    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Laporan Konten Siap &amp; Sudah Tayang</h3>
            <p class="text-xs text-slate-500">Konten yang berstatus <strong>Siap Tayang</strong> atau <strong>Sudah Tayang</strong> otomatis masuk ke laporan ini lengkap dengan link File Jadi &amp; Platform.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <select onchange="AdmisiModules.konten.filterLaporanEditor=this.value; AdmisiModules.konten.render();" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold">
              <option value="Semua" ${this.filterLaporanEditor === 'Semua' ? 'selected' : ''}>Semua Editor</option>
              ${editors.map((d) => `<option value="${escapeHtml(d.nama)}" ${this.filterLaporanEditor === d.nama ? 'selected' : ''}>${escapeHtml(d.nama)}</option>`).join('')}
            </select>
            <select onchange="AdmisiModules.konten.filterLaporanStatus=this.value; AdmisiModules.konten.render();" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold">
              <option value="Semua" ${this.filterLaporanStatus === 'Semua' ? 'selected' : ''}>Siap &amp; Sudah Tayang</option>
              <option value="Siap Tayang" ${this.filterLaporanStatus === 'Siap Tayang' ? 'selected' : ''}>Siap Tayang saja</option>
              <option value="Sudah Tayang" ${this.filterLaporanStatus === 'Sudah Tayang' ? 'selected' : ''}>Sudah Tayang saja</option>
            </select>
            <button type="button" onclick="AdmisiModules.konten.exportLaporanExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel Laporan
            </button>
            <button type="button" onclick="AdmisiModules.konten.exportLaporanPDF()" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer">
              <i class="fa-solid fa-file-pdf mr-1"></i>Ekspor PDF Laporan
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <th class="p-2.5 w-12 text-center">No</th>
                <th class="p-2.5">Judul Konten</th>
                <th class="p-2.5">Platform</th>
                <th class="p-2.5">Link Drive (File Jadi)</th>
                <th class="p-2.5">Keterangan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.length === 0 ? '<tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada konten berstatus Siap Tayang atau Sudah Tayang.</td></tr>' : rows.map((k, idx) => {
                const fileJadi = k.link_hasil || k.link_revisi || '';
                return `
                  <tr class="hover:bg-slate-50">
                    <td class="p-2.5 text-center font-bold text-slate-500">${idx + 1}</td>
                    <td class="p-2.5">
                      <div class="font-bold text-slate-900">${escapeHtml(k.judul || '-')}</div>
                      <div class="text-[10px] text-slate-400 font-mono">${escapeHtml(k.kode_konten || '')} &bull; Editor: ${escapeHtml(k.editor_nama || k.pic || '-')}</div>
                    </td>
                    <td class="p-2.5 font-semibold text-indigo-700">${escapeHtml(k.platform || '-')}</td>
                    <td class="p-2.5">
                      ${fileJadi ? `<a href="${escapeHtml(fileJadi)}" target="_blank" class="text-emerald-700 font-bold hover:underline break-all"><i class="fa-solid fa-circle-check mr-1"></i>${escapeHtml(fileJadi)}</a>` : '-'}
                    </td>
                    <td class="p-2.5">
                      <span class="px-2.5 py-1 rounded-full border text-[10px] font-bold ${this.getStatusBadge(k.status_norm)}">${escapeHtml(k.status_norm)}</span>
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

  renderPanduanTab() {
    return `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h3 class="text-sm font-bold text-slate-900">1. Alur Produksi Konten (7 Tahap Sederhana)</h3>
          <ol class="space-y-2 list-decimal pl-4 text-slate-700 leading-relaxed">
            <li><strong>Script:</strong> Tim menyusun naskah (Google Docs/PDF) di Google Drive.</li>
            <li><strong>Bank Konten (File Raw):</strong> Semua bahan mentah (video, foto, VO, aset grafis) diunggah ke satu folder Google Drive.</li>
            <li><strong>Editor:</strong> Pilih duta yang bertugas dari daftar yang terhubung otomatis ke <em>Data Duta Kampus</em>.</li>
            <li><strong>Reviewer:</strong> Tentukan pemeriksa/PIC admisi untuk cek kesesuaian hasil edit dengan script.</li>
            <li><strong>Status:</strong> Pilih <code class="bg-amber-50 px-1 rounded text-amber-800">Proses Editing</code> &bull; <code class="bg-rose-50 px-1 rounded text-rose-700">Revisi</code> &bull; <code class="bg-emerald-50 px-1 rounded text-emerald-700">Selesai</code>.</li>
            <li><strong>Catatan Revisi (Kondisional):</strong> Muncul &amp; wajib diisi <strong>hanya jika</strong> Status = <code>Revisi</code>.</li>
            <li><strong>File Jadi:</strong> Link Google Drive file akhir siap tayang (wajib jika Status = <code>Selesai</code>).</li>
          </ol>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900 mb-2">2. Logika Kondisional Form</h3>
            <pre class="p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto">IF Status == "Revisi"
  -> Tampilkan &amp; wajibkan field [Catatan Revisi]

IF Status == "Selesai"
  -> Wajibkan field [File Jadi (Link Drive)]

FIELD [Editor]
  -> Tarik otomatis Nama, ID/NIM, &amp; No. WA dari Data Duta</pre>
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-900 mb-1.5">3. Rumus Google Sheets (Opsional)</h3>
            <div class="space-y-1.5 text-[11px] text-slate-600">
              <div><strong>ID Editor:</strong> <code class="bg-slate-100 px-1.5 py-0.5 rounded block mt-0.5 font-mono">=IF(D2="","",IFERROR(INDEX(Data_Duta!$A$2:$A, MATCH(D2, Data_Duta!$B$2:$B, 0)), "Tidak ditemukan"))</code></div>
              <div><strong>No. WA Editor:</strong> <code class="bg-slate-100 px-1.5 py-0.5 rounded block mt-0.5 font-mono">=IF(D2="","",IFERROR(INDEX(Data_Duta!$E$2:$E, MATCH(D2, Data_Duta!$B$2:$B, 0)), "-"))</code></div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  quickChangeStatus(id, newStatus) {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const cur = list.find((r) => r.id === id);
    if (!cur) return;
    const roleCfg = window.AdmisiStore.getRoleConfig();
    if (!roleCfg.canEdit) {
      if (newStatus === 'Selesai') {
        this.openRevisionLinkModal(id);
        return;
      }
      window.AdmisiApp.toast('Editor hanya dapat mengirim link revisi & mengubah status menjadi Selesai melalui tombol Kirim Link Revisi.', 'warning');
      this.render();
      return;
    }
    if (newStatus === 'Revisi' && !String(cur.catatan || '').trim()) {
      this.openSendToEditorModal(id);
      window.AdmisiApp.toast('Status Revisi wajib mengisi Catatan Revisi untuk Editor.', 'warning');
      return;
    }
    const finalLink = String(cur.link_hasil || cur.link_revisi || '').trim();
    if (this.isFinalStage(newStatus) && !finalLink) {
      this.openRevisionLinkModal(id);
      window.AdmisiApp.toast(`Status ${newStatus} wajib memiliki Link File Jadi (Google Drive).`, 'warning');
      return;
    }
    const updatePayload = { id, status: newStatus };
    if (newStatus === 'Siap Tayang' || newStatus === 'Sudah Tayang') {
      updatePayload.link_hasil = finalLink;
      updatePayload.link_revisi = '';
    }
    const res = window.AdmisiStore.upsertCollectionItem('kalender_konten', 'ktn', updatePayload, 'konten');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      this.render();
      return;
    }
    if (this.isFinalStage(newStatus)) {
      this.archiveFinishedContent(cur);
    }
    window.AdmisiApp.toast(`Status "${cur.judul}" diubah menjadi ${newStatus}.`, 'success');
    this.render();
  },

  openSendToEditorModal(id) {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const cur = list.find((r) => r.id === id);
    if (!cur) return;
    const { escapeHtml } = window.AdmisiUtils;
    const curStatus = this.normalizeStage(cur.status || 'Proses Editing');
    const editorName = cur.editor_nama || cur.pic || 'Editor';

    window.AdmisiApp.openModal(
      `Kirim Catatan Revisi ke Editor — ${cur.kode_konten || ''}`,
      `
      <form onsubmit="AdmisiModules.konten.submitSendToEditor(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id)}" />
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono font-bold text-indigo-700">${escapeHtml(cur.kode_konten || '-')}</span>
            <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${this.getStatusBadge(curStatus)}">${escapeHtml(curStatus)}</span>
          </div>
          <div class="font-bold text-slate-900 text-sm">${escapeHtml(cur.judul || '-')}</div>
          <div class="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-slate-500">
            <span>Editor Tujuan: <strong class="text-rose-700">${escapeHtml(editorName)}</strong>${cur.editor_wa ? ` (${escapeHtml(cur.editor_wa)})` : ''}</span>
            <span>Reviewer / PIC: <strong class="text-slate-700">${escapeHtml(cur.reviewer || '-')}</strong></span>
          </div>
        </div>
        ${cur.link_hasil ? `
          <div class="text-[11px] text-slate-600">
            Link Drive terakhir dari Editor: <a href="${escapeHtml(cur.link_hasil)}" target="_blank" class="text-indigo-600 font-bold hover:underline">Buka File Drive</a>
          </div>
        ` : ''}
        <div>
          <label class="block font-bold text-rose-800 mb-1">Catatan Revisi untuk Editor *</label>
          <textarea name="catatan" rows="3" required autofocus placeholder="Contoh: Naikin level audionya, tambahkan judul yang menarik..." class="w-full px-3 py-2.5 rounded-xl border border-rose-300 bg-rose-50/30 focus:ring-2 focus:ring-rose-500/20">${escapeHtml(cur.catatan || '')}</textarea>
        </div>
        <div class="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" name="action_mode" value="save" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"><i class="fa-solid fa-paper-plane mr-1"></i>Kirim ke Editor</button>
          ${cur.editor_wa ? `<button type="submit" name="action_mode" value="wa" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"><i class="fa-brands fa-whatsapp mr-1"></i>Simpan &amp; Chat WA Editor</button>` : ''}
        </div>
      </form>
      `
    );
  },

  submitSendToEditor(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target).entries());
    const id = form.id;
    const catatan = String(form.catatan || '').trim();
    if (!catatan) {
      window.AdmisiApp.toast('Catatan Revisi untuk Editor wajib diisi.', 'error');
      return;
    }
    const res = window.AdmisiStore.upsertCollectionItem('kalender_konten', 'ktn', {
      id,
      status: 'Revisi',
      catatan
    }, 'konten');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    const cur = res.data;
    const submitter = e.submitter ? e.submitter.value : 'save';
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Catatan revisi "${cur.judul}" dikirim ke ${cur.editor_nama || cur.pic || 'Editor'}.`, 'success');
    if (submitter === 'wa' && cur.editor_wa) {
      const waUrl = this.waEditorUrl(cur.editor_wa, cur.kode_konten, cur.judul, 'Revisi', catatan);
      if (waUrl) window.open(waUrl, '_blank');
    }
    this.render();
  },

  openRevisionLinkModal(id) {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const cur = list.find((r) => r.id === id);
    if (!cur) return;
    const { escapeHtml } = window.AdmisiUtils;
    const curStatus = this.normalizeStage(cur.status || 'Proses Editing');
    const isRevisi = curStatus === 'Revisi';

    window.AdmisiApp.openModal(
      `Kirim Link Revisi ke Reviewer — ${cur.kode_konten || ''}`,
      `
      <form onsubmit="AdmisiModules.konten.submitRevisionLink(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id)}" />
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono font-bold text-indigo-700">${escapeHtml(cur.kode_konten || '-')}</span>
            <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${this.getStatusBadge(curStatus)}">${escapeHtml(curStatus)}</span>
          </div>
          <div class="font-bold text-slate-900 text-sm">${escapeHtml(cur.judul || '-')}</div>
          <div class="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-slate-500">
            <span>Editor: <strong class="text-slate-700">${escapeHtml(cur.editor_nama || cur.pic || '-')}</strong></span>
            <span>Reviewer / PIC: <strong class="text-indigo-700">${escapeHtml(cur.reviewer || 'Reviewer Admisi')}</strong></span>
          </div>
        </div>
        ${cur.catatan ? `
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200">
            <div class="font-bold text-rose-800 mb-0.5"><i class="fa-solid fa-comment-dots mr-1"></i>Catatan Revisi dari Reviewer:</div>
            <div class="text-rose-700">${escapeHtml(cur.catatan)}</div>
          </div>
        ` : ''}
        <div>
          <label class="block font-bold text-slate-800 mb-1">Link Google Drive Hasil Revisi / File Jadi *</label>
          <input name="link_hasil" type="url" required autofocus onfocus="this.select()" value="${escapeHtml(cur.link_hasil || '')}" placeholder="https://drive.google.com/..." class="w-full px-3 py-2.5 rounded-xl border border-emerald-300 focus:ring-2 focus:ring-emerald-500/20" />
          ${cur.link_hasil ? `<div class="text-[10px] text-slate-400 mt-1">Link sebelumnya otomatis terpilih — cukup tempel (Ctrl+V) link revisi baru untuk menggantinya.</div>` : ''}
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Catatan Editor untuk Reviewer (Opsional)</label>
          <input name="catatan_editor" value="${escapeHtml(cur.catatan_editor || '')}" placeholder="Contoh: Sudah diperbaiki bagian audio & subtitle" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Status Setelah Dikirim</label>
          <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
            <option value="Selesai" selected>Selesai (Kirim Link Revisi ke Reviewer / Super Admin)</option>
            <option value="Proses Editing">Proses Editing</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"><i class="fa-solid fa-paper-plane mr-1"></i>Kirim ke Reviewer</button>
        </div>
      </form>
      `
    );
  },

  submitRevisionLink(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target).entries());
    const id = form.id;
    const linkHasil = String(form.link_hasil || '').trim();
    const newStatus = form.status || 'Selesai';
    const catatanEditor = String(form.catatan_editor || '').trim();
    const res = window.AdmisiStore.submitKontenRevisionLink(id, {
      link_hasil: linkHasil,
      status: newStatus,
      catatan_editor: catatanEditor
    });
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }

    if (newStatus === 'Selesai') {
      this.archiveFinishedContent(res.data);
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Link revisi "${res.data.judul}" dikirim ke ${res.data.reviewer || 'Reviewer'} (${newStatus}).`, 'success');
    this.render();
  },

  archiveFinishedContent(data) {
    if (!data || !data.link_hasil || !/^https?:\/\//i.test(String(data.link_hasil).trim())) return;
    const db = window.AdmisiStore.getDB();
    const targetUrl = String(data.link_hasil).trim();
    const exists = (db.rekap_link_promosi || []).some((l) => (l.url || '').trim() === targetUrl);
    if (!exists && typeof window.AdmisiStore.addLinkPromosi === 'function') {
      window.AdmisiStore.addLinkPromosi({
        tanggal: data.tanggal_tayang || new Date().toISOString().slice(0, 10),
        judul: data.judul || 'Konten Promosi',
        platform: data.platform || 'Instagram',
        url: targetUrl,
        pic: data.editor_nama || data.pic || 'Tim Konten',
        kategori: 'Konten Medsos'
      });
      window.AdmisiApp.toast('Konten Selesai & File Jadi otomatis diarsipkan ke Rekap Link Promosi!', 'success');
    }
  },

  openModal(id = '') {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const cur = id ? list.find((r) => r.id === id) || {} : {};
    const editors = this.getDutaEditors();
    const { escapeHtml } = window.AdmisiUtils;
    const curStatus = this.normalizeStage(cur.status || 'Proses Editing');

    window.AdmisiApp.openModal(
      id ? `Edit Konten — ${cur.kode_konten || ''}` : 'Tambah Konten Alur Produksi',
      `
      <form onsubmit="AdmisiModules.konten.submit(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id || '')}" />
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kode Konten</label>
            <input name="kode_konten" value="${escapeHtml(cur.kode_konten || this.getNextKodeKonten())}" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-700 mb-1">Judul Konten *</label>
            <input name="judul" required value="${escapeHtml(cur.judul || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Script (Link Google Drive)</label>
            <input name="link_naskah" type="url" value="${escapeHtml(cur.link_naskah || '')}" placeholder="https://docs.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Bank Konten / File Raw (Link Drive)</label>
            <input name="link_bank_konten" type="url" value="${escapeHtml(cur.link_bank_konten || '')}" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Editor (Data Duta)</label>
            <select name="editor_nama" onchange="AdmisiModules.konten.onEditorSelect(this)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              <option value="">-- Pilih Editor --</option>
              ${editors.map((d) => `<option value="${escapeHtml(d.nama)}" data-nim="${escapeHtml(d.nim)}" data-wa="${escapeHtml(d.wa)}" ${(cur.editor_nama || cur.pic) === d.nama ? 'selected' : ''}>${escapeHtml(d.nama)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">ID / NIM Editor</label>
            <input name="editor_id" value="${escapeHtml(cur.editor_id || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono bg-slate-50" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">No. WA Editor</label>
            <input name="editor_wa" value="${escapeHtml(cur.editor_wa || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Reviewer / PIC</label>
            <input name="reviewer" value="${escapeHtml(cur.reviewer || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Platform</label>
            <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${this.PLATFORMS.map((p) => `<option value="${escapeHtml(p)}" ${cur.platform === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status *</label>
            <select name="status" onchange="AdmisiModules.konten.onStatusChange(this)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
              ${this.STAGES.map((st) => `<option value="${escapeHtml(st)}" ${curStatus === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div data-revisi-wrap class="${curStatus === 'Revisi' ? '' : 'hidden '}p-3 rounded-xl bg-rose-50 border border-rose-200">
          <label class="block font-bold text-rose-800 mb-1">Catatan Revisi *</label>
          <textarea name="catatan" rows="2" ${curStatus === 'Revisi' ? 'required' : ''} class="w-full px-3 py-2 rounded-xl border border-rose-300 bg-white">${escapeHtml(cur.catatan || '')}</textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${id ? `
          <div>
            <label class="block font-semibold text-slate-700 mb-1">File Jadi (Link Google Drive) <span data-file-jadi-req class="${this.isFinalStage(curStatus) ? '' : 'hidden '}text-rose-600 font-bold">* Wajib</span></label>
            <input name="link_hasil" type="url" ${this.isFinalStage(curStatus) ? 'required' : ''} value="${escapeHtml(cur.link_hasil || '')}" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          ` : ''}
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Target Tayang</label>
            <input name="tanggal_tayang" type="date" value="${escapeHtml(cur.tanggal_tayang || new Date().toISOString().slice(0, 10))}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-[#00873E] text-white font-bold cursor-pointer">Simpan</button>
        </div>
      </form>
      `
    );
  },

  submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    if (data.status === 'Revisi' && !String(data.catatan || '').trim()) {
      window.AdmisiApp.toast('Catatan Revisi wajib diisi jika Status = Revisi.', 'error');
      return;
    }
    const hasLinkHasilField = Boolean(e.target.querySelector('[name="link_hasil"]'));
    if (hasLinkHasilField && this.isFinalStage(data.status) && !String(data.link_hasil || '').trim()) {
      window.AdmisiApp.toast(`Link File Jadi (Google Drive) wajib diisi jika Status = ${data.status}.`, 'error');
      return;
    }
    data.pic = data.editor_nama || data.pic || '';
    if (!data.kode_konten) data.kode_konten = this.getNextKodeKonten();
    const res = window.AdmisiStore.upsertCollectionItem('kalender_konten', 'ktn', data, 'konten');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    if (this.isFinalStage(data.status)) {
      this.archiveFinishedContent(data);
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data Alur Produksi disimpan!', 'success');
    this.render();
  },

  remove(id) {
    if (!confirm('Hapus item alur produksi konten ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('kalender_konten', id, 'konten');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Item alur produksi dihapus.', 'success');
    this.render();
  },

  exportCSV() {
    const list = this.getFilteredTrackerList();
    const headers = ['Kode Konten', 'Judul Konten', 'Platform', 'Script (Link Drive)', 'Bank Konten (Link Drive)', 'Editor', 'ID Editor', 'No. WA Editor', 'Reviewer', 'Status', 'Catatan Revisi', 'File Jadi (Link Drive)', 'Target Tayang'];
    const rows = list.map((k, idx) => [
      k.kode_konten || `KNT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
      k.judul || '',
      k.platform || '',
      k.link_naskah || '',
      k.link_bank_konten || '',
      k.editor_nama || k.pic || '',
      k.editor_id || '',
      k.editor_wa || '',
      k.reviewer || '',
      this.normalizeStage(k.status),
      k.catatan || '',
      k.link_hasil || '',
      k.tanggal_tayang || ''
    ]);
    const suffix = this.filterTrackerEditor !== 'Semua' ? `_${this.filterTrackerEditor.replace(/\s+/g, '_')}` : '';
    window.AdmisiUtils.exportCSV(`Alur_Produksi_Konten${suffix}.csv`, headers, rows);
    window.AdmisiApp.toast(`File Alur_Produksi_Konten${suffix}.csv berhasil diunduh.`, 'success');
  },

  async exportExcel() {
    const list = this.getFilteredTrackerList();
    const headers = ['NO', 'KODE KONTEN', 'JUDUL KONTEN', 'PLATFORM', 'SCRIPT (LINK DRIVE)', 'BANK KONTEN (LINK DRIVE)', 'EDITOR', 'ID / NIM EDITOR', 'NO. WA EDITOR', 'REVIEWER', 'STATUS', 'CATATAN REVISI', 'FILE JADI (LINK DRIVE)', 'TARGET TAYANG'];
    const rows = list.map((k, idx) => [
      idx + 1,
      k.kode_konten || `KNT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
      k.judul || '',
      k.platform || '',
      k.link_naskah || '',
      k.link_bank_konten || '',
      k.editor_nama || k.pic || '',
      k.editor_id || '',
      k.editor_wa || '',
      k.reviewer || '',
      this.normalizeStage(k.status),
      k.catatan || '',
      k.link_hasil || k.link_revisi || '',
      k.tanggal_tayang || ''
    ]);
    const suffix = this.filterTrackerEditor !== 'Semua' ? `_${this.filterTrackerEditor.replace(/\s+/g, '_')}` : '';
    const editorLabel = this.filterTrackerEditor === 'Semua' ? 'Semua Editor' : this.filterTrackerEditor;
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Alur_Produksi_Konten${suffix}.xlsx`,
      sheetName: 'Tracker_Konten',
      title: 'REKAP ALUR PRODUKSI KONTEN PUSAT ADMISI & PROMOSI',
      subtitle: `UIN Siber Syekh Nurjati Cirebon • Filter Editor: ${editorLabel}`,
      headers,
      rows,
      colWidths: [6, 16, 28, 14, 28, 28, 22, 15, 16, 18, 16, 24, 30, 14]
    });
    window.AdmisiApp.toast(`File Alur_Produksi_Konten${suffix}.xlsx berhasil diunduh.`, 'success');
  },

  exportPDF() {
    const list = this.getFilteredTrackerList();
    const { escapeHtml } = window.AdmisiUtils;
    const editorLabel = this.filterTrackerEditor === 'Semua' ? 'Semua Editor' : this.filterTrackerEditor;
    this.openPrintWindow(
      'REKAP TRACKER ALUR PRODUKSI KONTEN',
      `Filter Editor: ${editorLabel} | Status: ${this.filterStatus} | Platform: ${this.filterPlatform}`,
      ['No', 'Kode', 'Judul Konten', 'Platform', 'Editor', 'Reviewer', 'Status', 'Link File Jadi'],
      list.map((k, idx) => [
        idx + 1,
        escapeHtml(k.kode_konten),
        escapeHtml(k.judul || '-'),
        escapeHtml(k.platform || '-'),
        escapeHtml(k.editor_nama || k.pic || '-'),
        escapeHtml(k.reviewer || '-'),
        escapeHtml(k.status_norm),
        escapeHtml(k.link_hasil || k.link_revisi || '-')
      ])
    );
  },

  async exportLaporanExcel() {
    const list = this.getLaporanList();
    const headers = ['NOMOR', 'JUDUL KONTEN', 'PLATFORM', 'LINK DRIVE (FILE JADI)', 'KETERANGAN'];
    const rows = list.map((k, idx) => [
      idx + 1,
      k.judul || '',
      k.platform || '',
      k.link_hasil || k.link_revisi || '',
      k.status_norm || 'Siap Tayang'
    ]);
    const suffix = this.filterLaporanEditor !== 'Semua' ? `_${this.filterLaporanEditor.replace(/\s+/g, '_')}` : '';
    const editorLabel = this.filterLaporanEditor === 'Semua' ? 'Semua Editor' : this.filterLaporanEditor;
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Laporan_Konten_Tayang${suffix}.xlsx`,
      sheetName: 'Laporan_Konten',
      title: 'LAPORAN KONTEN SIAP & SUDAH TAYANG',
      subtitle: `UIN Siber Syekh Nurjati Cirebon • Filter Editor: ${editorLabel}`,
      headers,
      rows,
      colWidths: [9, 36, 16, 48, 18]
    });
    window.AdmisiApp.toast(`File Laporan_Konten_Tayang${suffix}.xlsx berhasil diunduh.`, 'success');
  },

  exportLaporanPDF() {
    const list = this.getLaporanList();
    const { escapeHtml } = window.AdmisiUtils;
    const editorLabel = this.filterLaporanEditor === 'Semua' ? 'Semua Editor' : this.filterLaporanEditor;
    this.openPrintWindow(
      'LAPORAN KONTEN SIAP & SUDAH TAYANG',
      `Filter Editor: ${editorLabel} | Keterangan: ${this.filterLaporanStatus === 'Semua' ? 'Siap & Sudah Tayang' : this.filterLaporanStatus}`,
      ['Nomor', 'Judul Konten', 'Platform', 'Link Drive (File Jadi)', 'Keterangan'],
      list.map((k, idx) => [
        idx + 1,
        escapeHtml(k.judul || '-'),
        escapeHtml(k.platform || '-'),
        escapeHtml(k.link_hasil || k.link_revisi || '-'),
        escapeHtml(k.status_norm || 'Siap Tayang')
      ])
    );
  },

  openPrintWindow(title, subtitle, headers, rows) {
    const w = window.open('', '_blank', 'width=1050,height=740');
    if (!w) {
      window.AdmisiApp.toast('Popup diblokir browser. Izinkan popup untuk ekspor PDF.', 'warning');
      return;
    }
    const { escapeHtml } = window.AdmisiUtils;
    const today = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
    w.document.write(`
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 11px; }
          .kop { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 16px; }
          .kop h1 { margin: 0; font-size: 15px; text-transform: uppercase; }
          .kop p { margin: 3px 0 0; font-size: 11px; color: #475569; }
          .meta { margin-bottom: 12px; display: flex; justify-content: space-between; font-size: 11px; color: #334155; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; word-break: break-word; }
          th { background: #f1f5f9; font-weight: bold; text-transform: uppercase; font-size: 10px; }
          @media print { @page { size: A4 landscape; margin: 0; } body { margin: 0; padding: 12mm; } }
        </style>
      </head>
      <body>
        <div class="kop">
          <h1>KEMENTERIAN AGAMA REPUBLIK INDONESIA<br/>UIN SIBER SYEKH NURJATI CIREBON &mdash; PUSAT ADMISI DAN PROMOSI</h1>
          <p>${escapeHtml(title)}</p>
        </div>
        <div class="meta">
          <span>${escapeHtml(subtitle)}</span>
          <span>Tanggal Cetak: ${escapeHtml(today)}</span>
        </div>
        <table>
          <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${rows.length === 0 ? `<tr><td colspan="${headers.length}" style="text-align:center;color:#64748b;padding:20px;">Tidak ada data.</td></tr>` : rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <script>window.onload = () => { setTimeout(() => window.print(), 250); };<\/script>
      </body>
      </html>
    `);
    w.document.close();
  }
};
