window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.sekolah = {
  searchQuery: '',
  filterStatus: 'Semua',
  filterKota: 'Semua',
  filterProvinsi: 'Semua',
  filterJenjang: 'Semua',
  activeTab: 'daftar',
  currentPage: 1,
  pageSize: 50,

  PROVINSI_INDONESIA: [
    'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Kepulauan Riau', 'Jambi',
    'Sumatera Selatan', 'Kepulauan Bangka Belitung', 'Bengkulu', 'Lampung',
    'DKI Jakarta', 'Jawa Barat', 'Banten', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur',
    'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur',
    'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara',
    'Sulawesi Utara', 'Gorontalo', 'Sulawesi Tengah', 'Sulawesi Barat', 'Sulawesi Selatan', 'Sulawesi Tenggara',
    'Maluku', 'Maluku Utara',
    'Papua', 'Papua Barat', 'Papua Barat Daya', 'Papua Selatan', 'Papua Tengah', 'Papua Pegunungan'
  ],

  inferProvinsi(s) {
    if (s && s.provinsi && String(s.provinsi).trim()) return String(s.provinsi).trim();
    const text = `${s?.kota || ''} ${s?.alamat || ''} ${s?.nama_sekolah || ''}`.toLowerCase();
    for (const p of this.PROVINSI_INDONESIA) {
      if (text.includes(p.toLowerCase())) return p;
    }
    if (/cirebon|kuningan|majalengka|indramayu|ciamis|bandung|garut|tasikmalaya|bogor|bekasi|depok|sukabumi|karawang|subang|purwakarta|sumedang|banjar|pangandaran|cianjur|cimahi/.test(text)) return 'Jawa Barat';
    if (/brebes|tegal|pekalongan|pemalang|slawi|semarang|solo|surakarta|cilacap|banyumas|purwokerto|kudus|magelang|pati|klaten|kebumen|wonosobo/.test(text)) return 'Jawa Tengah';
    if (/jakarta/.test(text)) return 'DKI Jakarta';
    if (/yogyakarta|jogja|sleman|bantul|gunungkidul|kulon progo/.test(text)) return 'DI Yogyakarta';
    if (/surabaya|malang|sidoarjo|gresik|kediri|jember|banyuwangi|madura/.test(text)) return 'Jawa Timur';
    if (/serang|tangerang|cilegon|lebak|pandeglang/.test(text)) return 'Banten';
    return 'Jawa Barat';
  },
  trackYear: 'Semua',
  trackStatus: 'Semua',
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

  normalizeSchoolName(name) {
    return String(name || '')
      .toLowerCase()
      .replace(/\bsma\s+negeri\b/g, 'sman')
      .replace(/\bsmk\s+negeri\b/g, 'smkn')
      .replace(/\bma\s+negeri\b/g, 'man')
      .replace(/\bmadrasah\s+aliyah\s+negeri\b/g, 'man')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  },

  getSchoolTrackingStats(s, bukuTamuList) {
    const yr = this.trackYear || 'Semua';
    const normTarget = this.normalizeSchoolName(s.nama_sekolah);
    const btMatches = (bukuTamuList || []).filter((v) => {
      if (v.status_prospek !== 'Sudah Mendaftar') return false;
      const vYear = String(v.tanggal || '').slice(0, 4);
      if (!vYear || vYear < '2026') return false;
      if (yr !== 'Semua' && vYear !== yr) return false;
      const vNorm = this.normalizeSchoolName(v.asal_sekolah);
      return vNorm && (vNorm === normTarget || vNorm.includes(normTarget) || normTarget.includes(vNorm));
    });

    const pmbMap = s.pendaftar_pmb || {};
    const yearsToSum = yr === 'Semua'
      ? Object.keys(pmbMap).filter((y) => y >= '2026')
      : (pmbMap[yr] ? [yr] : []);

    let span = 0;
    let um = 0;
    let mandiri = 0;
    let pmbTotal = 0;
    yearsToSum.forEach((y) => {
      const rec = pmbMap[y] || {};
      const sp = Number(rec.span) || 0;
      const u = Number(rec.um) || 0;
      const m = Number(rec.mandiri) || 0;
      const tot = Number(rec.total) || (sp + u + m);
      span += sp;
      um += u;
      mandiri += m;
      pmbTotal += tot;
    });

    const bukuTamuCount = btMatches.length;
    const total = pmbTotal + bukuTamuCount;
    const btStudents = btMatches.map((v) => ({
      nama: v.nama_lengkap || 'Pengunjung',
      tahun: String(v.tanggal || '').slice(0, 4) || '2026',
      jalur: 'Buku Tamu',
      prodi: v.keperluan || '-',
      sumber: 'Buku Tamu'
    }));
    const savedStudents = Array.isArray(s.daftar_pendaftar)
      ? s.daftar_pendaftar.filter((st) => (st.tahun || '2026') >= '2026' && (yr === 'Semua' || String(st.tahun || '2026') === yr))
      : [];
    const students = [...btStudents, ...savedStudents];
    return { total, pmbTotal, bukuTamuCount, span, um, mandiri, students };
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
    const knownRegionIds = new Set(regions.map((r) => r.id));
    list.forEach((s) => {
      const k = String(s.kota || '').trim();
      if (k && !knownRegionIds.has(k)) {
        knownRegionIds.add(k);
        const label = k.replace(/^Kab\.\s*/i, 'Kabupaten ');
        regions.push({ id: k, label });
      }
    });

    list.forEach((s) => {
      if (!s.provinsi) s.provinsi = this.inferProvinsi(s);
    });
    const q = (this.searchQuery || '').toLowerCase();
    const filtered = list.filter((s) => {
      const prov = this.inferProvinsi(s);
      const mQ = !q ||
        (s.nama_sekolah || '').toLowerCase().includes(q) ||
        (s.kota || '').toLowerCase().includes(q) ||
        prov.toLowerCase().includes(q) ||
        (s.alamat || '').toLowerCase().includes(q) ||
        (s.telepon || '').toLowerCase().includes(q) ||
        (s.nama_guru_bk || '').toLowerCase().includes(q) ||
        (s.instagram || '').toLowerCase().includes(q);
      const mS = this.filterStatus === 'Semua' || s.status_kunjungan === this.filterStatus;
      const mK = this.filterKota === 'Semua' || s.kota === this.filterKota;
      const mP = this.filterProvinsi === 'Semua' || prov === this.filterProvinsi;
      const mJ = this.filterJenjang === 'Semua' || s.jenjang === this.filterJenjang;
      return mQ && mS && mK && mP && mJ;
    });

    const regionBase = list.filter((s) => (this.filterKota === 'Semua' || s.kota === this.filterKota) && (this.filterProvinsi === 'Semua' || this.inferProvinsi(s) === this.filterProvinsi));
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
    const bukuTamuList = window.AdmisiStore.getDB().buku_tamu || [];
    const trackMap = new Map(list.map((s) => [s.id, this.getSchoolTrackingStats(s, bukuTamuList)]));
    const trackRegisteredRegionCount = regionBase.filter((s) => (trackMap.get(s.id)?.total || 0) > 0).length;
    const trackTotalStudentsRegion = regionBase.reduce((sum, s) => sum + (trackMap.get(s.id)?.total || 0), 0);
    const trackFiltered = filtered.filter((s) => {
      const tot = trackMap.get(s.id)?.total || 0;
      if (this.trackStatus === 'Sudah') return tot > 0;
      if (this.trackStatus === 'Belum') return tot === 0;
      return true;
    });

    const badge = (st) => {
      if (st === 'Sudah Dikunjungi') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      if (st === 'Dijadwalkan') return 'bg-amber-50 text-amber-700 border-amber-200';
      return 'bg-slate-100 text-slate-600 border-slate-200';
    };

    const mainViewHtml = this.activeTab === 'tracking'
      ? `
        <div class="space-y-4">
          <div class="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 text-xs text-indigo-950 space-y-1.5">
            <div class="font-bold flex items-center gap-1.5 text-indigo-900">
              <i class="fa-solid fa-circle-nodes"></i>Cara Kerja Tracking Otomatis Pendaftar Sekolah (Mulai 2026)
            </div>
            <div class="text-[11px] leading-relaxed">
              1. <strong>Otomatis dari Buku Tamu &amp; Survey:</strong> Setiap calon mahasiswa yang tercatat berstatus <em>Sudah Mendaftar</em> sejak tahun 2026 otomatis terhubung ke sekolah asalnya.<br/>
              2. <strong>Import Rekap Portal PMB (CSV/Excel):</strong> Unggah file daftar pendaftar/asal sekolah dari portal PMB (SPAN-PTKIN, UM-PTKIN, Mandiri) untuk tahun 2026, 2027, atau 2028 — sistem otomatis mencocokkan nama sekolah dan menghitung total pendaftar per sekolah.
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.sekolah.searchQuery=this.value; AdmisiModules.sekolah.render();" placeholder="Cari nama sekolah..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
                <select onchange="AdmisiModules.sekolah.trackYear=this.value; AdmisiModules.sekolah.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-bold text-indigo-700">
                  <option value="Semua" ${this.trackYear === 'Semua' ? 'selected' : ''}>Semua Tahun (2026+)</option>
                  <option value="2026" ${this.trackYear === '2026' ? 'selected' : ''}>Tahun 2026</option>
                  <option value="2027" ${this.trackYear === '2027' ? 'selected' : ''}>Tahun 2027</option>
                  <option value="2028" ${this.trackYear === '2028' ? 'selected' : ''}>Tahun 2028</option>
                </select>
                <select onchange="AdmisiModules.sekolah.trackStatus=this.value; AdmisiModules.sekolah.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                  <option value="Semua" ${this.trackStatus === 'Semua' ? 'selected' : ''}>Semua Status Pendaftar</option>
                  <option value="Sudah" ${this.trackStatus === 'Sudah' ? 'selected' : ''}>Sudah Ada Pendaftar</option>
                  <option value="Belum" ${this.trackStatus === 'Belum' ? 'selected' : ''}>Belum Ada Pendaftar</option>
                </select>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="AdmisiModules.sekolah.downloadPmbTrackTemplate()" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-download mr-1"></i>Template PMB
                </button>
                <label class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-import mr-1.5"></i>Import Pendaftar PMB (CSV/Excel)
                  <input type="file" accept=".csv,.xlsx,.xls" class="hidden" onchange="AdmisiModules.sekolah.importPmbTrackingFile(event)" />
                </label>
                <button type="button" onclick="AdmisiModules.sekolah.exportTrackingCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-csv mr-1"></i>Export Tracking
                </button>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Sekolah &amp; Wilayah</th>
                    <th class="pb-2.5 pr-3">Status Pendaftar (${this.trackYear === 'Semua' ? '2026+' : this.trackYear})</th>
                    <th class="pb-2.5 pr-3">Nama Siswa Pendaftar</th>
                    <th class="pb-2.5 pr-3">Rincian Jalur / Sumber</th>
                    <th class="pb-2.5 pr-3">Potensi XII &amp; Konversi</th>
                    <th class="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${trackFiltered.length === 0 ? '<tr><td colspan="6" class="py-10 text-center text-slate-400">Tidak ada sekolah sesuai filter tracking.</td></tr>' : trackFiltered.map((s) => {
                    const tr = trackMap.get(s.id) || { total: 0, pmbTotal: 0, bukuTamuCount: 0, span: 0, um: 0, mandiri: 0, students: [] };
                    const potensiNum = Number(s.estimasi_siswa) || 0;
                    const rate = potensiNum > 0 ? ((tr.total / potensiNum) * 100).toFixed(1) : '0.0';
                    const waRaw = this.getWaRaw(s);
                    const wa = this.waUrl(waRaw, s.nama_sekolah);
                    const previewStudents = (tr.students || []).slice(0, 3);
                    const extraCount = Math.max(0, (tr.students || []).length - 3);
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-3 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(s.nama_sekolah)}</div>
                          <div class="text-[10px] text-slate-500">${escapeHtml(s.jenjang)} ${escapeHtml(s.status_sekolah || '')} &bull; ${escapeHtml(s.kota || '-')}</div>
                        </td>
                        <td class="py-3 pr-3 whitespace-nowrap">
                          ${tr.total > 0
                            ? `<span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold"><i class="fa-solid fa-circle-check mr-1"></i>Sudah Mendaftar (${tr.total} siswa)</span>`
                            : `<span class="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-500 text-[11px] font-semibold">Belum Ada Pendaftar</span>`
                          }
                        </td>
                        <td class="py-3 pr-3 text-[11px] text-slate-700">
                          ${previewStudents.length > 0 ? `
                            <div class="space-y-0.5">
                              ${previewStudents.map((st) => `
                                <div class="truncate max-w-[210px]">
                                  <span class="font-semibold text-slate-900">&bull; ${escapeHtml(st.nama)}</span>
                                  <span class="text-[10px] text-slate-500">(${escapeHtml(st.jalur)} ${escapeHtml(st.tahun)})</span>
                                </div>
                              `).join('')}
                              ${extraCount > 0 ? `<button type="button" onclick="AdmisiModules.sekolah.openTrackModal('${s.id}')" class="text-[10px] font-bold text-indigo-700 hover:underline cursor-pointer">+${extraCount} siswa lainnya...</button>` : ''}
                            </div>
                          ` : '<span class="text-[11px] text-slate-400">Belum ada nama siswa</span>'}
                        </td>
                        <td class="py-3 pr-3 text-[11px] text-slate-700">
                          ${tr.total > 0 ? `
                            <div class="flex flex-wrap gap-1.5">
                              ${tr.span > 0 ? `<span class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 font-semibold">SPAN: ${tr.span}</span>` : ''}
                              ${tr.um > 0 ? `<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">UM: ${tr.um}</span>` : ''}
                              ${tr.mandiri > 0 ? `<span class="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 font-semibold">Mandiri: ${tr.mandiri}</span>` : ''}
                              ${tr.pmbTotal > (tr.span + tr.um + tr.mandiri) ? `<span class="px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 font-semibold">Portal PMB: ${tr.pmbTotal}</span>` : ''}
                              ${tr.bukuTamuCount > 0 ? `<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold">Buku Tamu: ${tr.bukuTamuCount}</span>` : ''}
                            </div>
                          ` : '<span class="text-slate-400">-</span>'}
                        </td>
                        <td class="py-3 pr-3 whitespace-nowrap">
                          <div class="font-bold text-slate-800">${potensiNum} siswa</div>
                          <div class="text-[10px] ${tr.total > 0 ? 'text-emerald-700 font-bold' : 'text-slate-400'}">Konversi: ${rate}%</div>
                        </td>
                        <td class="py-3 text-right whitespace-nowrap">
                          ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.sekolah.openTrackModal('${s.id}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold mr-1 cursor-pointer" title="Input/Update Angka Pendaftar"><i class="fa-solid fa-pen-to-square mr-1"></i>Update</button>` : ''}
                          ${wa ? `<a href="${wa}" target="_blank" class="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold inline-block" title="Follow-up WA Guru BK"><i class="fa-brands fa-whatsapp"></i></a>` : ''}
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
      : this.activeTab === 'ig_collab'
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
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Provinsi *</label>
                  <select name="provinsi" required class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    ${this.PROVINSI_INDONESIA.map((p) => `<option value="${escapeHtml(p)}" ${(this.filterProvinsi !== 'Semua' ? this.filterProvinsi : 'Jawa Barat') === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Kota / Kab. *</label>
                  <input name="kota" list="sek-kota-datalist" required value="${this.filterKota !== 'Semua' ? escapeHtml(this.filterKota) : 'Kota Cirebon'}" placeholder="Kota / Kab..." class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
                  <datalist id="sek-kota-datalist">
                    ${regions.filter((r) => r.id !== 'Semua').map((r) => `<option value="${escapeHtml(r.id)}"></option>`).join('')}
                  </datalist>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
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
                <input type="search" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.sekolah.searchQuery=this.value; AdmisiModules.sekolah.currentPage=1; AdmisiModules.sekolah.render();" placeholder="Cari nama, alamat, telp..." class="px-3 py-2 rounded-xl border border-slate-200 text-xs w-44" />
                <select onchange="AdmisiModules.sekolah.filterProvinsi=this.value; AdmisiModules.sekolah.currentPage=1; AdmisiModules.sekolah.render();" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                  <option value="Semua" ${this.filterProvinsi === 'Semua' ? 'selected' : ''}>Semua Provinsi</option>
                  ${this.PROVINSI_INDONESIA.map((p) => `<option value="${escapeHtml(p)}" ${this.filterProvinsi === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
                </select>
                <select onchange="AdmisiModules.sekolah.filterJenjang=this.value; AdmisiModules.sekolah.currentPage=1; AdmisiModules.sekolah.render();" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="Semua" ${this.filterJenjang === 'Semua' ? 'selected' : ''}>Semua Jenjang</option>
                  <option value="SMA" ${this.filterJenjang === 'SMA' ? 'selected' : ''}>SMA</option>
                  <option value="MA" ${this.filterJenjang === 'MA' ? 'selected' : ''}>MA</option>
                  <option value="SMK" ${this.filterJenjang === 'SMK' ? 'selected' : ''}>SMK</option>
                </select>
                <select onchange="AdmisiModules.sekolah.filterStatus=this.value; AdmisiModules.sekolah.currentPage=1; AdmisiModules.sekolah.render();" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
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
                ${(() => {
                  const visitorCountMap = new Map();
                  (window.AdmisiStore.getDB().pengunjung_admisi || []).forEach((v) => {
                    const key = String(v.asal_sekolah || '').trim().toLowerCase();
                    if (key) visitorCountMap.set(key, (visitorCountMap.get(key) || 0) + 1);
                  });
                  const totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
                  if (this.currentPage > totalPages) this.currentPage = totalPages;
                  const startIdx = (this.currentPage - 1) * this.pageSize;
                  const pagedRows = filtered.slice(startIdx, startIdx + this.pageSize);
                  if (pagedRows.length === 0) return '<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada data sekolah mitra.</td></tr>';
                  return pagedRows.map((s) => {
                    const waRaw = this.getWaRaw(s);
                    const wa = this.waUrl(waRaw, s.nama_sekolah);
                    const igHandle = this.getIgHandle(s.instagram);
                    const igLink = this.igUrl(s.instagram);
                    const vCount = visitorCountMap.get(String(s.nama_sekolah || '').trim().toLowerCase()) || 0;
                    return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(s.nama_sekolah)} <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 ml-1">${escapeHtml(s.jenjang)} ${escapeHtml(s.status_sekolah || '')}</span></div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(s.alamat || '-')}</div>
                      </td>
                      <td class="py-3 pr-3 text-slate-700 whitespace-nowrap">
                        <div class="font-semibold">${escapeHtml(s.kota || '-')}</div>
                        <div class="text-[10px] text-emerald-700 font-bold">${escapeHtml(this.inferProvinsi(s))}</div>
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-800"><i class="fa-solid fa-phone text-slate-400 mr-1 text-[10px]"></i>${escapeHtml(s.telepon || '-')}</div>
                        ${s.nama_guru_bk ? `<div class="text-[10px] text-slate-500">${escapeHtml(s.nama_guru_bk)}</div>` : ''}
                        <div class="flex flex-wrap items-center gap-2 mt-0.5">
                          ${wa ? `<a href="${wa}" target="_blank" class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"><i class="fa-brands fa-whatsapp"></i>${escapeHtml(waRaw)}</a>` : ''}
                          ${igHandle ? `<a href="${igLink}" target="_blank" class="inline-flex items-center gap-1 text-[11px] font-bold text-pink-700 hover:underline"><i class="fa-brands fa-instagram"></i>${escapeHtml(igHandle)}</a>` : ''}
                        </div>
                      </td>
                      <td class="py-3 pr-3 font-bold text-slate-700">
                        <div>${Number(s.estimasi_siswa) || 0} siswa</div>
                        ${(trackMap.get(s.id)?.total || 0) > 0 ? `<div class="text-[10px] font-bold text-indigo-700 mt-0.5"><i class="fa-solid fa-user-check mr-1"></i>${trackMap.get(s.id).total} pendaftar (2026+)</div>` : ''}
                        ${vCount > 0 ? `<div class="text-[10px] font-bold text-amber-700 mt-0.5"><i class="fa-solid fa-user-group mr-1"></i>${vCount} prospek admisi</div>` : ''}
                      </td>
                      <td class="py-3 pr-3"><span class="px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${badge(s.status_kunjungan)}">${escapeHtml(s.status_kunjungan)}</span></td>
                      <td class="py-3 text-right whitespace-nowrap">
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.sekolah.openModal('${s.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.sekolah.remove('${s.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                      </td>
                    </tr>
                  `;
                  }).join('');
                })()}
              </tbody>
            </table>
          </div>
          ${(() => {
            const totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
            return filtered.length > 0 ? `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
                <div class="text-slate-500">Menampilkan <strong>${Math.min(filtered.length, (this.currentPage - 1) * this.pageSize + 1)}–${Math.min(filtered.length, this.currentPage * this.pageSize)}</strong> dari <strong>${filtered.length}</strong> sekolah</div>
                <div class="flex items-center gap-2">
                  <select onchange="AdmisiModules.sekolah.pageSize=Number(this.value); AdmisiModules.sekolah.currentPage=1; AdmisiModules.sekolah.render();" class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs">
                    <option value="50" ${this.pageSize === 50 ? 'selected' : ''}>50 / hal</option>
                    <option value="100" ${this.pageSize === 100 ? 'selected' : ''}>100 / hal</option>
                    <option value="250" ${this.pageSize === 250 ? 'selected' : ''}>250 / hal</option>
                  </select>
                  <button type="button" ${this.currentPage <= 1 ? 'disabled' : ''} onclick="AdmisiModules.sekolah.currentPage--; AdmisiModules.sekolah.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Prev</button>
                  <span class="font-bold text-slate-700">${this.currentPage} / ${totalPages}</span>
                  <button type="button" ${this.currentPage >= totalPages ? 'disabled' : ''} onclick="AdmisiModules.sekolah.currentPage++; AdmisiModules.sekolah.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Next</button>
                </div>
              </div>
            ` : '';
          })()}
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
            <button type="button" onclick="AdmisiModules.sekolah.activeTab='tracking'; AdmisiModules.sekolah.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              this.activeTab === 'tracking' ? 'bg-indigo-600 text-white shadow-xs' : 'text-indigo-700 hover:bg-indigo-50'
            }">
              <i class="fa-solid fa-user-check text-sm"></i><span>Tracking Pendaftar 2026+</span>
              <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${this.activeTab === 'tracking' ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-800'}">${trackRegisteredRegionCount}</span>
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
            <div class="text-[11px] font-bold uppercase text-slate-400">Sekolah Ada Pendaftar (2026+)</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${trackRegisteredRegionCount} <span class="text-xs font-semibold text-slate-400">(${trackTotalStudentsRegion} siswa)</span></div>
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
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Provinsi *</label>
            <select name="provinsi" required class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${this.PROVINSI_INDONESIA.map((p) => `<option value="${escapeHtml(p)}" ${this.inferProvinsi(cur) === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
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
    const headers = ['Nama Sekolah', 'Jenjang', 'Status Sekolah', 'Provinsi', 'Wilayah', 'Alamat', 'Telepon', 'Guru BK', 'No WA BK', 'Instagram', 'Estimasi Siswa', 'Status Kunjungan', 'Catatan'];
    const sample = [
      ['SMAN 1 Cirebon', 'SMA', 'Negeri', 'Jawa Barat', 'Kota Cirebon', 'Jl. Wahidin Sudirohusodo No. 81', '(0231) 203666', 'Ibu Sari', '081234567890', '@sman1kotacirebon', '360', 'Belum Dikunjungi', ''],
      ['SMKN 1 Kuningan', 'SMK', 'Negeri', 'Jawa Barat', 'Kab. Kuningan', 'Jl. Raya Sukamulya, Cigugur', '-', 'Pak Budi', '085212345678', '@smkn1kng', '480', 'Belum Dikunjungi', '']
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
          const provinsi = pick(row, ['provinsi', 'propinsi', 'province']) || this.inferProvinsi({ kota, alamat, nama_sekolah: nama });
          const telepon = pick(row, ['telepon', 'telpon', 'telepon sekolah']);
          const guruBk = pick(row, ['guru bk', 'nama guru bk', 'nama_guru_bk', 'pic']);
          const noWa = pick(row, ['no wa bk', 'no_wa_bk', 'wa', 'no wa', 'whatsapp']);
          const ig = pick(row, ['instagram', 'ig', 'instagram resmi']);
          const estRaw = pick(row, ['estimasi siswa', 'estimasi_siswa', 'potensi']);
          const statusKunj = pick(row, ['status kunjungan', 'status_kunjungan']);
          const catatan = pick(row, ['catatan', 'keterangan']);

          const existing = byName.get(nama.toLowerCase());
          if (existing) {
            if (provinsi) existing.provinsi = provinsi;
            if (kota) existing.kota = kota;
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
              provinsi,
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

  downloadPmbTrackTemplate() {
    const headers = ['Nama Sekolah', 'Tahun', 'Nama Siswa', 'Jalur', 'Prodi'];
    const sample = [
      ['SMAN 1 Cirebon', '2026', 'Ahmad Fauzan', 'SPAN-PTKIN', 'Informatika'],
      ['SMAN 1 Cirebon', '2026', 'Siti Rahmawati', 'Mandiri', 'Pendidikan Agama Islam'],
      ['MAN 2 Kota Cirebon', '2026', 'Naila Putri', 'UM-PTKIN', 'Ekonomi Syariah']
    ];
    const csv = [headers, ...sample].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'Template_Tracking_Pendaftar_PMB_Sekolah.csv';
    a.click();
    window.AdmisiApp.toast('Template Tracking Pendaftar PMB (dengan Nama Siswa) diunduh.', 'success');
  },

  importPmbTrackingFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (typeof window.XLSX === 'undefined') {
      window.AdmisiApp.toast('Library Excel/CSV belum siap. Muat ulang halaman.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = window.XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = window.XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!Array.isArray(rows) || rows.length === 0) {
          window.AdmisiApp.toast('File kosong atau tidak terbaca.', 'warning');
          return;
        }

        const list = window.AdmisiStore.getDB().sekolah_mitra || [];
        const byNorm = new Map(list.map((s) => [this.normalizeSchoolName(s.nama_sekolah), s]));
        const agg = new Map();

        const pick = (row, keys) => {
          for (const k of Object.keys(row)) {
            if (keys.includes(k.trim().toLowerCase())) return String(row[k] ?? '').trim();
          }
          return '';
        };

        rows.forEach((row) => {
          const nama = pick(row, ['nama sekolah', 'asal sekolah', 'asal_sekolah', 'sekolah', 'nama_sekolah']);
          if (!nama) return;
          const yr = pick(row, ['tahun', 'tahun pmb', 'angkatan']) || '2026';
          if (yr < '2026') return;
          const namaSiswa = pick(row, ['nama siswa', 'nama_siswa', 'nama pendaftar', 'nama mahasiswa', 'nama lengkap', 'nama']);
          const prodi = pick(row, ['prodi', 'program studi', 'jurusan', 'pilihan prodi']) || '-';
          const sp = Number(pick(row, ['span', 'span-ptkin', 'span_ptkin'])) || 0;
          const u = Number(pick(row, ['um', 'um-ptkin', 'um_ptkin'])) || 0;
          const m = Number(pick(row, ['mandiri', 'spmb mandiri', 'spmb_mandiri'])) || 0;
          const totRaw = Number(pick(row, ['total', 'jumlah', 'pendaftar', 'jumlah pendaftar'])) || 0;
          const jalurRaw = pick(row, ['jalur', 'jalur masuk']);
          const jalurText = jalurRaw.toLowerCase();

          const norm = this.normalizeSchoolName(nama);
          const key = `${norm}__${yr}`;
          const cur = agg.get(key) || { nama, yr, span: 0, um: 0, mandiri: 0, total: 0, students: [] };

          if (sp || u || m || totRaw) {
            cur.span += sp;
            cur.um += u;
            cur.mandiri += m;
            cur.total += totRaw || (sp + u + m);
          } else {
            // Format daftar per-siswa (1 baris = 1 pendaftar)
            if (jalurText.includes('span')) cur.span += 1;
            else if (jalurText.includes('um')) cur.um += 1;
            else if (jalurText.includes('mandiri')) cur.mandiri += 1;
            cur.total += 1;
          }
          if (namaSiswa) {
            cur.students.push({
              nama: namaSiswa,
              tahun: yr,
              jalur: jalurRaw || 'PMB',
              prodi,
              sumber: 'Portal PMB'
            });
          }
          agg.set(key, cur);
        });

        let matchedCount = 0;
        let lastTouched = null;
        agg.forEach((rec) => {
          const norm = this.normalizeSchoolName(rec.nama);
          let target = byNorm.get(norm);
          if (!target) {
            target = list.find((s) => {
              const sn = this.normalizeSchoolName(s.nama_sekolah);
              return sn.includes(norm) || norm.includes(sn);
            });
          }
          if (target) {
            if (!target.pendaftar_pmb || typeof target.pendaftar_pmb !== 'object') target.pendaftar_pmb = {};
            target.pendaftar_pmb[rec.yr] = {
              span: rec.span,
              um: rec.um,
              mandiri: rec.mandiri,
              total: rec.total
            };
            if (rec.students.length > 0) {
              if (!Array.isArray(target.daftar_pendaftar)) target.daftar_pendaftar = [];
              const existingKey = new Set(target.daftar_pendaftar.map((st) => `${String(st.nama || '').toLowerCase()}__${st.tahun}`));
              rec.students.forEach((st) => {
                const k = `${st.nama.toLowerCase()}__${st.tahun}`;
                if (!existingKey.has(k)) {
                  target.daftar_pendaftar.push(st);
                  existingKey.add(k);
                }
              });
            }
            matchedCount += 1;
            lastTouched = target;
          }
        });

        if (lastTouched) {
          window.AdmisiStore.upsertCollectionItem('sekolah_mitra', 'sek', lastTouched, 'sekolah');
        }
        window.AdmisiApp.toast(`Tracking PMB selesai: ${matchedCount} data sekolah tahun 2026+ berhasil diperbarui.`, 'success');
        this.render();
      } catch (err) {
        window.AdmisiApp.toast('Gagal memproses file tracking PMB: ' + (err?.message || 'error'), 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  },

  openTrackModal(id) {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const cur = list.find((s) => s.id === id);
    if (!cur) return;
    const bukuTamuList = window.AdmisiStore.getDB().buku_tamu || [];
    const tr = this.getSchoolTrackingStats(cur, bukuTamuList);
    const yr = this.trackYear === 'Semua' ? '2026' : this.trackYear;
    const rec = cur.pendaftar_pmb?.[yr] || { span: 0, um: 0, mandiri: 0, total: 0 };
    const savedList = Array.isArray(cur.daftar_pendaftar) ? cur.daftar_pendaftar : [];
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      `Data Pendaftar PMB — ${escapeHtml(cur.nama_sekolah)}`,
      `
      <div class="space-y-4 text-xs">
        <form onsubmit="AdmisiModules.sekolah.submitTrackModal(event)" class="space-y-3 pb-3 border-b border-slate-100">
          <input type="hidden" name="id" value="${escapeHtml(cur.id)}" />
          <div class="font-bold text-slate-900">Rekap Jumlah Pendaftar per Jalur</div>
          <div class="grid grid-cols-4 gap-2">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tahun</label>
              <select name="tahun" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white font-bold">
                ${['2026', '2027', '2028'].map((y) => `<option value="${y}" ${yr === y ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">SPAN</label>
              <input name="span" type="number" min="0" value="${Number(rec.span) || 0}" class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">UM</label>
              <input name="um" type="number" min="0" value="${Number(rec.um) || 0}" class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Mandiri</label>
              <input name="mandiri" type="number" min="0" value="${Number(rec.mandiri) || 0}" class="w-full px-2.5 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white font-bold cursor-pointer">Simpan Rekap Jalur</button>
          </div>
        </form>

        <form onsubmit="AdmisiModules.sekolah.addTrackStudent(event)" class="space-y-2.5 pb-3 border-b border-slate-100">
          <input type="hidden" name="id" value="${escapeHtml(cur.id)}" />
          <div class="font-bold text-slate-900">+ Tambah Nama Siswa Pendaftar</div>
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input name="nama_siswa" required placeholder="Nama Lengkap Siswa *" class="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200" />
            <select name="jalur" class="px-2.5 py-2 rounded-xl border border-slate-200 bg-white">
              <option value="SPAN-PTKIN">SPAN-PTKIN</option>
              <option value="UM-PTKIN">UM-PTKIN</option>
              <option value="Mandiri">Mandiri</option>
            </select>
            <select name="tahun" class="px-2.5 py-2 rounded-xl border border-slate-200 bg-white">
              ${['2026', '2027', '2028'].map((y) => `<option value="${y}" ${yr === y ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
          </div>
          <div class="flex gap-2">
            <input name="prodi" placeholder="Program Studi Pilihan (Opsional)" class="flex-1 px-3 py-2 rounded-xl border border-slate-200" />
            <button type="submit" class="px-3.5 py-2 rounded-xl bg-[#00873E] text-white font-bold cursor-pointer shrink-0">+ Tambah Siswa</button>
          </div>
        </form>

        <div>
          <div class="font-bold text-slate-900 mb-2">Daftar Nama Siswa Pendaftar (${tr.students.length})</div>
          <div class="max-h-52 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
            ${tr.students.length === 0 ? '<div class="py-6 text-center text-slate-400">Belum ada nama siswa tercatat.</div>' : tr.students.map((st) => {
              const savedIdx = st.sumber !== 'Buku Tamu' ? savedList.findIndex((x) => x.nama === st.nama && x.tahun === st.tahun) : -1;
              return `
                <div class="px-3 py-2 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="font-bold text-slate-900 truncate">${escapeHtml(st.nama)}</div>
                    <div class="text-[10px] text-slate-500">${escapeHtml(st.jalur)} &bull; ${escapeHtml(st.tahun)} &bull; ${escapeHtml(st.prodi || '-')}</div>
                  </div>
                  ${savedIdx >= 0 ? `<button type="button" onclick="AdmisiModules.sekolah.removeTrackStudent('${cur.id}', ${savedIdx})" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer shrink-0"><i class="fa-solid fa-trash-can"></i></button>` : '<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold">Buku Tamu</span>'}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
      `
    );
  },

  addTrackStudent(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = String(fd.get('id') || '');
    const nama = String(fd.get('nama_siswa') || '').trim();
    const jalur = String(fd.get('jalur') || 'SPAN-PTKIN');
    const tahun = String(fd.get('tahun') || '2026');
    const prodi = String(fd.get('prodi') || '-').trim() || '-';
    if (!nama) return;
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const cur = list.find((s) => s.id === id);
    if (!cur) return;
    if (!Array.isArray(cur.daftar_pendaftar)) cur.daftar_pendaftar = [];
    cur.daftar_pendaftar.unshift({ nama, tahun, jalur, prodi, sumber: 'Manual / PMB' });
    if (!cur.pendaftar_pmb || typeof cur.pendaftar_pmb !== 'object') cur.pendaftar_pmb = {};
    const rec = cur.pendaftar_pmb[tahun] || { span: 0, um: 0, mandiri: 0, total: 0 };
    if (jalur.toLowerCase().includes('span')) rec.span = (Number(rec.span) || 0) + 1;
    else if (jalur.toLowerCase().includes('um')) rec.um = (Number(rec.um) || 0) + 1;
    else rec.mandiri = (Number(rec.mandiri) || 0) + 1;
    rec.total = (Number(rec.span) || 0) + (Number(rec.um) || 0) + (Number(rec.mandiri) || 0);
    cur.pendaftar_pmb[tahun] = rec;
    window.AdmisiStore.upsertCollectionItem('sekolah_mitra', 'sek', cur, 'sekolah');
    window.AdmisiApp.toast(`Siswa ${nama} ditambahkan ke ${cur.nama_sekolah}!`, 'success');
    this.openTrackModal(id);
    this.render();
  },

  removeTrackStudent(id, idx) {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const cur = list.find((s) => s.id === id);
    if (!cur || !Array.isArray(cur.daftar_pendaftar)) return;
    cur.daftar_pendaftar.splice(idx, 1);
    window.AdmisiStore.upsertCollectionItem('sekolah_mitra', 'sek', cur, 'sekolah');
    window.AdmisiApp.toast('Nama siswa dihapus.', 'info');
    this.openTrackModal(id);
    this.render();
  },

  submitTrackModal(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = String(fd.get('id') || '');
    const tahun = String(fd.get('tahun') || '2026');
    const span = Number(fd.get('span')) || 0;
    const um = Number(fd.get('um')) || 0;
    const mandiri = Number(fd.get('mandiri')) || 0;
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const cur = list.find((s) => s.id === id);
    if (!cur) return;
    if (!cur.pendaftar_pmb || typeof cur.pendaftar_pmb !== 'object') cur.pendaftar_pmb = {};
    cur.pendaftar_pmb[tahun] = { span, um, mandiri, total: span + um + mandiri };
    window.AdmisiStore.upsertCollectionItem('sekolah_mitra', 'sek', cur, 'sekolah');
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Data pendaftar PMB ${tahun} untuk ${cur.nama_sekolah} diperbarui!`, 'success');
    this.render();
  },

  exportTrackingCSV() {
    const list = (window.AdmisiStore.getDB().sekolah_mitra || []).filter((s) => this.filterKota === 'Semua' || s.kota === this.filterKota);
    const bukuTamuList = window.AdmisiStore.getDB().buku_tamu || [];
    const yrLabel = this.trackYear === 'Semua' ? '2026+' : this.trackYear;
    const headers = ['Nama Sekolah', 'Jenjang', 'Wilayah', 'Tahun', 'Status Pendaftar', 'Total Pendaftar', 'Nama Siswa Pendaftar', 'SPAN', 'UM', 'Mandiri', 'Buku Tamu', 'Potensi XII', 'Konversi (%)'];
    const rows = list.map((s) => {
      const tr = this.getSchoolTrackingStats(s, bukuTamuList);
      const pot = Number(s.estimasi_siswa) || 0;
      const rate = pot > 0 ? ((tr.total / pot) * 100).toFixed(1) : '0.0';
      const studentNames = (tr.students || []).map((st) => `${st.nama} (${st.jalur} ${st.tahun})`).join('; ');
      return [s.nama_sekolah, s.jenjang, s.kota, yrLabel, tr.total > 0 ? 'Sudah Mendaftar' : 'Belum Ada Pendaftar', tr.total, studentNames, tr.span, tr.um, tr.mandiri, tr.bukuTamuCount, pot, rate];
    });
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Tracking_Pendaftar_Sekolah_${yrLabel}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  },

  exportCSV() {
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const headers = ['Nama Sekolah', 'Jenjang', 'Status Sekolah', 'Provinsi', 'Wilayah', 'Alamat', 'Telepon', 'Guru BK', 'No WA BK', 'Instagram', 'Estimasi Siswa', 'Status Kunjungan', 'Catatan'];
    const rows = list.map((s) => [s.nama_sekolah, s.jenjang, s.status_sekolah || '', this.inferProvinsi(s), s.kota, s.alamat || '', s.telepon || '', s.nama_guru_bk, s.no_wa_bk, this.getIgHandle(s.instagram), s.estimasi_siswa, s.status_kunjungan, s.catatan]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Database_Sekolah_Mitra_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }
};
