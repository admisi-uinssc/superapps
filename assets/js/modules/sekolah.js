window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.sekolah = {
  searchQuery: '',
  filterStatus: 'Semua',
  filterKota: 'Semua',
  filterJenjang: 'Semua',

  waUrl(phone, sekolahName) {
    let n = String(phone || '').replace(/\D/g, '');
    if (n.startsWith('0')) n = '62' + n.slice(1);
    if (!n.startsWith('62') && n) n = '62' + n;
    if (n.length < 9) return '';
    const msg = `Assalamu'alaikum Wr. Wb.\nSalam hangat dari Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon kepada Bapak/Ibu Guru BK ${sekolahName}.`;
    return `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
  },

  render() {
    let list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const seed = window.AdmisiData?.INITIAL_DB?.sekolah_mitra || [];
    if (list.length < 100 && seed.length >= 100) {
      const existingIds = new Set(list.map((s) => s.id));
      seed.forEach((s) => {
        if (!existingIds.has(s.id)) list.push(JSON.parse(JSON.stringify(s)));
      });
      window.AdmisiStore.getDB().sekolah_mitra = list;
    }
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;

    const regions = [
      { id: 'Semua', label: 'Semua Wilayah' },
      { id: 'Kota Cirebon', label: 'Kota Cirebon' },
      { id: 'Kab. Cirebon', label: 'Kabupaten Cirebon' },
      { id: 'Kab. Kuningan', label: 'Kabupaten Kuningan' },
      { id: 'Kab. Majalengka', label: 'Kabupaten Majalengka' },
      { id: 'Kab. Indramayu', label: 'Kabupaten Indramayu' }
    ];

    const q = (this.searchQuery || '').toLowerCase();
    const filtered = list.filter((s) => {
      const mQ = !q ||
        (s.nama_sekolah || '').toLowerCase().includes(q) ||
        (s.kota || '').toLowerCase().includes(q) ||
        (s.alamat || '').toLowerCase().includes(q) ||
        (s.telepon || '').toLowerCase().includes(q) ||
        (s.nama_guru_bk || '').toLowerCase().includes(q);
      const mS = this.filterStatus === 'Semua' || s.status_kunjungan === this.filterStatus;
      const mK = this.filterKota === 'Semua' || s.kota === this.filterKota;
      const mJ = this.filterJenjang === 'Semua' || s.jenjang === this.filterJenjang;
      return mQ && mS && mK && mJ;
    });

    const regionBase = list.filter((s) => this.filterKota === 'Semua' || s.kota === this.filterKota);
    const total = regionBase.length;
    const sudah = regionBase.filter((s) => s.status_kunjungan === 'Sudah Dikunjungi').length;
    const belum = regionBase.filter((s) => s.status_kunjungan === 'Belum Dikunjungi').length;
    const potensi = regionBase.reduce((sum, s) => sum + (Number(s.estimasi_siswa) || 0), 0);

    const badge = (st) => {
      if (st === 'Sudah Dikunjungi') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      if (st === 'Dijadwalkan') return 'bg-amber-50 text-amber-700 border-amber-200';
      return 'bg-slate-100 text-slate-600 border-slate-200';
    };

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <!-- Sub-Menu Daftar Sekolah per Kota / Kabupaten -->
        <div class="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs flex flex-wrap gap-1.5">
          ${regions.map((reg) => {
            const cnt = reg.id === 'Semua' ? list.length : list.filter((s) => s.kota === reg.id).length;
            const active = this.filterKota === reg.id;
            return `
              <button type="button" onclick="AdmisiModules.sekolah.filterKota='${reg.id}'; AdmisiModules.sekolah.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                active ? 'bg-[#065232] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }">
                <span>${reg.label}</span>
                <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}">${cnt}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Sekolah Mitra</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sudah Dikunjungi</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${sudah}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Belum Dikunjungi</div>
            <div class="text-2xl font-extrabold text-amber-600 mt-1">${belum}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Potensi Siswa XII</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${potensi.toLocaleString('id-ID')}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Inline Tambah Sekolah Mitra -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Form Input Sekolah Mitra</h3>
            <p class="text-xs text-slate-500 mb-4">Catat data sekolah sasaran &amp; kontak Guru BK.</p>
            <form onsubmit="AdmisiModules.sekolah.submit(event)" class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Nama Sekolah / Pesantren *</label>
                <input name="nama_sekolah" required placeholder="Contoh: SMAN 2 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div class="grid grid-cols-3 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Jenjang</label>
                  <select name="jenjang" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="SMA">SMA</option>
                    <option value="MA">MA</option>
                    <option value="SMK">SMK</option>
                    <option value="Pesantren">Pesantren</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Status</label>
                  <select name="status_sekolah" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="Negeri">Negeri</option>
                    <option value="Swasta">Swasta</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Kota / Kab. *</label>
                  <select name="kota" required class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    ${regions.filter((r) => r.id !== 'Semua').map((r) => `<option value="${r.id}" ${this.filterKota === r.id ? 'selected' : ''}>${r.label}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Alamat Sekolah *</label>
                <input name="alamat" required placeholder="Jl. ..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Telepon Sekolah</label>
                  <input name="telepon" placeholder="(0231) ..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">No. WA Guru BK</label>
                  <input name="no_wa_bk" placeholder="08xxx" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Nama Guru BK / PIC</label>
                <input name="nama_guru_bk" placeholder="Nama PIC / BK" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Estimasi Siswa XII</label>
                  <input name="estimasi_siswa" type="number" min="0" value="150" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Status Kunjungan</label>
                  <select name="status_kunjungan" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="Belum Dikunjungi">Belum Dikunjungi</option>
                    <option value="Dijadwalkan">Dijadwalkan</option>
                    <option value="Sudah Dikunjungi">Sudah Dikunjungi</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Catatan</label>
                <textarea name="catatan" rows="2" placeholder="Catatan potensi / jadwal..." class="w-full px-3 py-2 rounded-xl border border-slate-200"></textarea>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
                <i class="fa-solid fa-plus mr-1.5"></i>Simpan Sekolah Mitra
              </button>
            </form>
          </div>

          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.sekolah.searchQuery=this.value; AdmisiModules.sekolah.render();" placeholder="Cari nama, alamat, telp..." class="px-3 py-2 rounded-xl border border-slate-200 text-xs w-48" />
                <select onchange="AdmisiModules.sekolah.filterJenjang=this.value; AdmisiModules.sekolah.render();" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="Semua" ${this.filterJenjang === 'Semua' ? 'selected' : ''}>Semua Jenjang</option>
                  <option value="SMA" ${this.filterJenjang === 'SMA' ? 'selected' : ''}>SMA</option>
                  <option value="MA" ${this.filterJenjang === 'MA' ? 'selected' : ''}>MA</option>
                  <option value="SMK" ${this.filterJenjang === 'SMK' ? 'selected' : ''}>SMK</option>
                </select>
                <select onchange="AdmisiModules.sekolah.filterStatus=this.value; AdmisiModules.sekolah.render();" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="Semua" ${this.filterStatus === 'Semua' ? 'selected' : ''}>Semua Status</option>
                  <option value="Belum Dikunjungi" ${this.filterStatus === 'Belum Dikunjungi' ? 'selected' : ''}>Belum Dikunjungi</option>
                  <option value="Dijadwalkan" ${this.filterStatus === 'Dijadwalkan' ? 'selected' : ''}>Dijadwalkan</option>
                  <option value="Sudah Dikunjungi" ${this.filterStatus === 'Sudah Dikunjungi' ? 'selected' : ''}>Sudah Dikunjungi</option>
                </select>
              </div>
              <button type="button" onclick="AdmisiModules.sekolah.exportCSV()" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1.5"></i>Export CSV
              </button>
            </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Sekolah &amp; Alamat</th>
                  <th class="pb-2.5 pr-3">Wilayah</th>
                  <th class="pb-2.5 pr-3">Telpon &amp; Guru BK</th>
                  <th class="pb-2.5 pr-3">Potensi</th>
                  <th class="pb-2.5 pr-3">Status</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filtered.length === 0 ? '<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada data sekolah mitra.</td></tr>' : filtered.map((s) => {
                  const wa = this.waUrl(s.no_wa_bk, s.nama_sekolah);
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(s.nama_sekolah)} <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 ml-1">${escapeHtml(s.jenjang)} ${escapeHtml(s.status_sekolah || '')}</span></div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(s.alamat || '-')}</div>
                      </td>
                      <td class="py-3 pr-3 text-slate-700 whitespace-nowrap">${escapeHtml(s.kota || '-')}</td>
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-800"><i class="fa-solid fa-phone text-slate-400 mr-1 text-[10px]"></i>${escapeHtml(s.telepon || '-')}</div>
                        ${s.nama_guru_bk ? `<div class="text-[10px] text-slate-500">${escapeHtml(s.nama_guru_bk)}</div>` : ''}
                        ${wa ? `<a href="${wa}" target="_blank" class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"><i class="fa-brands fa-whatsapp"></i>${escapeHtml(s.no_wa_bk)}</a>` : ''}
                      </td>
                      <td class="py-3 pr-3 font-bold text-slate-700">${Number(s.estimasi_siswa) || 0} siswa</td>
                      <td class="py-3 pr-3"><span class="px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${badge(s.status_kunjungan)}">${escapeHtml(s.status_kunjungan)}</span></td>
                      <td class="py-3 text-right whitespace-nowrap">
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.sekolah.openModal('${s.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.sekolah.remove('${s.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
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
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const cur = id ? list.find((r) => r.id === id) || {} : {};
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      id ? 'Edit Sekolah Mitra' : 'Tambah Sekolah Mitra',
      `
      <form onsubmit="AdmisiModules.sekolah.submit(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id || '')}" />
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-700 mb-1">Nama Sekolah / Pesantren *</label>
            <input name="nama_sekolah" required value="${escapeHtml(cur.nama_sekolah || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jenjang</label>
            <select name="jenjang" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['SMA', 'MA', 'SMK', 'Pesantren'].map((j) => `<option value="${j}" ${cur.jenjang === j ? 'selected' : ''}>${j}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Alamat Sekolah</label>
            <input name="alamat" value="${escapeHtml(cur.alamat || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Telepon Sekolah</label>
            <input name="telepon" value="${escapeHtml(cur.telepon || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kota / Kabupaten *</label>
            <input name="kota" required value="${escapeHtml(cur.kota || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status Kunjungan</label>
            <select name="status_kunjungan" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['Belum Dikunjungi', 'Dijadwalkan', 'Sudah Dikunjungi'].map((st) => `<option value="${st}" ${cur.status_kunjungan === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Guru BK / PIC</label>
            <input name="nama_guru_bk" value="${escapeHtml(cur.nama_guru_bk || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">No. WA Guru BK</label>
            <input name="no_wa_bk" value="${escapeHtml(cur.no_wa_bk || '')}" placeholder="08xxx" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Estimasi Siswa XII</label>
            <input name="estimasi_siswa" type="number" min="0" value="${Number(cur.estimasi_siswa) || 0}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Catatan</label>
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
    data.estimasi_siswa = Number(data.estimasi_siswa) || 0;
    const res = window.AdmisiStore.upsertCollectionItem('sekolah_mitra', 'sek', data, 'sekolah');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data sekolah mitra disimpan!', 'success');
    this.render();
  },

  remove(id) {
    if (!confirm('Hapus data sekolah mitra ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('sekolah_mitra', id, 'sekolah');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Data sekolah dihapus.', 'success');
    this.render();
  },

  exportCSV() {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const headers = ['Nama Sekolah', 'Jenjang', 'Status Sekolah', 'Wilayah', 'Alamat', 'Telepon', 'Guru BK', 'No WA BK', 'Estimasi Siswa', 'Status Kunjungan', 'Catatan'];
    const rows = list.map((s) => [s.nama_sekolah, s.jenjang, s.status_sekolah || '', s.kota, s.alamat || '', s.telepon || '', s.nama_guru_bk, s.no_wa_bk, s.estimasi_siswa, s.status_kunjungan, s.catatan]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Database_Sekolah_Mitra_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }
};
