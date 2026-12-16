window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.sekolah = {
  searchQuery: '',
  filterStatus: 'Semua',
  filterKota: 'Semua',
  filterJenjang: 'Semua',
  activeTab: 'daftar',
  selectedWaIds: {},
  selectedIgIds: {},
  waMessage: "Assalamu'alaikum Wr. Wb.\nSalam hangat dari Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon kepada Bapak/Ibu {guru_bk} ({sekolah}).\n\nKami menginformasikan pembukaan Penerimaan Mahasiswa Baru (PMB) UIN Siber Syekh Nurjati Cirebon. Informasi lengkap jalur masuk & beasiswa dapat diakses di https://pmb.uinssc.ac.id/.\n\nTerima kasih.",
  igMessage: "Assalamu'alaikum Admin / Humas {sekolah} 👋\nSalam hangat dari Pusat Admisi & Promosi UIN Siber Syekh Nurjati Cirebon (@uinssc / @admisiuinssc).\n\nKami ingin mengajak {sekolah} untuk berkolaborasi konten (IG Collab / Repost Story) seputar Informasi PMB & Beasiswa UIN Siber Syekh Nurjati Cirebon untuk siswa kelas XII. Jika berkenan, kami siap kirimkan materi poster/reels-nya. Terima kasih! 🙏",

  getIgHandle(raw) {
    let val = String(raw || '').trim();
    if (!val || val === '-') return '';
    val = val.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').split(/[/?#]/)[0].replace(/^@+/, '').trim();
    return val ? `@${val}` : '';
  },

  igUrl(raw) {
    const handle = this.getIgHandle(raw);
    if (!handle) return '';
    return `https://www.instagram.com/${handle.slice(1)}/`;
  },

  buildIgMsg(s, templateMsg) {
    const raw = templateMsg !== undefined ? templateMsg : this.igMessage;
    return String(raw || '').replace(/\{sekolah\}/gi, s?.nama_sekolah || 'Sekolah Mitra');
  },

  normalizeWa(phone) {
    let n = String(phone || '').replace(/\D/g, '');
    if (n.startsWith('0')) n = '62' + n.slice(1);
    if (!n.startsWith('62') && n) n = '62' + n;
    return n.length >= 9 ? n : '';
  },

  getWaRaw(s) {
    if (!s) return '';
    if (this.normalizeWa(s.no_wa_bk)) return String(s.no_wa_bk).trim();
    const telDigits = String(s.telepon || '').replace(/\D/g, '');
    if ((telDigits.startsWith('08') || telDigits.startsWith('628')) && telDigits.length >= 9) {
      return String(s.telepon).trim();
    }
    return '';
  },

  buildPersonalMsg(s, templateMsg) {
    const raw = templateMsg !== undefined ? templateMsg : this.waMessage;
    const guru = s?.nama_guru_bk ? `Guru BK (${s.nama_guru_bk})` : 'Guru BK / PIC';
    return String(raw || '')
      .replace(/\{sekolah\}/gi, s?.nama_sekolah || 'Sekolah Mitra')
      .replace(/\{guru_bk\}/gi, guru);
  },

  waUrl(phone, sekolahName, customMsg) {
    const n = this.normalizeWa(phone);
    if (!n) return '';
    const msg = customMsg || `Assalamu'alaikum Wr. Wb.\nSalam hangat dari Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon kepada Bapak/Ibu Guru BK ${sekolahName}.`;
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
        (s.nama_guru_bk || '').toLowerCase().includes(q) ||
        (s.instagram || '').toLowerCase().includes(q);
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
    const waRegionBase = regionBase.filter((s) => Boolean(this.getWaRaw(s)));
    const waFiltered = filtered.filter((s) => Boolean(this.getWaRaw(s)));
    const selectedWaCount = waFiltered.filter((s) => this.selectedWaIds[s.id]).length;
    const igRegionBase = regionBase.filter((s) => Boolean(this.getIgHandle(s.instagram)));
    const igFiltered = filtered.filter((s) => Boolean(this.getIgHandle(s.instagram)));
    const selectedIgCount = igFiltered.filter((s) => this.selectedIgIds[s.id]).length;

    const badge = (st) => {
      if (st === 'Sudah Dikunjungi') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      if (st === 'Dijadwalkan') return 'bg-amber-50 text-amber-700 border-amber-200';
      return 'bg-slate-100 text-slate-600 border-slate-200';
    };

    const mainViewHtml = this.activeTab === 'ig_collab'
      ? `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <!-- Left: Composer Pesan DM & Kolaborasi IG PMB -->
          <div class="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit space-y-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <i class="fa-brands fa-instagram text-pink-600 text-base"></i>DM &amp; Kolaborasi Konten Instagram PMB
              </h3>
              <p class="text-xs text-slate-500 mt-0.5">
                Siapkan pesan ajakan kolaborasi konten atau tag akun resmi sekolah. Gunakan <code class="text-pink-600">{sekolah}</code> untuk nama sekolah otomatis.
              </p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">Template Ajakan Kolaborasi</label>
              <div class="flex flex-wrap gap-1.5">
                <button type="button" onclick="AdmisiModules.sekolah.applyIgTemplate('collab')" class="px-2.5 py-1 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-800 text-[11px] font-bold cursor-pointer">Kolaborasi Reels/Feed PMB</button>
                <button type="button" onclick="AdmisiModules.sekolah.applyIgTemplate('live')" class="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 text-[11px] font-bold cursor-pointer">Undangan IG Live / Podcast</button>
                <button type="button" onclick="AdmisiModules.sekolah.applyIgTemplate('beasiswa')" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer">Repost Info Beasiswa</button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Isi Pesan DM / Ajakan Kolaborasi</label>
              <textarea id="sekolah-ig-message" rows="6" oninput="AdmisiModules.sekolah.igMessage=this.value" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500">${escapeHtml(this.igMessage)}</textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onclick="AdmisiModules.sekolah.openIgSelected(false)" class="py-2.5 px-3 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-brands fa-instagram mr-1.5"></i>Buka IG Terpilih (${selectedIgCount})
              </button>
              <button type="button" onclick="AdmisiModules.sekolah.openIgSelected(true)" class="py-2.5 px-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-paper-plane mr-1.5"></i>Buka Semua IG (${igFiltered.length})
              </button>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="AdmisiModules.sekolah.copyAllIgHandles()" class="py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                <i class="fa-regular fa-copy mr-1"></i>Salin Semua @IG
              </button>
              <button type="button" onclick="AdmisiModules.sekolah.copyIgMessage()" class="py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                <i class="fa-regular fa-paste mr-1"></i>Salin Teks DM
              </button>
            </div>

            <button type="button" onclick="AdmisiModules.sekolah.exportIgCSV()" class="w-full py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-800 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1.5"></i>Export Daftar Instagram Sekolah (CSV)
            </button>

            <div class="p-3 rounded-xl bg-indigo-50/80 border border-indigo-200 text-[11px] text-indigo-900">
              <i class="fa-solid fa-circle-info mr-1"></i>Klik <strong>Salin &amp; Buka IG</strong> pada baris sekolah untuk menyalin pesan DM otomatis dan membuka profil Instagram sekolah tersebut, lalu tinggal <em>Paste</em> di DM. Gunakan <strong>Salin Semua @IG</strong> untuk tag/mention kolaborasi konten PMB.
            </div>
          </div>

          <!-- Right: Daftar Akun Instagram Resmi Sekolah -->
          <div class="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Daftar Instagram Resmi Sekolah (${igFiltered.length})</h3>
                <p class="text-[11px] text-slate-500">Akun IG sekolah untuk DM, mention, atau ajakan kolaborasi konten PMB.</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.sekolah.searchQuery=this.value; AdmisiModules.sekolah.render();" placeholder="Cari sekolah / @ig..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
                <select onchange="AdmisiModules.sekolah.filterJenjang=this.value; AdmisiModules.sekolah.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="Semua" ${this.filterJenjang === 'Semua' ? 'selected' : ''}>Semua Jenjang</option>
                  <option value="SMA" ${this.filterJenjang === 'SMA' ? 'selected' : ''}>SMA</option>
                  <option value="MA" ${this.filterJenjang === 'MA' ? 'selected' : ''}>MA</option>
                  <option value="SMK" ${this.filterJenjang === 'SMK' ? 'selected' : ''}>SMK</option>
                </select>
              </div>
            </div>

            <div class="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
              <label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" ${igFiltered.length > 0 && selectedIgCount === igFiltered.length ? 'checked' : ''} onchange="AdmisiModules.sekolah.toggleIgAll(this.checked)" class="rounded border-slate-300 text-pink-600 cursor-pointer" />
                <span>Pilih Semua (${igFiltered.length} Sekolah)</span>
              </label>
              <span class="text-[11px] text-pink-700 font-semibold">${selectedIgCount} dipilih</span>
            </div>

            <div class="overflow-x-auto max-h-[540px] overflow-y-auto custom-scrollbar">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2 pr-2 w-8"></th>
                    <th class="pb-2 pr-3">Sekolah &amp; Wilayah</th>
                    <th class="pb-2 pr-3">Instagram Resmi</th>
                    <th class="pb-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${igFiltered.length === 0 ? '<tr><td colspan="4" class="py-10 text-center text-slate-400">Belum ada akun Instagram sekolah di filter ini. Klik tombol Edit pada Daftar Sekolah untuk menambahkan @username IG sekolah.</td></tr>' : igFiltered.map((s) => {
                    const igHandle = this.getIgHandle(s.instagram);
                    const igLink = this.igUrl(s.instagram);
                    const checked = Boolean(this.selectedIgIds[s.id]);
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-2.5 pr-2">
                          <input type="checkbox" ${checked ? 'checked' : ''} onchange="AdmisiModules.sekolah.toggleIgOne('${s.id}', this.checked)" class="sekolah-ig-check rounded border-slate-300 text-pink-600 cursor-pointer" value="${escapeHtml(igHandle)}" data-id="${s.id}" />
                        </td>
                        <td class="py-2.5 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(s.nama_sekolah)}</div>
                          <div class="text-[10px] text-slate-500">${escapeHtml(s.jenjang)} ${escapeHtml(s.status_sekolah || '')} &bull; ${escapeHtml(s.kota || '-')}</div>
                        </td>
                        <td class="py-2.5 pr-3 whitespace-nowrap">
                          <a href="${igLink}" target="_blank" class="inline-flex items-center gap-1 font-bold text-pink-700 hover:underline">
                            <i class="fa-brands fa-instagram"></i>${escapeHtml(igHandle)}
                          </a>
                        </td>
                        <td class="py-2.5 text-right whitespace-nowrap">
                          <button type="button" onclick="AdmisiModules.sekolah.openIgWithCopy('${s.id}')" class="px-2.5 py-1 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 font-bold mr-1 cursor-pointer" title="Salin Pesan DM & Buka Instagram">
                            <i class="fa-brands fa-instagram mr-1"></i>Salin &amp; Buka IG
                          </button>
                          ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.sekolah.openModal('${s.id}')" class="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold cursor-pointer" title="Edit IG"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `
      : this.activeTab === 'wa_share'
      ? `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <!-- Left: Composer & Broadcast WA Sekolah -->
          <div class="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit space-y-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <i class="fa-brands fa-whatsapp text-emerald-600 text-base"></i>Share Informasi ke Sekolah (WhatsApp)
              </h3>
              <p class="text-xs text-slate-500 mt-0.5">
                Tulis informasi sekali, lalu bagikan ke sekolah yang memiliki nomor WA aktif. Gunakan <code class="text-indigo-600">{sekolah}</code> &amp; <code class="text-indigo-600">{guru_bk}</code> untuk personalisasi otomatis.
              </p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">Template Informasi Cepat</label>
              <div class="flex flex-wrap gap-1.5">
                <button type="button" onclick="AdmisiModules.sekolah.applyWaTemplate('pmb')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold cursor-pointer">Info PMB 2027</button>
                <button type="button" onclick="AdmisiModules.sekolah.applyWaTemplate('kunjungan')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[11px] font-bold cursor-pointer">Surat / Izin Sosialisasi</button>
                <button type="button" onclick="AdmisiModules.sekolah.applyWaTemplate('beasiswa')" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer">Info Beasiswa &amp; KIP-K</button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Isi Pesan Informasi</label>
              <textarea id="sekolah-wa-message" rows="6" oninput="AdmisiModules.sekolah.waMessage=this.value" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600">${escapeHtml(this.waMessage)}</textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onclick="AdmisiModules.sekolah.broadcastWaSelected(false)" class="py-2.5 px-3 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
                <i class="fa-brands fa-whatsapp mr-1.5"></i>Share Terpilih (${selectedWaCount})
              </button>
              <button type="button" onclick="AdmisiModules.sekolah.broadcastWaSelected(true)" class="py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-bullhorn mr-1.5"></i>Share Semua (${waFiltered.length})
              </button>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="AdmisiModules.sekolah.copyAllWaNumbers()" class="py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                <i class="fa-regular fa-copy mr-1"></i>Salin Semua No. WA
              </button>
              <button type="button" onclick="AdmisiModules.sekolah.copyWaMessage()" class="py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                <i class="fa-regular fa-paste mr-1"></i>Salin Teks Pesan
              </button>
            </div>

            <button type="button" onclick="AdmisiModules.sekolah.exportWaCSV()" class="w-full py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1.5"></i>Export Daftar WA Sekolah (CSV)
            </button>

            <div class="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-900">
              <i class="fa-solid fa-circle-info mr-1"></i>Daftar ini otomatis menghimpun sekolah yang memiliki <strong>No. WA Guru BK</strong> atau <strong>Nomor HP Sekolah (08xxx)</strong>. Izinkan pop-up browser saat klik <strong>Share Semua</strong> agar WhatsApp terbuka berurutan.
            </div>
          </div>

          <!-- Right: Daftar Sekolah yang Memiliki WA -->
          <div class="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Daftar Sekolah dengan Nomor WhatsApp (${waFiltered.length})</h3>
                <p class="text-[11px] text-slate-500">Klik tombol WA di tiap baris untuk kirim personal atau centang untuk kirim massal.</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.sekolah.searchQuery=this.value; AdmisiModules.sekolah.render();" placeholder="Cari sekolah / WA..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
                <select onchange="AdmisiModules.sekolah.filterJenjang=this.value; AdmisiModules.sekolah.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="Semua" ${this.filterJenjang === 'Semua' ? 'selected' : ''}>Semua Jenjang</option>
                  <option value="SMA" ${this.filterJenjang === 'SMA' ? 'selected' : ''}>SMA</option>
                  <option value="MA" ${this.filterJenjang === 'MA' ? 'selected' : ''}>MA</option>
                  <option value="SMK" ${this.filterJenjang === 'SMK' ? 'selected' : ''}>SMK</option>
                </select>
              </div>
            </div>

            <div class="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
              <label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" ${waFiltered.length > 0 && selectedWaCount === waFiltered.length ? 'checked' : ''} onchange="AdmisiModules.sekolah.toggleWaAll(this.checked)" class="rounded border-slate-300 text-emerald-600 cursor-pointer" />
                <span>Pilih Semua (${waFiltered.length} Sekolah)</span>
              </label>
              <span class="text-[11px] text-emerald-700 font-semibold">${selectedWaCount} dipilih</span>
            </div>

            <div class="overflow-x-auto max-h-[540px] overflow-y-auto custom-scrollbar">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2 pr-2 w-8"></th>
                    <th class="pb-2 pr-3">Sekolah &amp; Wilayah</th>
                    <th class="pb-2 pr-3">Guru BK / PIC</th>
                    <th class="pb-2 pr-3">No. WhatsApp</th>
                    <th class="pb-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${waFiltered.length === 0 ? '<tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada sekolah di filter ini yang memiliki nomor WhatsApp (08xxx). Tambahkan No. WA Guru BK pada menu Edit Sekolah.</td></tr>' : waFiltered.map((s) => {
                    const waRaw = this.getWaRaw(s);
                    const checked = Boolean(this.selectedWaIds[s.id]);
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-2.5 pr-2">
                          <input type="checkbox" ${checked ? 'checked' : ''} onchange="AdmisiModules.sekolah.toggleWaOne('${s.id}', this.checked)" class="sekolah-wa-check rounded border-slate-300 text-emerald-600 cursor-pointer" value="${escapeHtml(waRaw)}" data-id="${s.id}" />
                        </td>
                        <td class="py-2.5 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(s.nama_sekolah)}</div>
                          <div class="text-[10px] text-slate-500">${escapeHtml(s.jenjang)} ${escapeHtml(s.status_sekolah || '')} &bull; ${escapeHtml(s.kota || '-')}</div>
                        </td>
                        <td class="py-2.5 pr-3 text-slate-700">${escapeHtml(s.nama_guru_bk || 'Guru BK / Admin')}</td>
                        <td class="py-2.5 pr-3 font-bold text-emerald-700 whitespace-nowrap">
                          <i class="fa-brands fa-whatsapp mr-1"></i>${escapeHtml(waRaw)}
                        </td>
                        <td class="py-2.5 text-right whitespace-nowrap">
                          <button type="button" onclick="AdmisiModules.sekolah.sendWaPersonal('${s.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold mr-1 cursor-pointer" title="Kirim WA Personal">
                            <i class="fa-brands fa-whatsapp mr-1"></i>Kirim
                          </button>
                          ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.sekolah.openModal('${s.id}')" class="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold cursor-pointer" title="Edit Kontak"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `
      : `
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
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Nama Guru BK / PIC</label>
                  <input name="nama_guru_bk" placeholder="Nama PIC / BK" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Instagram Resmi</label>
                  <input name="instagram" placeholder="@sman1cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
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
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="AdmisiModules.sekolah.downloadImportTemplate()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer" title="Unduh Template Import CSV">
                  <i class="fa-solid fa-download mr-1"></i>Template
                </button>
                <label class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-import mr-1.5"></i>Import CSV / Excel
                  <input type="file" accept=".csv,.xlsx,.xls" class="hidden" onchange="AdmisiModules.sekolah.importFile(event)" />
                </label>
                <button type="button" onclick="AdmisiModules.sekolah.exportCSV()" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-csv mr-1.5"></i>Export CSV
                </button>
              </div>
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
                  const waRaw = this.getWaRaw(s);
                  const wa = this.waUrl(waRaw, s.nama_sekolah);
                  const igHandle = this.getIgHandle(s.instagram);
                  const igLink = this.igUrl(s.instagram);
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
                        <div class="flex flex-wrap items-center gap-2 mt-0.5">
                          ${wa ? `<a href="${wa}" target="_blank" class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"><i class="fa-brands fa-whatsapp"></i>${escapeHtml(waRaw)}</a>` : ''}
                          ${igHandle ? `<a href="${igLink}" target="_blank" class="inline-flex items-center gap-1 text-[11px] font-bold text-pink-700 hover:underline"><i class="fa-brands fa-instagram"></i>${escapeHtml(igHandle)}</a>` : ''}
                        </div>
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
      `;

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <!-- Sub-Menu Daftar Sekolah per Kota / Kabupaten & Mode Daftar WA -->
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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

          <div class="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs flex items-center gap-1.5 shrink-0">
            <button type="button" onclick="AdmisiModules.sekolah.activeTab='daftar'; AdmisiModules.sekolah.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              this.activeTab === 'daftar' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }">
              <i class="fa-solid fa-school"></i><span>Daftar Sekolah</span>
              <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${this.activeTab === 'daftar' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}">${total}</span>
            </button>
            <button type="button" onclick="AdmisiModules.sekolah.activeTab='wa_share'; AdmisiModules.sekolah.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              this.activeTab === 'wa_share' ? 'bg-emerald-600 text-white shadow-xs' : 'text-emerald-700 hover:bg-emerald-50'
            }">
              <i class="fa-brands fa-whatsapp text-sm"></i><span>Daftar WA &amp; Share</span>
              <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${this.activeTab === 'wa_share' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'}">${waRegionBase.length}</span>
            </button>
            <button type="button" onclick="AdmisiModules.sekolah.activeTab='ig_collab'; AdmisiModules.sekolah.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              this.activeTab === 'ig_collab' ? 'bg-pink-600 text-white shadow-xs' : 'text-pink-700 hover:bg-pink-50'
            }">
              <i class="fa-brands fa-instagram text-sm"></i><span>Daftar IG &amp; Kolaborasi</span>
              <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${this.activeTab === 'ig_collab' ? 'bg-white/20 text-white' : 'bg-pink-100 text-pink-800'}">${igRegionBase.length}</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Sekolah Mitra</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sekolah Ada No. WA</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${waRegionBase.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sudah Dikunjungi</div>
            <div class="text-2xl font-extrabold text-teal-700 mt-1">${sudah}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Potensi Siswa XII</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${potensi.toLocaleString('id-ID')}</div>
          </div>
        </div>

        ${mainViewHtml}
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
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Instagram Resmi Sekolah</label>
            <input name="instagram" value="${escapeHtml(cur.instagram || '')}" placeholder="@sman1cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Catatan</label>
            <input name="catatan" value="${escapeHtml(cur.catatan || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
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

  applyWaTemplate(key) {
    const templates = {
      pmb: "Assalamu'alaikum Wr. Wb.\nSalam hangat dari Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon kepada Bapak/Ibu {guru_bk} ({sekolah}).\n\nKami menginformasikan pembukaan Penerimaan Mahasiswa Baru (PMB) UIN Siber Syekh Nurjati Cirebon. Informasi lengkap jalur masuk & beasiswa dapat diakses di https://pmb.uinssc.ac.id/.\n\nTerima kasih.",
      kunjungan: "Assalamu'alaikum Wr. Wb.\nYth. Bapak/Ibu {guru_bk} {sekolah}.\n\nKami dari Tim Admisi & Promosi UIN Siber Syekh Nurjati Cirebon bermaksud mengajukan jadwal Sosialisasi / Kunjungan PMB ke {sekolah}. Mohon konfirmasi jadwal yang tersedia dari pihak sekolah. Terima kasih.",
      beasiswa: "Assalamu'alaikum Wr. Wb.\nSalam silaturahmi untuk Bapak/Ibu {guru_bk} {sekolah}.\n\nKami informasikan tersedia program Beasiswa KIP-Kuliah, Beasiswa Tahfidz, dan Prestasi di UIN Siber Syekh Nurjati Cirebon bagi siswa kelas XII. Info lengkap: https://pmb.uinssc.ac.id/."
    };
    this.waMessage = templates[key] || this.waMessage;
    const el = document.getElementById('sekolah-wa-message');
    if (el) el.value = this.waMessage;
  },

  toggleWaOne(id, checked) {
    if (checked) this.selectedWaIds[id] = true;
    else delete this.selectedWaIds[id];
    this.render();
  },

  toggleWaAll(checked) {
    const list = (window.AdmisiStore.getDB().sekolah_mitra || []).filter((s) => {
      const q = (this.searchQuery || '').toLowerCase();
      const mQ = !q ||
        (s.nama_sekolah || '').toLowerCase().includes(q) ||
        (s.kota || '').toLowerCase().includes(q) ||
        (s.alamat || '').toLowerCase().includes(q) ||
        (s.telepon || '').toLowerCase().includes(q) ||
        (s.nama_guru_bk || '').toLowerCase().includes(q) ||
        (s.instagram || '').toLowerCase().includes(q);
      const mS = this.filterStatus === 'Semua' || s.status_kunjungan === this.filterStatus;
      const mK = this.filterKota === 'Semua' || s.kota === this.filterKota;
      const mJ = this.filterJenjang === 'Semua' || s.jenjang === this.filterJenjang;
      return mQ && mS && mK && mJ && Boolean(this.getWaRaw(s));
    });
    if (checked) list.forEach((s) => { this.selectedWaIds[s.id] = true; });
    else list.forEach((s) => { delete this.selectedWaIds[s.id]; });
    this.render();
  },

  sendWaPersonal(id) {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const s = list.find((item) => item.id === id);
    const waRaw = this.getWaRaw(s);
    const msgEl = document.getElementById('sekolah-wa-message');
    if (msgEl) this.waMessage = msgEl.value;
    const personalized = this.buildPersonalMsg(s, this.waMessage);
    const url = this.waUrl(waRaw, s?.nama_sekolah || '', personalized);
    if (!url) {
      window.AdmisiApp.toast('Nomor WhatsApp sekolah tidak valid.', 'warning');
      return;
    }
    window.open(url, '_blank');
  },

  broadcastWaSelected(sendAll = false) {
    const msgEl = document.getElementById('sekolah-wa-message');
    if (msgEl) this.waMessage = msgEl.value;
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const checks = Array.from(document.querySelectorAll('.sekolah-wa-check')).filter((cb) => sendAll || cb.checked);
    if (checks.length === 0) {
      window.AdmisiApp.toast('Pilih minimal 1 sekolah yang memiliki nomor WhatsApp.', 'warning');
      return;
    }
    if (checks.length > 3 && !confirm(`Akan membuka ${checks.length} tab WhatsApp untuk mengirim informasi ke sekolah terpilih. Pastikan pop-up diizinkan browser. Lanjutkan?`)) {
      return;
    }
    checks.forEach((cb, idx) => {
      const s = list.find((item) => item.id === cb.dataset.id);
      const personalized = this.buildPersonalMsg(s, this.waMessage);
      const url = this.waUrl(cb.value, s?.nama_sekolah || '', personalized);
      if (!url) return;
      setTimeout(() => window.open(url, '_blank'), idx * 350);
    });
    window.AdmisiApp.toast(`Membuka WhatsApp untuk ${checks.length} sekolah.`, 'success');
  },

  copyAllWaNumbers() {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const regionList = list.filter((s) => this.filterKota === 'Semua' || s.kota === this.filterKota);
    const nums = regionList.map((s) => this.normalizeWa(this.getWaRaw(s))).filter(Boolean);
    navigator.clipboard?.writeText(nums.join(', '));
    window.AdmisiApp.toast(`${nums.length} nomor WA sekolah disalin ke clipboard!`, 'success');
  },

  copyWaMessage() {
    const msg = document.getElementById('sekolah-wa-message')?.value || this.waMessage;
    navigator.clipboard?.writeText(msg);
    window.AdmisiApp.toast('Teks pesan informasi disalin ke clipboard!', 'success');
  },

  exportWaCSV() {
    const list = (window.AdmisiStore.getDB().sekolah_mitra || []).filter((s) => (this.filterKota === 'Semua' || s.kota === this.filterKota) && Boolean(this.getWaRaw(s)));
    const headers = ['Nama Sekolah', 'Jenjang', 'Wilayah', 'Guru BK / PIC', 'No WA', 'No WA (+62)'];
    const rows = list.map((s) => {
      const raw = this.getWaRaw(s);
      return [s.nama_sekolah, s.jenjang, s.kota, s.nama_guru_bk || '', raw, this.normalizeWa(raw)];
    });
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Daftar_WA_Sekolah_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  },

  applyIgTemplate(key) {
    const templates = {
      collab: "Assalamu'alaikum Admin / Humas {sekolah} 👋\nSalam hangat dari Pusat Admisi & Promosi UIN Siber Syekh Nurjati Cirebon (@uinssc / @admisiuinssc).\n\nKami ingin mengajak {sekolah} untuk berkolaborasi konten (IG Collab / Repost Story) seputar Informasi PMB & Beasiswa UIN Siber Syekh Nurjati Cirebon untuk siswa kelas XII. Jika berkenan, kami siap kirimkan materi poster/reels-nya. Terima kasih! 🙏",
      live: "Assalamu'alaikum Admin {sekolah} 👋\nKami dari Tim Admisi & Duta Kampus UIN Siber Syekh Nurjati Cirebon mengundang OSIS / Humas {sekolah} untuk berkolaborasi dalam sesi IG Live / Podcast pengenalan dunia perkuliahan & jalur masuk PMB 2027. Mohon info kontak PIC yang dapat dihubungi. Terima kasih!",
      beasiswa: "Assalamu'alaikum Admin {sekolah} 👋\nIzin membagikan info Beasiswa KIP-Kuliah, Tahfidz, dan Prestasi UIN Siber Syekh Nurjati Cirebon untuk siswa kelas XII {sekolah}. Mohon berkenan tag/repost pada IG Story sekolah agar informasinya menjangkau siswa. Info lengkap: https://pmb.uinssc.ac.id/."
    };
    this.igMessage = templates[key] || this.igMessage;
    const el = document.getElementById('sekolah-ig-message');
    if (el) el.value = this.igMessage;
  },

  toggleIgOne(id, checked) {
    if (checked) this.selectedIgIds[id] = true;
    else delete this.selectedIgIds[id];
    this.render();
  },

  toggleIgAll(checked) {
    const list = (window.AdmisiStore.getDB().sekolah_mitra || []).filter((s) => {
      const q = (this.searchQuery || '').toLowerCase();
      const mQ = !q ||
        (s.nama_sekolah || '').toLowerCase().includes(q) ||
        (s.kota || '').toLowerCase().includes(q) ||
        (s.alamat || '').toLowerCase().includes(q) ||
        (s.telepon || '').toLowerCase().includes(q) ||
        (s.nama_guru_bk || '').toLowerCase().includes(q) ||
        (s.instagram || '').toLowerCase().includes(q);
      const mS = this.filterStatus === 'Semua' || s.status_kunjungan === this.filterStatus;
      const mK = this.filterKota === 'Semua' || s.kota === this.filterKota;
      const mJ = this.filterJenjang === 'Semua' || s.jenjang === this.filterJenjang;
      return mQ && mS && mK && mJ && Boolean(this.getIgHandle(s.instagram));
    });
    if (checked) list.forEach((s) => { this.selectedIgIds[s.id] = true; });
    else list.forEach((s) => { delete this.selectedIgIds[s.id]; });
    this.render();
  },

  openIgWithCopy(id) {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const s = list.find((item) => item.id === id);
    const url = this.igUrl(s?.instagram);
    if (!url) {
      window.AdmisiApp.toast('Akun Instagram sekolah belum valid.', 'warning');
      return;
    }
    const msgEl = document.getElementById('sekolah-ig-message');
    if (msgEl) this.igMessage = msgEl.value;
    const personalized = this.buildIgMsg(s, this.igMessage);
    navigator.clipboard?.writeText(personalized);
    window.AdmisiApp.toast(`Pesan DM untuk ${s.nama_sekolah} disalin! Silakan Paste di DM Instagram.`, 'success');
    window.open(url, '_blank');
  },

  openIgSelected(openAll = false) {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const checks = Array.from(document.querySelectorAll('.sekolah-ig-check')).filter((cb) => openAll || cb.checked);
    if (checks.length === 0) {
      window.AdmisiApp.toast('Pilih minimal 1 sekolah yang memiliki Instagram.', 'warning');
      return;
    }
    if (checks.length > 3 && !confirm(`Akan membuka ${checks.length} tab profil Instagram sekolah terpilih. Pastikan pop-up diizinkan browser. Lanjutkan?`)) {
      return;
    }
    const msgEl = document.getElementById('sekolah-ig-message');
    if (msgEl) this.igMessage = msgEl.value;
    navigator.clipboard?.writeText(this.igMessage);
    checks.forEach((cb, idx) => {
      const s = list.find((item) => item.id === cb.dataset.id);
      const url = this.igUrl(s?.instagram || cb.value);
      if (!url) return;
      setTimeout(() => window.open(url, '_blank'), idx * 350);
    });
    window.AdmisiApp.toast(`Teks DM disalin & membuka ${checks.length} profil Instagram sekolah.`, 'success');
  },

  copyAllIgHandles() {
    const list = (window.AdmisiStore.getDB().sekolah_mitra || []).filter((s) => this.filterKota === 'Semua' || s.kota === this.filterKota);
    const handles = list.map((s) => this.getIgHandle(s.instagram)).filter(Boolean);
    navigator.clipboard?.writeText(handles.join(' '));
    window.AdmisiApp.toast(`${handles.length} username Instagram sekolah disalin ke clipboard!`, 'success');
  },

  copyIgMessage() {
    const msg = document.getElementById('sekolah-ig-message')?.value || this.igMessage;
    navigator.clipboard?.writeText(msg);
    window.AdmisiApp.toast('Teks DM / kolaborasi disalin ke clipboard!', 'success');
  },

  exportIgCSV() {
    const list = (window.AdmisiStore.getDB().sekolah_mitra || []).filter((s) => (this.filterKota === 'Semua' || s.kota === this.filterKota) && Boolean(this.getIgHandle(s.instagram)));
    const headers = ['Nama Sekolah', 'Jenjang', 'Wilayah', 'Instagram', 'Link Profil IG'];
    const rows = list.map((s) => [s.nama_sekolah, s.jenjang, s.kota, this.getIgHandle(s.instagram), this.igUrl(s.instagram)]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Daftar_Instagram_Sekolah_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  },

  downloadImportTemplate() {
    const headers = ['Nama Sekolah', 'Jenjang', 'Status Sekolah', 'Wilayah', 'Alamat', 'Telepon', 'Guru BK', 'No WA BK', 'Instagram', 'Estimasi Siswa', 'Status Kunjungan', 'Catatan'];
    const sample = [
      ['SMAN 1 Cirebon', 'SMA', 'Negeri', 'Kota Cirebon', 'Jl. Wahidin Sudirohusodo No. 81', '(0231) 203666', 'Ibu Sari', '081234567890', '@sman1kotacirebon', '360', 'Belum Dikunjungi', ''],
      ['SMKN 1 Kuningan', 'SMK', 'Negeri', 'Kab. Kuningan', 'Jl. Raya Sukamulya, Cigugur', '-', 'Pak Budi', '085212345678', '@smkn1kng', '480', 'Belum Dikunjungi', '']
    ];
    const csv = [headers, ...sample].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'Template_Import_Kontak_Sekolah.csv';
    a.click();
    window.AdmisiApp.toast('Template Import CSV diunduh.', 'success');
  },

  importFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (typeof window.XLSX === 'undefined') {
      window.AdmisiApp.toast('Library pembaca Excel/CSV belum siap. Muat ulang halaman.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = window.XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = window.XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!Array.isArray(rows) || rows.length === 0) {
          window.AdmisiApp.toast('File kosong atau format kolom tidak terbaca.', 'warning');
          return;
        }

        const list = window.AdmisiStore.getDB().sekolah_mitra || [];
        const byName = new Map(list.map((s) => [String(s.nama_sekolah || '').trim().toLowerCase(), s]));
        let updated = 0;
        let inserted = 0;
        let lastTouched = null;

        const pick = (row, keys) => {
          for (const k of Object.keys(row)) {
            const lk = k.trim().toLowerCase();
            if (keys.includes(lk)) return String(row[k] ?? '').trim();
          }
          return '';
        };

        rows.forEach((row) => {
          const nama = pick(row, ['nama sekolah', 'nama_sekolah', 'sekolah', 'nama sekolah / pesantren']);
          if (!nama) return;
          const jenjang = pick(row, ['jenjang']) || 'SMA';
          const statusSek = pick(row, ['status sekolah', 'status_sekolah']) || 'Negeri';
          const kota = pick(row, ['wilayah', 'kota', 'kota / kab', 'kabupaten']) || 'Kota Cirebon';
          const alamat = pick(row, ['alamat', 'alamat sekolah']);
          const telepon = pick(row, ['telepon', 'telpon', 'telepon sekolah']);
          const guruBk = pick(row, ['guru bk', 'nama guru bk', 'nama_guru_bk', 'pic']);
          const noWa = pick(row, ['no wa bk', 'no_wa_bk', 'wa', 'no wa', 'whatsapp']);
          const ig = pick(row, ['instagram', 'ig', 'instagram resmi']);
          const estRaw = pick(row, ['estimasi siswa', 'estimasi_siswa', 'potensi']);
          const statusKunj = pick(row, ['status kunjungan', 'status_kunjungan']);
          const catatan = pick(row, ['catatan', 'keterangan']);

          const existing = byName.get(nama.toLowerCase());
          if (existing) {
            if (alamat) existing.alamat = alamat;
            if (telepon) existing.telepon = telepon;
            if (guruBk) existing.nama_guru_bk = guruBk;
            if (noWa) existing.no_wa_bk = noWa;
            if (ig) existing.instagram = ig;
            if (estRaw) existing.estimasi_siswa = Number(estRaw) || existing.estimasi_siswa;
            if (statusKunj) existing.status_kunjungan = statusKunj;
            if (catatan) existing.catatan = catatan;
            updated += 1;
            lastTouched = existing;
          } else {
            const item = {
              id: 'sek-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
              nama_sekolah: nama,
              jenjang,
              status_sekolah: statusSek,
              kota,
              alamat: alamat || '-',
              telepon: telepon || '-',
              nama_guru_bk: guruBk,
              no_wa_bk: noWa,
              instagram: ig,
              estimasi_siswa: Number(estRaw) || 0,
              status_kunjungan: statusKunj || 'Belum Dikunjungi',
              catatan
            };
            list.unshift(item);
            byName.set(nama.toLowerCase(), item);
            inserted += 1;
            lastTouched = item;
          }
        });

        if (lastTouched) {
          window.AdmisiStore.upsertCollectionItem('sekolah_mitra', 'sek', lastTouched, 'sekolah');
        }
        window.AdmisiApp.toast(`Import selesai: ${updated} sekolah diperbarui, ${inserted} sekolah baru ditambahkan.`, 'success');
        this.render();
      } catch (err) {
        window.AdmisiApp.toast('Gagal membaca file CSV/Excel: ' + (err?.message || 'format tidak valid'), 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  },

  exportCSV() {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const headers = ['Nama Sekolah', 'Jenjang', 'Status Sekolah', 'Wilayah', 'Alamat', 'Telepon', 'Guru BK', 'No WA BK', 'Instagram', 'Estimasi Siswa', 'Status Kunjungan', 'Catatan'];
    const rows = list.map((s) => [s.nama_sekolah, s.jenjang, s.status_sekolah || '', s.kota, s.alamat || '', s.telepon || '', s.nama_guru_bk, s.no_wa_bk, this.getIgHandle(s.instagram), s.estimasi_siswa, s.status_kunjungan, s.catatan]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Database_Sekolah_Mitra_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }
};
