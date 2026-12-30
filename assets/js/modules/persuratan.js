window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.persuratan = {
  activeTab: 'masuk',
  buatMode: 'balasan', // 'balasan' | 'template'
  laporanMode: 'masuk', // 'masuk' | 'keluar' | 'semua'
  arsipView: 'nomor', // 'nomor' | 'masuk' | 'keluar' | 'sk_st' | 'proposal'
  arsipSearch: '',
  arsipMonth: '',
  arsipSkFilter: 'Semua',
  masukSearch: '',
  masukFilterStatus: 'Semua',
  masukMonthFilter: '',
  masukPage: 1,
  masukPageSize: 25,
  keluarSearch: '',
  keluarFilterStatus: 'Semua',
  keluarMonthFilter: '',
  keluarPage: 1,
  keluarPageSize: 25,
  includeQr: true,
  klasifikasiKode: 'PP.006',
  dateFrom: '',
  dateTo: '',

  KLASIFIKASI_KODE: [
    { kode: 'PP.006', label: 'PP.006 (Pendidikan & PMB)' },
    { kode: 'HM.01', label: 'HM.01 (Humas & Kerja Sama)' },
    { kode: 'KP.02', label: 'KP.02 (Tugas & Dispensasi)' },
    { kode: 'UM.00', label: 'UM.00 (Umum & Operasional)' }
  ],
  balasanData: {
    surat_masuk_id: '',
    template: 'kunjungan',
    nomor_surat: '',
    sifat: 'Penting',
    tanggal_surat: new Date().toISOString().slice(0, 10),
    tujuan: '',
    no_surat_asal: '',
    tanggal_asal: '',
    perihal: 'Persetujuan Permohonan Kunjungan Kampus (Edu-Visit)',
    hari_tanggal: '',
    waktu: '09.00 - 12.00 WIB',
    tempat: 'Auditorium Gedung Siber UIN Siber Syekh Nurjati Cirebon',
    isi_surat: '',
    penandatangan: 'Kepala Pusat Admisi dan Promosi',
    nama_pejabat: 'Basiran, S.A., M.A',
    nip: '',
    tembusan: 'Bapak Rektor UIN Siber Syekh Nurjati Cirebon (sebagai laporan).',
    berkas_nama: '',
    berkas_data: ''
  },

  PRESET_KATEGORI_MASUK: [
    'Permohonan Kunjungan Kampus',
    'Undangan Edufair',
    'Kerja Sama Beasiswa',
    'Administrasi Umum'
  ],

  onKategoriMasukChange(sel, manualId) {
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

  OFFICIAL_TEMPLATES: [
    {
      id: 'undangan_rapat',
      name: 'Undangan Rapat',
      badge: 'Undangan Rapat',
      sifat: 'Penting',
      lampiran: '1 (satu) Lembar',
      perihal: 'Undangan Rapat',
      tujuan: '(Daftar Nama Terlampir)',
      penandatangan: 'Kepala Pusat Admisi dan Promosi',
      nama_pejabat: 'Basiran, S.Ag., M.A.',
      nip: '',
      tembusan: '',
      isi_surat: `Assalamu'alaikum Wr. Wb.\n\nDalam rangka koordinasi dan pembahasan program kerja Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon, dengan ini kami mengundang Bapak/Ibu untuk hadir pada rapat yang akan dilaksanakan pada:\n\nHari/Tanggal : Jum'at, 09 Mei 2026\nPukul        : 08.00 WIB s.d. selesai\nTempat       : Ruang Rapat Gedung Siber UINSSC\nAgenda       : 1. Evaluasi & Persiapan Sosialisasi PMB\n               2. Koordinasi Teknis & Tindak Lanjut\n\nDemikian undangan ini kami sampaikan. Atas perhatian dan kehadirannya kami ucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.`,
      lampiran_judul: 'LAMPIRAN: DAFTAR NAMA PESERTA RAPAT',
      lampiran_tabel: `NO | NAMA | JABATAN\n1 | Zainal Arifin, S.Ag | Kepala Bagian Umum dan Layanan Akademik\n2 | Hj. Lina Hartina, S.Sos. | Pengembang Teknologi Pembelajaran Ahli Muda\n3 | Rita Rachmawati R, S.E., M.Ak | Arsiparis Ahli Muda\n4 | Asep Saiwan, S.Kom | Pranata Komputer Ahli Pertama\n5 | Oktavianus Bere, S.Sos. | Pranata Hubungan Masyarakat Ahli Pertama\n6 | Tim Admisi & Duta Kampus | Tim Admisi & Promosi`
    },
    {
      id: 'surat_dispensasi',
      name: 'Surat Dispensasi',
      badge: 'Dispensasi',
      sifat: 'Penting',
      lampiran: '1 (satu) Lembar',
      perihal: 'Permohonan Dispensasi Tugas Mahasiswa / Duta Kampus',
      tujuan: 'Bapak/Ibu Dosen Pengampu Mata Kuliah\ndi lingkungan UIN Siber Syekh Nurjati Cirebon',
      penandatangan: 'Kepala Pusat Admisi dan Promosi\nUIN Siber Syekh Nurjati Cirebon',
      nama_pejabat: 'Basiran, S.Ag., M.A.',
      nip: '',
      tembusan: '',
      isi_surat: `Assalamu'alaikum warahmatullahi wabarakatuh,\n\nDalam rangka mendukung kelancaran kegiatan Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon yang akan dilaksanakan pada:\n\nHari/Tanggal : Senin, 5 Mei 2025\nWaktu        : Pukul 07.00 WIB s.d. selesai\nTempat       : Gedung Siber, UIN Siber Syekh Nurjati Cirebon\n\nDengan ini kami mengajukan dispensasi akademik bagi mahasiswa / Tim Admisi & Duta Kampus yang terlibat langsung dalam kegiatan tersebut.\n\nKami memohon kepada Bapak/Ibu Dosen untuk memberikan kebijaksanaan berupa izin kepada yang bersangkutan untuk tidak mengikuti perkuliahan atau kegiatan akademik lainnya pada hari dan tanggal tersebut.\n\nDemikian surat ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.\n\nWassalamu'alaikum warahmatullahi wabarakatuh.`,
      lampiran_judul: 'LAMPIRAN: DAFTAR NAMA PENERIMA DISPENSASI',
      lampiran_tabel: `NO | NAMA | NIM | JURUSAN | JABATAN\n1 | Hikmat Nasori | 2381050047 | Tadris Matematika | Duta Kampus Utama Putra\n2 | Maghfiroh | 2284110126 | Komunikasi dan Penyiaran Islam | Duta Kampus Utama Putri\n3 | Mochamad Ramadhan | 2284110141 | Komunikasi dan Penyiaran Islam | Duta Kampus Wakil 1\n4 | Lisma Amelia | 2285110174 | Sejarah dan Peradaban Islam | Duta Kampus Wakil 1\n5 | Intan Maulana | 2384110080 | Komunikasi dan Penyiaran Islam | Duta Kampus Wakil 2`
    },
    {
      id: 'peminjaman_mobil',
      name: 'Peminjaman Mobil',
      badge: 'Operasional',
      sifat: 'Penting',
      lampiran: '-',
      perihal: 'Permohonan Peminjaman Mobil Dinas / Operasional',
      tujuan: 'Kepala Bagian Umum dan Layanan Akademik\nUIN Siber Syekh Nurjati Cirebon',
      penandatangan: 'Kepala Pusat Admisi dan Promosi\nUIN Siber Syekh Nurjati Cirebon',
      nama_pejabat: 'Basiran, S.Ag., M.A.',
      nip: '',
      tembusan: '',
      isi_surat: `Assalamu'alaikum warahmatullahi wabarakatuh,\n\nSehubungan dengan akan dilaksanakannya kegiatan Sosialisasi / Roadshow Penerimaan Mahasiswa Baru (PMB) Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon, bersama ini kami mengajukan permohonan peminjaman kendaraan dinas/operasional pada:\n\nHari/Tanggal : Rabu, 20 Januari 2027\nWaktu        : Pukul 07.30 WIB s.d. selesai\nTujuan       : SMAN / MAN Sasaran Wilayah Ciayumajakuning\nKeperluan    : Sosialisasi & Promosi PMB UINSSC\nPenanggung Jawab : Tim Admisi & Promosi\n\nDemikian surat permohonan peminjaman mobil dinas ini kami sampaikan. Atas perhatian dan bantuannya kami ucapkan terima kasih.\n\nWassalamu'alaikum warahmatullahi wabarakatuh.`,
      lampiran_judul: '',
      lampiran_tabel: ''
    }
  ],

  templateData: null,

  initTemplateData(tplId = 'undangan_rapat') {
    const tpl = this.OFFICIAL_TEMPLATES.find((t) => t.id === tplId) || this.OFFICIAL_TEMPLATES[0];
    const tanggal = new Date().toISOString().slice(0, 10);
    this.templateData = {
      tplId: tpl.id,
      nomor_surat: window.AdmisiStore.getNextSuratKeluarNumber(tanggal),
      tanggal_surat: tanggal,
      sifat: tpl.sifat,
      lampiran: tpl.lampiran,
      perihal: tpl.perihal,
      tujuan: tpl.tujuan,
      isi_surat: tpl.isi_surat,
      penandatangan: tpl.penandatangan,
      nama_pejabat: tpl.nama_pejabat,
      nip: tpl.nip,
      tembusan: tpl.tembusan,
      lampiran_judul: tpl.lampiran_judul,
      lampiran_tabel: tpl.lampiran_tabel
    };
  },

  setTab(tab) {
    if (tab === 'balasan' || tab === 'template') {
      this.buatMode = tab;
      this.activeTab = 'buat';
    } else if (tab === 'arsip_dokumen') {
      this.activeTab = 'arsip_dokumen';
      if (this.arsipView !== 'sk_st' && this.arsipView !== 'proposal') this.arsipView = 'sk_st';
    } else if (tab === 'arsip') {
      this.activeTab = 'arsip';
      if (this.arsipView === 'sk_st' || this.arsipView === 'proposal') this.arsipView = 'nomor';
    } else {
      this.activeTab = tab;
    }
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
    const db = window.AdmisiStore.getDB();
    const belumDisposisiCount = (db.surat_masuk || []).filter((s) => s.disposisi_status === 'Belum Disposisi').length;
    const menungguKirimCount = (db.surat_keluar || []).filter((s) => s.status_kirim === 'Menunggu Kirim').length;
    const arsipDokCount = (db.arsip_sk_st || []).length + (db.arsip_proposal || []).length;

    const tabs = [
      { id: 'masuk', label: 'Surat Masuk & Disposisi', icon: 'fa-inbox', badge: belumDisposisiCount, badgeCls: 'bg-rose-500 text-white' },
      { id: 'keluar', label: 'Surat Keluar', icon: 'fa-paper-plane', badge: menungguKirimCount, badgeCls: 'bg-amber-500 text-white' },
      { id: 'buat', label: 'Buat Surat & Balasan', icon: 'fa-file-signature', badge: 0 },
      { id: 'arsip_dokumen', label: 'Arsip SK, ST & Proposal', icon: 'fa-folder-open', badge: arsipDokCount, badgeCls: 'bg-indigo-100 text-indigo-800' },
      { id: 'arsip', label: 'Nomor Terpakai & Arsip', icon: 'fa-box-archive', badge: 0 },
      { id: 'laporan', label: 'Laporan', icon: 'fa-chart-column', badge: 0 }
    ];

    const html = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
          <div class="flex flex-wrap gap-2">
            ${tabs.map((t) => `
              <button onclick="AdmisiModules.persuratan.setTab('${t.id}')" class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                this.activeTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }">
                <i class="fa-solid ${t.icon}"></i>
                <span>${t.label}</span>
                ${t.badge > 0 ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${this.activeTab === t.id ? 'bg-white/20 text-white' : (t.badgeCls || 'bg-slate-200 text-slate-700')}">${t.badge}</span>` : ''}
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

        ${this.activeTab === 'buat' ? `
          <div class="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2 w-fit print:hidden">
            <button type="button" onclick="AdmisiModules.persuratan.buatMode='balasan'; AdmisiModules.persuratan.render();" class="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${this.buatMode === 'balasan' ? 'bg-[#065232] text-white shadow-xs' : 'text-slate-600 hover:bg-white'}">
              <i class="fa-solid fa-reply mr-1.5"></i>Surat Balasan Sekolah
            </button>
            <button type="button" onclick="AdmisiModules.persuratan.buatMode='template'; AdmisiModules.persuratan.render();" class="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${this.buatMode === 'template' ? 'bg-[#065232] text-white shadow-xs' : 'text-slate-600 hover:bg-white'}">
              <i class="fa-solid fa-file-lines mr-1.5"></i>Template Surat Resmi
            </button>
          </div>
        ` : ''}

        <div>
          ${this.activeTab === 'masuk' ? this.renderMasukTab() : ''}
          ${this.activeTab === 'keluar' ? this.renderKeluarTab() : ''}
          ${this.activeTab === 'buat' ? (this.buatMode === 'template' ? this.renderTemplateTab() : this.renderBalasanTab()) : ''}
          ${this.activeTab === 'arsip_dokumen' ? this.renderArsipTab() : ''}
          ${this.activeTab === 'arsip' ? this.renderArsipTab() : ''}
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
                <input name="tanggal_terima" type="date" value="${new Date().toISOString().slice(0, 10)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Tgl Pelaksanaan Kegiatan</label>
                <input name="tanggal_acara" type="date" title="Otomatis terisi dari isi PDF undangan (atau isi manual) untuk masuk Kalender Kegiatan" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select name="kategori_select" onchange="AdmisiModules.persuratan.onKategoriMasukChange(this, 'sm-kat-manual')" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                ${this.PRESET_KATEGORI_MASUK.map((k) => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('')}
                <option value="__manual__">+ Tulis Kategori Manual...</option>
              </select>
              <input id="sm-kat-manual" name="kategori_manual" placeholder="Ketik kategori surat manual..." class="hidden mt-1.5 w-full px-3 py-2 rounded-xl border border-indigo-400 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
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
              <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Surat (PDF/Gambar, maks 10 MB)</label>
              <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onchange="AdmisiModules.persuratan.onMasukFileSelected(this)" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Proposal (Opsional, PDF/Gambar, maks 10 MB)</label>
              <input name="proposal_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 cursor-pointer" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
              <i class="fa-solid fa-plus mr-1.5"></i>Simpan Surat Masuk
            </button>
          </form>
        </div>

        <!-- Tabel Surat Masuk -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 class="text-sm font-bold text-slate-900">Agenda Surat Masuk &amp; Lembar Disposisi</h3>
            <div class="flex flex-wrap items-center gap-2 print:hidden">
              <input type="search" value="${escapeHtml(this.masukSearch)}" oninput="AdmisiModules.persuratan.masukSearch=this.value; AdmisiModules.persuratan.masukPage=1; AdmisiModules.persuratan.render();" placeholder="Cari agenda, pengirim, perihal..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
              <input type="month" value="${escapeHtml(this.masukMonthFilter)}" onchange="AdmisiModules.persuratan.masukMonthFilter=this.value; AdmisiModules.persuratan.masukPage=1; AdmisiModules.persuratan.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white" title="Filter Bulan/Tahun" />
              <select onchange="AdmisiModules.persuratan.masukFilterStatus=this.value; AdmisiModules.persuratan.masukPage=1; AdmisiModules.persuratan.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                <option value="Semua" ${this.masukFilterStatus === 'Semua' ? 'selected' : ''}>Semua Status</option>
                <option value="Belum Disposisi" ${this.masukFilterStatus === 'Belum Disposisi' ? 'selected' : ''}>Belum Disposisi</option>
                <option value="Dalam Proses" ${this.masukFilterStatus === 'Dalam Proses' ? 'selected' : ''}>Dalam Proses</option>
                <option value="Selesai" ${this.masukFilterStatus === 'Selesai' ? 'selected' : ''}>Selesai</option>
              </select>
            </div>
          </div>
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
                ${(() => {
                  const mq = (this.masukSearch || '').toLowerCase();
                  const filteredMasuk = (db.surat_masuk || []).filter((s) => {
                    const mSt = this.masukFilterStatus === 'Semua' || s.disposisi_status === this.masukFilterStatus;
                    const mMon = !this.masukMonthFilter || String(s.tanggal_terima || '').startsWith(this.masukMonthFilter);
                    const mQ = !mq ||
                      (s.no_agenda || '').toLowerCase().includes(mq) ||
                      (s.no_surat_asal || '').toLowerCase().includes(mq) ||
                      (s.pengirim || '').toLowerCase().includes(mq) ||
                      (s.perihal || '').toLowerCase().includes(mq);
                    return mSt && mMon && mQ;
                  });
                  if (filteredMasuk.length === 0) return '<tr><td colspan="4" class="py-8 text-center text-slate-400">Tidak ada surat masuk sesuai filter.</td></tr>';
                  const totalPages = Math.max(1, Math.ceil(filteredMasuk.length / this.masukPageSize));
                  if (this.masukPage > totalPages) this.masukPage = totalPages;
                  const pagedMasuk = filteredMasuk.slice((this.masukPage - 1) * this.masukPageSize, this.masukPage * this.masukPageSize);
                  return pagedMasuk.map((s) => {
                  const statusCls = s.disposisi_status === 'Selesai'
                    ? 'bg-emerald-50 text-emerald-700'
                    : s.disposisi_status === 'Dalam Proses'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700';
                  const replyLetter = (db.surat_keluar || []).find((sk) => sk.surat_masuk_id === s.id);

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
                        <div class="flex flex-wrap items-center gap-1.5 mt-1">
                          ${replyLetter ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold"><i class="fa-solid fa-check-double"></i>Sudah Dibalas (${escapeHtml(replyLetter.nomor_surat)})</span>` : ''}
                          ${s.tanggal_acara ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 text-[10px] font-bold"><i class="fa-solid fa-calendar-check"></i>Kalender: ${escapeHtml(s.tanggal_acara)}</span>` : ''}
                          ${s.berkas_nama ? `
                            <button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('masuk', '${s.id}')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold cursor-pointer print:hidden">
                              <i class="fa-solid fa-paperclip"></i>
                              <span class="truncate max-w-[160px]">${escapeHtml(s.berkas_nama)}</span>
                            </button>
                          ` : ''}
                          ${s.proposal_nama ? `
                            <button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('masuk_proposal', '${s.id}')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 hover:bg-violet-100 text-violet-700 text-[10px] font-bold cursor-pointer print:hidden" title="Lihat Berkas Proposal">
                              <i class="fa-solid fa-file-pdf"></i>
                              <span class="truncate max-w-[160px]">Proposal: ${escapeHtml(s.proposal_nama)}</span>
                            </button>
                          ` : ''}
                        </div>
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
                          <button onclick="AdmisiModules.persuratan.printDisposisi('${s.id}')" class="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition cursor-pointer" title="Cetak Lembar Disposisi Resmi">
                            <i class="fa-solid fa-print"></i>
                          </button>
                          <button onclick="AdmisiModules.persuratan.sendWaDisposisi('${s.id}')" class="px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold transition cursor-pointer" title="Kirim Disposisi ke WA PIC / Tim">
                            <i class="fa-brands fa-whatsapp"></i>
                          </button>
                          <button onclick="AdmisiModules.persuratan.replyFromSuratMasuk('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold transition cursor-pointer" title="Buat Surat Balasan Resmi ke Sekolah">
                            <i class="fa-solid fa-reply mr-1"></i>Balas
                          </button>
                          <button onclick="AdmisiModules.kunjungan.scheduleFromSuratMasuk('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-semibold transition cursor-pointer" title="Masukkan ke Jadwal Kunjungan Sekolah (Edu-Visit)">
                            <i class="fa-solid fa-bus mr-1"></i>Kunjungan
                          </button>
                          <button onclick="AdmisiModules.persuratan.openScheduleMasukModal('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 text-[11px] font-semibold transition cursor-pointer" title="Jadwalkan Manual ke Kalender Kegiatan">
                            <i class="fa-solid fa-calendar-plus mr-1"></i>Kalender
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
                }).join('');
                })()}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  formatIndoDateLong(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  },

  formatIndoDayDate(dateStr) {
    if (!dateStr) return 'Sesuai Jadwal Terkonfirmasi';
    const d = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  },

  buildBalasanBody(tpl, b) {
    const refSurat = b.no_surat_asal
      ? `Nomor ${b.no_surat_asal}${b.tanggal_asal ? ` tanggal ${this.formatIndoDateLong(b.tanggal_asal)}` : ''}`
      : 'yang telah disampaikan kepada Pusat Admisi dan Promosi';
    const jadwalBlock = `Hari/Tanggal : ${b.hari_tanggal || 'Menyesuaikan kesepakatan'}\nWaktu        : ${b.waktu || '09.00 - 12.00 WIB'}\nTempat       : ${b.tempat || 'Gedung Siber UIN Siber Syekh Nurjati Cirebon'}`;

    if (tpl === 'sosialisasi') {
      return `Assalamu'alaikum Wr. Wb.\n\nDengan hormat, menindaklanjuti surat permohonan / koordinasi dari pihak sekolah ${refSurat} perihal sosialisasi Penerimaan Mahasiswa Baru (PMB), kami menyampaikan bahwa Tim Pusat Admisi dan Promosi bersama Duta Kampus UIN Siber Syekh Nurjati Cirebon siap melaksanakan kegiatan sosialisasi pada:\n\n${jadwalBlock}\n\nMohon berkenan pihak sekolah dapat menyiapkan ruang pertemuan beserta fasilitas proyektor/audio guna kelancaran kegiatan tersebut.\n\nDemikian surat balasan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.`;
    }
    if (tpl === 'edufair') {
      return `Assalamu'alaikum Wr. Wb.\n\nDengan hormat, menindaklanjuti surat undangan Edufair / Pameran Pendidikan ${refSurat}, bersama ini kami menyatakan kesediaan Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon untuk berpartisipasi dalam kegiatan tersebut pada:\n\n${jadwalBlock}\n\nKami akan mengirimkan tim admisi serta Duta Kampus untuk memberikan layanan informasi program studi, jalur pendaftaran, dan beasiswa kepada para siswa.\n\nDemikian surat balasan ini kami sampaikan. Atas kerja sama yang baik, kami ucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.`;
    }
    if (tpl === 'reschedule') {
      return `Assalamu'alaikum Wr. Wb.\n\nDengan hormat, menindaklanjuti surat dari pihak sekolah ${refSurat}, sehubungan dengan padatnya agenda kegiatan institusi pada waktu yang diajukan sebelumnya, kami bermaksud mengajukan penjadwalan ulang (reschedule) pelaksanaan kegiatan menjadi:\n\n${jadwalBlock}\n\nApabila jadwal tersebut berkenan, mohon konfirmasi melalui kontak Pusat Admisi dan Promosi UINSSC.\n\nDemikian surat balasan ini kami sampaikan. Atas perhatian dan pengertian Bapak/Ibu, kami ucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.`;
    }
    return `Assalamu'alaikum Wr. Wb.\n\nDengan hormat, menindaklanjuti surat permohonan kunjungan kampus ${refSurat}, dengan ini kami sampaikan bahwa permohonan Kunjungan Edukatif (Edu-Visit) ke UIN Siber Syekh Nurjati Cirebon dapat kami setujui dan terima pada:\n\n${jadwalBlock}\n\nDalam kunjungan tersebut, para siswa akan mendapatkan pemaparan profil kampus siber, informasi jalur masuk PMB dan beasiswa, serta tur fasilitas Gedung Siber. Mohon pihak sekolah dapat mengonfirmasi jumlah peserta dan pendamping paling lambat 2 (dua) hari sebelum pelaksanaan.\n\nDemikian surat balasan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.`;
  },

  openScheduleMasukModal(id) {
    const sm = (window.AdmisiStore.getDB().surat_masuk || []).find((s) => s.id === id);
    if (!sm) return;
    const { escapeHtml } = window.AdmisiUtils;
    const defaultDate = sm.tanggal_acara || new Date().toISOString().slice(0, 10);
    window.AdmisiApp.openModal(
      `Jadwalkan ke Kalender — ${sm.no_agenda}`,
      `
      <form onsubmit="AdmisiModules.persuratan.submitScheduleMasuk(event, '${sm.id}')" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="font-bold text-slate-900">${escapeHtml(sm.pengirim)}</div>
          <div class="text-slate-600 mt-0.5">${escapeHtml(sm.perihal)}</div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tanggal Pelaksanaan Kegiatan *</label>
            <input type="date" name="tanggal_acara" required value="${escapeHtml(defaultDate)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">PIC / Tim Bertugas</label>
            <input name="disposisi_pic" value="${escapeHtml(sm.disposisi_pic && sm.disposisi_pic !== '-' ? sm.disposisi_pic : 'Tim Admisi & Promosi')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
          <i class="fa-solid fa-calendar-check mr-1.5"></i>Simpan ke Kalender Kegiatan
        </button>
      </form>
      `
    );
  },

  submitScheduleMasuk(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const sm = (window.AdmisiStore.getDB().surat_masuk || []).find((s) => s.id === id);
    if (!sm) return;
    const tgl = String(fd.get('tanggal_acara') || '');
    const pic = String(fd.get('disposisi_pic') || '').trim();
    if (pic) sm.disposisi_pic = pic;
    window.AdmisiStore.updateSuratMasuk(sm.id, { ...sm, tanggal_acara: tgl });
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Agenda ${sm.pengirim} dijadwalkan pada ${tgl} di Kalender Kegiatan!`, 'success');
    this.render();
  },

  replyFromSuratMasuk(smId) {
    const db = window.AdmisiStore.getDB();
    const sm = (db.surat_masuk || []).find((x) => x.id === smId);
    if (!sm) return;
    const b = this.balasanData;
    b.surat_masuk_id = sm.id;
    b.no_surat_asal = sm.no_surat_asal || '';
    b.tanggal_asal = sm.tanggal_terima || '';
    b.tujuan = sm.pengirim ? (/^kepala/i.test(sm.pengirim) ? sm.pengirim : `Kepala ${sm.pengirim}`) : '';
    if (sm.kategori === 'Undangan Edufair') {
      b.template = 'edufair';
      b.perihal = 'Konfirmasi Kesediaan Mengikuti Edufair / Pameran Pendidikan';
      b.tempat = sm.pengirim || b.tempat;
    } else if (sm.kategori === 'Kerja Sama Beasiswa') {
      b.template = 'sosialisasi';
      b.perihal = 'Balasan Permohonan Sosialisasi & Kerja Sama PMB';
      b.tempat = sm.pengirim || b.tempat;
    } else {
      b.template = 'kunjungan';
      b.perihal = 'Persetujuan Permohonan Kunjungan Kampus (Edu-Visit)';
      b.tempat = 'Auditorium Gedung Siber UIN Siber Syekh Nurjati Cirebon';
    }
    if (!b.nomor_surat) {
      b.nomor_surat = window.AdmisiStore.getNextSuratKeluarNumber(b.tanggal_surat);
    }
    b.isi_surat = this.buildBalasanBody(b.template, b);
    this.activeTab = 'balasan';
    this.render();
  },

  applyBalasanTemplate(tpl) {
    this.balasanData.template = tpl;
    const titles = {
      kunjungan: 'Persetujuan Permohonan Kunjungan Kampus (Edu-Visit)',
      sosialisasi: 'Konfirmasi Pelaksanaan Sosialisasi PMB di Sekolah',
      edufair: 'Konfirmasi Kesediaan Mengikuti Edufair / Pameran Pendidikan',
      reschedule: 'Pemberitahuan Penjadwalan Ulang Kegiatan'
    };
    this.balasanData.perihal = titles[tpl] || this.balasanData.perihal;
    this.balasanData.isi_surat = this.buildBalasanBody(tpl, this.balasanData);
    this.render();
  },

  importKeluarToBalasan(id) {
    const db = window.AdmisiStore.getDB();
    const sk = (db.surat_keluar || []).find((s) => s.id === id);
    if (!sk) return;
    const today = new Date().toISOString().slice(0, 10);
    const nextNum = window.AdmisiStore.getNextSuratKeluarNumber(today);
    this.balasanData = {
      ...this.balasanData,
      surat_masuk_id: '',
      nomor_surat: nextNum,
      tanggal_surat: today,
      tujuan: sk.tujuan || '',
      no_surat_asal: '',
      tanggal_asal: '',
      perihal: sk.perihal || '',
      sifat: sk.sifat || 'Penting',
      tembusan: sk.tembusan || '',
      penandatangan: sk.penandatangan || 'Kepala Pusat Admisi dan Promosi',
      nama_pejabat: sk.nama_pejabat || 'Basiran, S.A., M.A',
      nip: sk.nip || '',
      ttd_image_data: sk.ttd_image_data || '',
      isi_surat: sk.isi_surat || this.buildBalasanBody(this.balasanData.template, { ...this.balasanData, tujuan: sk.tujuan, perihal: sk.perihal }),
      berkas_nama: '',
      berkas_data: ''
    };
    this.activeTab = 'buat';
    this.buatMode = 'balasan';
    window.AdmisiApp.toast(`Surat ${sk.nomor_surat} diimpor ke Buat Surat Balasan dengan nomor baru ${nextNum}. Silakan edit lalu simpan.`, 'success');
    this.render();
  },

  renderBalasanTab() {
    const db = window.AdmisiStore.getDB();
    const { escapeHtml } = window.AdmisiUtils;
    const b = this.balasanData;
    const unit = db.unit_settings || {};
    if (!b.nomor_surat) b.nomor_surat = window.AdmisiStore.getNextSuratKeluarNumber(b.tanggal_surat);
    if (!b.isi_surat) b.isi_surat = this.buildBalasanBody(b.template, b);
    const schools = db.sekolah_mitra || [];

    return `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <!-- Left: Form Pembuat Surat Balasan Sekolah -->
        <div class="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs h-fit print:hidden">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Buat Surat Balasan kepada Sekolah</h3>
              <p class="text-[11px] text-slate-500">Tarik dari Surat Masuk atau pilih sekolah tujuan secara langsung.</p>
            </div>
            <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">Format Resmi</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tarik dari Surat Masuk (Opsional)</label>
              <select onchange="if(this.value) AdmisiModules.persuratan.replyFromSuratMasuk(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                <option value="">-- Pilih Surat Masuk --</option>
                ${(db.surat_masuk || []).map((s) => `<option value="${s.id}" ${b.surat_masuk_id === s.id ? 'selected' : ''}>${escapeHtml(s.no_agenda)} - ${escapeHtml(s.pengirim)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Impor dari Arsip Surat Keluar</label>
              <select onchange="if(this.value) AdmisiModules.persuratan.importKeluarToBalasan(this.value)" class="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50/40 font-semibold text-indigo-800">
                <option value="">-- Duplikat &amp; Edit Surat Keluar --</option>
                ${(db.surat_keluar || []).map((sk) => `<option value="${sk.id}">${escapeHtml(sk.nomor_surat)} - ${escapeHtml(sk.tujuan)} (${escapeHtml(sk.perihal)})</option>`).join('')}
              </select>
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">Template Surat Balasan</label>
            <select onchange="AdmisiModules.persuratan.applyBalasanTemplate(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
              <option value="kunjungan" ${b.template === 'kunjungan' ? 'selected' : ''}>Persetujuan Kunjungan Kampus (Edu-Visit)</option>
              <option value="sosialisasi" ${b.template === 'sosialisasi' ? 'selected' : ''}>Balasan Izin Sosialisasi / Roadshow</option>
              <option value="edufair" ${b.template === 'edufair' ? 'selected' : ''}>Konfirmasi Undangan Edufair / Expo</option>
              <option value="reschedule" ${b.template === 'reschedule' ? 'selected' : ''}>Penjadwalan Ulang (Reschedule)</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nomor Surat Balasan</label>
              <input value="${escapeHtml(b.nomor_surat)}" oninput="AdmisiModules.persuratan.balasanData.nomor_surat=this.value; AdmisiModules.persuratan.checkNomorInput(this.value, 'balasan-nomor-warn')" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold text-indigo-700" />
              <div id="balasan-nomor-warn" class="hidden mt-1 text-[10px] font-bold text-rose-600"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Nomor surat ini sudah terpakai!</div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tanggal Surat</label>
              <input type="date" value="${escapeHtml(b.tanggal_surat)}" onchange="AdmisiModules.persuratan.balasanData.tanggal_surat=this.value; AdmisiModules.persuratan.render();" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kepada Yth. (Sekolah Tujuan) *</label>
            <input list="balasan-sekolah-list" value="${escapeHtml(b.tujuan)}" oninput="AdmisiModules.persuratan.balasanData.tujuan=this.value" placeholder="Contoh: Kepala SMAN 1 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            <datalist id="balasan-sekolah-list">
              ${schools.map((s) => `<option value="Kepala ${escapeHtml(s.nama_sekolah)}"></option>`).join('')}
            </datalist>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">No. Surat Masuk Asal</label>
              <input value="${escapeHtml(b.no_surat_asal)}" oninput="AdmisiModules.persuratan.balasanData.no_surat_asal=this.value" placeholder="421.3/..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tgl Surat Asal</label>
              <input type="date" value="${escapeHtml(b.tanggal_asal)}" oninput="AdmisiModules.persuratan.balasanData.tanggal_asal=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">Perihal Surat Balasan *</label>
            <input value="${escapeHtml(b.perihal)}" oninput="AdmisiModules.persuratan.balasanData.perihal=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Hari / Tanggal Pelaksanaan</label>
              <input value="${escapeHtml(b.hari_tanggal)}" oninput="AdmisiModules.persuratan.balasanData.hari_tanggal=this.value" placeholder="Contoh: Rabu, 20 Januari 2027" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Waktu</label>
              <input value="${escapeHtml(b.waktu)}" oninput="AdmisiModules.persuratan.balasanData.waktu=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tempat Pelaksanaan</label>
            <input value="${escapeHtml(b.tempat)}" oninput="AdmisiModules.persuratan.balasanData.tempat=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>

          <div class="flex items-center justify-between pt-1">
            <span class="font-semibold text-slate-700">Isi Surat Balasan</span>
            <button type="button" onclick="AdmisiModules.persuratan.applyBalasanTemplate(AdmisiModules.persuratan.balasanData.template)" class="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer">
              <i class="fa-solid fa-wand-magic-sparkles mr-1"></i>Refresh Isi dari Template
            </button>
          </div>
          <textarea rows="7" oninput="AdmisiModules.persuratan.balasanData.isi_surat=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200 leading-relaxed">${escapeHtml(b.isi_surat)}</textarea>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Penandatangan</label>
              <input value="${escapeHtml(b.penandatangan)}" oninput="AdmisiModules.persuratan.balasanData.penandatangan=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">NIP (Opsional)</label>
              <input value="${escapeHtml(b.nip)}" oninput="AdmisiModules.persuratan.balasanData.nip=this.value" placeholder="19..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Sifat Surat</label>
              <select onchange="AdmisiModules.persuratan.balasanData.sifat=this.value; AdmisiModules.persuratan.render();" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                ${['Penting', 'Segera', 'Biasa'].map((sf) => `<option value="${sf}" ${(b.sifat || 'Penting') === sf ? 'selected' : ''}>${sf}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tembusan Yth. (Opsional, tekan Enter untuk baris baru)</label>
              <textarea rows="2" oninput="AdmisiModules.persuratan.balasanData.tembusan=this.value" placeholder="Bapak Rektor UINSSC..." class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(b.tembusan || '')}</textarea>
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">Upload Berkas Surat Balasan (PDF/Gambar/Word, maks 10 MB)</label>
            <input id="balasan-berkas-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onchange="AdmisiModules.persuratan.handleBalasanFile(event)" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer" />
            ${b.berkas_nama ? `
              <div class="mt-1.5 flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800">
                <span class="truncate font-semibold"><i class="fa-solid fa-paperclip mr-1"></i>${escapeHtml(b.berkas_nama)}</span>
                <button type="button" onclick="AdmisiModules.persuratan.clearBalasanFile()" class="text-rose-600 font-bold ml-2 cursor-pointer" title="Hapus file">Hapus</button>
              </div>
            ` : ''}
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Pejabat &amp; Gelar</label>
            <input value="${escapeHtml(b.nama_pejabat || 'Basiran, S.A., M.A')}" oninput="AdmisiModules.persuratan.balasanData.nama_pejabat=this.value" placeholder="Basiran, S.A., M.A" class="w-full px-3 py-1.5 rounded-xl border border-slate-200" />
          </div>
          <button type="button" onclick="AdmisiModules.persuratan.render()" class="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer">
            <i class="fa-solid fa-eye mr-1"></i>Perbarui Pratinjau Surat
          </button>
        </div>

        <!-- Right: Pratinjau Surat Balasan Resmi -->
        <div class="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 print:hidden">
            <div class="flex items-center gap-3">
              <h3 class="text-sm font-bold text-slate-900">Pratinjau Surat Balasan Resmi</h3>
              <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" ${this.includeQr ? 'checked' : ''} onchange="AdmisiModules.persuratan.includeQr=this.checked; AdmisiModules.persuratan.render();" class="accent-indigo-600 rounded" />
                <span>QR Verifikasi</span>
              </label>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="AdmisiModules.persuratan.saveBalasanToKeluar()" class="px-3.5 py-1.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-floppy-disk mr-1"></i>Simpan ke Surat Keluar
              </button>
              <button type="button" onclick="AdmisiModules.persuratan.sendWaSchoolNotice(AdmisiModules.persuratan.balasanData.tujuan, AdmisiModules.persuratan.balasanData.perihal, AdmisiModules.persuratan.balasanData.nomor_surat)" class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer" title="Kirim Pemberitahuan ke WA Sekolah">
                <i class="fa-brands fa-whatsapp mr-1"></i>Kirim WA
              </button>
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer" title="Upload gambar tanda tangan (PNG/JPG) untuk semua surat keluar">
                <i class="fa-solid fa-signature"></i>
                <span>${unit.ttd_image_data ? 'Ganti TTD' : 'Upload TTD'}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" onchange="AdmisiModules.persuratan.uploadTtdGlobal(event)" class="hidden" />
              </label>
              ${unit.ttd_image_data ? `<button type="button" onclick="AdmisiModules.persuratan.clearTtdGlobal()" class="px-2 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer" title="Hapus TTD"><i class="fa-solid fa-xmark"></i></button>` : ''}
              <button type="button" onclick="AdmisiModules.persuratan.printBalasan()" class="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-pdf mr-1"></i>Export PDF / Cetak
              </button>
              <button type="button" onclick="AdmisiModules.persuratan.downloadBalasanWord()" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-word mr-1"></i>Word (.doc)
              </button>
            </div>
          </div>

          <div class="border border-slate-300 rounded-xl p-6 sm:p-8 bg-white text-slate-900 text-xs leading-relaxed font-sans space-y-4" style="font-family: Arial, Helvetica, sans-serif;">
            <!-- Kop Resmi UINSSC dengan Logo -->
            <div class="flex items-center gap-4 border-b-[3px] border-slate-900 pb-3">
              <img src="/assets/img/logo-uinssc-kop.png" alt="Logo UINSSC" class="w-16 sm:w-20 h-auto object-contain shrink-0" />
              <div class="flex-1 text-center leading-tight">
                <div class="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-900">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
                <div class="text-xs sm:text-sm font-semibold uppercase text-slate-900 mt-0.5">UNIVERSITAS ISLAM NEGERI (UIN) SIBER</div>
                <div class="text-xs sm:text-sm font-semibold uppercase text-slate-900">SYEKH NURJATI CIREBON</div>
                <div class="text-[10px] text-slate-700 mt-1">Alamat : Jl. Perjuangan By Pass Sunyaragi Telp. (0231) 481264 Faks. (0231) 489926</div>
                <div class="text-[10px] text-slate-700">Cirebon 45132 Website: uinssc.ac.id</div>
              </div>
            </div>

            <div class="flex justify-between items-start gap-4">
              <table>
                <tr><td class="pr-3">Nomor</td><td>: ${escapeHtml(b.nomor_surat)}</td></tr>
                <tr><td class="pr-3">Sifat</td><td>: ${escapeHtml(b.sifat || 'Penting')}</td></tr>
                <tr><td class="pr-3">Perihal</td><td>: <strong>${escapeHtml(b.perihal)}</strong></td></tr>
              </table>
              <div class="whitespace-nowrap">Cirebon, ${escapeHtml(this.formatIndoDateLong(b.tanggal_surat))}</div>
            </div>

            <div>
              <div>Kepada Yth.</div>
              <div class="font-bold whitespace-pre-line">${escapeHtml(b.tujuan || 'Kepala Sekolah Tujuan')}</div>
              <div>di Tempat</div>
            </div>

            <div class="text-justify">${this.formatLetterBodyHtml(b.isi_surat)}</div>

            <div class="flex justify-end pt-4">
              <div class="w-72 relative">
                <div>Hormat kami,</div>
                <div>${escapeHtml(b.penandatangan || 'Kepala Pusat Admisi dan Promosi')},</div>
                <div>UIN Siber Syekh Nurjati Cirebon</div>
                <img src="/assets/img/stempel-uinssc.png" alt="Stempel UINSSC" class="absolute -left-5 top-10 w-32 h-32 object-contain opacity-90 pointer-events-none z-10" />
                <div class="relative z-20 my-1 pl-8"><img src="${b.ttd_image_data || unit.ttd_image_data || '/assets/img/ttd-basiran.png'}" alt="TTD" class="h-16 max-w-[180px] object-contain" /></div>
                <div class="relative z-20 font-bold underline">${escapeHtml(b.nama_pejabat || (unit.pimpinan_unit && unit.pimpinan_unit !== 'Basiran' ? unit.pimpinan_unit : 'Basiran, S.A., M.A'))}</div>
                ${b.nip ? `<div class="relative z-20 text-[11px]">NIP. ${escapeHtml(b.nip)}</div>` : ''}
              </div>
            </div>
            ${b.tembusan ? `
              <div class="pt-6 text-[11px] clear-both">
                <div class="font-bold underline">Tembusan Yth.:</div>
                <div class="whitespace-pre-line break-words">${escapeHtml(b.tembusan)}</div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  },

  async handleBalasanFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'persuratan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      e.target.value = '';
      return;
    }
    this.balasanData.berkas_nama = attach.nama;
    this.balasanData.berkas_data = attach.data;
    window.AdmisiApp.toast(`Berkas "${attach.nama}" siap dilampirkan.`, 'success');
    this.render();
  },

  clearBalasanFile() {
    this.balasanData.berkas_nama = '';
    this.balasanData.berkas_data = '';
    this.render();
  },

  checkNomorInput(val, warnId) {
    const warn = document.getElementById(warnId);
    if (!warn) return;
    const used = typeof window.AdmisiStore.isNomorSuratUsed === 'function'
      ? window.AdmisiStore.isNomorSuratUsed(val)
      : false;
    if (used) warn.classList.remove('hidden');
    else warn.classList.add('hidden');
  },

  saveBalasanToKeluar() {
    const b = this.balasanData;
    if (!b.tujuan.trim() || !b.perihal.trim()) {
      window.AdmisiApp.toast('Mohon isi Tujuan Sekolah dan Perihal surat balasan.', 'warning');
      return;
    }
    const res = window.AdmisiStore.addSuratKeluar({
      surat_masuk_id: b.surat_masuk_id || '',
      nomor_surat: b.nomor_surat,
      tanggal_surat: b.tanggal_surat,
      sifat: b.sifat || 'Penting',
      tujuan: b.tujuan.trim(),
      perihal: b.perihal.trim(),
      isi_surat: b.isi_surat || '',
      tembusan: b.tembusan || '',
      penandatangan: b.penandatangan.trim() || 'Kepala Pusat Admisi dan Promosi',
      nama_pejabat: (b.nama_pejabat || 'Basiran, S.A., M.A').trim(),
      status_kirim: 'Terkirim',
      berkas_nama: b.berkas_nama || '',
      berkas_data: b.berkas_data || ''
    });
    if (!res.ok) {
      window.AdmisiApp.toast(res.message || 'Nomor surat sudah terpakai.', 'error');
      return;
    }
    window.AdmisiApp.toast('Surat balasan & berkas berhasil disimpan ke Daftar Surat Keluar!', 'success');
    this.balasanData.nomor_surat = window.AdmisiStore.getNextSuratKeluarNumber(b.tanggal_surat);
    this.balasanData.berkas_nama = '';
    this.balasanData.berkas_data = '';
    this.render();
  },

  formatLetterBodyHtml(rawText) {
    const { escapeHtml } = window.AdmisiUtils;
    const lines = String(rawText || '').split(/\r?\n/);
    const out = [];
    let kvRows = [];

    const isKvLine = (line) => {
      const m = line.match(/^([^:\n]{2,40}?)\s*:\s*(.*)$/);
      if (!m) return null;
      const key = m[1].trim();
      const val = m[2].trim();
      if (/^https?$/i.test(key) || /^\d{1,2}$/.test(key)) return null;
      return { key, val };
    };

    const flushKv = () => {
      if (kvRows.length === 0) return;
      out.push(
        `<table style="border-collapse:collapse;margin:8px 0 12px 18px;">` +
        kvRows.map((r) => `
          <tr>
            <td style="padding:1.5px 8px 1.5px 0;vertical-align:top;white-space:nowrap;min-width:120px;">${escapeHtml(r.key)}</td>
            <td style="padding:1.5px 8px 1.5px 0;vertical-align:top;text-align:center;">:</td>
            <td style="padding:1.5px 0;vertical-align:top;white-space:pre-line;">${escapeHtml(r.val)}</td>
          </tr>
        `).join('') +
        `</table>`
      );
      kvRows = [];
    };

    lines.forEach((raw) => {
      const trimmed = raw.trim();
      if (!trimmed) {
        flushKv();
        out.push('<div style="height:8px;"></div>');
        return;
      }
      const kv = isKvLine(trimmed);
      if (kv) {
        kvRows.push(kv);
        return;
      }
      // Baris lanjutan (misalnya poin "2. ..." tepat setelah "Agenda : 1. ...")
      if (kvRows.length > 0 && (/^\s{2,}/.test(raw) || /^\d+\./.test(trimmed))) {
        kvRows[kvRows.length - 1].val += `\n${trimmed}`;
        return;
      }
      flushKv();
      out.push(`<p style="margin:0 0 8px;text-align:justify;">${escapeHtml(trimmed)}</p>`);
    });
    flushKv();
    return out.join('');
  },

  buildLampiranTableHtml(judul, rawText, forWord = false) {
    const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return '';
    const { escapeHtml } = window.AdmisiUtils;
    const rows = lines.map((l) => l.split('|').map((c) => c.trim()));
    const header = rows[0] || [];
    const body = rows.slice(1);
    const cellStyle = forWord
      ? 'border:1px solid #0f172a;padding:5px 7px;font-size:10.5pt;'
      : 'border:1px solid #1e293b;padding:5px 8px;font-size:11px;';
    const thStyle = forWord
      ? 'border:1px solid #0f172a;padding:6px 7px;background:#f8fafc;font-weight:bold;text-align:center;font-size:10.5pt;'
      : 'border:1px solid #1e293b;padding:6px 8px;background:#f8fafc;font-weight:700;text-align:center;font-size:11px;';
    return `
      <div style="margin-top:16px;">
        ${judul ? `<div style="font-weight:700;font-size:11.5pt;margin-bottom:8px;text-transform:uppercase;">${escapeHtml(judul)}</div>` : ''}
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>${header.map((h) => `<th style="${thStyle}">${escapeHtml(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${body.map((r) => `<tr>${header.map((_, ci) => `<td style="${cellStyle}${ci === 0 ? 'text-align:center;' : ''}">${escapeHtml(r[ci] || '')}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  importKeluarToTemplate(id) {
    const db = window.AdmisiStore.getDB();
    const sk = (db.surat_keluar || []).find((s) => s.id === id);
    if (!sk) return;
    const today = new Date().toISOString().slice(0, 10);
    const nextNum = window.AdmisiStore.getNextSuratKeluarNumber(today);
    if (!this.templateData) this.initTemplateData();
    this.templateData = {
      ...this.templateData,
      nomor_surat: nextNum,
      tanggal_surat: today,
      tujuan: sk.tujuan || '',
      perihal: sk.perihal || '',
      sifat: sk.sifat || 'Penting',
      tembusan: sk.tembusan || '',
      penandatangan: sk.penandatangan || 'Kepala Pusat Admisi dan Promosi',
      nama_pejabat: sk.nama_pejabat || 'Basiran, S.A., M.A',
      nip: sk.nip || '',
      ttd_image_data: sk.ttd_image_data || '',
      isi_surat: sk.isi_surat || this.templateData.isi_surat || '',
      lampiran_judul: sk.lampiran_judul || this.templateData.lampiran_judul || '',
      lampiran_tabel: sk.lampiran_tabel || this.templateData.lampiran_tabel || ''
    };
    this.activeTab = 'buat';
    this.buatMode = 'template';
    window.AdmisiApp.toast(`Surat ${sk.nomor_surat} diimpor ke Template Surat dengan nomor baru ${nextNum}.`, 'success');
    this.render();
  },

  renderTemplateTab() {
    if (!this.templateData) this.initTemplateData();
    const db = window.AdmisiStore.getDB();
    const t = this.templateData;
    const { escapeHtml } = window.AdmisiUtils;
    const lampiranHtml = this.buildLampiranTableHtml(t.lampiran_judul, t.lampiran_tabel, false);

    return `
      <div class="space-y-5">
        <!-- Pilihan 5 Template Surat -->
        <div class="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs flex flex-wrap gap-2">
          ${this.OFFICIAL_TEMPLATES.map((tpl) => {
            const active = t.tplId === tpl.id;
            return `
              <button type="button" onclick="AdmisiModules.persuratan.initTemplateData('${tpl.id}'); AdmisiModules.persuratan.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                active ? 'bg-[#065232] text-white shadow-xs' : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
              }">
                <i class="fa-regular fa-file-lines"></i>
                <span>${escapeHtml(tpl.name)}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <!-- Left: Form Editor Template Surat -->
          <div class="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs h-fit print:hidden">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Edit Template Surat Resmi</h3>
              <p class="text-[11px] text-slate-500">Sesuaikan nomor, tujuan, tanggal, isi, dan lampiran sebelum disimpan atau dicetak.</p>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Impor dari Arsip Surat Keluar (Opsional)</label>
              <select onchange="if(this.value) AdmisiModules.persuratan.importKeluarToTemplate(this.value)" class="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50/40 font-semibold text-indigo-800">
                <option value="">-- Duplikat &amp; Edit dari Surat Keluar --</option>
                ${(db.surat_keluar || []).map((sk) => `<option value="${sk.id}">${escapeHtml(sk.nomor_surat)} - ${escapeHtml(sk.tujuan)} (${escapeHtml(sk.perihal)})</option>`).join('')}
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Nomor Surat</label>
                <input value="${escapeHtml(t.nomor_surat)}" oninput="AdmisiModules.persuratan.templateData.nomor_surat=this.value; AdmisiModules.persuratan.checkNomorInput(this.value, 'tpl-nomor-warn')" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold text-indigo-700" />
                <div id="tpl-nomor-warn" class="hidden mt-1 text-[10px] font-bold text-rose-600"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Nomor surat ini sudah terpakai!</div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Tanggal Surat</label>
                <input type="date" value="${escapeHtml(t.tanggal_surat)}" onchange="AdmisiModules.persuratan.templateData.tanggal_surat=this.value; AdmisiModules.persuratan.render();" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Sifat</label>
                <select onchange="AdmisiModules.persuratan.templateData.sifat=this.value; AdmisiModules.persuratan.render();" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  ${['Penting', 'Segera', 'Biasa'].map((sf) => `<option value="${sf}" ${t.sifat === sf ? 'selected' : ''}>${sf}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Lampiran</label>
                <input value="${escapeHtml(t.lampiran || '')}" oninput="AdmisiModules.persuratan.templateData.lampiran=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Perihal / Hal *</label>
              <input value="${escapeHtml(t.perihal)}" oninput="AdmisiModules.persuratan.templateData.perihal=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Kepada Yth. *</label>
              <textarea rows="2" oninput="AdmisiModules.persuratan.templateData.tujuan=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(t.tujuan)}</textarea>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Isi Surat</label>
              <textarea rows="8" oninput="AdmisiModules.persuratan.templateData.isi_surat=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200 leading-relaxed">${escapeHtml(t.isi_surat)}</textarea>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Jabatan Penandatangan</label>
                <textarea rows="2" oninput="AdmisiModules.persuratan.templateData.penandatangan=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(t.penandatangan)}</textarea>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Nama Pejabat &amp; NIP</label>
                <input value="${escapeHtml(t.nama_pejabat)}" oninput="AdmisiModules.persuratan.templateData.nama_pejabat=this.value" placeholder="Nama Pejabat" class="w-full px-3 py-1.5 rounded-xl border border-slate-200 mb-1.5" />
                <input value="${escapeHtml(t.nip || '')}" oninput="AdmisiModules.persuratan.templateData.nip=this.value" placeholder="NIP (opsional)" class="w-full px-3 py-1.5 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tembusan (Opsional, tekan Enter untuk baris baru)</label>
              <textarea rows="2" oninput="AdmisiModules.persuratan.templateData.tembusan=this.value" placeholder="Rektor UIN Siber Syekh Nurjati Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(t.tembusan || '')}</textarea>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Judul Lampiran Tabel</label>
              <input value="${escapeHtml(t.lampiran_judul || '')}" oninput="AdmisiModules.persuratan.templateData.lampiran_judul=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Isi Tabel Lampiran (pisahkan kolom dengan tanda <code class="text-indigo-600">|</code>)</label>
              <textarea rows="6" oninput="AdmisiModules.persuratan.templateData.lampiran_tabel=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-[11px]">${escapeHtml(t.lampiran_tabel || '')}</textarea>
            </div>
            <button type="button" onclick="AdmisiModules.persuratan.render()" class="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer">
              <i class="fa-solid fa-eye mr-1"></i>Perbarui Pratinjau
            </button>
          </div>

          <!-- Right: Pratinjau Template Surat & Lampiran -->
          <div class="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 print:hidden">
              <div class="flex items-center gap-3">
                <h3 class="text-sm font-bold text-slate-900">Pratinjau Surat Siap Cetak</h3>
                <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                  <input type="checkbox" ${this.includeQr ? 'checked' : ''} onchange="AdmisiModules.persuratan.includeQr=this.checked; AdmisiModules.persuratan.render();" class="accent-indigo-600 rounded" />
                  <span>QR Verifikasi</span>
                </label>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer" title="Upload gambar tanda tangan (PNG/JPG) untuk semua surat keluar">
                  <i class="fa-solid fa-signature"></i>
                  <span>${(window.AdmisiStore.getDB().unit_settings || {}).ttd_image_data ? 'Ganti TTD' : 'Upload TTD'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onchange="AdmisiModules.persuratan.uploadTtdGlobal(event)" class="hidden" />
                </label>
                <button type="button" onclick="AdmisiModules.persuratan.saveTemplateToKeluar()" class="px-3.5 py-1.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-floppy-disk mr-1"></i>Simpan ke Surat Keluar
                </button>
                <button type="button" onclick="AdmisiModules.persuratan.printOfficialLetterDoc(AdmisiModules.persuratan.templateData)" class="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-pdf mr-1"></i>Export PDF / Cetak
                </button>
                <button type="button" onclick="AdmisiModules.persuratan.downloadOfficialLetterWord(AdmisiModules.persuratan.templateData)" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-file-word mr-1"></i>Word (.doc)
                </button>
              </div>
            </div>

            <div class="border border-slate-300 rounded-xl p-6 sm:p-8 bg-white text-slate-900 text-xs leading-relaxed font-sans space-y-4" style="font-family: Arial, Helvetica, sans-serif;">
              ${t.tplId === 'surat_dispensasi' ? `
                <div class="flex items-center gap-4 border-b-[3px] border-slate-900 pb-3">
                  <img src="/assets/img/logo-admisi-kop.png" alt="Logo Admisi UINSSC" class="w-16 sm:w-20 h-auto object-contain shrink-0" />
                  <div class="flex-1 text-center leading-tight">
                    <div class="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-900">UNIVERSITAS ISLAM NEGERI SIBER</div>
                    <div class="text-xs sm:text-sm font-extrabold uppercase text-slate-900">SYEKH NURJATI CIREBON</div>
                    <div class="text-xs sm:text-sm font-extrabold uppercase text-slate-900">PUSAT ADMISI DAN PROMOSI</div>
                    <div class="text-[10px] text-slate-700 mt-1">Alamat: Jl. Perjuangan By Pass Sunyaragi, Kota Cirebon 45132</div>
                    <div class="text-[10px] text-slate-700">Telepon: (0231) 481264 | Faks: (0231) 489926</div>
                    <div class="text-[10px] text-slate-700">Website: uinssc.ac.id Email: info@syekhnurjati.ac.id</div>
                  </div>
                </div>
              ` : `
                <div class="flex items-center gap-4 border-b-[3px] border-slate-900 pb-3">
                  <img src="/assets/img/logo-uinssc-kop.png" alt="Logo UINSSC" class="w-16 sm:w-20 h-auto object-contain shrink-0" />
                  <div class="flex-1 text-center leading-tight">
                    <div class="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-900">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
                    <div class="text-xs sm:text-sm font-semibold uppercase text-slate-900 mt-0.5">UNIVERSITAS ISLAM NEGERI (UIN) SIBER</div>
                    <div class="text-xs sm:text-sm font-semibold uppercase text-slate-900">SYEKH NURJATI CIREBON</div>
                    <div class="text-[10px] text-slate-700 mt-1">Alamat : Jl. Perjuangan By Pass Sunyaragi Telp. (0231) 481264 Faks. (0231) 489926</div>
                    <div class="text-[10px] text-slate-700">Cirebon 45132 Website: uinssc.ac.id</div>
                  </div>
                </div>
              `}

              <div class="flex justify-between items-start gap-4">
                <table>
                  <tr><td class="pr-3">Nomor</td><td>: ${escapeHtml(t.nomor_surat)}</td></tr>
                  <tr><td class="pr-3">Sifat</td><td>: ${escapeHtml(t.sifat || 'Penting')}</td></tr>
                  ${t.lampiran ? `<tr><td class="pr-3">Lampiran</td><td>: ${escapeHtml(t.lampiran)}</td></tr>` : ''}
                  <tr><td class="pr-3">Perihal</td><td>: <strong>${escapeHtml(t.perihal)}</strong></td></tr>
                </table>
                <div class="whitespace-nowrap">Cirebon, ${escapeHtml(this.formatIndoDateLong(t.tanggal_surat))}</div>
              </div>

              <div>
                <div>Kepada Yth.</div>
                <div class="font-bold whitespace-pre-line">${escapeHtml(t.tujuan)}</div>
                <div>di Tempat</div>
              </div>

              <div class="text-justify">${this.formatLetterBodyHtml(t.isi_surat)}</div>

              <div class="flex justify-end pt-4">
                <div class="w-72 relative">
                  <div>Hormat kami,</div>
                  <div class="whitespace-pre-line">${escapeHtml(t.penandatangan || 'Kepala Pusat Admisi dan Promosi')},</div>
                  ${String(t.penandatangan || '').includes('UIN Siber') ? '' : '<div>UIN Siber Syekh Nurjati Cirebon</div>'}
                  <img src="/assets/img/stempel-uinssc.png" alt="Stempel UINSSC" class="absolute -left-5 top-10 w-32 h-32 object-contain opacity-90 pointer-events-none z-10" />
                  <div class="relative z-20 my-1 pl-8"><img src="${t.ttd_image_data || (window.AdmisiStore.getDB().unit_settings || {}).ttd_image_data || '/assets/img/ttd-basiran.png'}" alt="TTD" class="h-16 max-w-[180px] object-contain" /></div>
                  <div class="relative z-20 font-bold underline">${escapeHtml(t.nama_pejabat || 'Basiran, S.Ag., M.A.')}</div>
                  ${t.nip ? `<div class="relative z-20 text-[11px]">NIP. ${escapeHtml(t.nip)}</div>` : ''}
                </div>
              </div>
              ${t.tembusan ? `
                <div class="pt-6 text-[11px] clear-both">
                  <div class="font-bold underline">Tembusan Yth.:</div>
                  <div class="whitespace-pre-line break-words">${escapeHtml(t.tembusan)}</div>
                </div>
              ` : ''}

              ${lampiranHtml ? `
                <div class="pt-6 mt-6 border-t-2 border-dashed border-slate-300">
                  ${lampiranHtml}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  saveTemplateToKeluar() {
    const t = this.templateData;
    if (!t || !t.tujuan.trim() || !t.perihal.trim()) {
      window.AdmisiApp.toast('Mohon isi Tujuan dan Perihal surat.', 'warning');
      return;
    }
    const res = window.AdmisiStore.addSuratKeluar({
      nomor_surat: t.nomor_surat,
      tanggal_surat: t.tanggal_surat,
      sifat: t.sifat || 'Penting',
      tujuan: t.tujuan.trim(),
      perihal: t.perihal.trim(),
      isi_surat: t.isi_surat || '',
      tembusan: t.tembusan || '',
      penandatangan: t.nama_pejabat || t.penandatangan || 'Kepala Pusat Admisi dan Promosi',
      status_kirim: 'Terkirim'
    });
    if (!res.ok) {
      window.AdmisiApp.toast(res.message || 'Nomor surat sudah dipakai.', 'error');
      return;
    }
    window.AdmisiApp.toast('Surat dari template berhasil disimpan ke Daftar Surat Keluar!', 'success');
    this.templateData.nomor_surat = window.AdmisiStore.getNextSuratKeluarNumber(t.tanggal_surat);
    this.render();
  },

  buildQrDataUrl(text) {
    if (typeof window.QRCode === 'undefined') return '';
    try {
      const box = document.createElement('div');
      box.style.position = 'fixed';
      box.style.left = '-9999px';
      document.body.appendChild(box);
      new window.QRCode(box, { text: String(text || 'UINSSC'), width: 80, height: 80, correctLevel: window.QRCode.CorrectLevel.M });
      const canvas = box.querySelector('canvas');
      const img = box.querySelector('img');
      const dataUrl = canvas ? canvas.toDataURL('image/png') : (img?.src || '');
      document.body.removeChild(box);
      return dataUrl;
    } catch (_) {
      return '';
    }
  },

  sendWaSchoolNotice(tujuan, perihal, nomorSurat) {
    const cleanTarget = String(tujuan || '').replace(/^kepala\s+/i, '').trim().toLowerCase();
    const schools = window.AdmisiStore.getDB().sekolah_mitra || [];
    const match = schools.find((s) => {
      const sn = String(s.nama_sekolah || '').trim().toLowerCase();
      return sn && (cleanTarget.includes(sn) || sn.includes(cleanTarget));
    });
    const rawPhone = match?.no_wa_bk || (String(match?.telepon || '').replace(/\D/g, '').startsWith('08') ? match.telepon : '');
    let n = String(rawPhone || '').replace(/\D/g, '');
    if (n.startsWith('0')) n = '62' + n.slice(1);
    if (!n.startsWith('62') && n) n = '62' + n;
    const msg = `Assalamu'alaikum Wr. Wb.\nYth. ${tujuan || 'Bapak/Ibu'},\n\nKami informasikan surat resmi dari Pusat Admisi & Promosi UIN Siber Syekh Nurjati Cirebon:\nNomor: ${nomorSurat || '-'}\nPerihal: ${perihal || '-'}\n\nTelah kami terbitkan dan siap dikirimkan. Terima kasih.`;
    if (n.length >= 9) {
      window.open(`https://wa.me/${n}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    } else {
      window.AdmisiApp.toast('Nomor WA sekolah belum terdaftar di Database Sekolah; membuka WhatsApp umum.', 'info');
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    }
  },

  sendWaDisposisi(id) {
    const db = window.AdmisiStore.getDB();
    const sm = (db.surat_masuk || []).find((x) => x.id === id);
    if (!sm) return;
    const picName = String(sm.disposisi_pic || '').trim();
    const dutaMatch = (db.duta_kampus || []).find((d) => {
      const nm = String(d.nama_lengkap || d.nama || '').trim().toLowerCase();
      return nm && picName.toLowerCase().includes(nm);
    });
    let n = String(dutaMatch?.no_hp || dutaMatch?.no_wa || '').replace(/\D/g, '');
    if (n.startsWith('0')) n = '62' + n.slice(1);
    const msg = `Assalamu'alaikum Wr. Wb.\n*DISPOSISI SURAT MASUK*\nNo. Agenda: ${sm.no_agenda || '-'}\nAsal Surat: ${sm.pengirim || '-'}\nPerihal: ${sm.perihal || '-'}\nStatus: ${sm.disposisi_status || '-'}\nPIC Ditugaskan: ${picName || '-'}${sm.disposisi_catatan ? `\nCatatan: ${sm.disposisi_catatan}` : ''}\n\nMohon segera ditindaklanjuti. Terima kasih.`;
    if (n.length >= 9) {
      window.open(`https://wa.me/${n}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    }
  },

  printDisposisi(id) {
    const db = window.AdmisiStore.getDB();
    const sm = (db.surat_masuk || []).find((x) => x.id === id);
    if (!sm) return;
    const { escapeHtml } = window.AdmisiUtils;
    const logoUrl = `${window.location.origin}/assets/img/logo-uinssc-kop.png`;
    const w = window.open('', '_blank', 'width=860,height=760');
    if (!w) { window.print(); return; }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Lembar Disposisi - ${escapeHtml(sm.no_agenda)}</title>
        <style>
          @page { margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 14mm 16mm; font-size: 11pt; }
          .kop { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #000; padding-bottom: 8px; margin-bottom: 14px; }
          .kop img { width: 72px; height: auto; }
          .kop-text { flex: 1; text-align: center; line-height: 1.25; }
          .kop-text .k1 { font-size: 11pt; font-weight: 700; }
          .kop-text .k2 { font-size: 11pt; }
          .kop-text .k3 { font-size: 9pt; color: #334155; margin-top: 2px; }
          h2 { text-align: center; font-size: 13pt; margin: 8px 0 12px; text-decoration: underline; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 10.5pt; }
          td, th { border: 1px solid #0f172a; padding: 7px 9px; vertical-align: top; }
          .lbl { width: 170px; font-weight: 700; background: #f8fafc; }
          .box { min-height: 110px; }
          @media print { body { margin: 12px 18px; } }
        </style>
      </head>
      <body>
        <div class="kop">
          <img src="${logoUrl}" alt="Logo UINSSC" />
          <div class="kop-text">
            <div class="k1">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
            <div class="k2">UNIVERSITAS ISLAM NEGERI (UIN) SIBER SYEKH NURJATI CIREBON</div>
            <div class="k1" style="color:#065232;">PUSAT ADMISI DAN PROMOSI</div>
            <div class="k3">Jl. Perjuangan By Pass Sunyaragi Telp. (0231) 481264 Cirebon 45132</div>
          </div>
        </div>
        <h2>LEMBAR DISPOSISI SURAT MASUK</h2>
        <table>
          <tr><td class="lbl">No. Agenda</td><td><strong>${escapeHtml(sm.no_agenda)}</strong></td><td class="lbl">Tanggal Terima</td><td>${escapeHtml(sm.tanggal_terima)}</td></tr>
          <tr><td class="lbl">No. Surat Asal</td><td>${escapeHtml(sm.no_surat_asal)}</td><td class="lbl">Kategori</td><td>${escapeHtml(sm.kategori)}</td></tr>
          <tr><td class="lbl">Pengirim / Instansi</td><td colspan="3"><strong>${escapeHtml(sm.pengirim)}</strong></td></tr>
          <tr><td class="lbl">Asal Disposisi</td><td colspan="3"><strong>${escapeHtml(sm.asal_disposisi || 'Langsung ke Pusat Admisi')}</strong></td></tr>
          <tr><td class="lbl">Perihal Surat</td><td colspan="3">${escapeHtml(sm.perihal)}</td></tr>
          <tr><td class="lbl">Diteruskan ke PIC</td><td>${escapeHtml(sm.disposisi_pic || '-')}</td><td class="lbl">Status</td><td>${escapeHtml(sm.disposisi_status)}</td></tr>
          <tr>
            <td class="lbl">Instruksi / Catatan Pimpinan</td>
            <td colspan="3" class="box">${escapeHtml(sm.disposisi_catatan || '')}</td>
          </tr>
        </table>
        <div style="display:flex;justify-content:flex-end;margin-top:20px;">
          <div style="width:240px;text-align:center;">
            <div>Cirebon, ${escapeHtml(this.formatIndoDateLong(new Date().toISOString().slice(0, 10)))}</div>
            <div>Kepala Pusat Admisi dan Promosi,</div>
            <div style="height:56px;"></div>
            <div style="font-weight:700;text-decoration:underline;">${escapeHtml(db.unit_settings?.pimpinan_unit || '______________________')}</div>
          </div>
        </div>
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 280);
  },

  uploadTtdGlobal(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      window.AdmisiApp.toast('Pilih file gambar tanda tangan (PNG/JPG/WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 420;
        const scale = img.width > maxW ? (maxW / img.width) : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        const db = window.AdmisiStore.getDB();
        window.AdmisiStore.updateUnitSettings({ ...(db.unit_settings || {}), ttd_image_data: dataUrl });
        window.AdmisiApp.toast('Tanda tangan berhasil disimpan & otomatis diterapkan ke semua surat keluar!', 'success');
        this.render();
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  },

  clearTtdGlobal() {
    if (!confirm('Hapus gambar tanda tangan default surat keluar?')) return;
    const db = window.AdmisiStore.getDB();
    window.AdmisiStore.updateUnitSettings({ ...(db.unit_settings || {}), ttd_image_data: '' });
    window.AdmisiApp.toast('Tanda tangan surat keluar dihapus.', 'info');
    this.render();
  },

  printOfficialLetterDoc(letter) {
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    const { escapeHtml } = window.AdmisiUtils;
    const isDispensasi = letter.tplId === 'surat_dispensasi';
    const logoUrl = `${window.location.origin}/assets/img/${isDispensasi ? 'logo-admisi-kop.png' : 'logo-uinssc-kop.png'}`;
    const ttdImgData = letter.ttd_image_data || unit.ttd_image_data || `${window.location.origin}/assets/img/ttd-basiran.png`;
    const stempelUrl = `${window.location.origin}/assets/img/stempel-uinssc.png`;
    const penandatanganText = String(letter.penandatangan || 'Kepala Pusat Admisi dan Promosi');
    const hasUinLine = penandatanganText.includes('UIN Siber');
    const kopHtml = isDispensasi
      ? `
        <div class="kop">
          <img src="${logoUrl}" alt="Logo Admisi UINSSC" />
          <div class="kop-text">
            <div class="k1">UNIVERSITAS ISLAM NEGERI SIBER</div>
            <div class="k1">SYEKH NURJATI CIREBON</div>
            <div class="k1">PUSAT ADMISI DAN PROMOSI</div>
            <div class="k3">Alamat: Jl. Perjuangan By Pass Sunyaragi, Kota Cirebon 45132<br/>Telepon: (0231) 481264 | Faks: (0231) 489926<br/>Website: uinssc.ac.id Email: info@syekhnurjati.ac.id</div>
          </div>
        </div>
      `
      : `
        <div class="kop">
          <img src="${logoUrl}" alt="Logo UINSSC" />
          <div class="kop-text">
            <div class="k1">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
            <div class="k2">UNIVERSITAS ISLAM NEGERI (UIN) SIBER</div>
            <div class="k2">SYEKH NURJATI CIREBON</div>
            <div class="k3">Alamat : Jl. Perjuangan By Pass Sunyaragi Telp. (0231) 481264 Faks. (0231) 489926<br/>Cirebon 45132 Website: uinssc.ac.id</div>
          </div>
        </div>
      `;
    const bodyText = (letter.isi_surat || '').trim() ||
      `Assalamu'alaikum Wr. Wb.\n\nDengan hormat, bersama surat ini kami sampaikan perihal ${letter.perihal || '-'} kepada ${letter.tujuan || 'Bapak/Ibu'}.\n\nDemikian surat ini kami sampaikan. Atas perhatian dan kerja sama yang baik, kami ucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.`;

    const qrDataUrl = this.includeQr
      ? this.buildQrDataUrl(`UINSSC-SURAT|${letter.nomor_surat}|${letter.tanggal_surat}|${letter.perihal}`)
      : '';

    const docBodyHtml = `
      ${kopHtml}
      <div class="meta">
        <table>
          <tr><td>Nomor</td><td>: ${escapeHtml(letter.nomor_surat)}</td></tr>
          <tr><td>Sifat</td><td>: ${escapeHtml(letter.sifat || 'Penting')}</td></tr>
          ${letter.lampiran ? `<tr><td>Lampiran</td><td>: ${escapeHtml(letter.lampiran)}</td></tr>` : ''}
          <tr><td>Perihal</td><td>: <strong>${escapeHtml(letter.perihal)}</strong></td></tr>
        </table>
        <div>Cirebon, ${escapeHtml(this.formatIndoDateLong(letter.tanggal_surat))}</div>
      </div>
      <div>
        <div>Kepada Yth.</div>
        <div style="white-space:pre-line;"><strong>${escapeHtml(letter.tujuan || 'Tujuan Surat')}</strong></div>
        <div>di Tempat</div>
      </div>
      <div class="body">${this.formatLetterBodyHtml(bodyText)}</div>
      <div class="ttd" style="justify-content:space-between;align-items:flex-end;">
        <div>
          ${qrDataUrl ? `
            <div style="display:flex;align-items:center;gap:8px;border:1px solid #cbd5e1;padding:6px 8px;border-radius:6px;">
              <img src="${qrDataUrl}" width="64" height="64" />
              <div style="font-size:8.5pt;color:#475569;line-height:1.3;">
                <strong>Verifikasi Surat Resmi</strong><br/>
                No: ${escapeHtml(letter.nomor_surat)}<br/>
                Pusat Admisi &amp; Promosi UINSSC
              </div>
            </div>
          ` : ''}
        </div>
        <div class="ttd-box" style="position:relative;width:290px;">
          <div>Hormat kami,</div>
          <div style="white-space:pre-line;">${escapeHtml(penandatanganText)},</div>
          ${hasUinLine ? '' : '<div>UIN Siber Syekh Nurjati Cirebon</div>'}
          <img src="${stempelUrl}" alt="Stempel UINSSC" style="position:absolute;left:-18px;top:32px;width:120px;height:120px;object-fit:contain;opacity:0.9;pointer-events:none;z-index:1;" />
          <div style="position:relative;z-index:2;margin:2px 0 2px 32px;"><img src="${ttdImgData}" alt="TTD" style="height:60px;max-width:185px;object-fit:contain;" /></div>
          <div style="position:relative;z-index:2;font-weight:700;text-decoration:underline;">${escapeHtml(letter.nama_pejabat || (unit.pimpinan_unit && unit.pimpinan_unit !== 'Basiran' ? unit.pimpinan_unit : 'Basiran, S.A., M.A'))}</div>
          ${letter.nip ? `<div style="position:relative;z-index:2;">NIP. ${escapeHtml(letter.nip)}</div>` : ''}
        </div>
      </div>
      ${letter.tembusan ? `
        <div class="tembusan">
          <div style="font-weight:700;text-decoration:underline;">Tembusan Yth.:</div>
          <div style="white-space:pre-line;word-break:break-word;">${escapeHtml(letter.tembusan)}</div>
        </div>
      ` : ''}
      ${letter.lampiran_tabel ? `
        <div style="page-break-before:always;padding-top:8px;">
          ${kopHtml}
          ${this.buildLampiranTableHtml(letter.lampiran_judul, letter.lampiran_tabel, false)}
        </div>
      ` : ''}
    `;

    const printStyleCss = `
      <style id="surat-print-style">
        @media print {
          @page { size: A4 portrait; margin: 0; }
          body > *:not(#surat-print-area) { display: none !important; }
          #surat-print-area { display: block !important; position: static !important; width: 100% !important; padding: 10mm 16mm !important; box-sizing: border-box !important; background: #fff !important; color: #0f172a !important; font-family: Arial, Helvetica, sans-serif !important; font-size: 12pt !important; line-height: 1.35 !important; }
          #surat-print-area p, #surat-print-area td, #surat-print-area th, #surat-print-area li { font-family: Arial, Helvetica, sans-serif !important; font-size: 12pt !important; }
          #surat-print-area .body p { margin: 0 0 6px 0; }
          #surat-print-area .kop { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #000; padding-bottom: 5px; margin-bottom: 10px; }
          #surat-print-area .kop img { width: 70px; height: auto; }
          #surat-print-area .kop-text { flex: 1; text-align: center; line-height: 1.2; }
          #surat-print-area .kop-text .k1 { font-size: 12pt; font-weight: 700; text-transform: uppercase; font-family: Arial, Helvetica, sans-serif; }
          #surat-print-area .kop-text .k2 { font-size: 12pt; font-weight: 400; text-transform: uppercase; font-family: Arial, Helvetica, sans-serif; }
          #surat-print-area .kop-text .k3 { font-size: 9pt; color: #1e293b; margin-top: 2px; font-family: Arial, Helvetica, sans-serif; }
          #surat-print-area .meta { display: flex; justify-content: space-between; margin-bottom: 8px; }
          #surat-print-area .meta table td { padding: 1px 6px 1px 0; vertical-align: top; }
          #surat-print-area .body { text-align: justify; margin: 8px 0 12px; }
          #surat-print-area .ttd { display: flex; justify-content: flex-end; margin-top: 8px; page-break-inside: avoid; }
          #surat-print-area .ttd-box { width: 260px; }
          #surat-print-area .space { height: 52px; }
          #surat-print-area .tembusan { margin-top: 14px; font-size: 10.5pt; line-height: 1.3; page-break-inside: avoid; }
        }
      </style>
    `;

    let oldStyle = document.getElementById('surat-print-style');
    if (oldStyle) oldStyle.remove();
    document.head.insertAdjacentHTML('beforeend', printStyleCss);

    let printArea = document.getElementById('surat-print-area');
    if (!printArea) {
      printArea = document.createElement('div');
      printArea.id = 'surat-print-area';
      printArea.className = 'hidden';
      document.body.appendChild(printArea);
    }
    printArea.innerHTML = docBodyHtml;

    window.AdmisiApp.openModal(
      `Export PDF / Cetak Surat — ${escapeHtml(letter.nomor_surat || 'Resmi')}`,
      `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <span class="text-xs text-slate-600">Pilih <strong>Save as PDF</strong> pada dialog cetak. (URL footer sudah disembunyikan otomatis; jika masih muncul, matikan <em>Headers and footers</em> di More settings).</span>
          <button type="button" onclick="window.print()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
            <i class="fa-solid fa-file-pdf mr-1.5"></i>Export PDF / Cetak Sekarang
          </button>
        </div>
        <div class="overflow-y-auto max-h-[60vh] border border-slate-200 rounded-xl p-6 bg-white text-slate-900">
          <style>
            .surat-prev { font-family: Arial, Helvetica, sans-serif; font-size: 12pt; line-height: 1.5; }
            .surat-prev p, .surat-prev td, .surat-prev th { font-family: Arial, Helvetica, sans-serif; font-size: 12pt; }
            .surat-prev .kop { display: flex; align-items: center; gap: 16px; border-bottom: 3px solid #000; padding-bottom: 8px; margin-bottom: 14px; }
            .surat-prev .kop img { width: 72px; height: auto; }
            .surat-prev .kop-text { flex: 1; text-align: center; line-height: 1.25; }
            .surat-prev .kop-text .k1 { font-size: 11pt; font-weight: 700; text-transform: uppercase; font-family: Arial, sans-serif; }
            .surat-prev .kop-text .k2 { font-size: 11pt; text-transform: uppercase; font-family: Arial, sans-serif; }
            .surat-prev .kop-text .k3 { font-size: 9pt; color: #1e293b; margin-top: 2px; font-family: Arial, sans-serif; }
            .surat-prev .meta { display: flex; justify-content: space-between; margin-bottom: 12px; }
            .surat-prev .body { text-align: justify; margin: 12px 0 20px; }
            .surat-prev .ttd { display: flex; justify-content: flex-end; margin-top: 16px; }
            .surat-prev .ttd-box { width: 240px; }
            .surat-prev .space { height: 56px; }
          </style>
          <div class="surat-prev">${docBodyHtml}</div>
        </div>
      </div>
      `
    );

    setTimeout(() => {
      try { window.print(); } catch (_) {}
    }, 250);
  },

  downloadOfficialLetterWord(letter) {
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    const { escapeHtml } = window.AdmisiUtils;
    const isDispensasi = letter.tplId === 'surat_dispensasi';
    const logoUrl = `${window.location.origin}/assets/img/${isDispensasi ? 'logo-admisi-kop.png' : 'logo-uinssc-kop.png'}`;
    const wordKopText = isDispensasi
      ? `
              <div style="font-size:12pt;font-weight:bold;font-family:Arial,sans-serif;">UNIVERSITAS ISLAM NEGERI SIBER</div>
              <div style="font-size:12pt;font-weight:bold;font-family:Arial,sans-serif;">SYEKH NURJATI CIREBON</div>
              <div style="font-size:12pt;font-weight:bold;font-family:Arial,sans-serif;">PUSAT ADMISI DAN PROMOSI</div>
              <div style="font-size:9pt;font-family:Arial,sans-serif;">Alamat: Jl. Perjuangan By Pass Sunyaragi, Kota Cirebon 45132<br/>Telepon: (0231) 481264 | Faks: (0231) 489926<br/>Website: uinssc.ac.id Email: info@syekhnurjati.ac.id</div>
      `
      : `
              <div style="font-size:12pt;font-weight:bold;font-family:Arial,sans-serif;">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
              <div style="font-size:12pt;font-family:Arial,sans-serif;">UNIVERSITAS ISLAM NEGERI (UIN) SIBER</div>
              <div style="font-size:12pt;font-family:Arial,sans-serif;">SYEKH NURJATI CIREBON</div>
              <div style="font-size:9pt;font-family:Arial,sans-serif;">Alamat : Jl. Perjuangan By Pass Sunyaragi Telp. (0231) 481264 Faks. (0231) 489926<br/>Cirebon 45132 Website: uinssc.ac.id</div>
      `;
    const bodyText = (letter.isi_surat || '').trim() ||
      `Assalamu'alaikum Wr. Wb.\n\nDengan hormat, bersama surat ini kami sampaikan perihal ${letter.perihal || '-'} kepada ${letter.tujuan || 'Bapak/Ibu'}.\n\nDemikian surat ini kami sampaikan. Atas perhatian dan kerja sama yang baik, kami ucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.`;

    const htmlDoc = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset="utf-8"><title>${escapeHtml(letter.nomor_surat || 'Surat Resmi UINSSC')}</title>
      <style>@page Section1 { size: 21cm 29.7cm; margin: 1cm 1.6cm; } div.Section1 { page: Section1; }</style>
      </head>
      <body style="font-family:Arial,Helvetica,sans-serif;font-size:12pt;line-height:1.35;"><div class="Section1">
        <table style="width:100%;border-bottom:3px solid #000;padding-bottom:6px;margin-bottom:14px;">
          <tr>
            <td style="width:85px;vertical-align:middle;"><img src="${logoUrl}" width="76" /></td>
            <td style="text-align:center;vertical-align:middle;">
              ${wordKopText}
            </td>
          </tr>
        </table>
        <p style="text-align:right;">Cirebon, ${escapeHtml(this.formatIndoDateLong(letter.tanggal_surat))}</p>
        <table style="margin-bottom:12px;">
          <tr><td style="width:80px;">Nomor</td><td>: ${escapeHtml(letter.nomor_surat)}</td></tr>
          <tr><td>Sifat</td><td>: ${escapeHtml(letter.sifat || 'Penting')}</td></tr>
          <tr><td>Perihal</td><td>: <b>${escapeHtml(letter.perihal)}</b></td></tr>
        </table>
        <p>Kepada Yth.<br/><b>${escapeHtml(letter.tujuan || 'Tujuan Surat')}</b><br/>di Tempat</p>
        <div style="text-align:justify;">${this.formatLetterBodyHtml(bodyText)}</div>
        <br/>
        <p style="margin-left:50%;">Hormat kami,<br/>${escapeHtml(letter.penandatangan || 'Kepala Pusat Admisi dan Promosi')},<br/>${String(letter.penandatangan || '').includes('UIN Siber') ? '' : 'UIN Siber Syekh Nurjati Cirebon<br/>'}<img src="${letter.ttd_image_data || unit.ttd_image_data || `${window.location.origin}/assets/img/ttd-stempel-basiran.png`}" height="88" /><br/><b><u>${escapeHtml(letter.nama_pejabat || (unit.pimpinan_unit && unit.pimpinan_unit !== 'Basiran' ? unit.pimpinan_unit : 'Basiran, S.A., M.A'))}</u></b>${letter.nip ? `<br/>NIP. ${escapeHtml(letter.nip)}` : ''}</p>
        ${letter.tembusan ? `<p style="font-size:10.5pt;line-height:1.3;"><b><u>Tembusan Yth.:</u></b><br/>${escapeHtml(letter.tembusan).replace(/\n/g, '<br/>')}</p>` : ''}
        ${letter.lampiran_tabel ? `<br clear="all" style="page-break-before:always;" />${this.buildLampiranTableHtml(letter.lampiran_judul, letter.lampiran_tabel, true)}` : ''}
      </div></body></html>
    `;
    const blob = new Blob(['\ufeff', htmlDoc], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Surat_${String(letter.nomor_surat || 'Resmi').replace(/[^a-zA-Z0-9]/g, '_')}.doc`;
    a.click();
    window.AdmisiApp.toast('Dokumen surat resmi (.doc) berhasil diunduh!', 'success');
  },

  printBalasan() {
    this.printOfficialLetterDoc(this.balasanData);
  },

  downloadBalasanWord() {
    this.downloadOfficialLetterWord(this.balasanData);
  },

  printKeluar(id) {
    const sk = (window.AdmisiStore.getDB().surat_keluar || []).find((x) => x.id === id);
    if (sk) this.printOfficialLetterDoc(sk);
  },

  downloadKeluarWord(id) {
    const sk = (window.AdmisiStore.getDB().surat_keluar || []).find((x) => x.id === id);
    if (sk) this.downloadOfficialLetterWord(sk);
  },

  renderArsipTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const masukList = db.surat_masuk || [];
    const keluarList = db.surat_keluar || [];
    const skStList = db.arsip_sk_st || [];
    const proposalList = db.arsip_proposal || [];
    const nextNo = window.AdmisiStore.getNextSuratKeluarNumber(new Date().toISOString().slice(0, 10));
    const { escapeHtml } = window.AdmisiUtils;
    const q = (this.arsipSearch || '').toLowerCase();
    const m = this.arsipMonth || '';

    const filteredProposal = proposalList.filter((p) => {
      const mQ = !q || (p.judul || '').toLowerCase().includes(q) || (p.sekolah_pengirim || '').toLowerCase().includes(q) || (p.berkas_nama || '').toLowerCase().includes(q);
      const mD = !m || String(p.tanggal || '').startsWith(m);
      return mQ && mD;
    });

    const filteredSkSt = skStList.filter((s) => {
      const mJenis = this.arsipSkFilter === 'Semua'
        || (this.arsipSkFilter === 'Surat Tugas' && (s.jenis || '').includes('Surat Tugas'))
        || (this.arsipSkFilter === 'SK' && (s.jenis || '').includes('SK'));
      const mQ = !q ||
        (s.nomor_dokumen || '').toLowerCase().includes(q) ||
        (s.tentang || '').toLowerCase().includes(q) ||
        (s.personel || '').toLowerCase().includes(q) ||
        (s.penandatangan || '').toLowerCase().includes(q);
      const mD = !m || String(s.tanggal_dokumen || '').startsWith(m);
      return mJenis && mQ && mD;
    });

    const filteredMasuk = masukList.filter((s) => {
      const mQ = !q ||
        (s.no_agenda || '').toLowerCase().includes(q) ||
        (s.no_surat_asal || '').toLowerCase().includes(q) ||
        (s.pengirim || '').toLowerCase().includes(q) ||
        (s.perihal || '').toLowerCase().includes(q);
      const mD = !m || String(s.tanggal_terima || '').startsWith(m);
      return mQ && mD;
    });

    const filteredKeluar = keluarList.filter((s) => {
      const mQ = !q ||
        (s.nomor_surat || '').toLowerCase().includes(q) ||
        (s.tujuan || '').toLowerCase().includes(q) ||
        (s.perihal || '').toLowerCase().includes(q) ||
        (s.penandatangan || '').toLowerCase().includes(q);
      const mD = !m || String(s.tanggal_surat || '').startsWith(m);
      return mQ && mD;
    });

    const allFiles = [
      ...masukList.map((s) => s.berkas_data),
      ...masukList.map((s) => s.proposal_data),
      ...keluarList.map((s) => s.berkas_data),
      ...skStList.map((s) => s.file_data),
      ...proposalList.map((s) => s.file_data)
    ].filter(Boolean);
    const totalBytes = allFiles.reduce((acc, d) => acc + Math.round((String(d).length * 3) / 4), 0);
    const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
    const isHeavyStorage = totalBytes > 15 * 1024 * 1024;

    return `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl border ${isHeavyStorage ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-600'} text-xs">
          <div class="flex items-center gap-2">
            <i class="fa-solid ${isHeavyStorage ? 'fa-triangle-exclamation text-amber-600' : 'fa-hard-drive text-emerald-600'}"></i>
            <span>Total lampiran terarsip: <strong>${allFiles.length} file</strong> (~<strong>${totalMB} MB</strong>). ${isHeavyStorage ? 'Ukuran cukup besar — pastikan sinkronisasi Google Drive aktif.' : 'Kapasitas penyimpanan lokal dalam kondisi aman.'}</span>
          </div>
          <span class="font-mono text-[10px] font-bold">Maks 10 MB / file</span>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Arsip Surat Masuk</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${masukList.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Arsip Surat Keluar</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${keluarList.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Arsip Surat Tugas &amp; SK</div>
            <div class="text-2xl font-extrabold text-amber-600 mt-1">${skStList.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Arsip Proposal</div>
            <div class="text-2xl font-extrabold text-violet-700 mt-1">${proposalList.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Nomor Surat Terpakai</div>
            <div class="text-2xl font-extrabold text-rose-600 mt-1">${keluarList.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs col-span-2 lg:col-span-1">
            <div class="text-[11px] font-bold uppercase text-slate-400">Nomor Berikutnya Tersedia</div>
            <div class="text-xs font-extrabold text-teal-700 mt-2 truncate" title="${escapeHtml(nextNo)}">${escapeHtml(nextNo)}</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="AdmisiModules.persuratan.arsipView='nomor'; AdmisiModules.persuratan.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                this.arsipView === 'nomor' ? 'bg-rose-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">
                <i class="fa-solid fa-lock mr-1"></i>Daftar Nomor Terpakai (${keluarList.length})
              </button>
              <button type="button" onclick="AdmisiModules.persuratan.arsipView='masuk'; AdmisiModules.persuratan.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                this.arsipView === 'masuk' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">
                <i class="fa-solid fa-inbox mr-1"></i>Arsip Surat Masuk (${masukList.length})
              </button>
              <button type="button" onclick="AdmisiModules.persuratan.arsipView='keluar'; AdmisiModules.persuratan.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                this.arsipView === 'keluar' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">
                <i class="fa-solid fa-paper-plane mr-1"></i>Arsip Surat Keluar (${keluarList.length})
              </button>
              <button type="button" onclick="AdmisiModules.persuratan.arsipView='sk_st'; AdmisiModules.persuratan.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                this.arsipView === 'sk_st' ? 'bg-amber-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">
                <i class="fa-solid fa-award mr-1"></i>Arsip Surat Tugas &amp; SK (${skStList.length})
              </button>
              <button type="button" onclick="AdmisiModules.persuratan.arsipView='proposal'; AdmisiModules.persuratan.render();" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                this.arsipView === 'proposal' ? 'bg-violet-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">
                <i class="fa-solid fa-folder-open mr-1"></i>Arsip Proposal (${proposalList.length})
              </button>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input type="search" value="${escapeHtml(this.arsipSearch)}" oninput="AdmisiModules.persuratan.arsipSearch=this.value; AdmisiModules.persuratan.render();" placeholder="Cari nomor, tujuan, perihal..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-48" />
              <input type="month" value="${escapeHtml(this.arsipMonth)}" onchange="AdmisiModules.persuratan.arsipMonth=this.value; AdmisiModules.persuratan.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs" title="Filter Bulan" />
            </div>
          </div>

          ${this.arsipView === 'nomor' ? `
            <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
              <i class="fa-solid fa-shield-halved mr-1"></i>Seluruh nomor surat keluar di bawah ini berstatus <strong>SUDAH TERPAKAI</strong> dan otomatis dikunci oleh sistem agar tidak dapat digunakan kembali saat membuat Surat Keluar atau Surat Balasan Sekolah.
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">No</th>
                    <th class="pb-2.5 pr-3">Nomor Surat Terpakai</th>
                    <th class="pb-2.5 pr-3">Tanggal</th>
                    <th class="pb-2.5 pr-3">Tujuan &amp; Perihal</th>
                    <th class="pb-2.5 pr-3">Status Nomor</th>
                    <th class="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filteredKeluar.length === 0 ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada nomor surat yang sesuai filter.</td></tr>' : filteredKeluar.map((s, idx) => `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-2.5 pr-3 text-slate-500">${idx + 1}</td>
                      <td class="py-2.5 pr-3 font-extrabold text-indigo-700 whitespace-nowrap">${escapeHtml(s.nomor_surat)}</td>
                      <td class="py-2.5 pr-3 whitespace-nowrap text-slate-700">${escapeHtml(s.tanggal_surat)}</td>
                      <td class="py-2.5 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(s.tujuan)}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(s.perihal)}</div>
                      </td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">
                        <span class="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold"><i class="fa-solid fa-lock mr-1"></i>Terpakai (${escapeHtml(s.status_kirim || 'Terkirim')})</span>
                      </td>
                      <td class="py-2.5 text-right whitespace-nowrap">
                        <button type="button" onclick="AdmisiModules.persuratan.importKeluarToBalasan('${s.id}')" class="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold mr-1 cursor-pointer" title="Impor ke Buat Surat Balasan (Nomor Baru)"><i class="fa-solid fa-file-import"></i></button>
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.persuratan.openEditKeluarModal('${s.id}')" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.persuratan.deleteKeluar('${s.id}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : this.arsipView === 'masuk' ? `
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Agenda &amp; No. Surat Asal</th>
                    <th class="pb-2.5 pr-3">Tanggal</th>
                    <th class="pb-2.5 pr-3">Pengirim &amp; Perihal</th>
                    <th class="pb-2.5 pr-3">Disposisi</th>
                    <th class="pb-2.5 pr-3">Berkas Arsip</th>
                    <th class="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filteredMasuk.length === 0 ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Tidak ada arsip surat masuk.</td></tr>' : filteredMasuk.map((s) => `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-2.5 pr-3 whitespace-nowrap">
                        <div class="font-bold text-indigo-700">${escapeHtml(s.no_agenda)}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(s.no_surat_asal)}</div>
                      </td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">${escapeHtml(s.tanggal_terima)}</td>
                      <td class="py-2.5 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(s.pengirim)}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(s.perihal)}</div>
                      </td>
                      <td class="py-2.5 pr-3 text-[11px]">
                        <div class="font-semibold text-slate-800">${escapeHtml(s.asal_disposisi || 'Langsung ke Pusat Admisi')}</div>
                        <div class="text-slate-500">${escapeHtml(s.disposisi_status)} (${escapeHtml(s.disposisi_pic)})</div>
                      </td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">
                        ${s.berkas_nama ? `<button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('masuk', '${s.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer"><i class="fa-solid fa-paperclip mr-1"></i>Lihat Berkas</button>` : '<span class="text-slate-400">Tanpa file</span>'}
                      </td>
                      <td class="py-2.5 text-right whitespace-nowrap">
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.persuratan.openEditMasukModal('${s.id}')" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.persuratan.deleteMasuk('${s.id}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : this.arsipView === 'keluar' ? `
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Nomor Surat</th>
                    <th class="pb-2.5 pr-3">Tanggal</th>
                    <th class="pb-2.5 pr-3">Tujuan &amp; Perihal</th>
                    <th class="pb-2.5 pr-3">Penandatangan</th>
                    <th class="pb-2.5 pr-3">Berkas Arsip</th>
                    <th class="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filteredKeluar.length === 0 ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Tidak ada arsip surat keluar.</td></tr>' : filteredKeluar.map((s) => `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-2.5 pr-3 font-bold text-indigo-700 whitespace-nowrap">${escapeHtml(s.nomor_surat)}</td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">${escapeHtml(s.tanggal_surat)}</td>
                      <td class="py-2.5 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(s.tujuan)}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(s.perihal)}</div>
                      </td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">${escapeHtml(s.penandatangan)}</td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">
                        ${s.berkas_nama ? `<button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('keluar', '${s.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer"><i class="fa-solid fa-paperclip mr-1"></i>Lihat Berkas</button>` : '<span class="text-slate-400">Tanpa file</span>'}
                      </td>
                      <td class="py-2.5 text-right whitespace-nowrap">
                        <button type="button" onclick="AdmisiModules.persuratan.importKeluarToBalasan('${s.id}')" class="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold mr-1 cursor-pointer" title="Impor ke Buat Surat Balasan (Nomor Baru)"><i class="fa-solid fa-file-import"></i></button>
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.persuratan.openEditKeluarModal('${s.id}')" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.persuratan.deleteKeluar('${s.id}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : this.arsipView === 'sk_st' ? `
            <div class="space-y-4 pt-1">
              <div class="bg-amber-50/70 rounded-2xl border-2 border-dashed border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 class="text-xs font-extrabold text-slate-900">Upload Cepat Arsip Surat Tugas &amp; SK</h4>
                  <p class="text-[11px] text-slate-600 mt-0.5">Langsung pilih file PDF atau Gambar (bisa lebih dari 1 file, maks 10MB/file) tanpa perlu mengisi form.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2 shrink-0">
                  <select id="skst-quick-jenis" class="px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs font-bold text-slate-700">
                    <option value="Auto">Deteksi Otomatis (ST / SK)</option>
                    <option value="Surat Tugas">Surat Tugas</option>
                    <option value="SK (Surat Keputusan)">SK (Surat Keputusan)</option>
                  </select>
                  <label class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer shadow-xs inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-cloud-arrow-up"></i>
                    <span>Pilih &amp; Upload File</span>
                    <input type="file" multiple accept=".pdf,image/*" onchange="AdmisiModules.persuratan.quickUploadSkSt(event)" class="hidden" />
                  </label>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap gap-1.5">
                  ${['Semua', 'Surat Tugas', 'SK'].map((f) => `
                    <button type="button" onclick="AdmisiModules.persuratan.arsipSkFilter='${f}'; AdmisiModules.persuratan.render();" class="px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${this.arsipSkFilter === f ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${f === 'Semua' ? 'Semua Jenis' : f}</button>
                  `).join('')}
                </div>
                <button type="button" onclick="AdmisiModules.persuratan.scanAllSkStNumbers()" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold cursor-pointer">
                  <i class="fa-solid fa-wand-magic-sparkles mr-1"></i>Deteksi Nomor Ulang
                </button>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                      <th class="pb-2.5 pr-3">Jenis &amp; Tanggal</th>
                      <th class="pb-2.5 pr-3">Nama Dokumen / Perihal</th>
                      <th class="pb-2.5 pr-3">Nomor</th>
                      <th class="pb-2.5 pr-3">Berkas</th>
                      <th class="pb-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${filteredSkSt.length === 0 ? '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada arsip Surat Tugas atau SK. Klik <strong>Pilih &amp; Upload File</strong> di atas untuk langsung mengarsipkan.</td></tr>' : filteredSkSt.map((s) => `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-2.5 pr-3 whitespace-nowrap">
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${(s.jenis || '').includes('SK') ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'}">${escapeHtml(s.jenis || 'Surat Tugas')}</span>
                          <div class="text-[11px] text-slate-500 mt-1">${escapeHtml(s.tanggal_dokumen || '-')}</div>
                        </td>
                        <td class="py-2.5 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(s.tentang || s.berkas_nama || '-')}</div>
                          ${s.personel ? `<div class="text-[11px] text-slate-500">Personel: ${escapeHtml(s.personel)}</div>` : ''}
                        </td>
                        <td class="py-2.5 pr-3 whitespace-nowrap text-slate-600">${escapeHtml(s.nomor_dokumen || '-')}</td>
                        <td class="py-2.5 pr-3 whitespace-nowrap">
                          ${s.berkas_nama ? `<button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('sk_st', '${s.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer"><i class="fa-solid fa-paperclip mr-1"></i>Lihat Berkas</button>` : '<span class="text-slate-400">Tanpa file</span>'}
                        </td>
                        <td class="py-2.5 text-right whitespace-nowrap">
                          ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.persuratan.openEditSkStModal('${s.id}')" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit Keterangan"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                          ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.persuratan.deleteSkSt('${s.id}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : `
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 pt-1">
              <div class="xl:col-span-4 bg-violet-50/60 rounded-2xl border border-violet-200 p-4 h-fit">
                <h4 class="text-xs font-extrabold text-slate-900 mb-1">Upload Arsip Proposal</h4>
                <p class="text-[11px] text-slate-500 mb-3">Isi judul, nama sekolah, kabupaten/kota, lalu upload dokumen (maks 10 MB). Sekolah baru otomatis masuk Database Sekolah.</p>
                <form onsubmit="AdmisiModules.persuratan.submitProposal(event)" class="space-y-3 text-xs">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Judul Proposal *</label>
                    <input name="judul" required placeholder="Contoh: Career Day &amp; Education Fair 2027" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Sekolah / Instansi Pengirim *</label>
                    <input id="prop-sekolah-input" name="sekolah_pengirim" list="proposal-sekolah-list" required oninput="AdmisiModules.persuratan.onProposalSekolahInput(this.value)" placeholder="Contoh: SMAN 1 Banjarsari" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
                    <datalist id="proposal-sekolah-list">
                      ${(db.sekolah_mitra || []).map((sk) => `<option value="${escapeHtml(sk.nama_sekolah)}"></option>`).join('')}
                    </datalist>
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Kabupaten / Kota *</label>
                    <input id="prop-kota-input" name="sek_kota" list="prop-kota-list" required placeholder="Contoh: Kab. Ciamis / Kab. Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
                    <datalist id="prop-kota-list">
                      <option value="Kota Cirebon"></option>
                      <option value="Kab. Cirebon"></option>
                      <option value="Kab. Kuningan"></option>
                      <option value="Kab. Majalengka"></option>
                      <option value="Kab. Indramayu"></option>
                      <option value="Kab. Ciamis"></option>
                    </datalist>
                    <div id="prop-new-school-hint" class="hidden text-[10px] text-violet-700 font-semibold mt-1"><i class="fa-solid fa-circle-plus mr-1"></i>Sekolah baru akan otomatis masuk ke Database Sekolah.</div>
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Upload Dokumen Proposal (maks 10 MB) *</label>
                    <input name="berkas_file" type="file" required accept=".pdf,image/*,.doc,.docx" class="w-full text-[11px]" />
                  </div>
                  <button id="btn-simpan-proposal" type="submit" class="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold cursor-pointer">
                    <i class="fa-solid fa-cloud-arrow-up mr-1.5"></i>Simpan Proposal
                  </button>
                </form>
              </div>
              <div class="xl:col-span-8 overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                      <th class="pb-2.5 pr-3 w-10">No</th>
                      <th class="pb-2.5 pr-3">Tanggal</th>
                      <th class="pb-2.5 pr-3">Judul Proposal &amp; Sekolah Pengirim</th>
                      <th class="pb-2.5 pr-3">Dokumen</th>
                      <th class="pb-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${filteredProposal.length === 0 ? '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada arsip proposal yang diupload.</td></tr>' : filteredProposal.map((p, idx) => `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-2.5 pr-3 text-slate-500">${idx + 1}</td>
                        <td class="py-2.5 pr-3 whitespace-nowrap">${escapeHtml(p.tanggal || '-')}</td>
                        <td class="py-2.5 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(p.judul)}</div>
                          <div class="text-[11px] text-violet-700 font-semibold">${escapeHtml(p.sekolah_pengirim || '-')}</div>
                        </td>
                        <td class="py-2.5 pr-3 whitespace-nowrap">
                          ${p.berkas_nama ? `<button type="button" onclick="AdmisiModules.persuratan.openAttachmentModal('proposal', '${p.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer"><i class="fa-solid fa-paperclip mr-1"></i>Lihat Berkas</button>` : '<span class="text-slate-400">Tanpa file</span>'}
                        </td>
                        <td class="py-2.5 text-right whitespace-nowrap">
                          ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.persuratan.openEditProposalModal('${p.id}')" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                          ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.persuratan.deleteProposal('${p.id}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `}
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
              <label class="block text-xs font-semibold text-slate-700 mb-1">Kode Klasifikasi Surat</label>
              <select id="sk-klasifikasi-select" onchange="AdmisiModules.persuratan.klasifikasiKode=this.value; AdmisiModules.persuratan.fillAutoNomorKeluar()" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                ${this.KLASIFIKASI_KODE.map((k) => `<option value="${k.kode}" ${this.klasifikasiKode === k.kode ? 'selected' : ''}>${escapeHtml(k.label)}</option>`).join('')}
              </select>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-semibold text-slate-700">Nomor Surat (Otomatis / Input Manual)</label>
                <button type="button" onclick="AdmisiModules.persuratan.fillAutoNomorKeluar()" class="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer">
                  <i class="fa-solid fa-wand-magic-sparkles mr-0.5"></i>Auto
                </button>
              </div>
              <input id="sk-nomor-input" name="nomor_surat" value="${escapeHtml(nextNo)}" oninput="AdmisiModules.persuratan.checkNomorInput(this.value, 'sk-nomor-warn')" required placeholder="B-0119/Un.30/L.II.6/PP.006/12/2026" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <div id="sk-nomor-warn" class="hidden mt-1 text-[10px] font-bold text-rose-600"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Nomor surat ini sudah terpakai!</div>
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
              <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Surat (PDF/Gambar, maks 10 MB)</label>
              <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onchange="AdmisiModules.persuratan.onMasukFileSelected(this)" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Proposal (Opsional, PDF/Gambar, maks 10 MB)</label>
              <input name="proposal_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 cursor-pointer" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
              <i class="fa-solid fa-file-signature mr-1.5"></i>Simpan Surat Keluar
            </button>
          </form>
        </div>

        <!-- Tabel Surat Keluar -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 class="text-sm font-bold text-slate-900">Daftar Surat Keluar &amp; Penomoran Otomatis</h3>
            <div class="flex flex-wrap items-center gap-2 print:hidden">
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer" title="Upload gambar tanda tangan untuk semua surat keluar">
                <i class="fa-solid fa-signature"></i>
                <span>${(db.unit_settings || {}).ttd_image_data ? 'Ganti TTD Surat Keluar' : 'Upload TTD Surat Keluar'}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" onchange="AdmisiModules.persuratan.uploadTtdGlobal(event)" class="hidden" />
              </label>
              <input type="search" value="${escapeHtml(this.keluarSearch)}" oninput="AdmisiModules.persuratan.keluarSearch=this.value; AdmisiModules.persuratan.keluarPage=1; AdmisiModules.persuratan.render();" placeholder="Cari nomor, tujuan, perihal..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-44" />
              <input type="month" value="${escapeHtml(this.keluarMonthFilter)}" onchange="AdmisiModules.persuratan.keluarMonthFilter=this.value; AdmisiModules.persuratan.keluarPage=1; AdmisiModules.persuratan.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white" title="Filter Bulan/Tahun" />
              <select onchange="AdmisiModules.persuratan.keluarFilterStatus=this.value; AdmisiModules.persuratan.keluarPage=1; AdmisiModules.persuratan.render();" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                <option value="Semua" ${this.keluarFilterStatus === 'Semua' ? 'selected' : ''}>Semua Status</option>
                <option value="Menunggu Kirim" ${this.keluarFilterStatus === 'Menunggu Kirim' ? 'selected' : ''}>Menunggu Kirim</option>
                <option value="Terkirim" ${this.keluarFilterStatus === 'Terkirim' ? 'selected' : ''}>Terkirim</option>
              </select>
            </div>
          </div>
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
                ${(() => {
                  const kq = (this.keluarSearch || '').toLowerCase();
                  const filteredKeluar = (db.surat_keluar || []).filter((s) => {
                    const mSt = this.keluarFilterStatus === 'Semua' || s.status_kirim === this.keluarFilterStatus;
                    const mMon = !this.keluarMonthFilter || String(s.tanggal_surat || '').startsWith(this.keluarMonthFilter);
                    const mQ = !kq ||
                      (s.nomor_surat || '').toLowerCase().includes(kq) ||
                      (s.tujuan || '').toLowerCase().includes(kq) ||
                      (s.perihal || '').toLowerCase().includes(kq) ||
                      (s.penandatangan || '').toLowerCase().includes(kq);
                    return mSt && mMon && mQ;
                  });
                  if (filteredKeluar.length === 0) return '<tr><td colspan="5" class="py-8 text-center text-slate-400">Tidak ada surat keluar sesuai filter.</td></tr>';
                  const totalPages = Math.max(1, Math.ceil(filteredKeluar.length / this.keluarPageSize));
                  if (this.keluarPage > totalPages) this.keluarPage = totalPages;
                  const pagedKeluar = filteredKeluar.slice((this.keluarPage - 1) * this.keluarPageSize, this.keluarPage * this.keluarPageSize);
                  return pagedKeluar.map((s) => {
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
                        <button onclick="AdmisiModules.persuratan.importKeluarToBalasan('${s.id}')" class="w-7 h-7 rounded-lg text-emerald-700 hover:bg-emerald-50 transition cursor-pointer" title="Impor ke Buat Surat Balasan (Nomor Baru)">
                          <i class="fa-solid fa-file-import text-xs"></i>
                        </button>
                        <button onclick="AdmisiModules.persuratan.sendWaSchoolNotice('${escapeHtml(s.tujuan)}', '${escapeHtml(s.perihal)}', '${escapeHtml(s.nomor_surat)}')" class="w-7 h-7 rounded-lg text-emerald-700 hover:bg-emerald-50 transition cursor-pointer" title="Kirim Pemberitahuan ke WA Sekolah">
                          <i class="fa-brands fa-whatsapp text-xs"></i>
                        </button>
                        <button onclick="AdmisiModules.persuratan.printKeluar('${s.id}')" class="w-7 h-7 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Export PDF / Cetak Surat Kop Resmi">
                          <i class="fa-solid fa-file-pdf text-xs"></i>
                        </button>
                        <button onclick="AdmisiModules.persuratan.downloadKeluarWord('${s.id}')" class="w-7 h-7 rounded-lg text-slate-600 hover:text-sky-700 hover:bg-sky-50 transition cursor-pointer" title="Download Word (.doc) Kop Resmi">
                          <i class="fa-solid fa-file-word text-xs"></i>
                        </button>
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
                }).join('');
                })()}
              </tbody>
            </table>
          </div>
          ${(() => {
            const kq = (this.keluarSearch || '').toLowerCase();
            const total = (db.surat_keluar || []).filter((s) => (this.keluarFilterStatus === 'Semua' || s.status_kirim === this.keluarFilterStatus) && (!this.keluarMonthFilter || String(s.tanggal_surat || '').startsWith(this.keluarMonthFilter)) && (!kq || `${s.nomor_surat} ${s.tujuan} ${s.perihal} ${s.penandatangan}`.toLowerCase().includes(kq))).length;
            const totalPages = Math.max(1, Math.ceil(total / this.keluarPageSize));
            return total > 0 ? `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-100 text-xs print:hidden">
                <span class="text-slate-500">Menampilkan <strong>${Math.min(total, (this.keluarPage - 1) * this.keluarPageSize + 1)}–${Math.min(total, this.keluarPage * this.keluarPageSize)}</strong> dari <strong>${total}</strong> surat keluar</span>
                <div class="flex items-center gap-2">
                  <select onchange="AdmisiModules.persuratan.keluarPageSize=Number(this.value); AdmisiModules.persuratan.keluarPage=1; AdmisiModules.persuratan.render();" class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs">
                    <option value="25" ${this.keluarPageSize === 25 ? 'selected' : ''}>25 / hal</option>
                    <option value="50" ${this.keluarPageSize === 50 ? 'selected' : ''}>50 / hal</option>
                    <option value="100" ${this.keluarPageSize === 100 ? 'selected' : ''}>100 / hal</option>
                  </select>
                  <button type="button" ${this.keluarPage <= 1 ? 'disabled' : ''} onclick="AdmisiModules.persuratan.keluarPage--; AdmisiModules.persuratan.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Prev</button>
                  <span class="font-bold">${this.keluarPage} / ${totalPages}</span>
                  <button type="button" ${this.keluarPage >= totalPages ? 'disabled' : ''} onclick="AdmisiModules.persuratan.keluarPage++; AdmisiModules.persuratan.render();" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold cursor-pointer">Next</button>
                </div>
              </div>
            ` : '';
          })()}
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
    const propInput = e.target.querySelector('input[name="proposal_file"]');
    const propFile = propInput && propInput.files ? propInput.files[0] : null;
    const propAttach = await window.AdmisiStore.uploadAttachment(propFile, 'persuratan');
    if (!propAttach.ok) {
      window.AdmisiApp.toast(propAttach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    payload.kategori = payload.kategori_select === '__manual__'
      ? (payload.kategori_manual || '').trim() || 'Administrasi Umum'
      : (payload.kategori_select || payload.kategori || 'Administrasi Umum');
    delete payload.kategori_select;
    delete payload.kategori_manual;
    payload.berkas_nama = attach.nama;
    payload.berkas_data = attach.data;
    if (propAttach.nama) {
      payload.proposal_nama = propAttach.nama;
      payload.proposal_data = propAttach.data;
    }
    window.AdmisiStore.addSuratMasuk(payload);
    window.AdmisiApp.toast('Surat masuk baru berhasil dicatat.', 'success');
    window.AdmisiApp.refreshAll();
  },

  openEditMasukModal(id) {
    const db = window.AdmisiStore.getDB();
    const sm = db.surat_masuk.find((s) => s.id === id);
    if (!sm) return;
    const { escapeHtml } = window.AdmisiUtils;

    const isCustomKat = Boolean(sm.kategori && !this.PRESET_KATEGORI_MASUK.includes(sm.kategori));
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
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tgl Pelaksanaan Kegiatan</label>
            <input name="tanggal_acara" type="date" value="${escapeHtml(sm.tanggal_acara || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori_select" onchange="AdmisiModules.persuratan.onKategoriMasukChange(this, 'sm-edit-kat-manual')" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              ${this.PRESET_KATEGORI_MASUK.map((k) =>
                `<option value="${escapeHtml(k)}" ${sm.kategori === k ? 'selected' : ''}>${escapeHtml(k)}</option>`
              ).join('')}
              <option value="__manual__" ${isCustomKat ? 'selected' : ''}>+ Tulis Kategori Manual...</option>
            </select>
            <input id="sm-edit-kat-manual" name="kategori_manual" value="${isCustomKat ? escapeHtml(sm.kategori) : ''}" placeholder="Ketik kategori surat manual..." class="${isCustomKat ? '' : 'hidden '}mt-1.5 w-full px-3 py-2 rounded-xl border border-indigo-400 text-xs" />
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
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Ganti / Upload Berkas Proposal (Opsional, maks 10 MB)</label>
          <input name="proposal_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700" />
          ${sm.proposal_nama ? `<div class="text-[11px] text-violet-700 mt-1">Proposal saat ini: ${escapeHtml(sm.proposal_nama)}</div>` : ''}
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
    const propInput = e.target.querySelector('input[name="proposal_file"]');
    const propFile = propInput && propInput.files ? propInput.files[0] : null;
    const propAttach = await window.AdmisiStore.uploadAttachment(propFile, 'persuratan');
    if (!propAttach.ok) {
      window.AdmisiApp.toast(propAttach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    payload.kategori = payload.kategori_select === '__manual__'
      ? (payload.kategori_manual || '').trim() || 'Administrasi Umum'
      : (payload.kategori_select || payload.kategori || 'Administrasi Umum');
    delete payload.kategori_select;
    delete payload.kategori_manual;
    if (attach.nama) {
      payload.berkas_nama = attach.nama;
      payload.berkas_data = attach.data;
    }
    if (propAttach.nama) {
      payload.proposal_nama = propAttach.nama;
      payload.proposal_data = propAttach.data;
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
    const kode = document.getElementById('sk-klasifikasi-select')?.value || this.klasifikasiKode || 'PP.006';
    const input = document.getElementById('sk-nomor-input');
    if (input) {
      input.value = window.AdmisiStore.getNextSuratKeluarNumber(tgl, kode);
      this.checkNomorInput(input.value, 'sk-nomor-warn');
    }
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
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Sifat Surat</label>
            <select name="sifat" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              ${['Penting', 'Segera', 'Biasa'].map((sf) => `<option value="${sf}" ${(sk.sifat || 'Penting') === sf ? 'selected' : ''}>${sf}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tembusan Yth. (Opsional, tekan Enter untuk baris baru)</label>
            <textarea name="tembusan" rows="2" placeholder="Rektor UINSSC..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(sk.tembusan || '')}</textarea>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Isi Surat (untuk Cetak Kop Resmi)</label>
          <textarea name="isi_surat" rows="4" placeholder="Kosongkan untuk teks default atau isi detail surat..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(sk.isi_surat || '')}</textarea>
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
          <label class="block text-xs font-semibold text-slate-700 mb-1">Ganti / Upload Berkas Surat (Opsional, maks 10 MB)</label>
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
    const propInput = e.target.querySelector('input[name="proposal_file"]');
    const propFile = propInput && propInput.files ? propInput.files[0] : null;
    const propAttach = await window.AdmisiStore.uploadAttachment(propFile, 'persuratan');
    if (!propAttach.ok) {
      window.AdmisiApp.toast(propAttach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    payload.kategori = payload.kategori_select === '__manual__'
      ? (payload.kategori_manual || '').trim() || 'Administrasi Umum'
      : (payload.kategori_select || payload.kategori || 'Administrasi Umum');
    delete payload.kategori_select;
    delete payload.kategori_manual;
    if (attach.nama) {
      payload.berkas_nama = attach.nama;
      payload.berkas_data = attach.data;
    }
    if (propAttach.nama) {
      payload.proposal_nama = propAttach.nama;
      payload.proposal_data = propAttach.data;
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
    payload.kategori = payload.kategori_select === '__manual__'
      ? (payload.kategori_manual || '').trim() || 'Administrasi Umum'
      : (payload.kategori_select || payload.kategori || 'Administrasi Umum');
    delete payload.kategori_select;
    delete payload.kategori_manual;
    payload.berkas_nama = attach.nama;
    payload.berkas_data = attach.data;
    const res = window.AdmisiStore.addSuratKeluar(payload);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message || 'Nomor surat sudah dipakai.', 'error');
      return;
    }
    window.AdmisiApp.toast('Surat keluar berhasil disimpan.', 'success');
    window.AdmisiApp.refreshAll();
  },

  async openAttachmentModal(type, id) {
    const db = window.AdmisiStore.getDB();
    const list = (type === 'masuk' || type === 'masuk_proposal')
      ? (db.surat_masuk || [])
      : type === 'sk_st'
        ? (db.arsip_sk_st || [])
        : type === 'proposal'
          ? (db.arsip_proposal || [])
          : (db.surat_keluar || []);
    const item = list.find((x) => x.id === id);
    if (!item) return;
    const { escapeHtml } = window.AdmisiUtils;
    let resolvedUrl = type === 'masuk_proposal' ? (item.proposal_data || '') : (item.berkas_data || '');
    const fileNameDisplay = type === 'masuk_proposal' ? (item.proposal_nama || 'Proposal') : (item.berkas_nama || 'Berkas');
    if (resolvedUrl.startsWith('admisi-file://') && typeof window.AdmisiStore.resolveFileUrl === 'function') {
      window.AdmisiApp.toast('Memuat berkas...', 'info');
      resolvedUrl = await window.AdmisiStore.resolveFileUrl(resolvedUrl);
    }
    if (!resolvedUrl) {
      window.AdmisiApp.openModal(
        'Lampiran Berkas Surat',
        `<div class="p-5 text-center text-xs text-slate-600 space-y-2">
          <i class="fa-solid fa-triangle-exclamation text-2xl text-amber-500"></i>
          <div class="font-bold text-slate-800">${escapeHtml(item.berkas_nama || 'Berkas')}</div>
          <p>Data berkas sebelumnya terpotong oleh batas cache lama (400 KB). Silakan klik tombol <strong>Edit</strong> lalu upload ulang berkas ini (sekarang mendukung hingga 10 MB &amp; tersimpan permanen).</p>
        </div>`
      );
      return;
    }
    const isImg = resolvedUrl.startsWith('data:image/') || /\.(png|jpe?g|gif|webp)(\?|$)/i.test(fileNameDisplay || resolvedUrl);
    const isPdf = resolvedUrl.startsWith('data:application/pdf') || /\.pdf(\?|$)/i.test(fileNameDisplay || resolvedUrl);

    const body = `
      <div class="space-y-3 text-xs">
        <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="font-bold text-slate-800">${escapeHtml(fileNameDisplay)}</div>
          <a href="${resolvedUrl}" download="${escapeHtml(fileNameDisplay)}" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0">
            <i class="fa-solid fa-download mr-1"></i>Unduh
          </a>
        </div>
        ${isImg ? `<img src="${resolvedUrl}" alt="Lampiran" class="max-h-[60vh] mx-auto rounded-xl border border-slate-200" />` : ''}
        ${isPdf ? `<iframe src="${resolvedUrl}" class="w-full h-[60vh] rounded-xl border border-slate-200"></iframe>` : ''}
        ${!isImg && !isPdf ? `<div class="p-6 text-center text-slate-500 border border-dashed border-slate-200 rounded-xl">Pratinjau langsung tidak tersedia untuk format ini. Silakan klik tombol <strong>Unduh</strong> di atas.</div>` : ''}
      </div>
    `;
    window.AdmisiApp.openModal('Lampiran Berkas Surat', body);
  },

  toggleKirim(id) {
    window.AdmisiStore.toggleStatusSuratKeluar(id);
    window.AdmisiApp.refreshAll();
  },

  onProposalSekolahInput(val) {
    const hint = document.getElementById('prop-new-school-hint');
    const kotaInp = document.getElementById('prop-kota-input');
    const clean = String(val || '').trim().toLowerCase();
    if (!clean) {
      if (hint) hint.classList.add('hidden');
      return;
    }
    const list = window.AdmisiStore.getDB().sekolah_mitra || [];
    const match = list.find((s) => String(s.nama_sekolah || '').trim().toLowerCase() === clean);
    if (match && kotaInp && !kotaInp.value.trim()) {
      kotaInp.value = match.kota || '';
    }
    if (hint) hint.classList.toggle('hidden', !!match);
  },

  async submitProposal(e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    const origBtnHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Menyimpan...';
    }
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const sekKota = (data.sek_kota || '').trim() || 'Kota Cirebon';
      delete data.sek_kota;
      delete data.berkas_file;
      data.kota_pengirim = sekKota;
      if (!data.tanggal) data.tanggal = new Date().toISOString().slice(0, 10);
      const file = form.querySelector('input[name="berkas_file"]')?.files?.[0];
      if (file) {
        const up = await window.AdmisiStore.uploadAttachment(file, 'arsip_proposal');
        if (!up.ok) {
          window.AdmisiApp.toast(up.message, 'error');
          return;
        }
        data.berkas_nama = up.nama;
        data.berkas_data = up.data;
      }
      const db = window.AdmisiStore.getDB();
      if (!Array.isArray(db.arsip_proposal)) db.arsip_proposal = [];
      const res = window.AdmisiStore.upsertCollectionItem('arsip_proposal', 'prop', data, 'persuratan');
      if (!res.ok) {
        window.AdmisiApp.toast(res.message, 'error');
        return;
      }
      const sekolahNama = String(data.sekolah_pengirim || '').trim();
      let addedSchool = false;
      if (sekolahNama) {
        const exists = (db.sekolah_mitra || []).some((s) => String(s.nama_sekolah || '').trim().toLowerCase() === sekolahNama.toLowerCase());
        if (!exists) {
          const upper = sekolahNama.toUpperCase();
          const jenjang = /\bSMK\b|SMKN|SMKS/.test(upper) ? 'SMK'
            : /\bMAN\b|\bMA\b|\bMAS\b/.test(upper) ? 'MA'
              : /PESANTREN|PONPES/.test(upper) ? 'Pesantren'
                : 'SMA';
          const statusSekolah = /NEGERI|\bSMAN\b|\bSMKN\b|\bMAN\b/.test(upper) ? 'Negeri' : 'Swasta';
          const sekRes = window.AdmisiStore.upsertCollectionItem('sekolah_mitra', 'sek', {
            nama_sekolah: sekolahNama,
            jenjang,
            status_sekolah: statusSekolah,
            kota: sekKota,
            alamat: '-',
            telepon: '-',
            nama_guru_bk: '',
            no_wa_bk: '',
            instagram: '',
            estimasi_siswa: 0,
            status_kunjungan: 'Belum Dikunjungi',
            catatan: 'Ditambahkan otomatis dari Arsip Proposal'
          }, 'sekolah');
          addedSchool = !!(sekRes && sekRes.ok);
        }
      }
      window.AdmisiApp.closeModal();
      window.AdmisiApp.toast(
        addedSchool
          ? `Proposal diarsipkan & "${sekolahNama}" (${sekKota}) otomatis masuk ke Database Sekolah!`
          : 'Proposal berhasil diarsipkan!',
        'success'
      );
      this.render();
    } catch (err) {
      console.error('submitProposal error:', err);
      window.AdmisiApp.toast('Gagal menyimpan proposal: ' + (err?.message || 'terjadi kesalahan'), 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origBtnHtml;
      }
    }
  },

  openEditProposalModal(id) {
    const cur = (window.AdmisiStore.getDB().arsip_proposal || []).find((x) => x.id === id);
    if (!cur) return;
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      'Edit Arsip Proposal',
      `
      <form onsubmit="AdmisiModules.persuratan.submitProposal(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id)}" />
        <input type="hidden" name="tanggal" value="${escapeHtml(cur.tanggal || '')}" />
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Judul Proposal *</label>
          <input name="judul" required value="${escapeHtml(cur.judul || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Sekolah / Instansi Pengirim *</label>
          <input name="sekolah_pengirim" list="proposal-sekolah-list" required value="${escapeHtml(cur.sekolah_pengirim || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Ganti Dokumen (Opsional, maks 10 MB)</label>
          <input name="berkas_file" type="file" accept=".pdf,image/*,.doc,.docx" class="w-full text-[11px]" />
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-violet-600 text-white font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
      `
    );
  },

  deleteProposal(id) {
    if (!confirm('Hapus arsip proposal ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('arsip_proposal', id, 'persuratan');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Arsip proposal dihapus.', 'success');
    this.render();
  },

  extractEventDateFromText(rawText) {
    const text = String(rawText || '').replace(/\s+/g, ' ');
    if (!text) return '';
    const months = {
      januari: '01', jan: '01', februari: '02', feb: '02', pebruari: '02',
      maret: '03', mar: '03', april: '04', apr: '04', mei: '05',
      juni: '06', jun: '06', juli: '07', jul: '07', agustus: '08', agt: '08', agus: '08',
      september: '09', sep: '09', sept: '09', oktober: '10', okt: '10',
      november: '11', nov: '11', nopember: '11', desember: '12', des: '12'
    };

    const parseIndoMatch = (m) => {
      const day = String(parseInt(m[1], 10)).padStart(2, '0');
      const mon = months[m[2].toLowerCase()];
      const yr = m[3];
      if (!mon || Number(day) < 1 || Number(day) > 31) return '';
      return `${yr}-${mon}-${day}`;
    };

    // 1. Prioritize date appearing after event execution keywords
    const kwRegex = /(?:hari\s*\/\s*tanggal|tanggal\s*pelaksanaan|dilaksanakan\s*pada|diselenggarakan\s*pada|pelaksanaan|pada\s*hari|pada\s*tanggal|kegiatan\s*acara)[^0-9]{0,40}?(\d{1,2})(?:\s*(?:-|s\.?d\.?|sampai|hingga)\s*\d{1,2})?\s+(januari|februari|pebruari|maret|april|mei|juni|juli|agustus|september|oktober|november|nopember|desember)\s+(20\d{2})/i;
    const kwMatch = text.match(kwRegex);
    if (kwMatch) {
      const d = parseIndoMatch(kwMatch);
      if (d) return d;
    }

    // 2. Fallback: find all Indonesian dates in the letter; pick the last one (usually event date in body rather than letter header)
    const allRegex = /(\d{1,2})(?:\s*(?:-|s\.?d\.?|sampai|hingga)\s*\d{1,2})?\s+(januari|februari|pebruari|maret|april|mei|juni|juli|agustus|september|oktober|november|nopember|desember)\s+(20\d{2})/gi;
    let found = [];
    let m;
    while ((m = allRegex.exec(text)) !== null) {
      const d = parseIndoMatch(m);
      if (d) found.push(d);
    }
    if (found.length > 0) return found[found.length - 1];

    // 3. Fallback dd/mm/yyyy or dd-mm-yyyy near execution keywords
    const numMatch = text.match(/(?:tanggal|tgl|pada)\s*:?\s*(\d{1,2})[\/\-](\d{1,2})[\/\-](20\d{2})/i);
    if (numMatch) {
      const dd = String(parseInt(numMatch[1], 10)).padStart(2, '0');
      const mm = String(parseInt(numMatch[2], 10)).padStart(2, '0');
      return `${numMatch[3]}-${mm}-${dd}`;
    }
    return '';
  },

  async onMasukFileSelected(inputEl) {
    const file = inputEl && inputEl.files ? inputEl.files[0] : null;
    if (!file || !/\.pdf$/i.test(file.name)) return;
    const form = inputEl.closest('form');
    const tglAcaraInput = form ? form.querySelector('input[name="tanggal_acara"]') : null;
    if (!tglAcaraInput) return;
    try {
      const pdfjs = await this.ensurePdfJs();
      const buf = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
      let fullText = '';
      const maxPages = Math.min(2, pdf.numPages || 1);
      for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        fullText += ' ' + (content.items || []).map((i) => i.str).join(' ');
      }
      const detected = this.extractEventDateFromText(fullText);
      if (detected) {
        tglAcaraInput.value = detected;
        window.AdmisiApp.toast(`Tanggal pelaksanaan kegiatan terdeteksi dari isi PDF: ${detected}`, 'success');
      }
    } catch (_) {}
  },

  async scanExistingSuratMasukEventDates() {
    const db = window.AdmisiStore.getDB();
    const targets = (db.surat_masuk || []).filter((s) => {
      const isAgenda = typeof window.AdmisiStore.classifySuratMasukAgenda === 'function' && window.AdmisiStore.classifySuratMasukAgenda(s);
      return isAgenda && s.berkas_data && String(s.berkas_data).startsWith('data:application/pdf');
    });
    if (targets.length === 0) {
      window.AdmisiApp.toast('Tidak ada PDF surat undangan Expo/Kunjungan yang perlu dipindai ulang.', 'info');
      return;
    }
    let updated = 0;
    try {
      const pdfjs = await this.ensurePdfJs();
      for (const s of targets) {
        try {
          const base64 = String(s.berkas_data).split(',')[1] || '';
          const bin = atob(base64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const pdf = await pdfjs.getDocument({ data: bytes }).promise;
          let fullText = '';
          for (let p = 1; p <= Math.min(2, pdf.numPages || 1); p++) {
            const page = await pdf.getPage(p);
            const content = await page.getTextContent();
            fullText += ' ' + (content.items || []).map((i) => i.str).join(' ');
          }
          const detected = this.extractEventDateFromText(fullText);
          if (detected && detected !== s.tanggal_acara) {
            window.AdmisiStore.updateSuratMasuk(s.id, { ...s, tanggal_acara: detected });
            updated++;
          }
        } catch (_) {}
      }
    } catch (_) {}
    window.AdmisiApp.toast(updated > 0 ? `${updated} jadwal kegiatan diperbarui sesuai tanggal di isi surat PDF!` : 'Tanggal acara PDF sudah sesuai atau PDF berupa scan gambar (silakan isi manual via Edit Surat Masuk).', updated > 0 ? 'success' : 'info');
    window.AdmisiApp.refreshAll();
  },

  async ensurePdfJs() {
    if (window.pdfjsLib) return window.pdfjsLib;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
    if (window.pdfjsLib?.GlobalWorkerOptions) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    return window.pdfjsLib;
  },

  extractNomorFromText(text, fileName = '') {
    const src = String(text || '').replace(/\s+/g, ' ');
    const patterns = [
      /(?:Nomor|No\.?)\s*[:\-]?\s*([A-Za-z0-9.\-_]+\/[A-Za-z0-9./\-_]+)/i,
      /\b([BP]-\d{1,6}\/[A-Za-z0-9./\-_]+)/i,
      /\b(\d{1,6}\/[A-Za-z]{2,}\.[0-9.]+\/[A-Za-z0-9./\-_]+)/i,
      /(?:Nomor|No\.?)\s*[:\-]\s*([A-Za-z0-9./\-_]{3,40})/i
    ];
    for (const re of patterns) {
      const m = src.match(re);
      if (m && m[1] && !/^(lampiran|hal|perihal|sifat)$/i.test(m[1])) {
        return m[1].replace(/[.,;]+$/, '');
      }
    }
    const base = String(fileName || '').replace(/\.[^/.]+$/, '');
    const fnMatch = base.match(/^(?:[BP]-)?(\d{3,6})(?:[\s_\-]|$)/i) || base.match(/\b([BP]-?\d{3,6})\b/i);
    return fnMatch ? fnMatch[1] : '-';
  },

  async detectNomorSuratFromSource(fileOrDataUrl, fileName = '') {
    const isPdf = /\.pdf(\?|$)/i.test(fileName) || (typeof fileOrDataUrl === 'string' && fileOrDataUrl.startsWith('data:application/pdf')) || (fileOrDataUrl?.type === 'application/pdf');
    if (isPdf) {
      try {
        const pdfjs = await this.ensurePdfJs();
        let dataParam;
        if (typeof fileOrDataUrl === 'string') {
          if (fileOrDataUrl.startsWith('data:')) {
            const b64 = fileOrDataUrl.split(',')[1] || '';
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
            dataParam = { data: bytes };
          } else {
            dataParam = { url: fileOrDataUrl };
          }
        } else {
          dataParam = { data: new Uint8Array(await fileOrDataUrl.arrayBuffer()) };
        }
        const pdf = await pdfjs.getDocument(dataParam).promise;
        const page = await pdf.getPage(1);
        const content = await page.getTextContent();
        const text = content.items.map((it) => it.str).join(' ');
        const found = this.extractNomorFromText(text, fileName);
        if (found && found !== '-') return found;
      } catch (err) {
        console.warn('Deteksi nomor PDF fallback ke nama file:', err);
      }
    }
    return this.extractNomorFromText('', fileName);
  },

  async scanAllSkStNumbers() {
    const db = window.AdmisiStore.getDB();
    const list = db.arsip_sk_st || [];
    const targets = list.filter((s) => !s.nomor_dokumen || s.nomor_dokumen === '-');
    if (!targets.length) {
      window.AdmisiApp.toast('Semua dokumen sudah memiliki nomor surat.', 'info');
      return;
    }
    let updated = 0;
    window.AdmisiApp.toast(`Mendeteksi nomor surat dari ${targets.length} dokumen...`, 'info');
    for (const s of targets) {
      let src = s.berkas_data;
      if (src && src.startsWith('admisi-file://') && typeof window.AdmisiStore.resolveFileUrl === 'function') {
        src = await window.AdmisiStore.resolveFileUrl(src);
      }
      const detected = await this.detectNomorSuratFromSource(src, s.berkas_nama || s.tentang || '');
      if (detected && detected !== '-') {
        s.nomor_dokumen = detected;
        updated += 1;
      }
    }
    if (updated > 0) {
      window.AdmisiStore.upsertCollectionItem('arsip_sk_st', 'skst', targets.find((x) => x.nomor_dokumen !== '-') || targets[0], 'persuratan');
      window.AdmisiApp.toast(`Berhasil mendeteksi ${updated} nomor surat otomatis!`, 'success');
      this.render();
    } else {
      window.AdmisiApp.toast('Nomor surat tidak terbaca otomatis (PDF hasil scan gambar). Silakan isi manual lewat tombol Edit.', 'warning');
    }
  },

  async quickUploadSkSt(e) {
    const files = Array.from(e.target?.files || []);
    if (!files.length) return;
    const selectedJenis = document.getElementById('skst-quick-jenis')?.value || 'Auto';
    const db = window.AdmisiStore.getDB();
    if (!Array.isArray(db.arsip_sk_st)) db.arsip_sk_st = [];
    const today = new Date().toISOString().slice(0, 10);
    let okCount = 0;

    for (const file of files) {
      const [up, detectedNomor] = await Promise.all([
        window.AdmisiStore.uploadAttachment(file, 'arsip_sk_st'),
        this.detectNomorSuratFromSource(file, file.name)
      ]);
      if (!up.ok) {
        window.AdmisiApp.toast(`${file.name}: ${up.message}`, 'error');
        continue;
      }
      const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const autoJenis = /(^|\b)(sk|keputusan)(\b|$)/i.test(cleanTitle) ? 'SK (Surat Keputusan)' : 'Surat Tugas';
      const res = window.AdmisiStore.upsertCollectionItem('arsip_sk_st', 'skst', {
        jenis: selectedJenis === 'Auto' ? autoJenis : selectedJenis,
        nomor_dokumen: detectedNomor || '-',
        tanggal_dokumen: today,
        tentang: cleanTitle || file.name,
        penandatangan: '',
        personel: '',
        berkas_nama: up.nama,
        berkas_data: up.data
      }, 'persuratan');
      if (res.ok) okCount += 1;
    }

    e.target.value = '';
    if (okCount > 0) {
      window.AdmisiApp.toast(`${okCount} dokumen berhasil diarsipkan!`, 'success');
      this.render();
    }
  },

  async submitSkSt(e) {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form).entries());
    delete data.berkas_file;
    const file = form.querySelector('input[name="berkas_file"]')?.files?.[0];
    if (file) {
      const up = await window.AdmisiStore.uploadAttachment(file, 'arsip_sk_st');
      if (!up.ok) {
        window.AdmisiApp.toast(up.message, 'error');
        return;
      }
      data.berkas_nama = up.nama;
      data.berkas_data = up.data;
    }
    const db = window.AdmisiStore.getDB();
    if (!Array.isArray(db.arsip_sk_st)) db.arsip_sk_st = [];
    const res = window.AdmisiStore.upsertCollectionItem('arsip_sk_st', 'skst', data, 'persuratan');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Arsip Surat Tugas / SK berhasil disimpan!', 'success');
    this.render();
  },

  openEditSkStModal(id) {
    const cur = (window.AdmisiStore.getDB().arsip_sk_st || []).find((x) => x.id === id);
    if (!cur) return;
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      'Edit Arsip Surat Tugas / SK',
      `
      <form onsubmit="AdmisiModules.persuratan.submitSkSt(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id)}" />
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Jenis Dokumen *</label>
          <select name="jenis" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
            ${['Surat Tugas', 'SK (Surat Keputusan)', 'SK Rektor / Dekan', 'Surat Tugas Duta / Tim'].map((j) => `<option value="${j}" ${cur.jenis === j ? 'selected' : ''}>${j}</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nomor Dokumen *</label>
            <input name="nomor_dokumen" required value="${escapeHtml(cur.nomor_dokumen || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tanggal *</label>
            <input name="tanggal_dokumen" type="date" required value="${escapeHtml(cur.tanggal_dokumen || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Tentang / Perihal *</label>
          <textarea name="tentang" required rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(cur.tentang || '')}</textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Pejabat Penandatangan</label>
            <input name="penandatangan" value="${escapeHtml(cur.penandatangan || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Personel / Penerima</label>
            <input name="personel" value="${escapeHtml(cur.personel || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Ganti Berkas (Opsional, maks 10MB)</label>
          <input name="berkas_file" type="file" accept=".pdf,image/*" class="w-full text-[11px]" />
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
      `
    );
  },

  deleteSkSt(id) {
    if (!confirm('Hapus arsip Surat Tugas / SK ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('arsip_sk_st', id, 'persuratan');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Arsip Surat Tugas / SK dihapus.', 'success');
    this.render();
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
