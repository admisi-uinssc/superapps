window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.keuangan = {
  activeTab: 'dashboard',
  rabFilters: {
    q: '',
    fase: 'Semua',
    status: 'Semua',
    tracking: 'Semua',
    rkklId: 'Semua',
    limit: 10
  },
  lraDateFrom: '',
  lraDateTo: '',

  setLraDateFilter(field, val) {
    this[field] = val;
    this.render();
  },

  filterByDate(list) {
    return list.filter((k) => {
      const d = k.tanggal_pelaksanaan || '';
      if (this.lraDateFrom && d < this.lraDateFrom) return false;
      if (this.lraDateTo && d > this.lraDateTo) return false;
      return true;
    });
  },

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  render() {
    const tabs = [
      { id: 'dashboard', label: 'Dashboard RKKL', icon: 'fa-gauge-high' },
      { id: 'master', label: 'Master RKKL & Pagu', icon: 'fa-layer-group' },
      { id: 'rab', label: 'Pengajuan Kegiatan & RAB', icon: 'fa-file-invoice-dollar' },
      { id: 'lra', label: 'Laporan Realisasi (LRA)', icon: 'fa-chart-line' }
    ];

    const html = `
      <div class="space-y-5">
        <!-- Sub-tabs Navigation -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
          <div class="flex flex-wrap gap-2">
            ${tabs.map((t) => `
              <button onclick="AdmisiModules.keuangan.setTab('${t.id}')" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                this.activeTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }">
                <i class="fa-solid ${t.icon}"></i>
                <span>${t.label}</span>
              </button>
            `).join('')}
          </div>
          <div class="flex items-center gap-2">
            <button onclick="AdmisiModules.keuangan.openNewKegiatanModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer">
              <i class="fa-solid fa-plus"></i>
              <span>Kegiatan Baru</span>
            </button>
            <button onclick="AdmisiModules.keuangan.exportLRAExcel()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
              <i class="fa-solid fa-file-excel"></i>
              <span>Ekspor Excel (.xlsx)</span>
            </button>
            <button onclick="AdmisiModules.keuangan.exportLRA()" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
              <i class="fa-solid fa-file-csv"></i>
              <span>CSV</span>
            </button>
          </div>
        </div>

        <!-- Tab Body -->
        <div id="keuangan-tab-body">
          ${this.activeTab === 'dashboard' ? this.renderDashboardTab() : ''}
          ${this.activeTab === 'master' ? this.renderMasterTab() : ''}
          ${this.activeTab === 'rab' ? this.renderRabTab() : ''}
          ${this.activeTab === 'lra' ? this.renderLraTab() : ''}
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;

    if (this.activeTab === 'dashboard') {
      window.AdmisiCharts.renderRkklTrendLineChart('rkkl-dash-trend-chart');
      window.AdmisiCharts.renderRkklStatusPieChart('rkkl-dash-status-pie');
      window.AdmisiCharts.renderRkklAccountDoughnutChart('rkkl-dash-account-doughnut');
    }
  },

  renderDashboardTab() {
    const db = window.AdmisiStore.getDB();
    const fin = window.AdmisiStore.getTotalKeuanganSummary();
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;

    // Sumber dana breakdown from master_rkkl
    const paguRM = db.master_rkkl
      .filter((r) => (r.sumber_dana || '').toUpperCase() !== 'BLU')
      .reduce((s, r) => s + (Number(r.pagu_awal) || 0), 0);
    const paguBLU = db.master_rkkl
      .filter((r) => (r.sumber_dana || '').toUpperCase() === 'BLU')
      .reduce((s, r) => s + (Number(r.pagu_awal) || 0), 0);

    // Kegiatan breakdowns
    const allKeg = db.kegiatan_rab;
    const totalKeg = allKeg.length;
    const kegMenunggu = allKeg.filter((k) => k.status_approval === 'Menunggu Persetujuan');
    const kegDisetujui = allKeg.filter((k) => k.status_approval === 'Disetujui');
    const kegDitolak = allKeg.filter((k) => k.status_approval === 'Revisi / Ditolak');
    const kegSelesaiLpj = kegDisetujui.filter((k) => Number(k.nominal_realisasi) > 0);
    const kegSedangProses = kegDisetujui.filter((k) => !(Number(k.nominal_realisasi) > 0));

    const nomMenunggu = kegMenunggu.reduce((s, k) => s + (Number(k.nominal_rab) || 0), 0);
    const nomDisetujui = kegDisetujui.reduce((s, k) => s + (Number(k.nominal_rab) || 0), 0);
    const nomDitolak = kegDitolak.reduce((s, k) => s + (Number(k.nominal_rab) || 0), 0);
    const nomTotalPengajuan = nomMenunggu + nomDisetujui + nomDitolak;

    const nomDicairkan = kegSelesaiLpj.reduce((s, k) => s + (Number(k.nominal_realisasi) || 0), 0);
    const nomBelumDicairkan = Math.max(nomDisetujui - nomDicairkan, 0);

    // Sumber dana dicairkan
    let cairRM = 0;
    let cairBLU = 0;
    kegSelesaiLpj.forEach((k) => {
      const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
      if (rkkl && (rkkl.sumber_dana || '').toUpperCase() !== 'BLU') {
        cairRM += Number(k.nominal_realisasi) || 0;
      } else {
        cairBLU += Number(k.nominal_realisasi) || 0;
      }
    });

    const pctTerpakai = fin.totalPagu > 0 ? Math.min(Math.round((fin.totalKomitmen / fin.totalPagu) * 100), 100) : 0;
    const pctMenunggu = totalKeg > 0 ? Math.round((kegMenunggu.length / totalKeg) * 100) : 0;
    const pctSedang = totalKeg > 0 ? Math.round((kegSedangProses.length / totalKeg) * 100) : 0;
    const pctSelesai = totalKeg > 0 ? Math.max(100 - pctMenunggu - pctSedang, 0) : 0;

    const pctDisetujuiDariPengajuan = nomTotalPengajuan > 0 ? Math.round((nomDisetujui / nomTotalPengajuan) * 100) : 0;
    const pctDitolakDariPengajuan = nomTotalPengajuan > 0 ? Math.round((nomDitolak / nomTotalPengajuan) * 100) : 0;
    const pctDicairkanDariSetuju = nomDisetujui > 0 ? Math.round((nomDicairkan / nomDisetujui) * 100) : 0;
    const pctBelumCairDariSetuju = nomDisetujui > 0 ? Math.round((nomBelumDicairkan / nomDisetujui) * 100) : 0;
    const pctCairRM = nomDicairkan > 0 ? Math.round((cairRM / nomDicairkan) * 100) : 0;
    const pctCairBLU = nomDicairkan > 0 ? Math.round((cairBLU / nomDicairkan) * 100) : 0;

    return `
      <div class="space-y-5">
        <!-- 1. RINGKASAN ANGGARAN 2027 -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="bg-gradient-to-r from-sky-50/80 via-indigo-50/50 to-white px-5 py-4 border-b border-slate-100">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">Ringkasan Anggaran 2027</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Total Pagu</div>
                <div class="text-xl font-extrabold text-indigo-700 mt-0.5">${formatRupiah(fin.totalPagu)}</div>
                <div class="text-[11px] text-slate-500 mt-1">RM/BOPTN: <span class="font-semibold">${formatRupiah(paguRM)}</span> &bull; BLU: <span class="font-semibold">${formatRupiah(paguBLU)}</span></div>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Pagu Terpakai (Komitmen)</div>
                <div class="text-xl font-extrabold text-amber-600 mt-0.5">${formatRupiah(fin.totalKomitmen)}</div>
                <div class="text-[11px] text-slate-500 mt-1">Dari ${kegDisetujui.length} kegiatan disetujui</div>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Pencairan / Realisasi LPJ</div>
                <div class="text-xl font-extrabold text-emerald-600 mt-0.5">${formatRupiah(fin.totalRealisasi)}</div>
                <div class="text-[11px] text-slate-500 mt-1">Serapan ${fin.serapanPct}% dari total pagu</div>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Sisa Pagu Tersedia</div>
                <div class="text-xl font-extrabold ${fin.totalSisa < 0 ? 'text-rose-600' : 'text-slate-900'} mt-0.5">${formatRupiah(fin.totalSisa)}</div>
                <div class="text-[11px] text-slate-500 mt-1">Siap diajukan untuk kegiatan baru</div>
              </div>
            </div>

            <!-- Full-width Budget Progress Bar -->
            <div class="mt-4">
              <div class="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden flex">
                <div class="h-full bg-indigo-600 transition-all duration-500" style="width: ${pctTerpakai}%"></div>
              </div>
              <div class="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 mt-2">
                <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-indigo-600"></span>Komitmen Disetujui (${pctTerpakai}%)</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-emerald-500"></span>Realisasi LPJ (${fin.serapanPct}%)</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-amber-500"></span>Menunggu Review</span>
              </div>
            </div>
          </div>

          <div class="px-5 py-3 bg-white flex flex-wrap items-center gap-6 text-xs">
            <div>
              <span class="text-[10px] font-bold uppercase text-slate-400 block">Menunggu Review</span>
              <span class="font-bold text-amber-600">${formatRupiah(nomMenunggu)}</span>
            </div>
            <div>
              <span class="text-[10px] font-bold uppercase text-slate-400 block">Total Pengajuan</span>
              <span class="font-bold text-indigo-700">${formatRupiah(nomTotalPengajuan)}</span>
            </div>
            <div>
              <span class="text-[10px] font-bold uppercase text-slate-400 block">Ditolak / Revisi</span>
              <span class="font-bold text-rose-600">${formatRupiah(nomDitolak)}</span>
            </div>
          </div>
        </div>

        <!-- 2. STATUS PELAKSANAAN KEGIATAN -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-xs font-bold text-slate-800">Status Pelaksanaan Kegiatan</h3>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">${totalKeg} Total Kegiatan</span>
          </div>
          <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
            <div class="h-full bg-amber-400 transition-all" style="width: ${pctMenunggu}%"></div>
            <div class="h-full bg-indigo-500 transition-all" style="width: ${pctSedang}%"></div>
            <div class="h-full bg-emerald-500 transition-all" style="width: ${pctSelesai}%"></div>
          </div>
          <div class="grid grid-cols-3 gap-4 mt-4 text-center divide-x divide-slate-100">
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">Menunggu Persetujuan</div>
              <div class="text-lg font-extrabold text-amber-600 mt-0.5">${kegMenunggu.length}</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">Sedang Dilaksanakan</div>
              <div class="text-lg font-extrabold text-indigo-600 mt-0.5">${kegSedangProses.length}</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">Telah Dilaksanakan (LPJ)</div>
              <div class="text-lg font-extrabold text-emerald-600 mt-0.5">${kegSelesaiLpj.length}</div>
            </div>
          </div>
        </div>

        <!-- 3. THREE-COLUMN FINANCIAL BREAKDOWN CARDS -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <!-- Card A: Dalam Proses / Pengajuan -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs relative overflow-hidden">
            <i class="fa-regular fa-file-lines text-5xl text-slate-100 absolute right-4 top-4"></i>
            <div class="text-[11px] font-bold uppercase text-slate-500">Dalam Proses Pengajuan</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${formatRupiah(nomMenunggu)}</div>
            <div class="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
              <div class="h-full bg-indigo-600 rounded-full" style="width: ${nomTotalPengajuan > 0 ? Math.round((nomMenunggu / nomTotalPengajuan) * 100) : 0}%"></div>
            </div>
            <div class="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Disetujui</div>
                <div class="font-bold text-slate-800 mt-0.5">${formatRupiah(nomDisetujui)}</div>
                <div class="flex items-center gap-2 mt-1">
                  <div class="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-emerald-500" style="width:${pctDisetujuiDariPengajuan}%"></div></div>
                  <span class="text-[10px] font-bold text-emerald-600">${pctDisetujuiDariPengajuan}%</span>
                </div>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Ditolak / Revisi</div>
                <div class="font-bold text-slate-800 mt-0.5">${formatRupiah(nomDitolak)}</div>
                <div class="flex items-center gap-2 mt-1">
                  <div class="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-rose-500" style="width:${pctDitolakDariPengajuan}%"></div></div>
                  <span class="text-[10px] font-bold text-rose-600">${pctDitolakDariPengajuan}%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Card B: Total Disetujui -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs relative overflow-hidden">
            <i class="fa-solid fa-stamp text-5xl text-slate-100 absolute right-4 top-4"></i>
            <div class="text-[11px] font-bold uppercase text-slate-500">Total Disetujui</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${formatRupiah(nomDisetujui)}</div>
            <div class="text-[11px] text-slate-400 mt-1">${kegDisetujui.length} kegiatan telah disetujui</div>
            <div class="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Sudah Dicairkan</div>
                <div class="font-bold text-slate-800 mt-0.5">${formatRupiah(nomDicairkan)}</div>
                <div class="flex items-center gap-2 mt-1">
                  <div class="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-emerald-500" style="width:${pctDicairkanDariSetuju}%"></div></div>
                  <span class="text-[10px] font-bold text-emerald-600">${pctDicairkanDariSetuju}%</span>
                </div>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Belum Dicairkan</div>
                <div class="font-bold text-slate-800 mt-0.5">${formatRupiah(nomBelumDicairkan)}</div>
                <div class="flex items-center gap-2 mt-1">
                  <div class="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-rose-500" style="width:${pctBelumCairDariSetuju}%"></div></div>
                  <span class="text-[10px] font-bold text-rose-600">${pctBelumCairDariSetuju}%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Card C: Sudah Dicairkan -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs relative overflow-hidden">
            <i class="fa-solid fa-money-bill-wave text-5xl text-slate-100 absolute right-4 top-4"></i>
            <div class="text-[11px] font-bold uppercase text-slate-500">Sudah Dicairkan (LPJ)</div>
            <div class="text-xl font-extrabold text-emerald-600 mt-1">${formatRupiah(nomDicairkan)}</div>
            <div class="text-[11px] text-slate-400 mt-1">${kegSelesaiLpj.length} kegiatan telah ber-LPJ</div>
            <div class="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Sumber Dana RM</div>
                <div class="font-bold text-slate-800 mt-0.5">${formatRupiah(cairRM)}</div>
                <div class="flex items-center gap-2 mt-1">
                  <div class="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-indigo-500" style="width:${pctCairRM}%"></div></div>
                  <span class="text-[10px] font-bold text-indigo-600">${pctCairRM}%</span>
                </div>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase text-slate-400">Sumber Dana BLU</div>
                <div class="font-bold text-slate-800 mt-0.5">${formatRupiah(cairBLU)}</div>
                <div class="flex items-center gap-2 mt-1">
                  <div class="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-sky-500" style="width:${pctCairBLU}%"></div></div>
                  <span class="text-[10px] font-bold text-sky-600">${pctCairBLU}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. REKAP PROGRES TRACKING PENGAJUAN BERKAS -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-2.5">
              <div>
                <h3 class="text-xs font-bold text-slate-800">Rekap Progres Tracking Pengajuan Berkas</h3>
                <p class="text-[11px] text-slate-400">Klik tahap untuk melihat daftar pengajuan berkas pada tahap tersebut</p>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-extrabold">Total Kegiatan: ${totalKeg}</span>
            </div>
            <button onclick="AdmisiModules.keuangan.setRabFilter('tracking', 'Semua'); AdmisiModules.keuangan.setTab('rab');" class="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer">Lihat Semua &rarr;</button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            ${this.TRACKING_STAGES.map((stage) => {
              const count = allKeg.filter((k) => this.getTrackingDisplay(k).label === stage).length;
              const tr = this.getTrackingDisplay({ status_berkas: stage });
              return `
                <button type="button" onclick="AdmisiModules.keuangan.rabFilters.tracking = '${stage}'; AdmisiModules.keuangan.setTab('rab');" class="text-left p-3 rounded-xl border hover:shadow-xs transition cursor-pointer ${tr.badge}">
                  <div class="flex items-center justify-between gap-1">
                    <i class="fa-solid ${tr.icon} text-xs"></i>
                    <span class="text-base font-extrabold">${count}</span>
                  </div>
                  <div class="text-[10px] font-bold mt-1.5 leading-tight">${escapeHtml(stage)}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 5. THREE CHARTS ROW -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h3 class="text-xs font-bold text-slate-900 mb-3">Tren Pengajuan &amp; Serapan Anggaran</h3>
            <div class="h-56">
              <canvas id="rkkl-dash-trend-chart"></canvas>
            </div>
          </div>
          <div class="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h3 class="text-xs font-bold text-slate-900 mb-3">Distribusi Anggaran</h3>
            <div class="h-56">
              <canvas id="rkkl-dash-status-pie"></canvas>
            </div>
          </div>
          <div class="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h3 class="text-xs font-bold text-slate-900 mb-3">Distribusi Pagu per Akun</h3>
            <div class="h-56">
              <canvas id="rkkl-dash-account-doughnut"></canvas>
            </div>
          </div>
        </div>

        <!-- 6. INFO BANNER -->
        <div class="bg-sky-50/80 border border-sky-200/80 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <div class="flex items-start sm:items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <i class="fa-solid fa-clock-rotate-left text-sm"></i>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-900">Laporan Realisasi &amp; Waktu Proses Kegiatan</div>
              <div class="text-[11px] text-slate-500">Pantau durasi berkas, verifikasi RAB, hingga realisasi kuitansi LPJ secara transparan dan akurat.</div>
            </div>
          </div>
          <button onclick="AdmisiModules.keuangan.setTab('lra')" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 transition cursor-pointer">
            Lihat Laporan LRA &rarr;
          </button>
        </div>

        <!-- 7. AKTIVITAS TERBARU TABLE -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xs font-bold text-slate-900">Aktivitas Terbaru</h3>
            <button onclick="AdmisiModules.keuangan.setTab('rab')" class="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer print:hidden">Lihat semuanya &rarr;</button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                  <th class="pb-2.5 pr-3">No. Pengajuan</th>
                  <th class="pb-2.5 pr-3">Nama Kegiatan</th>
                  <th class="pb-2.5 pr-3 text-right">Nominal RAB</th>
                  <th class="pb-2.5 pr-3 text-right">Status</th>
                  <th class="pb-2.5 text-right print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${allKeg.slice(0, 6).map((k) => {
                  const isLpj = k.status_approval === 'Disetujui' && Number(k.nominal_realisasi) > 0;
                  const statusLabel = isLpj
                    ? 'Disetujui untuk Pencairan'
                    : k.status_approval === 'Disetujui'
                      ? 'Disetujui untuk Dilaksanakan'
                      : k.status_approval === 'Revisi / Ditolak'
                        ? 'Dibatalkan'
                        : k.status_approval;
                  const dotColor = k.status_approval === 'Disetujui'
                    ? 'bg-emerald-500'
                    : k.status_approval === 'Revisi / Ditolak'
                      ? 'bg-rose-500'
                      : 'bg-amber-500';
                  const pillCls = k.status_approval === 'Disetujui'
                    ? 'bg-emerald-50 text-emerald-700'
                    : k.status_approval === 'Revisi / Ditolak'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-amber-50 text-amber-700';

                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3 font-bold text-slate-700 whitespace-nowrap">${escapeHtml(k.nomor_pengajuan || k.id)}</td>
                      <td class="py-3 pr-3 font-semibold text-slate-800">${escapeHtml(k.nama_kegiatan)}</td>
                      <td class="py-3 pr-3 text-right font-bold text-slate-800 whitespace-nowrap">${formatRupiah(k.nominal_rab)}</td>
                      <td class="py-3 pr-3 text-right whitespace-nowrap">
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${pillCls}">
                          <span class="w-1.5 h-1.5 rounded-full ${dotColor}"></span>
                          ${escapeHtml(statusLabel)}
                        </span>
                      </td>
                      <td class="py-3 text-right whitespace-nowrap print:hidden">
                        <button onclick="AdmisiModules.keuangan.openKegiatanDetailModal('${k.id}')" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-[11px] font-semibold cursor-pointer">
                          <i class="fa-regular fa-eye mr-1"></i>Detail
                        </button>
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

  renderMasterTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;

    return `
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <!-- Form Tambah Master RKKL -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
          <h3 class="text-sm font-bold text-slate-900 mb-1">Tambah Pos Anggaran RKKL</h3>
          <p class="text-xs text-slate-500 mb-4">Khusus peran Admin &amp; Keuangan.</p>
          ${!roleCfg.canManageMasterRKKL ? `
            <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              <i class="fa-solid fa-lock mr-1.5"></i>Peran <strong>${escapeHtml(roleCfg.label)}</strong> hanya dapat melihat Master RKKL. Ubah peran ke <strong>Admin</strong> atau <strong>Keuangan</strong> untuk menambah akun.
            </div>
          ` : `
            <form onsubmit="AdmisiModules.keuangan.submitMaster(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Kode Akun</label>
                <input name="kode_akun" required placeholder="Contoh: 521219" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Akun Belanja</label>
                <input name="nama_akun" required placeholder="Contoh: Belanja Sewa Venue Expo" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Program / Output</label>
                  <input name="program_output" required placeholder="2132.BGC.001.052 (QR)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Sumber Dana</label>
                  <input name="sumber_dana" value="BLU" required placeholder="BLU / BOPTN" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Pagu Awal (Rp)</label>
                  <input name="pagu_awal" type="number" min="100000" required placeholder="25000000" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
                  <input name="tahun_anggaran" type="number" value="2027" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-plus mr-1.5"></i>Simpan Akun RKKL
              </button>
            </form>
          `}
        </div>

        <!-- Tabel Master RKKL -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 class="text-sm font-bold text-slate-900 mb-4">Daftar Pagu &amp; Sisa Anggaran RKKL Real-Time</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Kode &amp; Akun</th>
                  <th class="pb-2.5 pr-3 text-right">Pagu Awal</th>
                  <th class="pb-2.5 pr-3 text-right">Komitmen RAB</th>
                  <th class="pb-2.5 pr-3 text-right">Realisasi LPJ</th>
                  <th class="pb-2.5 pr-3 text-right">Sisa Pagu</th>
                  <th class="pb-2.5 text-right print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${db.master_rkkl.map((r) => {
                  const m = window.AdmisiStore.getRkklMetrics(r.id);
                  const compCount = Array.isArray(r.detail_komponen) ? r.detail_komponen.length : 0;
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="flex items-center gap-2">
                          <span class="font-bold text-indigo-700">${escapeHtml(r.kode_akun)}</span>
                          ${r.sumber_dana ? `<span class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-bold">${escapeHtml(r.sumber_dana)}</span>` : ''}
                        </div>
                        <div class="font-semibold text-slate-800">${escapeHtml(r.nama_akun)}</div>
                        <div class="text-[11px] text-slate-400">${escapeHtml(r.program_output)} (${r.tahun_anggaran})</div>
                        <button onclick="AdmisiModules.keuangan.openRkklDetail('${r.id}')" class="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer print:hidden">
                          <i class="fa-solid fa-list-ul text-[10px]"></i>
                          <span>${compCount > 0 ? `Kelola ${compCount} Komponen` : '+ Tambah Komponen'}</span>
                        </button>
                      </td>
                      <td class="py-3 pr-3 text-right font-semibold text-slate-700 whitespace-nowrap">${formatRupiah(m.paguAwal)}</td>
                      <td class="py-3 pr-3 text-right text-indigo-600 font-semibold whitespace-nowrap">${formatRupiah(m.komitmenRab)}</td>
                      <td class="py-3 pr-3 text-right text-emerald-600 font-semibold whitespace-nowrap">${formatRupiah(m.realisasiLpj)}</td>
                      <td class="py-3 pr-3 text-right font-extrabold whitespace-nowrap ${m.sisaPagu <= 0 ? 'text-rose-600' : 'text-slate-900'}">${formatRupiah(m.sisaPagu)}</td>
                      <td class="py-3 text-right whitespace-nowrap print:hidden">
                        ${roleCfg.canManageMasterRKKL ? `
                          <button onclick="AdmisiModules.keuangan.openEditMasterModal('${r.id}')" class="w-7 h-7 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer" title="Edit Akun &amp; Pagu">
                            <i class="fa-solid fa-pen-to-square text-xs"></i>
                          </button>
                          <button onclick="AdmisiModules.keuangan.deleteMaster('${r.id}')" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Hapus Akun">
                            <i class="fa-solid fa-trash-can text-xs"></i>
                          </button>
                        ` : `<span class="text-[11px] text-slate-300">-</span>`}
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

  TRACKING_STAGES: [
    'Berkas Diajukan',
    'Verifikasi Berkas',
    'Proses SPI / Review',
    'Disetujui / Siap Pencairan',
    'Sudah Cair / LPJ Selesai',
    'Revisi Berkas'
  ],

  getTrackingDisplay(k) {
    const raw = k.status_berkas || (
      k.status_approval === 'Revisi / Ditolak'
        ? 'Revisi Berkas'
        : Number(k.nominal_realisasi) > 0
          ? 'Sudah Cair / LPJ Selesai'
          : k.status_approval === 'Disetujui'
            ? 'Disetujui / Siap Pencairan'
            : 'Berkas Diajukan'
    );
    const map = {
      'Berkas Diajukan': { label: 'Berkas Diajukan', badge: 'bg-sky-50 text-sky-700 border-sky-200', icon: 'fa-file-arrow-up' },
      'Verifikasi Berkas': { label: 'Verifikasi Berkas', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: 'fa-magnifying-glass' },
      'Proses SPI / Review': { label: 'Proses SPI / Review', badge: 'bg-amber-50 text-amber-700 border-amber-200', icon: 'fa-hourglass-half' },
      'Disetujui / Siap Pencairan': { label: 'Disetujui / Siap Pencairan', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'fa-circle-check' },
      'Sudah Cair / LPJ Selesai': { label: 'Sudah Cair / LPJ Selesai', badge: 'bg-teal-50 text-teal-800 border-teal-200', icon: 'fa-check-double' },
      'Revisi Berkas': { label: 'Revisi Berkas', badge: 'bg-rose-50 text-rose-700 border-rose-200', icon: 'fa-rotate-left' }
    };
    return map[raw] || map['Berkas Diajukan'];
  },

  getStatusDisplay(k) {
    if (k.status_approval === 'Revisi / Ditolak') {
      return { label: 'Dibatalkan', dot: 'bg-rose-500', pill: 'bg-rose-50 text-rose-700' };
    }
    if (k.status_approval === 'Menunggu Persetujuan') {
      return { label: 'Menunggu Persetujuan', dot: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700' };
    }
    if (k.fase === 'Selesai') {
      return { label: 'Selesai', dot: 'bg-slate-700', pill: 'bg-slate-100 text-slate-700' };
    }
    if (Number(k.nominal_realisasi) > 0) {
      return { label: 'Disetujui untuk Pencairan', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700' };
    }
    return { label: 'Disetujui untuk Dilaksanakan', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700' };
  },

  setRabFilter(key, val) {
    this.rabFilters[key] = key === 'limit' ? Number(val) : val;
    this.render();
  },

  renderRabTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const f = this.rabFilters;

    const filtered = db.kegiatan_rab.filter((k) => {
      const q = f.q.toLowerCase();
      const matchQ = !q ||
        (k.nama_kegiatan || '').toLowerCase().includes(q) ||
        (k.nomor_pengajuan || '').toLowerCase().includes(q) ||
        (k.pic || '').toLowerCase().includes(q);
      const matchFase = f.fase === 'Semua' || (k.fase || 'Pra-Kegiatan') === f.fase;
      const stDisplay = this.getStatusDisplay(k).label;
      const matchStatus = f.status === 'Semua' || stDisplay === f.status;
      const trDisplay = this.getTrackingDisplay(k).label;
      const matchTracking = !f.tracking || f.tracking === 'Semua' || trDisplay === f.tracking;
      const matchRkkl = f.rkklId === 'Semua' || k.rkkl_id === f.rkklId;
      return matchQ && matchFase && matchStatus && matchTracking && matchRkkl;
    });

    const visibleList = filtered.slice(0, f.limit || 10);

    return `
      <div class="space-y-4">
        <!-- Header Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-slate-900">Kegiatan 2027</h3>
            <p class="text-xs text-slate-500">Daftar pengajuan kegiatan &amp; RAB Pusat Admisi dan Promosi</p>
          </div>
          <div class="flex items-center gap-2 print:hidden">
            <button onclick="AdmisiModules.keuangan.setTab('dashboard')" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-reply mr-1.5"></i>Kembali ke Dashboard RKKL
            </button>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs print:hidden">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input type="text" value="${escapeHtml(f.q)}" oninput="AdmisiModules.keuangan.setRabFilter('q', this.value)" placeholder="Cari nama / nomor pengajuan..." class="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <select onchange="AdmisiModules.keuangan.setRabFilter('fase', this.value)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              <option value="Semua" ${f.fase === 'Semua' ? 'selected' : ''}>- Semua Fase -</option>
              ${['Pra-Kegiatan', 'Pelaksanaan', 'Pencairan / LPJ', 'Selesai', 'Dibatalkan'].map((opt) =>
                `<option value="${opt}" ${f.fase === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
            <select onchange="AdmisiModules.keuangan.setRabFilter('status', this.value)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              <option value="Semua" ${f.status === 'Semua' ? 'selected' : ''}>- Semua Status -</option>
              ${['Menunggu Persetujuan', 'Disetujui untuk Dilaksanakan', 'Disetujui untuk Pencairan', 'Selesai', 'Dibatalkan'].map((opt) =>
                `<option value="${opt}" ${f.status === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
            <select onchange="AdmisiModules.keuangan.setRabFilter('tracking', this.value)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              <option value="Semua" ${f.tracking === 'Semua' ? 'selected' : ''}>- Semua Tracking Berkas -</option>
              ${this.TRACKING_STAGES.map((opt) =>
                `<option value="${opt}" ${f.tracking === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
            <select onchange="AdmisiModules.keuangan.setRabFilter('rkklId', this.value)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              <option value="Semua" ${f.rkklId === 'Semua' ? 'selected' : ''}>- Semua Akun RKKL -</option>
              ${db.master_rkkl.map((r) =>
                `<option value="${r.id}" ${f.rkklId === r.id ? 'selected' : ''}>${escapeHtml(r.kode_akun)} - ${escapeHtml(r.nama_akun)}</option>`
              ).join('')}
            </select>
          </div>
        </div>

        <!-- Table Card -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex items-center justify-between gap-2 mb-4 print:hidden">
            <div class="flex items-center gap-2 text-xs text-slate-500">
              <span>Show</span>
              <select onchange="AdmisiModules.keuangan.setRabFilter('limit', this.value)" class="px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">
                ${[10, 25, 50].map((n) => `<option value="${n}" ${f.limit === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
              <span>entries</span>
            </div>
            <div class="text-xs text-slate-400">Menampilkan ${visibleList.length} dari ${filtered.length} kegiatan</div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                  <th class="pb-2.5 pr-3">Nomor Pengajuan</th>
                  <th class="pb-2.5 pr-3">Tgl Pengajuan</th>
                  <th class="pb-2.5 pr-3">Nama Kegiatan</th>
                  <th class="pb-2.5 pr-3">Status</th>
                  <th class="pb-2.5 text-right print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${visibleList.length === 0 ? `
                  <tr><td colspan="5" class="py-8 text-center text-slate-400">Tidak ada kegiatan yang sesuai filter.</td></tr>
                ` : visibleList.map((k) => {
                  const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
                  const st = this.getStatusDisplay(k);
                  const tr = this.getTrackingDisplay(k);
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3.5 pr-3 font-bold text-slate-700 whitespace-nowrap">${escapeHtml(k.nomor_pengajuan || k.id)}</td>
                      <td class="py-3.5 pr-3 text-slate-600 whitespace-nowrap">${escapeHtml(k.tanggal_pelaksanaan)}</td>
                      <td class="py-3.5 pr-3">
                        <div class="font-bold text-slate-900 uppercase">${escapeHtml(k.nama_kegiatan)}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">
                          <span class="font-semibold text-indigo-600">${rkkl ? escapeHtml(rkkl.kode_akun) : '-'}</span> &bull; PIC: ${escapeHtml(k.pic)} &bull; RAB: <span class="font-bold text-slate-700">${formatRupiah(k.nominal_rab)}</span>
                        </div>
                        ${(k.berkas_pengajuan_nama || k.berkas_lpj_nama) ? `
                          <div class="flex flex-wrap gap-1.5 mt-1 print:hidden">
                            ${k.berkas_pengajuan_nama ? `
                              <button type="button" onclick="AdmisiModules.keuangan.openAttachmentModal('${k.id}', 'pengajuan')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold cursor-pointer">
                                <i class="fa-solid fa-paperclip"></i>
                                <span>Pengajuan: ${escapeHtml(k.berkas_pengajuan_nama)}</span>
                              </button>
                            ` : ''}
                            ${k.berkas_lpj_nama ? `
                              <button type="button" onclick="AdmisiModules.keuangan.openAttachmentModal('${k.id}', 'lpj')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold cursor-pointer">
                                <i class="fa-solid fa-receipt"></i>
                                <span>Kuitansi: ${escapeHtml(k.berkas_lpj_nama)}</span>
                              </button>
                            ` : ''}
                          </div>
                        ` : ''}
                      </td>
                      <td class="py-3.5 pr-3 whitespace-nowrap">
                        <div class="flex flex-col items-start gap-1">
                          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${st.pill}">
                            <span class="w-1.5 h-1.5 rounded-full ${st.dot}"></span>
                            ${escapeHtml(st.label)}
                          </span>
                          <button type="button" onclick="AdmisiModules.keuangan.openTrackingModal('${k.id}')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold cursor-pointer hover:opacity-85 ${tr.badge}" title="Tracking Pengajuan Berkas">
                            <i class="fa-solid ${tr.icon}"></i>
                            <span>${escapeHtml(tr.label)}</span>
                          </button>
                        </div>
                      </td>
                      <td class="py-3.5 text-right whitespace-nowrap print:hidden">
                        <div class="inline-flex items-center gap-1.5">
                          <button onclick="AdmisiModules.keuangan.openKegiatanDetailModal('${k.id}')" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold cursor-pointer">
                            <i class="fa-regular fa-eye mr-1"></i>Detail
                          </button>
                          <button onclick="AdmisiModules.keuangan.printLpjDetail('${k.id}')" class="px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold cursor-pointer" title="Cetak Rincian LPJ Kegiatan">
                            <i class="fa-solid fa-print mr-1"></i>Cetak LPJ
                          </button>
                          ${roleCfg.canEdit ? `
                            <button onclick="AdmisiModules.keuangan.openEditKegiatanModal('${k.id}')" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold cursor-pointer" title="Edit Kegiatan &amp; RAB">
                              <i class="fa-solid fa-pen-to-square mr-1"></i>Edit
                            </button>
                          ` : ''}
                          ${roleCfg.canDelete ? `
                            <button onclick="AdmisiModules.keuangan.deleteKegiatan('${k.id}')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-semibold cursor-pointer" title="Hapus Kegiatan">
                              <i class="fa-solid fa-trash-can mr-1"></i>Hapus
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

  openNewKegiatanModal() {
    const db = window.AdmisiStore.getDB();
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const unit = db.unit_settings || {};
    const picSuggestions = [...(unit.operator || []), ...(unit.penanggung_jawab || [])];

    const body = `
      <form onsubmit="AdmisiModules.keuangan.submitRab(event)" class="space-y-3">
        <div class="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-700">
          <i class="fa-solid fa-shield-check mr-1"></i>Sistem otomatis menolak apabila nominal RAB melebihi <strong>Sisa Pagu</strong> akun RKKL yang dipilih.
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Pos Anggaran RKKL</label>
          <select name="rkkl_id" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
            ${db.master_rkkl.map((r) => {
              const m = window.AdmisiStore.getRkklMetrics(r.id);
              return `<option value="${r.id}">${escapeHtml(r.kode_akun)} - ${escapeHtml(r.nama_akun)} (Sisa: ${formatRupiah(m.sisaPagu)})</option>`;
            }).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Kegiatan</label>
          <input name="nama_kegiatan" required placeholder="Contoh: Kegiatan Sosialisasi PMB Wilayah Jawa Barat" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tgl Pelaksanaan / Pengajuan</label>
            <input name="tanggal_pelaksanaan" type="date" value="2027-02-15" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">PIC Kegiatan</label>
            <input name="pic" list="pic-suggestions" required placeholder="Nama PIC" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <datalist id="pic-suggestions">
              ${picSuggestions.map((p) => `<option value="${escapeHtml(p)}">`).join('')}
            </datalist>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Rincian RAB</label>
          <textarea name="rincian_rab" rows="2" required placeholder="Detail item kebutuhan anggaran..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nominal RAB (Rp)</label>
          <input name="nominal_rab" type="number" min="10000" required placeholder="8500000" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Tracking Berkas</label>
            <select name="status_berkas" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
              ${this.TRACKING_STAGES.map((st) => `<option value="${st}">${st}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Tracking Berkas (Opsional)</label>
            <input name="catatan_tracking" placeholder="Contoh: Berkas fisik diserahkan ke SPI" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Pengajuan / TOR / RAB (PDF/Gambar, maks 400 KB)</label>
          <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
            <i class="fa-solid fa-paper-plane mr-1.5"></i>Ajukan Kegiatan &amp; RAB
          </button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal('Ajukan Kegiatan & RAB Baru', body);
  },

  openKegiatanDetailModal(id) {
    const db = window.AdmisiStore.getDB();
    const k = db.kegiatan_rab.find((x) => x.id === id);
    if (!k) return;
    const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const st = this.getStatusDisplay(k);
    const tr = this.getTrackingDisplay(k);
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const steps = [
      'Berkas Diajukan',
      'Verifikasi Berkas',
      'Proses SPI / Review',
      'Disetujui / Siap Pencairan',
      'Sudah Cair / LPJ Selesai'
    ];
    const currentStepIdx = steps.indexOf(tr.label);
    const historyList = Array.isArray(k.tracking_history) ? k.tracking_history : [];

    const body = `
      <div class="space-y-4 text-xs">
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div class="text-[11px] font-bold text-indigo-700">${escapeHtml(k.nomor_pengajuan || k.id)}</div>
            <div class="text-sm font-extrabold text-slate-900 mt-0.5">${escapeHtml(k.nama_kegiatan)}</div>
          </div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${st.pill}">
            <span class="w-1.5 h-1.5 rounded-full ${st.dot}"></span>
            ${escapeHtml(st.label)}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="p-3 rounded-xl border border-slate-200">
            <div class="text-[10px] font-bold uppercase text-slate-400">Akun RKKL</div>
            <div class="font-bold text-slate-800 mt-0.5">${rkkl ? `${escapeHtml(rkkl.kode_akun)} - ${escapeHtml(rkkl.nama_akun)}` : '-'}</div>
          </div>
          <div class="p-3 rounded-xl border border-slate-200">
            <div class="text-[10px] font-bold uppercase text-slate-400">Tanggal &amp; PIC</div>
            <div class="font-bold text-slate-800 mt-0.5">${escapeHtml(k.tanggal_pelaksanaan)} &bull; ${escapeHtml(k.pic)}</div>
          </div>
          <div class="p-3 rounded-xl border border-slate-200">
            <div class="text-[10px] font-bold uppercase text-slate-400">Nominal RAB</div>
            <div class="text-sm font-extrabold text-indigo-700 mt-0.5">${formatRupiah(k.nominal_rab)}</div>
          </div>
          <div class="p-3 rounded-xl border border-slate-200">
            <div class="text-[10px] font-bold uppercase text-slate-400">Realisasi LPJ</div>
            <div class="text-sm font-extrabold text-emerald-600 mt-0.5">${formatRupiah(k.nominal_realisasi)}</div>
            ${k.nomor_kuitansi_lpj ? `<div class="text-[10px] text-slate-400">${escapeHtml(k.nomor_kuitansi_lpj)}</div>` : ''}
          </div>
        </div>

        <div class="p-3 rounded-xl border border-slate-200">
          <div class="text-[10px] font-bold uppercase text-slate-400 mb-1">Rincian RAB</div>
          <div class="text-slate-700">${escapeHtml(k.rincian_rab)}</div>
        </div>

        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="text-[10px] font-bold uppercase text-slate-500">Tracking Pengajuan Berkas</div>
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${tr.badge}">
              <i class="fa-solid ${tr.icon}"></i>
              ${escapeHtml(tr.label)}
            </span>
          </div>
          <div class="grid grid-cols-5 gap-1.5">
            ${steps.map((stepName, idx) => {
              const done = currentStepIdx >= idx && tr.label !== 'Revisi Berkas';
              return `
                <div class="text-center">
                  <div class="h-1.5 rounded-full ${done ? 'bg-emerald-500' : 'bg-slate-200'}"></div>
                  <div class="text-[9px] mt-1 font-semibold ${done ? 'text-emerald-700' : 'text-slate-400'}">${stepName}</div>
                </div>
              `;
            }).join('')}
          </div>
          ${k.catatan_tracking ? `<div class="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"><strong>Catatan:</strong> ${escapeHtml(k.catatan_tracking)}</div>` : ''}
          ${historyList.length > 0 ? `
            <div class="space-y-1 max-h-28 overflow-y-auto pt-1">
              ${historyList.map((h) => `
                <div class="flex items-start justify-between gap-2 text-[10px] text-slate-600 border-l-2 border-indigo-300 pl-2">
                  <div><span class="font-bold text-slate-800">${escapeHtml(h.status)}</span> &bull; ${escapeHtml(h.catatan || '')}</div>
                  <span class="text-slate-400 shrink-0">${escapeHtml((h.waktu || '').slice(0, 10))} (${escapeHtml(h.oleh || '-')})</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
          ${roleCfg.canEdit ? `
            <div class="pt-1">
              <button type="button" onclick="AdmisiApp.closeModal(); AdmisiModules.keuangan.openTrackingModal('${k.id}')" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer">
                <i class="fa-solid fa-route mr-1"></i>Update Status Tracking Berkas
              </button>
            </div>
          ` : ''}
        </div>

        ${(k.berkas_pengajuan_nama || k.berkas_lpj_nama) ? `
          <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div class="text-[10px] font-bold uppercase text-slate-400">Lampiran Berkas</div>
            <div class="flex flex-wrap gap-2">
              ${k.berkas_pengajuan_nama ? `
                <button type="button" onclick="AdmisiModules.keuangan.openAttachmentModal('${k.id}', 'pengajuan')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-paperclip"></i>
                  <span>Berkas Pengajuan: ${escapeHtml(k.berkas_pengajuan_nama)}</span>
                </button>
              ` : ''}
              ${k.berkas_lpj_nama ? `
                <button type="button" onclick="AdmisiModules.keuangan.openAttachmentModal('${k.id}', 'lpj')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-receipt"></i>
                  <span>Kuitansi LPJ: ${escapeHtml(k.berkas_lpj_nama)}</span>
                </button>
              ` : ''}
            </div>
          </div>
        ` : ''}

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div class="flex items-center gap-2">
            ${k.status_approval === 'Menunggu Persetujuan' && roleCfg.canApproveRAB ? `
              <button onclick="AdmisiApp.closeModal(); AdmisiModules.keuangan.approve('${k.id}', 'Disetujui')" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-check mr-1"></i>Setujui
              </button>
              <button onclick="AdmisiApp.closeModal(); AdmisiModules.keuangan.approve('${k.id}', 'Revisi / Ditolak')" class="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-xmark mr-1"></i>Tolak
              </button>
            ` : ''}
            ${k.status_approval === 'Disetujui' && roleCfg.canRecordLPJ ? `
              <button onclick="AdmisiApp.closeModal(); AdmisiModules.keuangan.setTab('lra');" class="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-receipt mr-1"></i>Catat / Update LPJ
              </button>
            ` : ''}
            ${roleCfg.canEdit ? `
              <button onclick="AdmisiApp.closeModal(); AdmisiModules.keuangan.openEditKegiatanModal('${k.id}');" class="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-pen-to-square mr-1"></i>Edit
              </button>
            ` : ''}
            ${roleCfg.canDelete ? `
              <button onclick="AdmisiApp.closeModal(); AdmisiModules.keuangan.deleteKegiatan('${k.id}');" class="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-trash-can mr-1"></i>Hapus
              </button>
            ` : ''}
          </div>
          <button onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Tutup</button>
        </div>
      </div>
    `;
    window.AdmisiApp.openModal('Detail Kegiatan & Pengajuan RAB', body);
  },

  renderLraTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const allApproved = db.kegiatan_rab.filter((k) => k.status_approval === 'Disetujui');
    const approvedList = this.filterByDate(allApproved);
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;

    return `
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <!-- Form Pencatatan LPJ -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
          <h3 class="text-sm font-bold text-slate-900 mb-1">Catat Realisasi &amp; Kuitansi LPJ</h3>
          <p class="text-xs text-slate-500 mb-4">Pilih kegiatan yang telah disetujui untuk mencatat realisasi aktual.</p>
          ${!roleCfg.canRecordLPJ ? `
            <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              Peran <strong>${escapeHtml(roleCfg.label)}</strong> hanya memiliki akses baca pada form input LPJ.
            </div>
          ` : `
            <form onsubmit="AdmisiModules.keuangan.submitLpj(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Kegiatan Disetujui</label>
                <select name="kegiatan_id" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  ${approvedList.map((k) => `
                    <option value="${k.id}">${escapeHtml(k.nama_kegiatan)} (RAB: ${formatRupiah(k.nominal_rab)})</option>
                  `).join('')}
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nominal Realisasi Aktual (Rp)</label>
                <input name="nominal_realisasi" type="number" min="0" required placeholder="17500000" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Kuitansi LPJ</label>
                <input name="nomor_kuitansi_lpj" required placeholder="LPJ/ADM/2027/004" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Kuitansi / LPJ (PDF/Gambar, maks 400 KB)</label>
                <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer" />
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-receipt mr-1.5"></i>Simpan Realisasi LPJ
              </button>
            </form>
          `}
        </div>

        <!-- Tabel LRA -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-slate-900">Laporan Realisasi Anggaran (LRA)</h3>
            <div class="flex flex-wrap items-center gap-2 text-xs print:hidden">
              <input type="date" value="${this.lraDateFrom}" onchange="AdmisiModules.keuangan.setLraDateFilter('lraDateFrom', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
              <span class="text-slate-400">s/d</span>
              <input type="date" value="${this.lraDateTo}" onchange="AdmisiModules.keuangan.setLraDateFilter('lraDateTo', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
              ${(this.lraDateFrom || this.lraDateTo) ? `
                <button onclick="AdmisiModules.keuangan.setLraDateFilter('lraDateFrom',''); AdmisiModules.keuangan.setLraDateFilter('lraDateTo','');" class="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold cursor-pointer">Reset</button>
              ` : ''}
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Kegiatan &amp; No. LPJ</th>
                  <th class="pb-2.5 pr-3 text-right">RAB</th>
                  <th class="pb-2.5 pr-3 text-right">Realisasi</th>
                  <th class="pb-2.5 pr-3 text-right">Varians</th>
                  <th class="pb-2.5 text-right">Serapan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${approvedList.map((k) => {
                  const real = Number(k.nominal_realisasi) || 0;
                  const varians = k.nominal_rab - real;
                  const pct = k.nominal_rab > 0 ? Math.round((real / k.nominal_rab) * 100) : 0;
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(k.nama_kegiatan)}</div>
                        <div class="text-[11px] text-slate-500">${k.nomor_kuitansi_lpj ? escapeHtml(k.nomor_kuitansi_lpj) : '<span class="text-amber-600">Belum ada kuitansi LPJ</span>'}</div>
                        ${k.berkas_lpj_nama ? `
                          <button type="button" onclick="AdmisiModules.keuangan.openAttachmentModal('${k.id}', 'lpj')" class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold cursor-pointer print:hidden">
                            <i class="fa-solid fa-receipt"></i>
                            <span>${escapeHtml(k.berkas_lpj_nama)}</span>
                          </button>
                        ` : ''}
                      </td>
                      <td class="py-3 pr-3 text-right font-semibold text-slate-700 whitespace-nowrap">${formatRupiah(k.nominal_rab)}</td>
                      <td class="py-3 pr-3 text-right font-bold text-emerald-600 whitespace-nowrap">${formatRupiah(real)}</td>
                      <td class="py-3 pr-3 text-right font-semibold ${varians >= 0 ? 'text-slate-600' : 'text-rose-600'} whitespace-nowrap">${formatRupiah(varians)}</td>
                      <td class="py-3 text-right font-bold text-indigo-600 whitespace-nowrap">${pct}%</td>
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

  submitMaster(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.addMasterRkkl(Object.fromEntries(fd.entries()));
    window.AdmisiApp.toast('Akun RKKL baru berhasil ditambahkan.', 'success');
    window.AdmisiApp.refreshAll();
  },

  async submitRab(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'keuangan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    payload.berkas_pengajuan_nama = attach.nama;
    payload.berkas_pengajuan_data = attach.data;
    const res = window.AdmisiStore.addKegiatanRAB(payload);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Pengajuan kegiatan & RAB berhasil dikirim.', 'success');
    window.AdmisiApp.refreshAll();
  },

  openEditKegiatanModal(id) {
    const db = window.AdmisiStore.getDB();
    const k = db.kegiatan_rab.find((x) => x.id === id);
    if (!k) return;
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const unit = db.unit_settings || {};
    const picSuggestions = [...(unit.operator || []), ...(unit.penanggung_jawab || [])];

    const body = `
      <form onsubmit="AdmisiModules.keuangan.submitEditKegiatan(event, '${k.id}')" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Pengajuan</label>
            <input name="nomor_pengajuan" value="${escapeHtml(k.nomor_pengajuan || k.id)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-indigo-700" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Fase Kegiatan</label>
            <select name="fase" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Pra-Kegiatan', 'Pelaksanaan', 'Pencairan / LPJ', 'Selesai', 'Dibatalkan'].map((opt) =>
                `<option value="${opt}" ${(k.fase || 'Pra-Kegiatan') === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Pos Anggaran RKKL</label>
          <select name="rkkl_id" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
            ${db.master_rkkl.map((r) => {
              const m = window.AdmisiStore.getRkklMetrics(r.id);
              return `<option value="${r.id}" ${k.rkkl_id === r.id ? 'selected' : ''}>${escapeHtml(r.kode_akun)} - ${escapeHtml(r.nama_akun)} (Sisa: ${formatRupiah(m.sisaPagu)})</option>`;
            }).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Kegiatan</label>
          <input name="nama_kegiatan" value="${escapeHtml(k.nama_kegiatan)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tgl Pelaksanaan / Pengajuan</label>
            <input name="tanggal_pelaksanaan" type="date" value="${escapeHtml(k.tanggal_pelaksanaan)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">PIC Kegiatan</label>
            <input name="pic" list="edit-pic-suggestions" value="${escapeHtml(k.pic)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <datalist id="edit-pic-suggestions">
              ${picSuggestions.map((p) => `<option value="${escapeHtml(p)}">`).join('')}
            </datalist>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Rincian RAB</label>
          <textarea name="rincian_rab" rows="2" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(k.rincian_rab)}</textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nominal RAB (Rp)</label>
            <input name="nominal_rab" type="number" min="10000" value="${Number(k.nominal_rab) || 0}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Approval</label>
            <select name="status_approval" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Menunggu Persetujuan', 'Disetujui', 'Revisi / Ditolak'].map((st) =>
                `<option value="${st}" ${k.status_approval === st ? 'selected' : ''}>${st}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Tracking Berkas</label>
            <select name="status_berkas" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${this.TRACKING_STAGES.map((st) =>
                `<option value="${st}" ${(k.status_berkas || this.getTrackingDisplay(k).label) === st ? 'selected' : ''}>${st}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Tracking Berkas</label>
            <input name="catatan_tracking" value="${escapeHtml(k.catatan_tracking || '')}" placeholder="Catatan posisi berkas..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Ganti / Upload Berkas Pengajuan (Opsional, maks 400 KB)</label>
          <input name="berkas_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700" />
          ${k.berkas_pengajuan_nama ? `<div class="text-[11px] text-emerald-600 mt-1">Berkas saat ini: ${escapeHtml(k.berkas_pengajuan_nama)}</div>` : ''}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`Edit Kegiatan ${k.nomor_pengajuan || ''}`, body);
  },

  async submitEditKegiatan(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'keuangan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const payload = Object.fromEntries(fd.entries());
    if (attach.nama) {
      payload.berkas_pengajuan_nama = attach.nama;
      payload.berkas_pengajuan_data = attach.data;
    }
    const res = window.AdmisiStore.updateKegiatanRAB(id, payload);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Kegiatan & RAB berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  deleteKegiatan(id) {
    if (!confirm('Yakin ingin menghapus pengajuan kegiatan ini?')) return;
    const res = window.AdmisiStore.deleteKegiatanRAB(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Kegiatan berhasil dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  approve(id, status) {
    const res = window.AdmisiStore.updateKegiatanStatus(id, status);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast(`Status pengajuan diubah menjadi ${status}.`, 'success');
    window.AdmisiApp.refreshAll();
  },

  openTrackingModal(id) {
    const db = window.AdmisiStore.getDB();
    const k = db.kegiatan_rab.find((x) => x.id === id);
    if (!k) return;
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const tr = this.getTrackingDisplay(k);
    const { escapeHtml } = window.AdmisiUtils;
    const historyList = Array.isArray(k.tracking_history) ? k.tracking_history : [];

    const body = `
      <div class="space-y-4 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[11px] font-bold text-indigo-700">${escapeHtml(k.nomor_pengajuan || k.id)}</div>
          <div class="font-extrabold text-slate-900 mt-0.5">${escapeHtml(k.nama_kegiatan)}</div>
          <div class="mt-2">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${tr.badge}">
              <i class="fa-solid ${tr.icon}"></i>
              Status Saat Ini: ${escapeHtml(tr.label)}
            </span>
          </div>
        </div>

        ${roleCfg.canEdit ? `
          <form onsubmit="AdmisiModules.keuangan.submitTracking(event, '${k.id}')" class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Perbarui Status Tracking Berkas</label>
              <select name="status_berkas" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                ${this.TRACKING_STAGES.map((st) =>
                  `<option value="${st}" ${tr.label === st ? 'selected' : ''}>${st}</option>`
                ).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan / Keterangan Posisi Berkas</label>
              <textarea name="catatan_tracking" rows="2" placeholder="Contoh: Berkas sudah diverifikasi PPK dan masuk antrean pencairan" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(k.catatan_tracking || '')}</textarea>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Tutup</button>
              <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Tracking</button>
            </div>
          </form>
        ` : ''}

        ${historyList.length > 0 ? `
          <div class="border-t border-slate-200 pt-3">
            <div class="text-[10px] font-bold uppercase text-slate-400 mb-2">Riwayat Tracking Berkas</div>
            <div class="space-y-2 max-h-40 overflow-y-auto">
              ${historyList.map((h) => `
                <div class="p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-slate-800">${escapeHtml(h.status)}</span>
                    <span class="text-[10px] text-slate-400">${escapeHtml((h.waktu || '').slice(0, 16).replace('T', ' '))}</span>
                  </div>
                  <div class="text-[11px] text-slate-600 mt-0.5">${escapeHtml(h.catatan || '-')} &bull; <span class="text-slate-400">${escapeHtml(h.oleh || '-')}</span></div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    window.AdmisiApp.openModal(`Tracking Pengajuan Berkas`, body);
  },

  submitTracking(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.updateTrackingBerkas(id, fd.get('status_berkas'), fd.get('catatan_tracking'));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Status tracking pengajuan berkas diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  async submitLpj(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fileInput = e.target.querySelector('input[name="berkas_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'keuangan');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }
    const res = window.AdmisiStore.recordLPJ(
      fd.get('kegiatan_id'),
      fd.get('nominal_realisasi'),
      fd.get('nomor_kuitansi_lpj'),
      attach.nama,
      attach.data
    );
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Realisasi LPJ berhasil dicatat.', 'success');
    window.AdmisiApp.refreshAll();
  },

  openAttachmentModal(id, kind) {
    const db = window.AdmisiStore.getDB();
    const k = db.kegiatan_rab.find((x) => x.id === id);
    if (!k) return;
    const nama = kind === 'lpj' ? k.berkas_lpj_nama : k.berkas_pengajuan_nama;
    const data = kind === 'lpj' ? k.berkas_lpj_data : k.berkas_pengajuan_data;
    if (!data) return;

    const { escapeHtml } = window.AdmisiUtils;
    const isImg = data.startsWith('data:image/') || /\.(png|jpe?g|gif|webp)(\?|$)/i.test(nama || data);
    const isPdf = data.startsWith('data:application/pdf') || /\.pdf(\?|$)/i.test(nama || data);

    const body = `
      <div class="space-y-3 text-xs">
        <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="font-bold text-slate-800 truncate">${escapeHtml(nama)}</div>
          <a href="${data}" download="${escapeHtml(nama)}" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0">
            <i class="fa-solid fa-download mr-1"></i>Unduh
          </a>
        </div>
        ${isImg ? `<img src="${data}" alt="Lampiran" class="max-h-[60vh] mx-auto rounded-xl border border-slate-200" />` : ''}
        ${isPdf ? `<iframe src="${data}" class="w-full h-[60vh] rounded-xl border border-slate-200"></iframe>` : ''}
        ${!isImg && !isPdf ? `<div class="p-6 text-center text-slate-500 border border-dashed border-slate-200 rounded-xl">Pratinjau langsung tidak tersedia untuk format ini. Silakan klik tombol <strong>Unduh</strong> di atas.</div>` : ''}
      </div>
    `;
    window.AdmisiApp.openModal(kind === 'lpj' ? 'Lampiran Kuitansi / LPJ' : 'Lampiran Berkas Pengajuan', body);
  },

  openEditMasterModal(id) {
    const db = window.AdmisiStore.getDB();
    const r = db.master_rkkl.find((x) => x.id === id);
    if (!r) return;
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.keuangan.submitEditMaster(event, '${r.id}')" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kode Akun</label>
            <input name="kode_akun" value="${escapeHtml(r.kode_akun)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Sumber Dana</label>
            <input name="sumber_dana" value="${escapeHtml(r.sumber_dana || 'BLU')}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Akun Belanja</label>
          <input name="nama_akun" value="${escapeHtml(r.nama_akun)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Program / Output</label>
          <input name="program_output" value="${escapeHtml(r.program_output)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Pagu Awal (Rp)</label>
            <input name="pagu_awal" type="number" min="0" value="${Number(r.pagu_awal) || 0}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tahun Anggaran</label>
            <input name="tahun_anggaran" type="number" value="${Number(r.tahun_anggaran) || 2027}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`Edit Akun RKKL ${r.kode_akun}`, body);
  },

  submitEditMaster(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.updateMasterRkkl(id, Object.fromEntries(fd.entries()));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Akun RKKL berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  deleteMaster(id) {
    if (!confirm('Hapus akun RKKL ini?')) return;
    const res = window.AdmisiStore.deleteMasterRkkl(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Akun RKKL dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  openRkklDetail(id) {
    const db = window.AdmisiStore.getDB();
    const rkkl = db.master_rkkl.find((r) => r.id === id);
    if (!rkkl) return;
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const canEdit = roleCfg.canManageMasterRKKL;
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const items = rkkl.detail_komponen || [];

    const rowTemplate = (c = { item: '', volume: '', harga_satuan: 0, jumlah: 0 }) => `
      <tr class="rkkl-comp-row border-b border-slate-100">
        <td class="py-1.5 pr-2">
          <input type="text" data-field="item" value="${escapeHtml(c.item)}" ${canEdit ? '' : 'readonly'} placeholder="Nama komponen..." class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </td>
        <td class="py-1.5 pr-2 w-24">
          <input type="text" data-field="volume" value="${escapeHtml(c.volume)}" ${canEdit ? '' : 'readonly'} placeholder="1 THN" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </td>
        <td class="py-1.5 pr-2 w-32">
          <input type="number" min="0" data-field="harga_satuan" value="${Number(c.harga_satuan) || 0}" ${canEdit ? '' : 'readonly'} class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-right focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </td>
        <td class="py-1.5 pr-2 w-32">
          <input type="number" min="0" data-field="jumlah" value="${Number(c.jumlah) || 0}" ${canEdit ? '' : 'readonly'} oninput="AdmisiModules.keuangan.recalcComponentTotal()" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-right font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </td>
        ${canEdit ? `
          <td class="py-1.5 text-center w-8">
            <button type="button" onclick="this.closest('tr').remove(); AdmisiModules.keuangan.recalcComponentTotal();" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer" title="Hapus Baris">
              <i class="fa-solid fa-xmark text-xs"></i>
            </button>
          </td>
        ` : ''}
      </tr>
    `;

    const body = `
      <div class="space-y-3">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div class="font-bold text-indigo-700">${escapeHtml(rkkl.kode_akun)} &mdash; ${escapeHtml(rkkl.nama_akun)}</div>
            <div class="text-slate-500 mt-0.5">${escapeHtml(rkkl.program_output)}</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[11px] text-slate-400">Total Komponen</div>
            <div id="rkkl-comp-total" class="text-sm font-extrabold text-emerald-600">${formatRupiah(rkkl.pagu_awal)}</div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                <th class="pb-2 pr-2">Rincian Item</th>
                <th class="pb-2 pr-2">Volume</th>
                <th class="pb-2 pr-2 text-right">Harga Satuan</th>
                <th class="pb-2 pr-2 text-right">Jumlah Biaya</th>
                ${canEdit ? '<th class="pb-2"></th>' : ''}
              </tr>
            </thead>
            <tbody id="rkkl-comp-tbody">
              ${items.length > 0 ? items.map((c) => rowTemplate(c)).join('') : (canEdit ? rowTemplate() : '<tr><td colspan="4" class="py-4 text-center text-slate-400">Belum ada komponen.</td></tr>')}
            </tbody>
          </table>
        </div>

        ${canEdit ? `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div class="flex items-center gap-3">
              <button type="button" onclick="AdmisiModules.keuangan.addComponentRow()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-plus mr-1"></i>Tambah Baris
              </button>
              <label class="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input id="rkkl-sync-pagu" type="checkbox" checked class="rounded border-slate-300 text-indigo-600" />
                <span>Sinkronkan Pagu Akun</span>
              </label>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">Tutup</button>
              <button type="button" onclick="AdmisiModules.keuangan.saveComponents('${rkkl.id}')" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Komponen</button>
            </div>
          </div>
        ` : `
          <div class="flex justify-end pt-2">
            <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">Tutup</button>
          </div>
        `}
      </div>
    `;
    window.AdmisiApp.openModal(`Komponen RKKL ${rkkl.kode_akun}`, body);
    this.recalcComponentTotal();
  },

  addComponentRow() {
    const tbody = document.getElementById('rkkl-comp-tbody');
    if (!tbody) return;
    const tr = document.createElement('tr');
    tr.className = 'rkkl-comp-row border-b border-slate-100';
    tr.innerHTML = `
      <td class="py-1.5 pr-2"><input type="text" data-field="item" placeholder="Nama komponen..." class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" /></td>
      <td class="py-1.5 pr-2 w-24"><input type="text" data-field="volume" placeholder="1 UNIT" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" /></td>
      <td class="py-1.5 pr-2 w-32"><input type="number" min="0" data-field="harga_satuan" value="0" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-right focus:outline-none focus:ring-2 focus:ring-indigo-500" /></td>
      <td class="py-1.5 pr-2 w-32"><input type="number" min="0" data-field="jumlah" value="0" oninput="AdmisiModules.keuangan.recalcComponentTotal()" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-right font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500" /></td>
      <td class="py-1.5 text-center w-8"><button type="button" onclick="this.closest('tr').remove(); AdmisiModules.keuangan.recalcComponentTotal();" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"><i class="fa-solid fa-xmark text-xs"></i></button></td>
    `;
    tbody.appendChild(tr);
  },

  recalcComponentTotal() {
    const rows = document.querySelectorAll('#rkkl-comp-tbody .rkkl-comp-row');
    let total = 0;
    rows.forEach((tr) => {
      const val = Number(tr.querySelector('[data-field="jumlah"]')?.value) || 0;
      total += val;
    });
    const el = document.getElementById('rkkl-comp-total');
    if (el) el.textContent = window.AdmisiUtils.formatRupiah(total);
  },

  saveComponents(id) {
    const rows = document.querySelectorAll('#rkkl-comp-tbody .rkkl-comp-row');
    const components = [];
    rows.forEach((tr) => {
      components.push({
        item: tr.querySelector('[data-field="item"]')?.value || '',
        volume: tr.querySelector('[data-field="volume"]')?.value || '',
        harga_satuan: tr.querySelector('[data-field="harga_satuan"]')?.value || 0,
        jumlah: tr.querySelector('[data-field="jumlah"]')?.value || 0
      });
    });
    const syncPagu = document.getElementById('rkkl-sync-pagu')?.checked ?? true;
    const res = window.AdmisiStore.saveRkklComponents(id, components, syncPagu);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Komponen RKKL berhasil disimpan.', 'success');
    window.AdmisiApp.refreshAll();
  },

  exportLRA() {
    const db = window.AdmisiStore.getDB();
    const list = this.filterByDate(db.kegiatan_rab);
    const headers = ['Kode Akun', 'Nama Kegiatan', 'PIC', 'Tanggal', 'Status Approval', 'Tracking Berkas', 'Catatan Tracking', 'Nominal RAB', 'Realisasi LPJ', 'Varians', 'No Kuitansi LPJ'];
    const rows = list.map((k) => {
      const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
      const real = Number(k.nominal_realisasi) || 0;
      return [
        rkkl ? rkkl.kode_akun : '-',
        k.nama_kegiatan,
        k.pic,
        k.tanggal_pelaksanaan,
        k.status_approval,
        this.getTrackingDisplay(k).label,
        k.catatan_tracking || '-',
        Number(k.nominal_rab) || 0,
        real,
        (Number(k.nominal_rab) || 0) - real,
        k.nomor_kuitansi_lpj || '-'
      ];
    });
    window.AdmisiUtils.exportCSV('Laporan_Realisasi_Anggaran_RKKL.csv', headers, rows);
    window.AdmisiApp.toast('File Laporan_Realisasi_Anggaran_RKKL.csv berhasil diunduh.', 'success');
  },

  async exportLRAExcel() {
    const db = window.AdmisiStore.getDB();
    const list = this.filterByDate(db.kegiatan_rab);
    const headers = ['No', 'Kode Akun', 'Nama Kegiatan', 'PIC', 'Tanggal', 'Status Approval', 'Tracking Berkas', 'Catatan Tracking', 'Nominal RAB', 'Realisasi LPJ', 'Varians', 'No Kuitansi LPJ'];
    let totRab = 0;
    let totReal = 0;
    const rows = list.map((k, i) => {
      const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
      const rab = Number(k.nominal_rab) || 0;
      const real = Number(k.nominal_realisasi) || 0;
      totRab += rab;
      totReal += real;
      return [
        i + 1,
        rkkl ? rkkl.kode_akun : '-',
        k.nama_kegiatan,
        k.pic,
        k.tanggal_pelaksanaan,
        k.status_approval,
        this.getTrackingDisplay(k).label,
        k.catatan_tracking || '-',
        rab,
        real,
        rab - real,
        k.nomor_kuitansi_lpj || '-'
      ];
    });
    const totalRow = ['JUMLAH', '', '', '', '', '', '', '', totRab, totReal, totRab - totReal, ''];
    await window.AdmisiUtils.exportStyledExcel({
      filename: 'Laporan_Realisasi_Anggaran_RKKL.xlsx',
      sheetName: 'Laporan RKKL & RAB',
      title: 'LAPORAN REALISASI ANGGARAN (RKKL) & TRACKING PENGAJUAN BERKAS',
      headers,
      rows,
      totalRow,
      numericCols: [8, 9, 10],
      colWidths: [5, 11, 32, 16, 12, 20, 22, 24, 15, 15, 15, 18]
    });
    window.AdmisiApp.toast('File Laporan_Realisasi_Anggaran_RKKL.xlsx (berborder rapi) berhasil diunduh.', 'success');
  },

  printLpjDetail(id) {
    const db = window.AdmisiStore.getDB();
    const k = (db.kegiatan_rab || []).find((x) => x.id === id);
    if (!k) return;
    const { escapeHtml, formatRupiah, formatDateID } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const rkkl = (db.master_rkkl || []).find((r) => r.id === k.rkkl_id);
    const rab = Number(k.nominal_rab) || 0;
    const real = Number(k.nominal_realisasi) || 0;
    const varians = rab - real;
    const items = Array.isArray(k.rincian_rab) && k.rincian_rab.length
      ? k.rincian_rab
      : [{ uraian: k.nama_kegiatan, qty: 1, satuan: 'Paket', harga: rab, realisasi: real }];
    const rowsHtml = items.map((it, idx) => {
      const qty = Number(it.qty || it.volume || 1);
      const harga = Number(it.harga || it.harga_satuan || 0);
      const subRab = Number(it.jumlah || (qty * harga)) || rab;
      const subReal = it.realisasi !== undefined ? Number(it.realisasi) : Math.round((subRab / (rab || 1)) * real);
      return `<tr>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${idx + 1}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(it.uraian || it.nama_item || '-')}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${qty} ${escapeHtml(it.satuan || '')}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:right;">${formatRupiah(subRab)}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:right;">${formatRupiah(subReal)}</td>
      </tr>`;
    }).join('');
    const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Rincian LPJ - ${escapeHtml(k.nama_kegiatan)}</title>
      <style>@page{margin:0;} body{font-family:Arial,sans-serif;font-size:12px;color:#0f172a;margin:0;padding:14mm 16mm;} table{width:100%;border-collapse:collapse;} @media print{.no-print{display:none;}}</style>
      </head><body>
      <div style="text-align:center;border-bottom:3px double #0f172a;padding-bottom:10px;margin-bottom:16px;">
        <div style="font-size:13px;font-weight:700;text-transform:uppercase;">Kementerian Agama Republik Indonesia</div>
        <div style="font-size:15px;font-weight:800;">UIN SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:12px;font-weight:700;">PUSAT ADMISI DAN PROMOSI</div>
      </div>
      <h3 style="text-align:center;margin:0 0 14px;text-transform:uppercase;">Rincian Realisasi &amp; Pertanggungjawaban (LPJ) Kegiatan</h3>
      <table style="margin-bottom:14px;font-size:12px;">
        <tr><td style="width:170px;padding:3px 0;">Nomor Pengajuan</td><td>: ${escapeHtml(k.nomor_pengajuan || '-')}</td></tr>
        <tr><td style="padding:3px 0;">Nama Kegiatan</td><td>: <b>${escapeHtml(k.nama_kegiatan || '-')}</b></td></tr>
        <tr><td style="padding:3px 0;">Akun RKKL</td><td>: ${rkkl ? `${escapeHtml(rkkl.kode_akun)} - ${escapeHtml(rkkl.nama_akun)}` : '-'}</td></tr>
        <tr><td style="padding:3px 0;">Tanggal Pelaksanaan</td><td>: ${formatDateID(k.tanggal_pelaksanaan)}</td></tr>
        <tr><td style="padding:3px 0;">PIC / Pelaksana</td><td>: ${escapeHtml(k.pic || '-')}</td></tr>
        <tr><td style="padding:3px 0;">No. Kuitansi / Berkas LPJ</td><td>: ${escapeHtml(k.nomor_kuitansi_lpj || '-')} ${k.berkas_lpj_nama ? `(${escapeHtml(k.berkas_lpj_nama)})` : ''}</td></tr>
      </table>
      <table>
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:7px 8px;border:1px solid #cbd5e1;width:36px;">No</th>
            <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:left;">Uraian Belanja / Item</th>
            <th style="padding:7px 8px;border:1px solid #cbd5e1;width:90px;">Volume</th>
            <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:right;width:130px;">Anggaran (RAB)</th>
            <th style="padding:7px 8px;border:1px solid #cbd5e1;text-align:right;width:130px;">Realisasi (LPJ)</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot>
          <tr style="font-weight:700;background:#f8fafc;">
            <td colspan="3" style="padding:7px 8px;border:1px solid #cbd5e1;text-align:right;">TOTAL</td>
            <td style="padding:7px 8px;border:1px solid #cbd5e1;text-align:right;">${formatRupiah(rab)}</td>
            <td style="padding:7px 8px;border:1px solid #cbd5e1;text-align:right;">${formatRupiah(real)}</td>
          </tr>
          <tr style="font-weight:700;">
            <td colspan="4" style="padding:7px 8px;border:1px solid #cbd5e1;text-align:right;">Sisa / Varians Anggaran</td>
            <td style="padding:7px 8px;border:1px solid #cbd5e1;text-align:right;">${formatRupiah(varians)}</td>
          </tr>
        </tfoot>
      </table>
      ${sigHtml}
      <div class="no-print" style="margin-top:20px;text-align:center;">
        <button onclick="window.print()" style="padding:8px 18px;background:#059669;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Cetak Dokumen LPJ</button>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=700');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 300);
    }
  }
};
