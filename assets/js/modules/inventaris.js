window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.inventaris = {
  activeTab: 'bmn', // 'bmn' | 'habis_pakai'
  filterUnit: 'Semua',
  searchQuery: '',

  getItemJenisAset(b) {
    if (b?.jenis_aset === 'Habis Pakai' || b?.jenis_aset === 'BMN') return b.jenis_aset;
    const kat = String(b?.kategori || '').toLowerCase();
    if (!b?.kode_barang && (kat.includes('brosur') || kat.includes('merchandise') || kat.includes('atk'))) {
      return 'Habis Pakai';
    }
    return 'BMN';
  },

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
    const { escapeHtml, formatRupiah } = window.AdmisiUtils;

    const bmnCount = list.filter((b) => this.getItemJenisAset(b) === 'BMN').length;
    const hpCount = list.filter((b) => this.getItemJenisAset(b) === 'Habis Pakai').length;
    const isBmn = this.activeTab === 'bmn';

    const q = (this.searchQuery || '').toLowerCase();
    const filtered = list.filter((b) => {
      const mTab = this.getItemJenisAset(b) === (isBmn ? 'BMN' : 'Habis Pakai');
      const unit = b.unit || 'Promosi';
      const mU = this.filterUnit === 'Semua' || unit === this.filterUnit || unit === 'Admisi & Promosi';
      const mQ = !q ||
        (b.nama_barang || '').toLowerCase().includes(q) ||
        (b.kode_barang || '').toLowerCase().includes(q) ||
        (b.merk_type || '').toLowerCase().includes(q) ||
        (b.kategori || '').toLowerCase().includes(q) ||
        (b.peminjam || '').toLowerCase().includes(q) ||
        (b.keperluan || '').toLowerCase().includes(q);
      return mTab && mU && mQ;
    });

    const totalItem = filtered.length;
    const totalStok = filtered.reduce((s, r) => s + (Number(r.stok_total) || 0), 0);
    const dipinjam = filtered.reduce((s, r) => s + (Number(r.stok_dipinjam) || 0), 0);
    const totalNilai = filtered.reduce((s, r) => s + ((Number(r.stok_total) || 0) * (Number(r.harga_satuan) || 0)), 0);
    const restock = filtered.filter((r) => r.kondisi === 'Perlu Restock' || (Number(r.stok_total) - Number(r.stok_dipinjam)) <= 0).length;
    const todayStr = new Date().toISOString().slice(0, 10);
    const overdueItems = list.filter((r) => (Number(r.stok_dipinjam) || 0) > 0 && r.tanggal_kembali && r.tanggal_kembali <= todayStr);

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <!-- Sub-Tab Pemisahan Barang BMN vs Habis Pakai -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.inventaris.activeTab='bmn'; AdmisiModules.inventaris.render();" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${isBmn ? 'bg-[#065232] text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}">
              <i class="fa-solid fa-building-columns"></i>
              <span>Barang BMN / Aset Tetap (${bmnCount})</span>
            </button>
            <button type="button" onclick="AdmisiModules.inventaris.activeTab='habis_pakai'; AdmisiModules.inventaris.render();" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${!isBmn ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}">
              <i class="fa-solid fa-boxes-stacked"></i>
              <span>Barang Habis Pakai / Opname (${hpCount})</span>
            </button>
          </div>
        </div>
        ${overdueItems.length > 0 ? `
          <div class="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
            <div class="flex items-start gap-2.5">
              <i class="fa-solid fa-triangle-exclamation text-amber-600 text-base mt-0.5"></i>
              <div>
                <div class="font-bold">Pengingat Pengembalian Inventaris (${overdueItems.length} item jatuh tempo / terlambat)</div>
                <div class="text-[11px] text-amber-800 mt-0.5">${overdueItems.map((x) => `${escapeHtml(x.nama_barang)} (${escapeHtml(x.peminjam || 'PIC')}, batas ${escapeHtml(x.tanggal_kembali)})`).join(' &bull; ')}</div>
              </div>
            </div>
            <button type="button" onclick="AdmisiModules.inventaris.printBeritaAcara('${overdueItems[0].id}', 'peminjaman')" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shrink-0 cursor-pointer">
              <i class="fa-solid fa-file-contract mr-1"></i>Cetak Berita Acara
            </button>
          </div>
        ` : ''}
        <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Jenis Barang</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${totalItem}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">${isBmn ? 'Total Unit BMN' : 'Stok Awal / Masuk'}</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${totalStok.toLocaleString('id-ID')}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">${isBmn ? 'Dipinjam' : 'Terpakai / Keluar'}</div>
            <div class="text-2xl font-extrabold text-amber-600 mt-1">${dipinjam.toLocaleString('id-ID')}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">${isBmn ? 'Total Nilai Aset' : 'Total Nilai Opname'}</div>
            <div class="text-base font-extrabold text-indigo-700 mt-1.5">${formatRupiah(totalNilai)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs col-span-2 lg:col-span-1">
            <div class="text-[11px] font-bold uppercase text-slate-400">Perlu Restock / Rusak</div>
            <div class="text-2xl font-extrabold text-rose-600 mt-1">${restock}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Inline Inventaris -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
            <h3 class="text-sm font-bold text-slate-900 mb-1">${isBmn ? 'Form Input Barang BMN' : 'Form Input &amp; Opname Barang Habis Pakai'}</h3>
            <p class="text-xs text-slate-500 mb-4">${isBmn ? 'Catat aset tetap BMN lengkap dengan kode barang, harga, dan kondisi.' : 'Catat stok masuk, pemakaian (opname), dan harga barang habis pakai.'}</p>
            <form onsubmit="AdmisiModules.inventaris.submit(event)" class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Jenis Inventaris</label>
                <select name="jenis_aset" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold">
                  <option value="BMN" ${isBmn ? 'selected' : ''}>Barang BMN (Aset Tetap)</option>
                  <option value="Habis Pakai" ${!isBmn ? 'selected' : ''}>Barang Habis Pakai (Opname)</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Nama Barang / Perlengkapan *</label>
                <input name="nama_barang" required placeholder="${isBmn ? 'Contoh: Laptop / Printer Kartu' : 'Contoh: Kertas HVS A4 / Brosur PMB / Totebag'}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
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
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">${isBmn ? 'Jumlah *' : 'Stok Masuk *'}</label>
                  <input name="stok_total" type="number" min="0" required value="10" class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">${isBmn ? 'Dipinjam' : 'Terpakai'}</label>
                  <input name="stok_dipinjam" type="number" min="0" value="0" class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Harga Satuan (Rp)</label>
                  <input name="harga_satuan" type="number" min="0" value="0" placeholder="0" class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              ${isBmn ? `
                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Kode Barang (BMN)</label>
                    <input name="kode_barang" placeholder="Contoh: 3.10.01.02.001" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Merk / Type</label>
                    <input name="merk_type" placeholder="Contoh: Epson / Lenovo" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-2">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Thn Perolehan</label>
                    <input name="tahun_perolehan" type="number" min="1990" max="2035" placeholder="2026" class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Label BMN</label>
                    <select name="label_bmn" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white">
                      <option value="Ada">Ada</option>
                      <option value="Tidak">Tidak</option>
                    </select>
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Kondisi BMN</label>
                    <select name="kondisi_bmn" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white">
                      <option value="B">B (Baik)</option>
                      <option value="RR">RR (Rusak Ringan)</option>
                      <option value="RB">RB (Rusak Berat)</option>
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Spesifikasi</label>
                    <input name="spesifikasi" placeholder="Ukuran / spek..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Keterangan</label>
                    <input name="keterangan" placeholder="Catatan ruang / BMN" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                </div>
              ` : `
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Keterangan / Catatan Opname</label>
                  <input name="keterangan" placeholder="Contoh: Opname Desember 2026 / Sisa gudang" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              `}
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
                <h3 class="text-sm font-bold text-slate-900">${isBmn ? 'Daftar Inventaris Barang BMN' : 'Daftar Opname Barang Habis Pakai'}</h3>
                <p class="text-xs text-slate-500">${isBmn ? 'Aset tetap BMN lengkap dengan kode barang, harga perolehan, dan format SIMAK-BMN.' : 'Kontrol stok masuk, pemakaian, sisa stok, dan nilai opname barang habis pakai.'}</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.inventaris.searchQuery=this.value; AdmisiModules.inventaris.render();" placeholder="Cari barang / kategori..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
                <select onchange="AdmisiModules.inventaris.filterUnit=this.value; AdmisiModules.inventaris.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                  <option value="Semua" ${this.filterUnit === 'Semua' ? 'selected' : ''}>Semua Unit</option>
                  <option value="Admisi" ${this.filterUnit === 'Admisi' ? 'selected' : ''}>Admisi</option>
                  <option value="Promosi" ${this.filterUnit === 'Promosi' ? 'selected' : ''}>Promosi</option>
                </select>
                ${isBmn ? `
                  <button type="button" onclick="AdmisiModules.inventaris.downloadSimakBmnExcel(true)" class="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-file-excel mr-1"></i>Template SIMAK-BMN
                  </button>
                  <label class="px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-upload mr-1"></i>Upload SIMAK-BMN
                    <input type="file" accept=".xlsx,.xls,.csv" onchange="AdmisiModules.inventaris.importSimakBmnExcel(event)" class="hidden" />
                  </label>
                  <button type="button" onclick="AdmisiModules.inventaris.downloadSimakBmnExcel(false)" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-download mr-1"></i>Ekspor SIMAK-BMN
                  </button>
                  <button type="button" onclick="AdmisiModules.inventaris.printSimakBmn()" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-print mr-1"></i>Cetak SIMAK-BMN
                  </button>
                ` : `
                  <button type="button" onclick="AdmisiModules.inventaris.exportOpnameExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Opname (.xlsx)
                  </button>
                  <button type="button" onclick="AdmisiModules.inventaris.printOpnameHabisPakai()" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-print mr-1"></i>Cetak Opname
                  </button>
                `}
                <button type="button" onclick="AdmisiModules.inventaris.printBeritaAcara('', 'rekap')" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-contract mr-1"></i>Berita Acara
                </button>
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
                  <th class="pb-2.5 pr-3">${isBmn ? 'Jumlah' : 'Stok Masuk'}</th>
                  <th class="pb-2.5 pr-3">${isBmn ? 'Dipinjam' : 'Terpakai'}</th>
                  <th class="pb-2.5 pr-3">Tersedia</th>
                  <th class="pb-2.5 pr-3">Harga &amp; Total Nilai</th>
                  <th class="pb-2.5 pr-3">PIC / Keperluan</th>
                  <th class="pb-2.5 pr-3">Kondisi</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filtered.length === 0 ? '<tr><td colspan="8" class="py-10 text-center text-slate-400">Belum ada data inventaris pada kategori ini.</td></tr>' : filtered.map((b) => {
                  const totalQty = Number(b.stok_total) || 0;
                  const outQty = Number(b.stok_dipinjam) || 0;
                  const sisa = Math.max(0, totalQty - outQty);
                  const harga = Number(b.harga_satuan) || 0;
                  const nilai = totalQty * harga;
                  const condCls = b.kondisi === 'Baik' ? 'bg-emerald-50 text-emerald-700' : b.kondisi === 'Perlu Restock' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700';
                  const unitLabel = b.unit || 'Promosi';
                  const satuan = b.satuan ? ` ${escapeHtml(b.satuan)}` : '';
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(b.nama_barang)} <span class="ml-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">${escapeHtml(unitLabel)}</span></div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(b.kategori)} ${b.kode_barang ? `&bull; Kode: <span class="font-mono">${escapeHtml(b.kode_barang)}</span>` : ''} ${b.merk_type ? `&bull; ${escapeHtml(b.merk_type)}` : ''}</div>
                        ${(b.tahun_perolehan || b.label_bmn) ? `<div class="text-[10px] text-slate-400">${b.tahun_perolehan ? `Thn: ${escapeHtml(b.tahun_perolehan)}` : ''} ${b.label_bmn ? `&bull; Label BMN: ${escapeHtml(b.label_bmn)}` : ''}</div>` : ''}
                      </td>
                      <td class="py-3 pr-3 font-bold">${totalQty}${satuan}</td>
                      <td class="py-3 pr-3 font-bold text-amber-700">${outQty}${satuan}</td>
                      <td class="py-3 pr-3 font-extrabold text-emerald-700">${sisa}${satuan}</td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        <div class="font-bold text-slate-800">${harga > 0 ? formatRupiah(harga) : '-'}</div>
                        <div class="text-[10px] font-semibold text-indigo-700">${nilai > 0 ? `Total: ${formatRupiah(nilai)}` : ''}</div>
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-800">${escapeHtml(b.peminjam || '-')}</div>
                        <div class="text-[10px] text-slate-500">${escapeHtml(b.keperluan || '')} ${b.tanggal_kembali ? `(Kembali: ${escapeHtml(b.tanggal_kembali)})` : ''}</div>
                      </td>
                      <td class="py-3 pr-3"><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${condCls}">${escapeHtml(b.kondisi || 'Baik')}</span></td>
                      <td class="py-3 text-right whitespace-nowrap">
                        ${(Number(b.stok_dipinjam) || 0) > 0 ? `
                          <button type="button" onclick="AdmisiModules.inventaris.printBeritaAcara('${b.id}', 'peminjaman')" class="px-2 py-1 rounded bg-amber-50 text-amber-700 font-bold mr-1 cursor-pointer" title="Cetak Berita Acara Peminjaman"><i class="fa-solid fa-file-contract"></i></button>
                          ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.inventaris.markReturned('${b.id}')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-bold mr-1 cursor-pointer" title="Tandai Sudah Dikembalikan"><i class="fa-solid fa-rotate-left"></i></button>` : ''}
                        ` : ''}
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.inventaris.openModal('${b.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.inventaris.remove('${b.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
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
            <label class="block font-semibold text-slate-700 mb-1">Jenis Inventaris</label>
            <select name="jenis_aset" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold">
              <option value="BMN" ${this.getItemJenisAset(cur) === 'BMN' ? 'selected' : ''}>Barang BMN (Aset Tetap)</option>
              <option value="Habis Pakai" ${this.getItemJenisAset(cur) === 'Habis Pakai' ? 'selected' : ''}>Barang Habis Pakai (Opname)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Harga Satuan (Rp)</label>
            <input name="harga_satuan" type="number" min="0" value="${Number(cur.harga_satuan) || 0}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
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
    data.harga_satuan = Number(data.harga_satuan) || 0;
    data.jenis_aset = data.jenis_aset || (this.activeTab === 'habis_pakai' ? 'Habis Pakai' : 'BMN');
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

  markReturned(id) {
    const list = window.AdmisiStore.getDB().inventaris_promosi || [];
    const cur = list.find((r) => r.id === id);
    if (!cur) return;
    if (!confirm(`Tandai "${cur.nama_barang}" (${cur.stok_dipinjam} ${cur.satuan || 'unit'}) sudah dikembalikan?`)) return;
    const prevPeminjam = cur.peminjam;
    const prevJumlah = cur.stok_dipinjam;
    const updated = {
      ...cur,
      stok_dipinjam: 0,
      peminjam: '',
      tanggal_kembali: '',
      keperluan: cur.keperluan ? `${cur.keperluan} (Dikembalikan ${new Date().toISOString().slice(0, 10)})` : ''
    };
    const res = window.AdmisiStore.upsertCollectionItem('inventaris_promosi', 'inv', updated, 'inventaris');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message || 'Gagal memperbarui status.', 'error');
      return;
    }
    window.AdmisiApp.toast(`${cur.nama_barang} (${prevJumlah} ${cur.satuan || 'unit'} dari ${prevPeminjam || 'PIC'}) ditandai kembali.`, 'success');
    this.render();
  },

  printBeritaAcara(id = '', mode = 'peminjaman') {
    const db = window.AdmisiStore.getDB();
    const list = db.inventaris_promosi || [];
    const unit = db.unit_settings || {};
    const { escapeHtml } = window.AdmisiUtils;
    const items = id
      ? list.filter((x) => x.id === id)
      : list.filter((x) => (Number(x.stok_dipinjam) || 0) > 0);

    if (items.length === 0) {
      window.AdmisiApp.toast('Tidak ada barang yang sedang keluar / dipinjam untuk dicetak.', 'warning');
      return;
    }

    const first = items[0];
    const now = new Date();
    const tglIndo = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const nomorBa = `BA-INV/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    const petugas = (typeof window.AdmisiStore.getSession === 'function' ? window.AdmisiStore.getSession()?.name : '') || unit.pimpinan_unit || 'Petugas Admisi & Promosi';
    const peminjam = first.peminjam || 'Tim Roadshow / Peminjam';

    const rowsHtml = items.map((b, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td><strong>${escapeHtml(b.nama_barang)}</strong><br/><span style="font-size:10px;color:#475569;">${escapeHtml(b.unit || 'Promosi')} &bull; ${escapeHtml(b.kategori)}</span></td>
        <td style="text-align:center;">${Number(b.stok_dipinjam) || Number(b.stok_total) || 0} ${escapeHtml(b.satuan || 'unit')}</td>
        <td>${escapeHtml(b.kondisi || 'Baik')}</td>
        <td>${escapeHtml(b.keperluan || '-')}</td>
        <td style="text-align:center;">${escapeHtml(b.tanggal_kembali || '-')}</td>
      </tr>
    `).join('');

    const w = window.open('', '_blank', 'width=900,height=720');
    if (!w) { window.print(); return; }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Berita Acara Peminjaman Inventaris</title>
        <style>
          @page { margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 14mm 16mm; font-size: 12px; line-height: 1.5; }
          .kop { text-align: center; border-bottom: 2px solid #065232; padding-bottom: 10px; margin-bottom: 16px; }
          .kop h2 { margin: 0; font-size: 14px; text-transform: uppercase; color: #065232; }
          .kop p { margin: 2px 0 0; font-size: 11px; font-weight: 700; text-transform: uppercase; }
          .title { text-align: center; margin-bottom: 14px; }
          .title h3 { margin: 0; font-size: 14px; text-transform: uppercase; text-decoration: underline; }
          .title span { font-size: 11px; color: #475569; }
          table { width: 100%; border-collapse: collapse; margin: 12px 0 18px; font-size: 11px; }
          th, td { border: 1px solid #1e293b; padding: 6px 8px; text-align: left; }
          th { background: #f8fafc; text-align: center; font-weight: 700; }
          .ttd { display: flex; justify-content: space-between; margin-top: 28px; text-align: center; }
          .ttd > div { width: 42%; }
          .space { height: 64px; }
          @media print { body { margin: 14px; } }
        </style>
      </head>
      <body>
        <div class="kop">
          <h2>${escapeHtml(unit.nama_unit || 'Pusat Admisi dan Promosi')}</h2>
          <p>${escapeHtml(unit.instansi || 'UIN Siber Syekh Nurjati Cirebon')}</p>
        </div>
        <div class="title">
          <h3>BERITA ACARA SERAH TERIMA &amp; PEMINJAMAN BARANG INVENTARIS</h3>
          <span>Nomor: ${escapeHtml(nomorBa)}</span>
        </div>
        <p>Pada hari ini, <strong>${escapeHtml(tglIndo)}</strong>, telah dilakukan serah terima peminjaman perlengkapan inventaris Admisi dan Promosi kepada <strong>${escapeHtml(peminjam)}</strong> dengan rincian sebagai berikut:</p>
        <table>
          <thead>
            <tr>
              <th style="width:32px;">NO</th>
              <th>NAMA BARANG / UNIT</th>
              <th>JUMLAH</th>
              <th>KONDISI</th>
              <th>KEPERLUAN</th>
              <th>BATAS KEMBALI</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <p>Peminjam bertanggung jawab menjaga kondisi barang selama kegiatan berlangsung dan mengembalikan sesuai batas tanggal kembali yang telah ditentukan.</p>
        <div class="ttd">
          <div>
            <div>Yang Menyerahkan (Petugas),</div>
            <div class="space"></div>
            <div style="font-weight:700;text-decoration:underline;">${escapeHtml(petugas)}</div>
          </div>
          <div>
            <div>Penerima / Peminjam,</div>
            <div class="space"></div>
            <div style="font-weight:700;text-decoration:underline;">${escapeHtml(peminjam)}</div>
          </div>
        </div>
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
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
  },

  getSimakMeta() {
    const u = window.AdmisiStore.getDB().unit_settings || {};
    return {
      headerSub: 'UIN SIBER SYEKH NURJATI CIREBON',
      unitKerja: u.nama_unit || 'Pusat Admisi dan Promosi',
      namaRuangan: 'Ruang Layanan Pusat Admisi dan Promosi',
      kodeRuangan: u.kode_unit || 'ADM-UINSSC',
      standarAdm: 'SIMAK-BMN 2026'
    };
  },

  async downloadSimakBmnExcel(isTemplateOnly = false) {
    const meta = this.getSimakMeta();
    const list = isTemplateOnly ? [] : (window.AdmisiStore.getDB().inventaris_promosi || []).filter((b) => this.getItemJenisAset(b) === 'BMN');
    const headers = ['No', 'Nama Barang', 'Kode Barang', 'Merk/Type', 'Spesifikasi', 'Tahun Perolehan', 'Kondisi (B/RR/RB)', 'Label BMN (Ada/Tidak)', 'Jumlah', 'Harga Satuan', 'Total Harga', 'Keterangan'];
    const rowCount = isTemplateOnly ? 36 : Math.max(list.length, 10);

    if (typeof ExcelJS !== 'undefined') {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Sheet1', {
        pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
      });
      const thinBorder = {
        top: { style: 'thin', color: { argb: 'FF0F172A' } },
        left: { style: 'thin', color: { argb: 'FF0F172A' } },
        bottom: { style: 'thin', color: { argb: 'FF0F172A' } },
        right: { style: 'thin', color: { argb: 'FF0F172A' } }
      };

      ws.addRow(['DAFTAR INVENTARIS PUSAT ADMISI DAN PROMOSI']);
      ws.addRow([meta.headerSub]);
      ws.mergeCells(1, 1, 1, 12);
      ws.mergeCells(2, 1, 2, 12);
      ws.addRow(['Unit Kerja', isTemplateOnly ? '' : `: ${meta.unitKerja}`]);
      ws.addRow(['Nama Ruangan', isTemplateOnly ? '' : `: ${meta.namaRuangan}`]);
      ws.addRow(['Kode Ruangan', isTemplateOnly ? '' : `: ${meta.kodeRuangan}`]);
      ws.addRow(['Standar Administrasi', isTemplateOnly ? '' : `: ${meta.standarAdm}`]);
      ws.addRow([]);
      ws.getCell(1, 1).font = { name: 'Calibri', size: 13, bold: true };
      ws.getCell(1, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getCell(2, 1).font = { name: 'Calibri', size: 11, bold: true };
      ws.getCell(2, 1).alignment = { horizontal: 'center', vertical: 'middle' };

      const hRow = ws.addRow(headers);
      hRow.height = 22;
      for (let c = 1; c <= 12; c++) {
        const cell = hRow.getCell(c);
        cell.font = { name: 'Calibri', size: 10, bold: true };
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = thinBorder;
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }

      for (let i = 0; i < rowCount; i++) {
        const b = list[i];
        const condBmn = b ? (b.kondisi_bmn || (b.kondisi === 'Rusak' ? 'RB' : b.kondisi === 'Perlu Restock' ? 'RR' : 'B')) : '';
        const qty = b ? (Number(b.stok_total) || 0) : 0;
        const harga = b ? (Number(b.harga_satuan) || 0) : 0;
        const vals = b
          ? [i + 1, b.nama_barang || '', b.kode_barang || '', b.merk_type || '', b.spesifikasi || '', b.tahun_perolehan || '', condBmn, b.label_bmn || 'Ada', qty, harga, qty * harga, b.keterangan || b.keperluan || '']
          : [i + 1, '', '', '', '', '', '', '', '', '', '', ''];
        const rObj = ws.addRow(vals);
        for (let c = 1; c <= 12; c++) {
          const cell = rObj.getCell(c);
          cell.font = { name: 'Calibri', size: 10 };
          cell.border = thinBorder;
          if (c === 10 || c === 11) {
            cell.alignment = { horizontal: 'right', vertical: 'middle' };
            if (b) cell.numFmt = '#,##0';
          } else {
            cell.alignment = { horizontal: (c === 1 || c === 6 || c === 7 || c === 8 || c === 9) ? 'center' : 'left', vertical: 'middle' };
          }
        }
      }

      const widths = [6, 26, 18, 16, 18, 14, 15, 17, 10, 15, 16, 24];
      widths.forEach((w, idx) => { ws.getColumn(idx + 1).width = w; });

      const buf = await wb.xlsx.writeBuffer();
      const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = isTemplateOnly ? 'Template_Inventaris_Ruangan_SIMAK_BMN.xlsx' : `Daftar_Inventaris_Ruangan_SIMAK_BMN_${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      window.AdmisiApp.toast(isTemplateOnly ? 'Template Excel SIMAK-BMN berhasil diunduh.' : 'Ekspor Excel SIMAK-BMN berhasil diunduh.', 'success');
      return;
    }
    window.AdmisiApp.toast('Library ExcelJS belum termuat.', 'error');
  },

  importSimakBmnExcel(e) {
    const file = e.target?.files?.[0];
    if (!file) return;
    if (typeof XLSX === 'undefined') {
      window.AdmisiApp.toast('Library XLSX belum termuat.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(ev.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
        const hIdx = aoa.findIndex((r) => r.some((c) => String(c).toLowerCase().includes('nama barang')));
        if (hIdx === -1) {
          window.AdmisiApp.toast('Header "Nama Barang" tidak ditemukan. Gunakan Template SIMAK-BMN.', 'error');
          return;
        }
        const headers = aoa[hIdx].map((h) => String(h).trim().toLowerCase());
        const colIdx = (kw) => headers.findIndex((h) => h.includes(kw));
        const iNama = colIdx('nama barang');
        const iKode = colIdx('kode barang');
        const iMerk = colIdx('merk');
        const iSpek = colIdx('spesifikasi');
        const iThn = colIdx('tahun');
        const iKond = colIdx('kondisi');
        const iLabel = colIdx('label bmn');
        const iJml = colIdx('jumlah');
        const iHarga = colIdx('harga satuan');
        const iKet = colIdx('keterangan');

        let added = 0;
        for (let r = hIdx + 1; r < aoa.length; r++) {
          const row = aoa[r];
          const nama = String(row[iNama] || '').trim();
          if (!nama) continue;
          const kondBmn = String(row[iKond] || 'B').trim().toUpperCase();
          const kondApp = kondBmn === 'RB' ? 'Rusak' : kondBmn === 'RR' ? 'Perlu Restock' : 'Baik';
          const res = window.AdmisiStore.upsertCollectionItem('inventaris_promosi', 'inv', {
            jenis_aset: 'BMN',
            nama_barang: nama,
            kode_barang: iKode >= 0 ? String(row[iKode] || '').trim() : '',
            merk_type: iMerk >= 0 ? String(row[iMerk] || '').trim() : '',
            spesifikasi: iSpek >= 0 ? String(row[iSpek] || '').trim() : '',
            tahun_perolehan: iThn >= 0 ? String(row[iThn] || '').trim() : '',
            kondisi_bmn: ['B', 'RR', 'RB'].includes(kondBmn) ? kondBmn : 'B',
            kondisi: kondApp,
            label_bmn: iLabel >= 0 ? (String(row[iLabel] || 'Ada').trim() || 'Ada') : 'Ada',
            stok_total: iJml >= 0 ? (Number(row[iJml]) || 1) : 1,
            stok_dipinjam: 0,
            harga_satuan: iHarga >= 0 ? (Number(String(row[iHarga] || 0).replace(/[^\d]/g, '')) || 0) : 0,
            unit: 'Admisi & Promosi',
            kategori: 'SIMAK-BMN',
            satuan: 'unit',
            keterangan: iKet >= 0 ? String(row[iKet] || '').trim() : ''
          }, 'inventaris');
          if (res && res.ok) added += 1;
        }
        window.AdmisiApp.toast(`${added} barang SIMAK-BMN berhasil diimpor!`, 'success');
        this.render();
      } catch (err) {
        window.AdmisiApp.toast('Gagal membaca file Excel SIMAK-BMN: ' + (err?.message || 'error'), 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  },

  printSimakBmn() {
    const meta = this.getSimakMeta();
    const list = (window.AdmisiStore.getDB().inventaris_promosi || []).filter((b) => this.getItemJenisAset(b) === 'BMN');
    const { escapeHtml, formatRupiah } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const totNilai = list.reduce((s, b) => s + ((Number(b.stok_total) || 0) * (Number(b.harga_satuan) || 0)), 0);
    const w = window.open('', '_blank', 'width=1100,height=740');
    if (!w) return;
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Daftar Inventaris Pusat Admisi dan Promosi</title>
      <style>@page{size:landscape;margin:0;} body{font-family:Calibri,Arial,sans-serif;font-size:11px;color:#0f172a;margin:0;padding:10mm 12mm;} table{width:100%;border-collapse:collapse;margin-top:8px;} th,td{border:1px solid #0f172a;padding:4px 6px;} th{background:#f8fafc;text-align:center;} .ctr{text-align:center;} .num{text-align:right;} .meta{border:none;margin:6px 0 8px;} .meta td{border:none;padding:1px 6px 1px 0;font-size:11px;}</style>
      </head><body>
      <div style="text-align:center;margin-bottom:8px;">
        <div style="font-size:15px;font-weight:800;letter-spacing:0.3px;">DAFTAR INVENTARIS PUSAT ADMISI DAN PROMOSI</div>
        <div style="font-size:12px;font-weight:700;margin-top:2px;">${escapeHtml(meta.headerSub)}</div>
      </div>
      <table class="meta">
        <tr><td style="width:140px;">Unit Kerja</td><td>: ${escapeHtml(meta.unitKerja)}</td></tr>
        <tr><td>Nama Ruangan</td><td>: ${escapeHtml(meta.namaRuangan)}</td></tr>
        <tr><td>Kode Ruangan</td><td>: ${escapeHtml(meta.kodeRuangan)}</td></tr>
        <tr><td>Standar Administrasi</td><td>: ${escapeHtml(meta.standarAdm)}</td></tr>
      </table>
      <table>
        <thead>
          <tr>
            <th>No</th><th>Nama Barang</th><th>Kode Barang</th><th>Merk/Type</th><th>Spesifikasi</th>
            <th>Thn Perolehan</th><th>Kondisi (B/RR/RB)</th><th>Label BMN</th><th>Jumlah</th><th>Harga Satuan</th><th>Total Harga</th><th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          ${list.length === 0 ? '<tr><td colspan="12" class="ctr">Belum ada data barang BMN.</td></tr>' : list.map((b, i) => {
            const cond = b.kondisi_bmn || (b.kondisi === 'Rusak' ? 'RB' : b.kondisi === 'Perlu Restock' ? 'RR' : 'B');
            const qty = Number(b.stok_total) || 0;
            const harga = Number(b.harga_satuan) || 0;
            return `<tr>
              <td class="ctr">${i + 1}</td>
              <td>${escapeHtml(b.nama_barang)}</td>
              <td>${escapeHtml(b.kode_barang || '-')}</td>
              <td>${escapeHtml(b.merk_type || '-')}</td>
              <td>${escapeHtml(b.spesifikasi || '-')}</td>
              <td class="ctr">${escapeHtml(b.tahun_perolehan || '-')}</td>
              <td class="ctr">${escapeHtml(cond)}</td>
              <td class="ctr">${escapeHtml(b.label_bmn || 'Ada')}</td>
              <td class="ctr">${qty}</td>
              <td class="num">${harga > 0 ? formatRupiah(harga) : '-'}</td>
              <td class="num">${harga > 0 ? formatRupiah(qty * harga) : '-'}</td>
              <td>${escapeHtml(b.keterangan || b.keperluan || '-')}</td>
            </tr>`;
          }).join('')}
        </tbody>
        ${list.length > 0 ? `<tfoot><tr style="font-weight:700;background:#f8fafc;"><td colspan="10" style="text-align:right;">TOTAL NILAI ASET BMN</td><td class="num">${formatRupiah(totNilai)}</td><td></td></tr></tfoot>` : ''}
      </table>
      ${sigHtml}
      <script>window.onload=()=>window.print();</script>
      </body></html>`);
    w.document.close();
  },

  async exportOpnameExcel() {
    const list = (window.AdmisiStore.getDB().inventaris_promosi || []).filter((b) => this.getItemJenisAset(b) === 'Habis Pakai');
    const headers = ['No', 'Nama Barang', 'Kategori', 'Satuan', 'Stok Masuk', 'Terpakai', 'Sisa Stok', 'Harga Satuan', 'Total Nilai', 'Status / Kondisi', 'Keterangan'];
    let totNilai = 0;
    const rows = list.map((b, i) => {
      const masuk = Number(b.stok_total) || 0;
      const pakai = Number(b.stok_dipinjam) || 0;
      const sisa = Math.max(0, masuk - pakai);
      const harga = Number(b.harga_satuan) || 0;
      const nilai = masuk * harga;
      totNilai += nilai;
      return [i + 1, b.nama_barang, b.kategori, b.satuan || 'unit', masuk, pakai, sisa, harga, nilai, b.kondisi || 'Baik', b.keterangan || b.keperluan || '-'];
    });
    const totalRow = ['JUMLAH', '', '', '', '', '', '', '', totNilai, '', ''];
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Opname_Barang_Habis_Pakai_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheetName: 'Opname Habis Pakai',
      title: 'LAPORAN OPNAME BARANG HABIS PAKAI - PUSAT ADMISI DAN PROMOSI',
      headers,
      rows,
      totalRow,
      numericCols: [4, 5, 6, 7, 8],
      colWidths: [5, 28, 18, 10, 12, 12, 12, 15, 16, 15, 24]
    });
    window.AdmisiApp.toast('File Opname Barang Habis Pakai berhasil diunduh.', 'success');
  },

  printOpnameHabisPakai() {
    const list = (window.AdmisiStore.getDB().inventaris_promosi || []).filter((b) => this.getItemJenisAset(b) === 'Habis Pakai');
    const { escapeHtml, formatRupiah } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const totNilai = list.reduce((s, b) => s + ((Number(b.stok_total) || 0) * (Number(b.harga_satuan) || 0)), 0);
    const w = window.open('', '_blank', 'width=1050,height=740');
    if (!w) return;
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Opname Barang Habis Pakai</title>
      <style>@page{size:landscape;margin:0;} body{font-family:Calibri,Arial,sans-serif;font-size:11px;color:#0f172a;margin:0;padding:10mm 12mm;} table{width:100%;border-collapse:collapse;margin-top:8px;} th,td{border:1px solid #0f172a;padding:4px 6px;} th{background:#f8fafc;text-align:center;} .ctr{text-align:center;} .num{text-align:right;}</style>
      </head><body>
      <div style="text-align:center;margin-bottom:10px;">
        <div style="font-size:15px;font-weight:800;">LAPORAN OPNAME BARANG HABIS PAKAI</div>
        <div style="font-size:12px;font-weight:700;">PUSAT ADMISI DAN PROMOSI &bull; UIN SIBER SYEKH NURJATI CIREBON</div>
      </div>
      <table>
        <thead>
          <tr><th>No</th><th>Nama Barang</th><th>Kategori</th><th>Satuan</th><th>Stok Masuk</th><th>Terpakai</th><th>Sisa Stok</th><th>Harga Satuan</th><th>Total Nilai</th><th>Kondisi</th><th>Keterangan</th></tr>
        </thead>
        <tbody>
          ${list.length === 0 ? '<tr><td colspan="11" class="ctr">Belum ada data barang habis pakai.</td></tr>' : list.map((b, i) => {
            const masuk = Number(b.stok_total) || 0;
            const pakai = Number(b.stok_dipinjam) || 0;
            const sisa = Math.max(0, masuk - pakai);
            const harga = Number(b.harga_satuan) || 0;
            return `<tr>
              <td class="ctr">${i + 1}</td>
              <td>${escapeHtml(b.nama_barang)}</td>
              <td>${escapeHtml(b.kategori)}</td>
              <td class="ctr">${escapeHtml(b.satuan || 'unit')}</td>
              <td class="ctr">${masuk}</td>
              <td class="ctr">${pakai}</td>
              <td class="ctr"><b>${sisa}</b></td>
              <td class="num">${harga > 0 ? formatRupiah(harga) : '-'}</td>
              <td class="num">${harga > 0 ? formatRupiah(masuk * harga) : '-'}</td>
              <td class="ctr">${escapeHtml(b.kondisi || 'Baik')}</td>
              <td>${escapeHtml(b.keterangan || b.keperluan || '-')}</td>
            </tr>`;
          }).join('')}
        </tbody>
        ${list.length > 0 ? `<tfoot><tr style="font-weight:700;background:#f8fafc;"><td colspan="8" style="text-align:right;">TOTAL NILAI OPNAME</td><td class="num">${formatRupiah(totNilai)}</td><td colspan="2"></td></tr></tfoot>` : ''}
      </table>
      ${sigHtml}
      <script>window.onload=()=>window.print();</script>
      </body></html>`);
    w.document.close();
  }
};
