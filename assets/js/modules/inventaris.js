window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.inventaris = {
  filterUnit: 'Semua',
  searchQuery: '',

  PRESET_CATEGORIES: [
    'Brosur & Cetak',
    'Merchandise',
    'Banner & Booth',
    'Alat Liputan',
    'ATK & Perlengkapan Admisi',
    'Elektronik & Perangkat'
  ],

  onKategoriChange(sel, manualId) {
    const inp = document.getElementById(manualId);
    if (!inp) return;
    if (sel.value === '__manual__') {
      inp.classList.remove('hidden');
      inp.required = true;
      inp.focus();
    } else {
      inp.classList.add('hidden');
      inp.required = false;
      inp.value = '';
    }
  },

  render() {
    const list = window.AdmisiStore.getDB().inventaris_promosi || [];
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;

    const q = (this.searchQuery || '').toLowerCase();
    const filtered = list.filter((b) => {
      const unit = b.unit || 'Promosi';
      const mU = this.filterUnit === 'Semua' || unit === this.filterUnit || unit === 'Admisi & Promosi';
      const mQ = !q ||
        (b.nama_barang || '').toLowerCase().includes(q) ||
        (b.kategori || '').toLowerCase().includes(q) ||
        (b.peminjam || '').toLowerCase().includes(q) ||
        (b.keperluan || '').toLowerCase().includes(q);
      return mU && mQ;
    });

    const totalItem = filtered.length;
    const totalStok = filtered.reduce((s, r) => s + (Number(r.stok_total) || 0), 0);
    const dipinjam = filtered.reduce((s, r) => s + (Number(r.stok_dipinjam) || 0), 0);
    const restock = filtered.filter((r) => r.kondisi === 'Perlu Restock' || (Number(r.stok_total) - Number(r.stok_dipinjam)) <= 0).length;

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Jenis Barang</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${totalItem}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Stok Gudang</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${totalStok.toLocaleString('id-ID')}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Keluar / Dipinjam</div>
            <div class="text-2xl font-extrabold text-amber-600 mt-1">${dipinjam.toLocaleString('id-ID')}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Perlu Restock</div>
            <div class="text-2xl font-extrabold text-rose-600 mt-1">${restock}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Inline Inventaris -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Form Input Inventaris Admisi &amp; Promosi</h3>
            <p class="text-xs text-slate-500 mb-4">Input manual barang inventaris Admisi/Promosi, stok &amp; peminjaman.</p>
            <form onsubmit="AdmisiModules.inventaris.submit(event)" class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Nama Barang / Perlengkapan *</label>
                <input name="nama_barang" required placeholder="Contoh: Totebag PMB / Printer Kartu" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Unit / Bidang</label>
                  <select name="unit" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="Admisi">Admisi</option>
                    <option value="Promosi">Promosi</option>
                    <option value="Admisi & Promosi">Admisi &amp; Promosi</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Kondisi</label>
                  <select name="kondisi" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="Baik">Baik</option>
                    <option value="Perlu Restock">Perlu Restock</option>
                    <option value="Rusak">Rusak</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Kategori</label>
                  <select name="kategori_select" onchange="AdmisiModules.inventaris.onKategoriChange(this, 'inv-inline-kat-manual')" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    ${this.PRESET_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
                    <option value="__manual__">+ Input Manual Kategori...</option>
                  </select>
                  <input id="inv-inline-kat-manual" name="kategori_manual" placeholder="Ketik kategori manual..." class="hidden mt-1.5 w-full px-3 py-2 rounded-xl border border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-600" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Satuan</label>
                  <input name="satuan" value="unit" placeholder="unit / pcs / rim / box" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Stok Total *</label>
                  <input name="stok_total" type="number" min="0" required value="10" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Keluar / Dipinjam</label>
                  <input name="stok_dipinjam" type="number" min="0" value="0" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Peminjam / PIC</label>
                  <input name="peminjam" placeholder="Nama / Tim" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Tgl Kembali</label>
                  <input name="tanggal_kembali" type="date" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Keperluan</label>
                <input name="keperluan" placeholder="Contoh: Edu-Expo / Roadshow" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
                <i class="fa-solid fa-plus mr-1.5"></i>Simpan Barang
              </button>
            </form>
          </div>

          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Daftar Inventaris Admisi &amp; Promosi</h3>
                <p class="text-xs text-slate-500">Pantau stok barang Admisi, perlengkapan promosi, serta peminjaman alat.</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.inventaris.searchQuery=this.value; AdmisiModules.inventaris.render();" placeholder="Cari barang / kategori..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
                <select onchange="AdmisiModules.inventaris.filterUnit=this.value; AdmisiModules.inventaris.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                  <option value="Semua" ${this.filterUnit === 'Semua' ? 'selected' : ''}>Semua Unit</option>
                  <option value="Admisi" ${this.filterUnit === 'Admisi' ? 'selected' : ''}>Admisi</option>
                  <option value="Promosi" ${this.filterUnit === 'Promosi' ? 'selected' : ''}>Promosi</option>
                </select>
                <button type="button" onclick="AdmisiModules.inventaris.exportCSV()" class="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-csv mr-1.5"></i>Export CSV
                </button>
              </div>
            </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Barang &amp; Kategori</th>
                  <th class="pb-2.5 pr-3">Total</th>
                  <th class="pb-2.5 pr-3">Keluar/Dipinjam</th>
                  <th class="pb-2.5 pr-3">Tersedia</th>
                  <th class="pb-2.5 pr-3">Peminjam / Keperluan</th>
                  <th class="pb-2.5 pr-3">Kondisi</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filtered.length === 0 ? '<tr><td colspan="7" class="py-10 text-center text-slate-400">Belum ada data inventaris.</td></tr>' : filtered.map((b) => {
                  const sisa = Math.max(0, (Number(b.stok_total) || 0) - (Number(b.stok_dipinjam) || 0));
                  const condCls = b.kondisi === 'Baik' ? 'bg-emerald-50 text-emerald-700' : b.kondisi === 'Perlu Restock' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700';
                  const unitLabel = b.unit || 'Promosi';
                  const satuan = b.satuan ? ` ${escapeHtml(b.satuan)}` : '';
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(b.nama_barang)} <span class="ml-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">${escapeHtml(unitLabel)}</span></div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(b.kategori)}</div>
                      </td>
                      <td class="py-3 pr-3 font-bold">${Number(b.stok_total) || 0}${satuan}</td>
                      <td class="py-3 pr-3 font-bold text-amber-700">${Number(b.stok_dipinjam) || 0}${satuan}</td>
                      <td class="py-3 pr-3 font-extrabold text-emerald-700">${sisa}${satuan}</td>
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-800">${escapeHtml(b.peminjam || '-')}</div>
                        <div class="text-[10px] text-slate-500">${escapeHtml(b.keperluan || '')} ${b.tanggal_kembali ? `(Kembali: ${escapeHtml(b.tanggal_kembali)})` : ''}</div>
                      </td>
                      <td class="py-3 pr-3"><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${condCls}">${escapeHtml(b.kondisi || 'Baik')}</span></td>
                      <td class="py-3 text-right whitespace-nowrap">
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.inventaris.openModal('${b.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.inventaris.remove('${b.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>` : ''}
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

  openModal(id = '') {
    const list = window.AdmisiStore.getDB().inventaris_promosi || [];
    const cur = id ? list.find((r) => r.id === id) || {} : {};
    const { escapeHtml } = window.AdmisiUtils;
    const isCustomKat = Boolean(cur.kategori && !this.PRESET_CATEGORIES.includes(cur.kategori));
    window.AdmisiApp.openModal(
      id ? 'Edit Inventaris Admisi & Promosi' : 'Tambah Barang Inventaris',
      `
      <form onsubmit="AdmisiModules.inventaris.submit(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id || '')}" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Barang / Perlengkapan *</label>
            <input name="nama_barang" required value="${escapeHtml(cur.nama_barang || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Unit / Bidang</label>
            <select name="unit" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['Admisi', 'Promosi', 'Admisi & Promosi'].map((u) => `<option value="${u}" ${(cur.unit || 'Promosi') === u ? 'selected' : ''}>${u}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori_select" onchange="AdmisiModules.inventaris.onKategoriChange(this, 'inv-modal-kat-manual')" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${this.PRESET_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${cur.kategori === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              <option value="__manual__" ${isCustomKat ? 'selected' : ''}>+ Input Manual Kategori...</option>
            </select>
            <input id="inv-modal-kat-manual" name="kategori_manual" value="${isCustomKat ? escapeHtml(cur.kategori) : ''}" placeholder="Ketik kategori manual..." class="${isCustomKat ? '' : 'hidden '}mt-1.5 w-full px-3 py-2 rounded-xl border border-emerald-400" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Satuan</label>
            <input name="satuan" value="${escapeHtml(cur.satuan || 'unit')}" placeholder="unit / pcs / rim / box" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Stok Total *</label>
            <input name="stok_total" type="number" min="0" required value="${Number(cur.stok_total) || 0}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Keluar / Dipinjam</label>
            <input name="stok_dipinjam" type="number" min="0" value="${Number(cur.stok_dipinjam) || 0}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kondisi</label>
            <select name="kondisi" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['Baik', 'Perlu Restock', 'Rusak'].map((k) => `<option value="${k}" ${cur.kondisi === k ? 'selected' : ''}>${k}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Peminjam / PIC</label>
            <input name="peminjam" value="${escapeHtml(cur.peminjam || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Keperluan</label>
            <input name="keperluan" value="${escapeHtml(cur.keperluan || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tgl Kembali</label>
            <input name="tanggal_kembali" type="date" value="${escapeHtml(cur.tanggal_kembali || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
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
    const chosenKat = data.kategori_select === '__manual__'
      ? (data.kategori_manual || '').trim()
      : (data.kategori_select || data.kategori || 'Lainnya');
    data.kategori = chosenKat || 'Lainnya';
    delete data.kategori_select;
    delete data.kategori_manual;
    data.unit = data.unit || 'Promosi';
    data.satuan = (data.satuan || 'unit').trim();
    data.stok_total = Number(data.stok_total) || 0;
    data.stok_dipinjam = Number(data.stok_dipinjam) || 0;
    const res = window.AdmisiStore.upsertCollectionItem('inventaris_promosi', 'inv', data, 'inventaris');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data inventaris disimpan!', 'success');
    this.render();
  },

  remove(id) {
    if (!confirm('Hapus item inventaris ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('inventaris_promosi', id, 'inventaris');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Item dihapus.', 'success');
    this.render();
  },

  exportCSV() {
    const list = window.AdmisiStore.getDB().inventaris_promosi || [];
    const headers = ['Nama Barang', 'Unit', 'Kategori', 'Satuan', 'Stok Total', 'Dipinjam', 'Tersedia', 'Peminjam', 'Keperluan', 'Tgl Kembali', 'Kondisi'];
    const rows = list.map((b) => [b.nama_barang, b.unit || 'Promosi', b.kategori, b.satuan || 'unit', b.stok_total, b.stok_dipinjam, Math.max(0, (Number(b.stok_total) || 0) - (Number(b.stok_dipinjam) || 0)), b.peminjam, b.keperluan, b.tanggal_kembali, b.kondisi]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Inventaris_Promosi_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }
};
