window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.konten = {
  activeTab: 'tracker', // 'tracker' | 'dashboard' | 'panduan'
  filterPlatform: 'Semua',
  filterStatus: 'Semua',
  searchQuery: '',

  STAGES: [
    'Ide',
    'Naskah',
    'Produksi',
    'Bank Konten',
    'Editing',
    'Status Hasil (Review)',
    'Revisi',
    'Selesai'
  ],

  PLATFORMS: ['Instagram', 'TikTok', 'YouTube', 'Website', 'WhatsApp Channel'],

  getStatusBadge(st) {
    if (st === 'Selesai' || st === 'Tayang') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (st === 'Revisi') return 'bg-rose-100 text-rose-800 border-rose-200';
    if (st === 'Status Hasil (Review)' || st === 'Siap Tayang') return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    if (st === 'Editing') return 'bg-violet-100 text-violet-800 border-violet-200';
    if (st === 'Bank Konten' || st === 'Produksi') return 'bg-amber-100 text-amber-800 border-amber-200';
    if (st === 'Naskah') return 'bg-sky-100 text-sky-800 border-sky-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  },

  normalizeStage(st) {
    if (st === 'Tayang') return 'Selesai';
    if (st === 'Siap Tayang') return 'Status Hasil (Review)';
    return st || 'Ide';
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
    const cntIdeNaskah = list.filter((k) => k.status_norm === 'Ide' || k.status_norm === 'Naskah').length;
    const cntProdBank = list.filter((k) => k.status_norm === 'Produksi' || k.status_norm === 'Bank Konten').length;
    const cntEditReview = list.filter((k) => k.status_norm === 'Editing' || k.status_norm === 'Status Hasil (Review)').length;
    const cntRevisi = list.filter((k) => k.status_norm === 'Revisi').length;
    const cntSelesai = list.filter((k) => k.status_norm === 'Selesai').length;

    const tabs = [
      { id: 'tracker', label: 'Tracker Alur Produksi', icon: 'fa-diagram-project' },
      { id: 'dashboard', label: 'Dashboard Editor & Prioritas', icon: 'fa-gauge-high' },
      { id: 'panduan', label: 'Panduan Drive & Rumus', icon: 'fa-folder-tree' }
    ];

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-5">
        <!-- 6 KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[10px] font-bold uppercase text-slate-400">Total Konten</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[10px] font-bold uppercase text-sky-600">Ide / Naskah</div>
            <div class="text-2xl font-extrabold text-sky-700 mt-1">${cntIdeNaskah}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[10px] font-bold uppercase text-amber-600">Produksi / Bank</div>
            <div class="text-2xl font-extrabold text-amber-700 mt-1">${cntProdBank}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[10px] font-bold uppercase text-indigo-600">Editing &amp; Review</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${cntEditReview}</div>
          </div>
          <div class="bg-white rounded-2xl border border-rose-200 bg-rose-50/30 p-4 shadow-xs">
            <div class="text-[10px] font-bold uppercase text-rose-600">Revisi</div>
            <div class="text-2xl font-extrabold text-rose-700 mt-1">${cntRevisi}</div>
          </div>
          <div class="bg-white rounded-2xl border border-emerald-200 bg-emerald-50/30 p-4 shadow-xs">
            <div class="text-[10px] font-bold uppercase text-emerald-700">Selesai / Tayang</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${cntSelesai}</div>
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
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.konten.exportExcel()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel
            </button>
            <button type="button" onclick="AdmisiModules.konten.exportCSV()" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV
            </button>
          </div>
        </div>

        ${this.activeTab === 'tracker' ? this.renderTrackerTab(list) : ''}
        ${this.activeTab === 'dashboard' ? this.renderDashboardTab(list) : ''}
        ${this.activeTab === 'panduan' ? this.renderPanduanTab() : ''}
      </div>
    `;
  },

  renderTrackerTab(list) {
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;
    const editors = this.getDutaEditors();
    const q = (this.searchQuery || '').toLowerCase();

    const filtered = list.filter((k) => {
      const mPlat = this.filterPlatform === 'Semua' || k.platform === this.filterPlatform;
      const mSt = this.filterStatus === 'Semua' || k.status_norm === this.filterStatus;
      const mQ = !q || `${k.kode_konten} ${k.judul} ${k.editor_nama || k.pic || ''} ${k.reviewer || ''}`.toLowerCase().includes(q);
      return mPlat && mSt && mQ;
    });

    return `
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <!-- Form Input Alur Produksi -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
          <div class="flex items-center justify-between mb-1">
            <h3 class="text-sm font-bold text-slate-900">Form Input Konten Baru</h3>
            <span class="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold font-mono">${escapeHtml(this.getNextKodeKonten())}</span>
          </div>
          <p class="text-xs text-slate-500 mb-4">Alur: Ide &rarr; Naskah &rarr; Produksi &rarr; Bank Konten &rarr; Editing &rarr; Review &rarr; Revisi &rarr; Selesai.</p>
          <form onsubmit="AdmisiModules.konten.submit(event)" class="space-y-3 text-xs">
            <input type="hidden" name="kode_konten" value="${escapeHtml(this.getNextKodeKonten())}" />
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Judul / Ide Konten *</label>
              <input name="judul" required placeholder="Contoh: Promo Pendaftaran Gelombang 1" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Status Alur</label>
                <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  ${this.STAGES.map((st) => `<option value="${escapeHtml(st)}">${escapeHtml(st)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Platform</label>
                <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  ${this.PLATFORMS.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nama Editor (Auto-Sync Database Duta)</label>
              <select name="editor_nama" onchange="AdmisiModules.konten.onEditorSelect(this)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                <option value="">-- Pilih Editor dari Database Duta --</option>
                ${editors.map((d) => `<option value="${escapeHtml(d.nama)}" data-nim="${escapeHtml(d.nim)}" data-wa="${escapeHtml(d.wa)}">${escapeHtml(d.nama)} (${escapeHtml(d.gelar)})</option>`).join('')}
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">ID / NIM Editor</label>
                <input name="editor_id" readonly placeholder="Otomatis" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Kontak WA Editor</label>
                <input name="editor_wa" placeholder="Otomatis / 08..." class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">PIC / Reviewer QC</label>
                <input name="reviewer" placeholder="Nama Reviewer" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Target Tayang</label>
                <input name="tanggal_tayang" type="date" value="${new Date().toISOString().slice(0, 10)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Link Naskah (<span class="text-slate-400">01_Naskah_dan_Brief</span>)</label>
              <input name="link_naskah" type="url" placeholder="https://docs.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Link Bank Konten (<span class="text-slate-400">02_Bank_Konten_Raw</span>)</label>
              <input name="link_bank_konten" type="url" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Link Hasil / Final (<span class="text-slate-400">03_Draft / 04_Final</span>)</label>
              <input name="link_hasil" type="url" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Catatan / Poin Revisi</label>
              <textarea name="catatan" rows="2" placeholder="Catatan konsep atau poin perbaikan revisi..." class="w-full px-3 py-2 rounded-xl border border-slate-200"></textarea>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
              <i class="fa-solid fa-plus mr-1.5"></i>Simpan ke Alur Produksi
            </button>
          </form>
        </div>

        <!-- Tabel Tracker Alur Produksi -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Tracker Alur Produksi Konten</h3>
              <p class="text-xs text-slate-500">Pantau status setiap tahap, ubah status langsung, dan kirim notifikasi WA ke Editor.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.konten.searchQuery=this.value; AdmisiModules.konten.render();" placeholder="Cari kode, judul, editor..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-40" />
              <select onchange="AdmisiModules.konten.filterStatus=this.value; AdmisiModules.konten.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                <option value="Semua" ${this.filterStatus === 'Semua' ? 'selected' : ''}>Semua Tahap</option>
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
                  <th class="pb-2.5 pr-3">Tautan Drive</th>
                  <th class="pb-2.5 pr-3">Status Alur</th>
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
                        ${k.reviewer ? `<div class="text-[10px] text-slate-500">QC: ${escapeHtml(k.reviewer)}</div>` : ''}
                        ${waHref ? `<a href="${waHref}" target="_blank" class="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:underline mt-0.5"><i class="fa-brands fa-whatsapp"></i>Hubungi Editor</a>` : ''}
                      </td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        <div class="flex flex-col gap-1 text-[10px] font-bold">
                          ${k.link_naskah ? `<a href="${escapeHtml(k.link_naskah)}" target="_blank" class="text-sky-700 hover:underline"><i class="fa-solid fa-file-lines mr-1"></i>Naskah</a>` : ''}
                          ${k.link_bank_konten ? `<a href="${escapeHtml(k.link_bank_konten)}" target="_blank" class="text-amber-700 hover:underline"><i class="fa-solid fa-folder-open mr-1"></i>Bank Raw</a>` : ''}
                          ${k.link_hasil ? `<a href="${escapeHtml(k.link_hasil)}" target="_blank" class="text-emerald-700 hover:underline"><i class="fa-solid fa-circle-check mr-1"></i>Draft/Final</a>` : ''}
                          ${!k.link_naskah && !k.link_bank_konten && !k.link_hasil ? '<span class="text-slate-300 font-normal">-</span>' : ''}
                        </div>
                      </td>
                      <td class="py-3 pr-3">
                        <select onchange="AdmisiModules.konten.quickChangeStatus('${k.id}', this.value)" class="px-2 py-1 rounded-full border text-[10px] font-bold cursor-pointer ${this.getStatusBadge(k.status_norm)}">
                          ${this.STAGES.map((st) => `<option value="${escapeHtml(st)}" ${k.status_norm === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
                        </select>
                      </td>
                      <td class="py-3 text-right whitespace-nowrap">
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
    const { escapeHtml } = window.AdmisiUtils;
    const editors = this.getDutaEditors();

    // Workload per Editor (Auto-Sync Database Duta)
    const workload = editors.map((d) => {
      const tasks = list.filter((k) => {
        const nm = String(k.editor_nama || k.pic || '').trim().toLowerCase();
        return (k.editor_id && String(k.editor_id) === String(d.nim)) || (nm && nm === d.nama.trim().toLowerCase());
      });
      const sedang = tasks.filter((t) => ['Ide', 'Naskah', 'Produksi', 'Bank Konten', 'Editing', 'Status Hasil (Review)'].includes(t.status_norm)).length;
      const revisi = tasks.filter((t) => t.status_norm === 'Revisi').length;
      const selesai = tasks.filter((t) => t.status_norm === 'Selesai').length;
      return { ...d, sedang, revisi, selesai, total: tasks.length };
    });

    // Priority items (Revisi or nearest deadline not yet Selesai)
    const priorityList = [...list]
      .filter((k) => k.status_norm !== 'Selesai')
      .sort((a, b) => {
        if (a.status_norm === 'Revisi' && b.status_norm !== 'Revisi') return -1;
        if (b.status_norm === 'Revisi' && a.status_norm !== 'Revisi') return 1;
        return String(a.tanggal_tayang || '9999').localeCompare(String(b.tanggal_tayang || '9999'));
      });

    return `
      <div class="space-y-6">
        <!-- Ringkasan Beban Kerja Editor -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Ringkasan Beban Kerja Editor (Auto-Sync Database Duta)</h3>
            <p class="text-xs text-slate-500">Menampilkan jumlah tugas aktif, revisi, dan selesai untuk setiap Duta Kampus.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <th class="p-2.5">ID / NIM Duta</th>
                  <th class="p-2.5">Nama Editor</th>
                  <th class="p-2.5">Peran / Gelar</th>
                  <th class="p-2.5 text-center">Sedang Dikerjakan</th>
                  <th class="p-2.5 text-center">Perlu Revisi</th>
                  <th class="p-2.5 text-center">Selesai</th>
                  <th class="p-2.5 text-center">Total Tugas</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${workload.length === 0 ? '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada data Duta Kampus.</td></tr>' : workload.map((w) => `
                  <tr class="hover:bg-slate-50">
                    <td class="p-2.5 font-mono text-indigo-700 font-bold">${escapeHtml(w.nim)}</td>
                    <td class="p-2.5 font-bold text-slate-900">${escapeHtml(w.nama)}</td>
                    <td class="p-2.5 text-slate-600">${escapeHtml(w.gelar)}</td>
                    <td class="p-2.5 text-center font-bold text-amber-700">${w.sedang}</td>
                    <td class="p-2.5 text-center font-bold ${w.revisi > 0 ? 'text-rose-600' : 'text-slate-400'}">${w.revisi}</td>
                    <td class="p-2.5 text-center font-bold text-emerald-700">${w.selesai}</td>
                    <td class="p-2.5 text-center font-extrabold text-slate-900">${w.total}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Daftar Konten Prioritas -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Daftar Konten Prioritas (Revisi &amp; Mendekati Target Tayang)</h3>
            <p class="text-xs text-slate-500">Konten berstatus Revisi diprioritaskan paling atas untuk segera ditindaklanjuti Editor.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <th class="p-2.5">Kode Konten</th>
                  <th class="p-2.5">Judul Konten</th>
                  <th class="p-2.5">Status</th>
                  <th class="p-2.5">Nama Editor</th>
                  <th class="p-2.5">Kontak WA</th>
                  <th class="p-2.5">Link Drive Terbaru</th>
                  <th class="p-2.5">Catatan Revisi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${priorityList.length === 0 ? '<tr><td colspan="7" class="py-8 text-center text-slate-400">Semua konten sudah selesai!</td></tr>' : priorityList.map((k) => {
                  const link = this.getLatestDriveLink(k);
                  const waHref = this.waEditorUrl(k.editor_wa, k.kode_konten, k.judul, k.status_norm, k.catatan);
                  return `
                    <tr class="hover:bg-slate-50">
                      <td class="p-2.5 font-mono font-bold text-indigo-700">${escapeHtml(k.kode_konten)}</td>
                      <td class="p-2.5 font-bold text-slate-900">${escapeHtml(k.judul)}<div class="text-[10px] font-normal text-slate-400">Target: ${escapeHtml(k.tanggal_tayang || '-')}</div></td>
                      <td class="p-2.5"><span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${this.getStatusBadge(k.status_norm)}">${escapeHtml(k.status_norm)}</span></td>
                      <td class="p-2.5 font-semibold">${escapeHtml(k.editor_nama || k.pic || '-')}</td>
                      <td class="p-2.5">${waHref ? `<a href="${waHref}" target="_blank" class="text-emerald-700 font-bold hover:underline"><i class="fa-brands fa-whatsapp mr-1"></i>${escapeHtml(k.editor_wa)}</a>` : '-'}</td>
                      <td class="p-2.5">${link ? `<a href="${escapeHtml(link)}" target="_blank" class="text-indigo-600 font-bold hover:underline">Buka Tautan</a>` : '-'}</td>
                      <td class="p-2.5 text-rose-600 font-medium">${escapeHtml(k.catatan || '—')}</td>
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

  renderPanduanTab() {
    return `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h3 class="text-sm font-bold text-slate-900">1. Alur 8 Tahap Produksi Konten (End-to-End)</h3>
          <ol class="space-y-2 list-decimal pl-4 text-slate-700 leading-relaxed">
            <li><strong>Ide Konten:</strong> Usulkan topik, target audiens, platform, dan target tayang.</li>
            <li><strong>Naskah:</strong> Susun script/caption di Google Docs &rarr; simpan di <code class="bg-slate-100 px-1 rounded">01_Naskah_dan_Brief</code>.</li>
            <li><strong>Produksi:</strong> Eksekusi shooting, pemotretan, VO, dan aset grafis mentah.</li>
            <li><strong>Bank Konten:</strong> Unggah aset mentah ke <code class="bg-slate-100 px-1 rounded">02_Bank_Konten_Raw</code>.</li>
            <li><strong>Editing:</strong> Pilih Editor dari Database Duta. Draft diunggah ke <code class="bg-slate-100 px-1 rounded">03_Draft_dan_Revisi</code>.</li>
            <li><strong>Status Hasil (Review):</strong> PIC/Reviewer QC mengecek kesesuaian naskah &amp; branding.</li>
            <li><strong>Revisi:</strong> Catat poin perbaikan spesifik (+ timestamp). Editor unggah versi baru.</li>
            <li><strong>Selesai:</strong> ACC Final, arsipkan ke <code class="bg-slate-100 px-1 rounded">04_Final_Siap_Tayang</code> &amp; otomatis tercatat ke Rekap Link Promosi jika link hasil diisi.</li>
          </ol>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900 mb-2">2. Struktur Folder Google Drive</h3>
            <pre class="p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto">Admisi_Content_Production/
├── 01_Naskah_dan_Brief/
├── 02_Bank_Konten_Raw/
├── 03_Draft_dan_Revisi/
└── 04_Final_Siap_Tayang/</pre>
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-900 mb-1.5">3. Rumus Google Sheets (Lookup Editor Duta)</h3>
            <div class="space-y-1.5 text-[11px] text-slate-600">
              <div><strong>ID Editor:</strong> <code class="bg-slate-100 px-1.5 py-0.5 rounded block mt-0.5 font-mono">=IF(D2="","",IFERROR(INDEX(Database_Duta!$A$2:$A, MATCH(D2, Database_Duta!$B$2:$B, 0)), "Tidak ditemukan"))</code></div>
              <div><strong>Kontak WA:</strong> <code class="bg-slate-100 px-1.5 py-0.5 rounded block mt-0.5 font-mono">=IF(D2="","",IFERROR(INDEX(Database_Duta!$E$2:$E, MATCH(D2, Database_Duta!$B$2:$B, 0)), "-"))</code></div>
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
    window.AdmisiStore.updateItem('kalender_konten', id, { status: newStatus });
    window.AdmisiApp.toast(`Status "${cur.judul}" diubah menjadi ${newStatus}.`, 'success');
    this.render();
  },

  openModal(id = '') {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const cur = id ? list.find((r) => r.id === id) || {} : {};
    const editors = this.getDutaEditors();
    const { escapeHtml } = window.AdmisiUtils;
    const curStatus = this.normalizeStage(cur.status || 'Ide');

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
            <label class="block font-semibold text-slate-700 mb-1">Judul / Ide Konten *</label>
            <input name="judul" required value="${escapeHtml(cur.judul || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status Alur</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${this.STAGES.map((st) => `<option value="${escapeHtml(st)}" ${curStatus === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Platform</label>
            <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${this.PLATFORMS.map((p) => `<option value="${escapeHtml(p)}" ${cur.platform === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Target Tayang</label>
            <input name="tanggal_tayang" type="date" value="${escapeHtml(cur.tanggal_tayang || new Date().toISOString().slice(0, 10))}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Editor (Duta)</label>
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
            <label class="block font-semibold text-slate-700 mb-1">Kontak WA Editor</label>
            <input name="editor_wa" value="${escapeHtml(cur.editor_wa || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">PIC / Reviewer QC</label>
            <input name="reviewer" value="${escapeHtml(cur.reviewer || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Link Naskah (01_Naskah_dan_Brief)</label>
            <input name="link_naskah" type="url" value="${escapeHtml(cur.link_naskah || '')}" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Link Bank Konten (02_Bank_Konten_Raw)</label>
            <input name="link_bank_konten" type="url" value="${escapeHtml(cur.link_bank_konten || '')}" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Link Hasil / Final (03_Draft / 04_Final)</label>
            <input name="link_hasil" type="url" value="${escapeHtml(cur.link_hasil || '')}" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Catatan / Poin Revisi</label>
          <textarea name="catatan" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(cur.catatan || '')}</textarea>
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
    data.pic = data.editor_nama || data.pic || '';
    if (!data.kode_konten) data.kode_konten = this.getNextKodeKonten();
    const res = window.AdmisiStore.upsertCollectionItem('kalender_konten', 'ktn', data, 'konten');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    if ((data.status === 'Selesai' || data.status === 'Tayang') && data.link_hasil && /^https?:\/\//i.test(data.link_hasil.trim())) {
      const db = window.AdmisiStore.getDB();
      const targetUrl = data.link_hasil.trim();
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
        window.AdmisiApp.toast('Konten Selesai & link otomatis diarsipkan ke Rekap Link Promosi!', 'success');
      }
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
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const headers = ['Kode Konten', 'Judul', 'Platform', 'Status Alur', 'Nama Editor', 'ID Editor', 'Kontak WA', 'Reviewer QC', 'Target Tayang', 'Link Naskah', 'Link Bank Konten', 'Link Hasil/Final', 'Catatan Revisi'];
    const rows = list.map((k, idx) => [
      k.kode_konten || `KNT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
      k.judul || '',
      k.platform || '',
      this.normalizeStage(k.status),
      k.editor_nama || k.pic || '',
      k.editor_id || '',
      k.editor_wa || '',
      k.reviewer || '',
      k.tanggal_tayang || '',
      k.link_naskah || '',
      k.link_bank_konten || '',
      k.link_hasil || '',
      k.catatan || ''
    ]);
    window.AdmisiUtils.exportCSV('Alur_Produksi_Konten.csv', headers, rows);
    window.AdmisiApp.toast('File Alur_Produksi_Konten.csv berhasil diunduh.', 'success');
  },

  exportExcel() {
    if (typeof window.XLSX === 'undefined') {
      window.AdmisiApp.toast('Library Excel belum termuat.', 'error');
      return;
    }
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const wb = window.XLSX.utils.book_new();
    const rows = [
      ['KODE KONTEN', 'JUDUL / IDE KONTEN', 'PLATFORM', 'STATUS ALUR', 'NAMA EDITOR', 'ID / NIM EDITOR', 'KONTAK WA', 'PIC / REVIEWER', 'TARGET TAYANG', 'LINK NASKAH', 'LINK BANK KONTEN', 'LINK HASIL / FINAL', 'CATATAN REVISI']
    ];
    list.forEach((k, idx) => {
      rows.push([
        k.kode_konten || `KNT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
        k.judul || '',
        k.platform || '',
        this.normalizeStage(k.status),
        k.editor_nama || k.pic || '',
        k.editor_id || '',
        k.editor_wa || '',
        k.reviewer || '',
        k.tanggal_tayang || '',
        k.link_naskah || '',
        k.link_bank_konten || '',
        k.link_hasil || '',
        k.catatan || ''
      ]);
    });
    const ws = window.XLSX.utils.aoa_to_sheet(rows);
    window.XLSX.utils.book_append_sheet(wb, ws, 'Tracker_Konten');
    window.XLSX.writeFile(wb, 'Alur_Produksi_Konten.xlsx');
    window.AdmisiApp.toast('File Alur_Produksi_Konten.xlsx berhasil diunduh.', 'success');
  }
};
