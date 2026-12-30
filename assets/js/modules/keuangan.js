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
  rpdFilterView: 'Semua', // 'Semua' | 'Tahunan' | 'Bulanan' | 'Kegiatan'
  rpdFilterYear: '2027',
  rpdFilterMonth: 'Januari',
  rkklRevisiYear: '2026',
  masterYearFilter: 'Semua',
  rkklCompareYearFilter: 'Semua',
  dashboardYearFilter: '2027',
  expandedMasterIds: {},

  toggleMasterExpand(id) {
    this.expandedMasterIds[id] = !this.expandedMasterIds[id];
    this.render();
  },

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
      { id: 'lra', label: 'Laporan Realisasi (LRA)', icon: 'fa-chart-line' },
      { id: 'rpd', label: 'RPD & Kegiatan', icon: 'fa-calendar-check' },
      { id: 'rkkl_revisi', label: 'RKKL Awal vs Revisi', icon: 'fa-code-compare' }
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
          ${this.activeTab === 'rpd' ? this.renderRpdTab() : ''}
          ${this.activeTab === 'rkkl_revisi' ? this.renderRkklRevisiTab() : ''}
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
    const yr = this.dashboardYearFilter || '2027';
    const fin = window.AdmisiStore.getTotalKeuanganSummary(yr);
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const availYears = Array.from(new Set(['2026', '2027', '2028', ...(db.master_rkkl || []).map((r) => String(r.tahun_anggaran || '2027'))])).sort();

    // Sumber dana breakdown from master_rkkl filtered by year
    const paguRM = db.master_rkkl
      .filter((r) => (yr === 'Semua' || String(r.tahun_anggaran || '2027') === yr) && (r.sumber_dana || '').toUpperCase() !== 'BLU')
      .reduce((s, r) => s + (Number(r.pagu_awal) || 0), 0);
    const paguBLU = db.master_rkkl
      .filter((r) => (yr === 'Semua' || String(r.tahun_anggaran || '2027') === yr) && (r.sumber_dana || '').toUpperCase() === 'BLU')
      .reduce((s, r) => s + (Number(r.pagu_awal) || 0), 0);

    // Kegiatan breakdowns filtered by year
    const allKeg = db.kegiatan_rab.filter((k) => {
      if (yr === 'Semua') return true;
      const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
      const kYear = rkkl ? String(rkkl.tahun_anggaran || '2027') : String((k.tanggal_pelaksanaan || '').slice(0, 4) || '2027');
      return kYear === yr;
    });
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
        <!-- 1. RINGKASAN ANGGARAN -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="bg-gradient-to-r from-sky-50/80 via-indigo-50/50 to-white px-5 py-4 border-b border-slate-100">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Ringkasan Anggaran ${yr === 'Semua' ? 'Semua Tahun' : escapeHtml(yr)}</div>
              <select onchange="AdmisiModules.keuangan.dashboardYearFilter=this.value; AdmisiModules.keuangan.render();" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700">
                ${availYears.map((y) => `<option value="${escapeHtml(y)}" ${yr === y ? 'selected' : ''}>TA ${escapeHtml(y)}</option>`).join('')}
                <option value="Semua" ${yr === 'Semua' ? 'selected' : ''}>Semua Tahun</option>
              </select>
            </div>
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
    if (typeof window.AdmisiStore.ensureRkkl2026Master === 'function') {
      window.AdmisiStore.ensureRkkl2026Master();
    }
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
                  <select name="tahun_anggaran" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    ${['2026', '2027', '2028', '2029', '2030'].map((y) => `<option value="${y}" ${y === '2027' ? 'selected' : ''}>${y}</option>`).join('')}
                  </select>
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
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 class="text-sm font-bold text-slate-900">Daftar Pagu &amp; Sisa Anggaran RKKL Real-Time</h3>
            <select onchange="AdmisiModules.keuangan.masterYearFilter=this.value; AdmisiModules.keuangan.render();" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50">
              <option value="Semua" ${this.masterYearFilter === 'Semua' ? 'selected' : ''}>Semua Tahun</option>
              ${Array.from(new Set(['2026', '2027', '2028', '2029', ...(db.master_rkkl || []).map((x) => String(x.tahun_anggaran || '2027'))])).sort().map((y) => `<option value="${escapeHtml(y)}" ${this.masterYearFilter === y ? 'selected' : ''}>TA ${escapeHtml(y)}</option>`).join('')}
            </select>
          </div>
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
                ${(db.master_rkkl || []).filter((r) => this.masterYearFilter === 'Semua' || String(r.tahun_anggaran || '2027') === this.masterYearFilter).map((r) => {
                  const m = window.AdmisiStore.getRkklMetrics(r.id);
                  const comps = Array.isArray(r.detail_komponen) ? r.detail_komponen : [];
                  const compCount = comps.length;
                  const isOpen = !!this.expandedMasterIds[r.id];
                  return `
                    <tr class="transition ${isOpen ? 'bg-lime-50/80' : 'hover:bg-slate-50/70'}">
                      <td class="py-3 pr-3">
                        <div class="flex items-center gap-2">
                          <button type="button" onclick="AdmisiModules.keuangan.toggleMasterExpand('${r.id}')" class="w-5 h-5 rounded hover:bg-slate-200/70 inline-flex items-center justify-center text-slate-600 cursor-pointer print:hidden" title="Lihat Rincian Item">
                            <i class="fa-solid ${isOpen ? 'fa-chevron-down text-emerald-700' : 'fa-chevron-right'} text-[10px]"></i>
                          </button>
                          <span class="font-bold text-emerald-700">${escapeHtml(r.kode_akun)}</span>
                          ${r.sumber_dana ? `<span class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-bold">${escapeHtml(r.sumber_dana)}</span>` : ''}
                          <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">${escapeHtml(String(r.tahun_anggaran || '2027'))}</span>
                        </div>
                        <div class="font-semibold text-slate-800 pl-7">${escapeHtml(r.nama_akun)}</div>
                        <div class="text-[11px] text-slate-400 pl-7">${escapeHtml(r.program_output)}</div>
                        <div class="pl-7 mt-1 flex items-center gap-3 print:hidden">
                          <button type="button" onclick="AdmisiModules.keuangan.toggleMasterExpand('${r.id}')" class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer">
                            <i class="fa-solid ${isOpen ? 'fa-caret-down' : 'fa-caret-right'} text-[10px]"></i>
                            <span>${compCount} Rincian Item</span>
                          </button>
                          <button type="button" onclick="AdmisiModules.keuangan.openRkklDetail('${r.id}')" class="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer">
                            <i class="fa-solid fa-pen text-[9px]"></i>
                            <span>Kelola</span>
                          </button>
                        </div>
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
                    ${isOpen ? (comps.length === 0 ? `
                      <tr class="bg-slate-50/70">
                        <td colspan="6" class="py-3 pl-10 text-xs text-slate-400">Belum ada rincian item. Klik <strong>Kelola</strong> untuk menambah.</td>
                      </tr>
                    ` : comps.map((c, idx) => `
                      <tr class="${idx % 2 === 1 ? 'bg-slate-100/70' : 'bg-white'} text-xs border-b border-slate-100">
                        <td class="py-2 pr-3 pl-8" colspan="4">
                          <span class="font-bold text-slate-700 mr-2">${idx + 1}.</span>
                          <span class="text-slate-700">${escapeHtml(c.item || '-')}</span>
                          ${c.volume ? `<span class="ml-1.5 px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-bold">${escapeHtml(c.volume)}</span>` : ''}
                        </td>
                        <td class="py-2 pr-3 text-right font-bold text-slate-900 whitespace-nowrap">${formatRupiah(Number(c.jumlah) || 0)}</td>
                        <td class="py-2 text-right text-slate-400 text-[10px] print:hidden">&bull;</td>
                      </tr>
                    `).join('')) : ''}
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
          <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Pengajuan / TOR / RAB (PDF/Gambar, maks 10 MB)</label>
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
                <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Berkas Kuitansi / LPJ (PDF/Gambar, maks 10 MB)</label>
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
          <label class="block text-xs font-semibold text-slate-700 mb-1">Ganti / Upload Berkas Pengajuan (Opsional, maks 10 MB)</label>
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

  switchRkklDetailYear(kodeAkun, targetYear) {
    const db = window.AdmisiStore.getDB();
    const match = (db.master_rkkl || []).find((r) => r.kode_akun === kodeAkun && String(r.tahun_anggaran || '2027') === String(targetYear));
    if (match) {
      this.openRkklDetail(match.id);
      return;
    }
    const base = (db.master_rkkl || []).find((r) => r.kode_akun === kodeAkun);
    if (!confirm(`Akun ${kodeAkun} untuk TA ${targetYear} belum ada di Master RKKL. Buat sekarang?`)) return;
    const res = window.AdmisiStore.addMasterRkkl({
      kode_akun: kodeAkun,
      nama_akun: base ? base.nama_akun : 'Belanja Operasional',
      program_output: base ? base.program_output : '2132.BGC.001 (KD)',
      sumber_dana: base ? base.sumber_dana : 'BLU',
      pagu_awal: 0,
      tahun_anggaran: Number(targetYear)
    });
    if (res && res.data && res.data.id) {
      window.AdmisiApp.toast(`Pos RKKL ${kodeAkun} TA ${targetYear} dibuat.`, 'success');
      this.openRkklDetail(res.data.id);
    }
  },

  openRkklDetail(id) {
    const db = window.AdmisiStore.getDB();
    const rkkl = db.master_rkkl.find((r) => r.id === id);
    if (!rkkl) return;
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const canEdit = roleCfg.canManageMasterRKKL;
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const items = rkkl.detail_komponen || [];
    const siblingYears = (db.master_rkkl || []).filter((r) => r.kode_akun === rkkl.kode_akun);
    const yearOptions = Array.from(new Set(['2026', '2027', '2028', '2029', ...siblingYears.map((s) => String(s.tahun_anggaran || '2027'))])).sort();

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
          <div class="flex items-center gap-3 shrink-0">
            <div>
              <label class="block text-[10px] font-bold uppercase text-slate-400">Tahun Komponen</label>
              <select onchange="AdmisiModules.keuangan.switchRkklDetailYear('${escapeHtml(rkkl.kode_akun)}', this.value)" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-800">
                ${yearOptions.map((y) => `<option value="${escapeHtml(y)}" ${String(rkkl.tahun_anggaran || '2027') === y ? 'selected' : ''}>TA ${escapeHtml(y)}</option>`).join('')}
              </select>
            </div>
            <div class="text-right">
              <div class="text-[11px] text-slate-400">Total Komponen</div>
              <div id="rkkl-comp-total" class="text-sm font-extrabold text-emerald-600">${formatRupiah(rkkl.pagu_awal)}</div>
            </div>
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
  },

  RPD_MONTHS: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],

  getRpd2026SeedAccounts() {
    return [
      { id: 'rpd_acc_2026_525112', tahun: '2026', kode: 'KD', akun: '525112', uraian: 'Belanja Barang', pagu: 95114000, blokir: 1548000, realisasi_sd: 6250000, months: { Januari: 0, Februari: 6250000, Maret: 0, April: 7275000, Mei: 0, Juni: 5250000, Juli: 6000000, Agustus: 9250000, September: 3000000, Oktober: 4500000, November: 8122500, Desember: 5327000 } },
      { id: 'rpd_acc_2026_525113', tahun: '2026', kode: 'KD', akun: '525113', uraian: 'Belanja Jasa', pagu: 55600000, blokir: 0, realisasi_sd: 0, months: { Januari: 0, Februari: 0, Maret: 0, April: 0, Mei: 0, Juni: 0, Juli: 3500000, Agustus: 5400000, September: 3500000, Oktober: 10800000, November: 0, Desember: 0 } },
      { id: 'rpd_acc_2026_525115', tahun: '2026', kode: 'KD', akun: '525115', uraian: 'Belanja Perjalanan', pagu: 91200000, blokir: 7600000, realisasi_sd: 52866160, months: { Januari: 0, Februari: 8957500, Maret: 12820688, April: 0, Mei: 9632836, Juni: 14140000, Juli: 0, Agustus: 5118000, September: 0, Oktober: 8350000, November: 9940000, Desember: 0 } },
      { id: 'rpd_acc_2026_525119', tahun: '2026', kode: 'KD', akun: '525119', uraian: 'Belanja Penyediaan Barang dan Jasa BLU Lainnya', pagu: 84750000, blokir: 0, realisasi_sd: 3485000, months: { Januari: 0, Februari: 3485000, Maret: 0, April: 0, Mei: 0, Juni: 0, Juli: 7500000, Agustus: 7500000, September: 15000000, Oktober: 0, November: 0, Desember: 0 } },
      { id: 'rpd_acc_2026_525171', tahun: '2026', kode: 'KD', akun: '525171', uraian: 'Belanja Imbalan Kerja untuk Pegawai BLU - Nonremunerasi BLU', pagu: 73336000, blokir: 20852000, realisasi_sd: 0, months: { Januari: 0, Februari: 0, Maret: 0, April: 0, Mei: 8920000, Juni: 4112000, Juli: 4112000, Agustus: 4112000, September: 4112000, Oktober: 4112000, November: 4112000, Desember: 6442000 } }
    ];
  },

  getDefaultRpdData() {
    const emptyMonths = () => ({ Januari: 0, Februari: 0, Maret: 0, April: 0, Mei: 0, Juni: 0, Juli: 0, Agustus: 0, September: 0, Oktober: 0, November: 0, Desember: 0 });
    return {
      version: '2027_clean',
      accounts: [
        ...this.getRpd2026SeedAccounts(),
        { id: 'rpd_acc_525112', tahun: '2027', kode: 'KD', akun: '525112', uraian: 'Belanja Barang', pagu: 0, blokir: 0, realisasi_sd: 0, months: emptyMonths() },
        { id: 'rpd_acc_525113', tahun: '2027', kode: 'KD', akun: '525113', uraian: 'Belanja Jasa', pagu: 0, blokir: 0, realisasi_sd: 0, months: emptyMonths() },
        { id: 'rpd_acc_525115', tahun: '2027', kode: 'KD', akun: '525115', uraian: 'Belanja Perjalanan', pagu: 0, blokir: 0, realisasi_sd: 0, months: emptyMonths() },
        { id: 'rpd_acc_525119', tahun: '2027', kode: 'KD', akun: '525119', uraian: 'Belanja Penyediaan Barang dan Jasa BLU Lainnya', pagu: 0, blokir: 0, realisasi_sd: 0, months: emptyMonths() },
        { id: 'rpd_acc_525171', tahun: '2027', kode: 'KD', akun: '525171', uraian: 'Belanja Imbalan Kerja untuk Pegawai BLU - Nonremunerasi BLU', pagu: 0, blokir: 0, realisasi_sd: 0, months: emptyMonths() }
      ],
      kegiatan: []
    };
  },

  getRpdState() {
    let data = window.AdmisiStore.getRpdData();
    if (!data || !Array.isArray(data.accounts) || data.version !== '2027_clean') {
      data = this.getDefaultRpdData();
      window.AdmisiStore.saveRpdData(data);
    } else if (!data.accounts.some((a) => String(a.tahun) === '2026')) {
      data.accounts = [...this.getRpd2026SeedAccounts(), ...data.accounts];
      window.AdmisiStore.saveRpdData(data);
    }
    return data;
  },

  saveRpdState(data) {
    window.AdmisiStore.saveRpdData(data);
  },

  getRpdAccountMetrics(acc) {
    const months = acc.months || {};
    const jumlahTahunan = this.RPD_MONTHS.reduce((s, m) => s + (Number(months[m]) || 0), 0);
    const pagu = Number(acc.pagu) || 0;
    const blokir = Number(acc.blokir) || 0;
    const sisaTahunan = pagu - blokir - jumlahTahunan;
    const pct = pagu > 0 ? Math.round((jumlahTahunan / pagu) * 1000) / 10 : 0;
    const realisasiSd = Number(acc.realisasi_sd) || 0;
    const rpdBulan = Number(months[this.rpdFilterMonth]) || 0;
    const sisaBulanan = pagu - blokir - realisasiSd;
    return { jumlahTahunan, pagu, blokir, sisaTahunan, pct, realisasiSd, rpdBulan, sisaBulanan };
  },

  renderRpdTab() {
    const state = this.getRpdState();
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const fmtNum = (n) => (Number(n) || 0).toLocaleString('id-ID');
    const yearFilter = this.rpdFilterYear;
    const monthFilter = this.rpdFilterMonth;
    const viewFilter = this.rpdFilterView;

    const accounts = (state.accounts || []).filter((a) => yearFilter === 'Semua' || String(a.tahun || '2026') === yearFilter);
    const kegiatan = (state.kegiatan || []).filter((k) => {
      const matchYear = yearFilter === 'Semua' || String(k.tahun || '2026') === yearFilter;
      const matchMonth = monthFilter === 'Semua' || k.bulan === monthFilter;
      return matchYear && matchMonth;
    });

    // Totals
    const totPagu = accounts.reduce((s, a) => s + (Number(a.pagu) || 0), 0);
    const totBlokir = accounts.reduce((s, a) => s + (Number(a.blokir) || 0), 0);
    const totMonths = {};
    this.RPD_MONTHS.forEach((m) => {
      totMonths[m] = accounts.reduce((s, a) => s + (Number((a.months || {})[m]) || 0), 0);
    });
    const totJumlah = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).jumlahTahunan, 0);
    const totSisaTahunan = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).sisaTahunan, 0);
    const totRealSd = accounts.reduce((s, a) => s + (Number(a.realisasi_sd) || 0), 0);
    const totRpdBulan = monthFilter === 'Semua'
      ? totJumlah
      : accounts.reduce((s, a) => s + (Number((a.months || {})[monthFilter]) || 0), 0);
    const totSisaBulanan = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).sisaBulanan, 0);
    const totKegPagu = kegiatan.reduce((s, k) => s + (Number(k.pagu) || 0), 0);

    const showTahunan = viewFilter === 'Semua' || viewFilter === 'Tahunan';
    const showBulanan = viewFilter === 'Semua' || viewFilter === 'Bulanan';
    const showKegiatan = viewFilter === 'Semua' || viewFilter === 'Kegiatan';

    return `
      <div class="space-y-5">
        <!-- Toolbar Filter & Aksi -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <select onchange="AdmisiModules.keuangan.rpdFilterView=this.value; AdmisiModules.keuangan.render();" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50">
              <option value="Semua" ${viewFilter === 'Semua' ? 'selected' : ''}>Tampilkan: Semuanya (3 Sheet)</option>
              <option value="Tahunan" ${viewFilter === 'Tahunan' ? 'selected' : ''}>Form RPD Tahunan</option>
              <option value="Bulanan" ${viewFilter === 'Bulanan' ? 'selected' : ''}>Form RPD Bulanan</option>
              <option value="Kegiatan" ${viewFilter === 'Kegiatan' ? 'selected' : ''}>Form Kegiatan</option>
            </select>
            <select onchange="AdmisiModules.keuangan.rpdFilterYear=this.value; AdmisiModules.keuangan.render();" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
              <option value="2026" ${yearFilter === '2026' ? 'selected' : ''}>TA 2026</option>
              <option value="2027" ${yearFilter === '2027' ? 'selected' : ''}>TA 2027</option>
              <option value="2028" ${yearFilter === '2028' ? 'selected' : ''}>TA 2028</option>
              <option value="Semua" ${yearFilter === 'Semua' ? 'selected' : ''}>Semua Tahun</option>
            </select>
            <select onchange="AdmisiModules.keuangan.rpdFilterMonth=this.value; AdmisiModules.keuangan.render();" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
              <option value="Semua" ${monthFilter === 'Semua' ? 'selected' : ''}>Semua Bulan</option>
              ${this.RPD_MONTHS.map((m) => `<option value="${m}" ${monthFilter === m ? 'selected' : ''}>Bulan ${m}</option>`).join('')}
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.keuangan.syncRpdFromMasterRkkl()" class="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer" title="Tarik semua akun &amp; pagu dari Master RKKL">
              <i class="fa-solid fa-arrows-rotate mr-1"></i>Ambil dari Master RKKL
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.openRpdAccountModal()" class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-plus mr-1"></i>Akun RPD
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.openRpdKegiatanModal()" class="px-3 py-2 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-calendar-plus mr-1"></i>Input Kegiatan
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.exportRpdExcel()" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel (3 Sheet)
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.printRpdReport()" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak KOP Resmi
            </button>
          </div>
        </div>

        <!-- Ringkasan Pagu RPD -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Pagu RPD</div>
            <div class="text-lg font-extrabold text-slate-900 mt-1">${formatRupiah(totPagu)}</div>
            <div class="text-[11px] text-amber-600 mt-0.5">Blokir: ${formatRupiah(totBlokir)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">RPD Tahunan (Jan–Des)</div>
            <div class="text-lg font-extrabold text-indigo-700 mt-1">${formatRupiah(totJumlah)}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Sisa Pagu: ${formatRupiah(totSisaTahunan)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">RPD Bulan ${escapeHtml(monthFilter)}</div>
            <div class="text-lg font-extrabold text-emerald-700 mt-1">${formatRupiah(totRpdBulan)}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Realisasi s.d. ini: ${formatRupiah(totRealSd)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Pagu Kegiatan</div>
            <div class="text-lg font-extrabold text-slate-900 mt-1">${formatRupiah(totKegPagu)}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">${kegiatan.length} kegiatan (${escapeHtml(monthFilter)})</div>
          </div>
        </div>

        ${showTahunan ? `
        <!-- Sheet 1: Form RPD Tahunan -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-900">1. Form RPD Tahunan (Rencana Penarikan Dana &amp; Kas Bulanan)</h3>
              <p class="text-xs text-slate-500">Tahun Anggaran ${escapeHtml(yearFilter)} &bull; Otomatis mengurangi sisa pagu saat ada input/edit RPD atau Kegiatan.</p>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-200 font-bold text-slate-700 uppercase">
                  <th class="p-2">Kode</th>
                  <th class="p-2">Akun</th>
                  <th class="p-2 min-w-[180px]">Uraian</th>
                  <th class="p-2 text-right">Pagu</th>
                  <th class="p-2 text-right">Blokir</th>
                  ${this.RPD_MONTHS.map((m) => `<th class="p-2 text-right">${m.slice(0, 3)}</th>`).join('')}
                  <th class="p-2 text-right">Jumlah</th>
                  <th class="p-2 text-right">Sisa</th>
                  <th class="p-2 text-right">%</th>
                  <th class="p-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr class="bg-amber-50/90 font-extrabold text-slate-900">
                  <td class="p-2"></td>
                  <td class="p-2"></td>
                  <td class="p-2">PUSAT ADMISI DAN PROMOSI</td>
                  <td class="p-2 text-right">${fmtNum(totPagu)}</td>
                  <td class="p-2 text-right">${fmtNum(totBlokir)}</td>
                  ${this.RPD_MONTHS.map((m) => `<td class="p-2 text-right">${fmtNum(totMonths[m])}</td>`).join('')}
                  <td class="p-2 text-right">${fmtNum(totJumlah)}</td>
                  <td class="p-2 text-right">${fmtNum(totSisaTahunan)}</td>
                  <td class="p-2 text-right">${totPagu > 0 ? Math.round((totJumlah / totPagu) * 1000) / 10 : 0}%</td>
                  <td class="p-2"></td>
                </tr>
                ${accounts.length === 0 ? '<tr><td colspan="21" class="py-8 text-center text-slate-400">Belum ada data akun RPD pada tahun ini.</td></tr>' : accounts.map((a) => {
                  const m = this.getRpdAccountMetrics(a);
                  return `
                    <tr class="hover:bg-slate-50">
                      <td class="p-2 font-mono">${escapeHtml(a.kode || 'KD')}</td>
                      <td class="p-2 font-mono font-bold text-indigo-700">${escapeHtml(a.akun)}</td>
                      <td class="p-2 font-semibold text-slate-800">${escapeHtml(a.uraian)}</td>
                      <td class="p-2 text-right font-semibold">${fmtNum(m.pagu)}</td>
                      <td class="p-2 text-right text-amber-700">${fmtNum(m.blokir)}</td>
                      ${this.RPD_MONTHS.map((mon) => `<td class="p-2 text-right">${(Number((a.months || {})[mon]) || 0) > 0 ? fmtNum(a.months[mon]) : '-'}</td>`).join('')}
                      <td class="p-2 text-right font-bold text-indigo-700">${fmtNum(m.jumlahTahunan)}</td>
                      <td class="p-2 text-right font-bold ${m.sisaTahunan < 0 ? 'text-rose-600' : 'text-emerald-700'}">${fmtNum(m.sisaTahunan)}</td>
                      <td class="p-2 text-right">${m.pct}%</td>
                      <td class="p-2 text-right whitespace-nowrap">
                        <button type="button" onclick="AdmisiModules.keuangan.openRpdAccountModal('${a.id}')" class="px-1.5 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
                        <button type="button" onclick="AdmisiModules.keuangan.deleteRpdAccount('${a.id}')" class="px-1.5 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>` : ''}

        ${showBulanan ? `
        <!-- Sheet 2: Form RPD Bulanan -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div>
            <h3 class="text-sm font-bold text-slate-900">2. Form RPD Bulanan (Periode: ${escapeHtml(monthFilter)} ${escapeHtml(yearFilter)})</h3>
            <p class="text-xs text-slate-500">Kode Kegiatan: <span class="font-mono">25 . 423532 . 4 . DK . 2132 . BGC . 1 . 62 . KD</span></p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <th class="p-2">Kode</th>
                  <th class="p-2">Akun</th>
                  <th class="p-2">Uraian</th>
                  <th class="p-2 text-right">Pagu</th>
                  <th class="p-2 text-right">Blokir</th>
                  <th class="p-2 text-right">Realisasi s.d. Saat Ini</th>
                  <th class="p-2 text-right">RPD Bulan ${escapeHtml(monthFilter)}</th>
                  <th class="p-2 text-right">Sisa</th>
                  <th class="p-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr class="bg-amber-50/90 font-extrabold text-slate-900">
                  <td class="p-2 font-mono text-[10px]">25.423532.4.DK.2132.BGC.1.62.KD</td>
                  <td class="p-2"></td>
                  <td class="p-2">PUSAT ADMISI DAN PROMOSI</td>
                  <td class="p-2 text-right">${fmtNum(totPagu)}</td>
                  <td class="p-2 text-right">${fmtNum(totBlokir)}</td>
                  <td class="p-2 text-right">${fmtNum(totRealSd)}</td>
                  <td class="p-2 text-right text-indigo-700">${fmtNum(totRpdBulan)}</td>
                  <td class="p-2 text-right text-emerald-700">${fmtNum(totSisaBulanan)}</td>
                  <td class="p-2"></td>
                </tr>
                ${accounts.map((a) => {
                  const m = this.getRpdAccountMetrics(a);
                  const rpdBln = monthFilter === 'Semua' ? m.jumlahTahunan : (Number((a.months || {})[monthFilter]) || 0);
                  return `
                    <tr class="hover:bg-slate-50">
                      <td class="p-2 font-mono text-[10px]">25.423532.4.DK.2132.BGC.1.62.${escapeHtml(a.kode || 'KD')}</td>
                      <td class="p-2 font-mono font-bold text-indigo-700">${escapeHtml(a.akun)}</td>
                      <td class="p-2 font-semibold text-slate-800">${escapeHtml(a.uraian)}</td>
                      <td class="p-2 text-right">${fmtNum(m.pagu)}</td>
                      <td class="p-2 text-right">${fmtNum(m.blokir)}</td>
                      <td class="p-2 text-right">${fmtNum(m.realisasiSd)}</td>
                      <td class="p-2 text-right font-bold text-indigo-700">${rpdBln > 0 ? fmtNum(rpdBln) : '-'}</td>
                      <td class="p-2 text-right font-bold ${m.sisaBulanan < 0 ? 'text-rose-600' : 'text-emerald-700'}">${fmtNum(m.sisaBulanan)}</td>
                      <td class="p-2 text-right whitespace-nowrap">
                        <button type="button" onclick="AdmisiModules.keuangan.openRpdAccountModal('${a.id}')" class="px-1.5 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
                        <button type="button" onclick="AdmisiModules.keuangan.deleteRpdAccount('${a.id}')" class="px-1.5 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>` : ''}

        ${showKegiatan ? `
        <!-- Sheet 3: Form Kegiatan -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-900">3. Form Kegiatan (Jadwal Program Kegiatan — ${escapeHtml(monthFilter)} ${escapeHtml(yearFilter)})</h3>
              <p class="text-xs text-slate-500">Setiap input kegiatan yang ditautkan ke Akun &amp; Bulan otomatis memperbarui RPD dan mengurangi Sisa Pagu.</p>
            </div>
            <button type="button" onclick="AdmisiModules.keuangan.openRpdKegiatanModal()" class="px-3 py-1.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-plus mr-1"></i>Tambah Kegiatan
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <th class="p-2 w-10">No</th>
                  <th class="p-2">Uraian Kegiatan</th>
                  <th class="p-2">Akun / Bulan</th>
                  <th class="p-2 text-right">Pagu</th>
                  <th class="p-2">Tanggal Pelaksanaan</th>
                  <th class="p-2">PIC</th>
                  <th class="p-2">Tempat</th>
                  <th class="p-2">Ket</th>
                  <th class="p-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr class="bg-amber-50/90 font-extrabold text-slate-900">
                  <td class="p-2"></td>
                  <td class="p-2" colspan="2">PUSAT ADMISI DAN PROMOSI</td>
                  <td class="p-2 text-right">${fmtNum(totKegPagu)}</td>
                  <td class="p-2" colspan="5"></td>
                </tr>
                ${kegiatan.length === 0 ? '<tr><td colspan="9" class="py-8 text-center text-slate-400">Belum ada jadwal kegiatan pada periode ini.</td></tr>' : kegiatan.map((k, idx) => `
                  <tr class="hover:bg-slate-50">
                    <td class="p-2 font-bold">${idx + 1}</td>
                    <td class="p-2 font-semibold text-slate-800">${escapeHtml(k.uraian)}</td>
                    <td class="p-2 text-[11px]"><span class="font-mono font-bold text-indigo-700">${escapeHtml(k.akun || '-')}</span> &bull; ${escapeHtml(k.bulan || '-')}</td>
                    <td class="p-2 text-right font-bold text-slate-900">${fmtNum(k.pagu)}</td>
                    <td class="p-2">${escapeHtml(k.tanggal || '-')}</td>
                    <td class="p-2">${escapeHtml(k.pic || '-')}</td>
                    <td class="p-2">${escapeHtml(k.tempat || '-')}</td>
                    <td class="p-2 text-slate-500">${escapeHtml(k.ket || '-')}</td>
                    <td class="p-2 text-right whitespace-nowrap">
                      <button type="button" onclick="AdmisiModules.keuangan.openRpdKegiatanModal('${k.id}')" class="px-1.5 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
                      <button type="button" onclick="AdmisiModules.keuangan.deleteRpdKegiatan('${k.id}')" class="px-1.5 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>` : ''}
      </div>
    `;
  },

  getAllRkklCatalog() {
    const db = window.AdmisiStore.getDB();
    const map = new Map();
    (db.master_rkkl || []).forEach((r) => {
      const kode = String(r.kode_akun || '').trim();
      if (!kode) return;
      map.set(kode, {
        kode: 'KD',
        akun: kode,
        uraian: String(r.nama_akun || '').trim(),
        pagu: Number(r.pagu_awal) || 0,
        tahun: String(r.tahun_anggaran || '2027')
      });
    });
    const defaults = [
      { kode: 'KD', akun: '525112', uraian: 'Belanja Barang', pagu: 0, tahun: '2027' },
      { kode: 'KD', akun: '525113', uraian: 'Belanja Jasa', pagu: 0, tahun: '2027' },
      { kode: 'KD', akun: '525115', uraian: 'Belanja Perjalanan', pagu: 0, tahun: '2027' },
      { kode: 'KD', akun: '525119', uraian: 'Belanja Penyediaan Barang dan Jasa BLU Lainnya', pagu: 0, tahun: '2027' },
      { kode: 'KD', akun: '525171', uraian: 'Belanja Imbalan Kerja untuk Pegawai BLU - Nonremunerasi BLU', pagu: 0, tahun: '2027' }
    ];
    defaults.forEach((d) => {
      if (!map.has(d.akun)) map.set(d.akun, d);
    });
    return Array.from(map.values());
  },

  syncRpdFromMasterRkkl() {
    const db = window.AdmisiStore.getDB();
    const state = this.getRpdState();
    const targetYear = this.rpdFilterYear === 'Semua' ? '2027' : this.rpdFilterYear;
    const emptyMonths = () => ({ Januari: 0, Februari: 0, Maret: 0, April: 0, Mei: 0, Juni: 0, Juli: 0, Agustus: 0, September: 0, Oktober: 0, November: 0, Desember: 0 });
    let added = 0;
    let updated = 0;
    (db.master_rkkl || []).filter((r) => String(r.tahun_anggaran || '2027') === String(targetYear)).forEach((r) => {
      const akun = String(r.kode_akun || '').trim();
      if (!akun) return;
      const existing = (state.accounts || []).find((a) => a.akun === akun && String(a.tahun || '2027') === String(targetYear));
      if (existing) {
        if (!existing.pagu && Number(r.pagu_awal) > 0) {
          existing.pagu = Number(r.pagu_awal);
          updated++;
        }
        if (!existing.uraian && r.nama_akun) existing.uraian = r.nama_akun;
      } else {
        state.accounts.push({
          id: `rpd_acc_${akun}_${Date.now()}_${added}`,
          tahun: String(r.tahun_anggaran || targetYear),
          kode: 'KD',
          akun,
          uraian: String(r.nama_akun || '').trim(),
          pagu: Number(r.pagu_awal) || 0,
          blokir: 0,
          realisasi_sd: 0,
          months: emptyMonths()
        });
        added++;
      }
    });
    this.saveRpdState(state);
    window.AdmisiApp.toast(`Sinkronisasi RKKL selesai: ${added} akun baru, ${updated} pagu diperbarui.`, 'success');
    this.render();
  },

  onSelectRpdMasterRkkl(selectEl) {
    const opt = selectEl.options[selectEl.selectedIndex];
    if (!opt || !opt.value) return;
    const form = selectEl.closest('form');
    if (!form) return;
    form.querySelector('[name="akun"]').value = opt.value;
    form.querySelector('[name="uraian"]').value = opt.getAttribute('data-uraian') || '';
    const pagu = Number(opt.getAttribute('data-pagu') || 0);
    if (pagu > 0) form.querySelector('[name="pagu"]').value = pagu;
    const thn = opt.getAttribute('data-tahun');
    if (thn) form.querySelector('[name="tahun"]').value = thn;
  },

  openRpdAccountModal(id = null) {
    const state = this.getRpdState();
    const acc = id ? (state.accounts || []).find((a) => a.id === id) : null;
    const { escapeHtml, formatRupiah } = window.AdmisiUtils;
    const months = acc?.months || {};
    const catalog = this.getAllRkklCatalog();
    window.AdmisiApp.openModal(
      acc ? `Edit Akun RPD: ${acc.akun}` : 'Tambah Akun RPD Baru',
      `
      <form onsubmit="AdmisiModules.keuangan.submitRpdAccount(event, '${id || ''}')" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200">
          <label class="block font-bold text-indigo-900 mb-1"><i class="fa-solid fa-wand-magic-sparkles mr-1"></i>Pilih Kode &amp; Nama Akun dari Master RKKL (Otomatis)</label>
          <select onchange="AdmisiModules.keuangan.onSelectRpdMasterRkkl(this)" class="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white font-semibold text-slate-800">
            <option value="">-- Pilih Akun RKKL (atau ketik manual di bawah) --</option>
            ${catalog.map((c) => `<option value="${escapeHtml(c.akun)}" data-uraian="${escapeHtml(c.uraian)}" data-pagu="${c.pagu}" data-tahun="${escapeHtml(c.tahun)}" ${acc?.akun === c.akun ? 'selected' : ''}>${escapeHtml(c.akun)} — ${escapeHtml(c.uraian)}${c.pagu > 0 ? ` (Pagu RKKL: ${formatRupiah(c.pagu)})` : ''}</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tahun *</label>
            <input name="tahun" required value="${escapeHtml(acc?.tahun || (this.rpdFilterYear === 'Semua' ? '2027' : this.rpdFilterYear))}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kode *</label>
            <input name="kode" required value="${escapeHtml(acc?.kode || 'KD')}" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Akun *</label>
            <input name="akun" required value="${escapeHtml(acc?.akun || '')}" placeholder="525112" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Uraian Akun *</label>
          <input name="uraian" required value="${escapeHtml(acc?.uraian || '')}" placeholder="Contoh: Belanja Barang" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Pagu (Rp) *</label>
            <input type="number" name="pagu" required value="${Number(acc?.pagu || 0)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Blokir (Rp)</label>
            <input type="number" name="blokir" value="${Number(acc?.blokir || 0)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Realisasi s.d. Ini</label>
            <input type="number" name="realisasi_sd" value="${Number(acc?.realisasi_sd || 0)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="pt-2 border-t border-slate-100">
          <div class="font-bold text-slate-700 mb-2">Rincian RPD Bulanan (Januari – Desember)</div>
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
            ${this.RPD_MONTHS.map((m) => `
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">${m}</label>
                <input type="number" name="m_${m}" value="${Number(months[m] || 0)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
              </div>
            `).join('')}
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
          <i class="fa-solid fa-floppy-disk mr-1"></i>Simpan Akun RPD
        </button>
      </form>
      `
    );
  },

  submitRpdAccount(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const state = this.getRpdState();
    const months = {};
    this.RPD_MONTHS.forEach((m) => {
      months[m] = Number(fd.get(`m_${m}`) || 0);
    });
    const payload = {
      id: id || `rpd_acc_${Date.now()}`,
      tahun: String(fd.get('tahun') || '2026').trim(),
      kode: String(fd.get('kode') || 'KD').trim(),
      akun: String(fd.get('akun') || '').trim(),
      uraian: String(fd.get('uraian') || '').trim(),
      pagu: Number(fd.get('pagu') || 0),
      blokir: Number(fd.get('blokir') || 0),
      realisasi_sd: Number(fd.get('realisasi_sd') || 0),
      months
    };
    if (id) {
      const idx = state.accounts.findIndex((a) => a.id === id);
      if (idx >= 0) state.accounts[idx] = payload;
    } else {
      state.accounts.push(payload);
    }
    this.saveRpdState(state);
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data Akun RPD berhasil disimpan.', 'success');
    this.render();
  },

  deleteRpdAccount(id) {
    if (!confirm('Hapus akun RPD ini?')) return;
    const state = this.getRpdState();
    state.accounts = (state.accounts || []).filter((a) => a.id !== id);
    this.saveRpdState(state);
    window.AdmisiApp.toast('Akun RPD dihapus.', 'info');
    this.render();
  },

  openRpdKegiatanModal(id = null) {
    const state = this.getRpdState();
    const keg = id ? (state.kegiatan || []).find((k) => k.id === id) : null;
    const { escapeHtml } = window.AdmisiUtils;
    const activeYear = keg?.tahun || (this.rpdFilterYear === 'Semua' ? '2027' : this.rpdFilterYear);
    const activeMonth = keg?.bulan || (this.rpdFilterMonth === 'Semua' ? 'Januari' : this.rpdFilterMonth);
    const accounts = (state.accounts || []).filter((a) => String(a.tahun || '2027') === String(activeYear));
    const catalog = this.getAllRkklCatalog();
    const mergedAccMap = new Map();
    (accounts.length ? accounts : state.accounts || []).forEach((a) => mergedAccMap.set(a.akun, a));
    catalog.forEach((c) => {
      if (!mergedAccMap.has(c.akun)) mergedAccMap.set(c.akun, c);
    });
    const selectableAccounts = Array.from(mergedAccMap.values());

    window.AdmisiApp.openModal(
      keg ? 'Edit Kegiatan RPD' : 'Tambah Kegiatan RPD (Otomatis Mengurangi Pagu)',
      `
      <form onsubmit="AdmisiModules.keuangan.submitRpdKegiatan(event, '${id || ''}')" class="space-y-3 text-xs">
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tahun Anggaran *</label>
            <input name="tahun" required value="${escapeHtml(activeYear)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Bulan RPD *</label>
            <select name="bulan" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${this.RPD_MONTHS.map((m) => `<option value="${m}" ${activeMonth === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Akun Anggaran (Otomatis Kurangi Pagu) *</label>
          <select name="akun" required class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
            ${selectableAccounts.map((a) => `<option value="${escapeHtml(a.akun)}" ${keg?.akun === a.akun ? 'selected' : ''}>${escapeHtml(a.akun)} - ${escapeHtml(a.uraian)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Uraian Kegiatan *</label>
          <input name="uraian" required value="${escapeHtml(keg?.uraian || '')}" placeholder="Contoh: Perjalanan Dinas dalam Negeri" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Pagu / Biaya Kegiatan (Rp) *</label>
            <input type="number" min="0" name="pagu" required value="${Number(keg?.pagu || 0)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tanggal Pelaksanaan *</label>
            <input name="tanggal" required value="${escapeHtml(keg?.tanggal || '')}" placeholder="Contoh: 21 Mei 2026" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">PIC *</label>
            <input name="pic" required value="${escapeHtml(keg?.pic || 'Ketua Admisi')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tempat</label>
            <input name="tempat" value="${escapeHtml(keg?.tempat || 'UIN Siber Syekh Nurjati Cirebon')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Keterangan</label>
          <input name="ket" value="${escapeHtml(keg?.ket || '')}" placeholder="Catatan tambahan (opsional)" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
          <i class="fa-solid fa-floppy-disk mr-1"></i>Simpan &amp; Kurangi Pagu Otomatis
        </button>
      </form>
      `
    );
  },

  applyRpdDeduction(state, akun, bulan, tahun, delta) {
    if (!delta) return;
    let acc = (state.accounts || []).find((a) => a.akun === akun && String(a.tahun || '2027') === String(tahun || '2027'))
      || (state.accounts || []).find((a) => a.akun === akun);
    if (!acc) {
      const cat = this.getAllRkklCatalog().find((c) => c.akun === akun);
      if (!cat) return;
      acc = {
        id: `rpd_acc_${akun}_${Date.now()}`,
        tahun: String(tahun || '2027'),
        kode: 'KD',
        akun: cat.akun,
        uraian: cat.uraian,
        pagu: Number(cat.pagu) || 0,
        blokir: 0,
        realisasi_sd: 0,
        months: { Januari: 0, Februari: 0, Maret: 0, April: 0, Mei: 0, Juni: 0, Juli: 0, Agustus: 0, September: 0, Oktober: 0, November: 0, Desember: 0 }
      };
      state.accounts.push(acc);
    }
    if (!acc.months) acc.months = {};
    acc.months[bulan] = Math.max(0, (Number(acc.months[bulan]) || 0) + delta);
    acc.realisasi_sd = Math.max(0, (Number(acc.realisasi_sd) || 0) + delta);
  },

  submitRpdKegiatan(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const state = this.getRpdState();
    const newPagu = Number(fd.get('pagu') || 0);
    const newAkun = String(fd.get('akun') || '').trim();
    const newBulan = String(fd.get('bulan') || 'Mei').trim();
    const newTahun = String(fd.get('tahun') || '2026').trim();

    if (id) {
      const idx = (state.kegiatan || []).findIndex((k) => k.id === id);
      if (idx >= 0) {
        const old = state.kegiatan[idx];
        const prevApplied = old.applied_pagu !== undefined ? Number(old.applied_pagu) : Number(old.pagu || 0);
        if (prevApplied) {
          this.applyRpdDeduction(state, old.akun, old.bulan, old.tahun, -prevApplied);
        }
        this.applyRpdDeduction(state, newAkun, newBulan, newTahun, newPagu);
        state.kegiatan[idx] = {
          id,
          tahun: newTahun,
          bulan: newBulan,
          akun: newAkun,
          uraian: String(fd.get('uraian') || '').trim(),
          pagu: newPagu,
          tanggal: String(fd.get('tanggal') || '').trim(),
          pic: String(fd.get('pic') || '').trim(),
          tempat: String(fd.get('tempat') || '').trim(),
          ket: String(fd.get('ket') || '').trim(),
          applied_pagu: newPagu
        };
      }
    } else {
      this.applyRpdDeduction(state, newAkun, newBulan, newTahun, newPagu);
      state.kegiatan.push({
        id: `rpd_keg_${Date.now()}`,
        tahun: newTahun,
        bulan: newBulan,
        akun: newAkun,
        uraian: String(fd.get('uraian') || '').trim(),
        pagu: newPagu,
        tanggal: String(fd.get('tanggal') || '').trim(),
        pic: String(fd.get('pic') || '').trim(),
        tempat: String(fd.get('tempat') || '').trim(),
        ket: String(fd.get('ket') || '').trim(),
        applied_pagu: newPagu
      });
    }

    this.saveRpdState(state);
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Kegiatan disimpan & sisa pagu RPD otomatis diperbarui.', 'success');
    this.render();
  },

  deleteRpdKegiatan(id) {
    if (!confirm('Hapus kegiatan ini? Pagu yang terpotong akan dikembalikan otomatis.')) return;
    const state = this.getRpdState();
    const old = (state.kegiatan || []).find((k) => k.id === id);
    if (old) {
      const prevApplied = old.applied_pagu !== undefined ? Number(old.applied_pagu) : Number(old.pagu || 0);
      if (prevApplied) {
        this.applyRpdDeduction(state, old.akun, old.bulan, old.tahun, -prevApplied);
      }
    }
    state.kegiatan = (state.kegiatan || []).filter((k) => k.id !== id);
    this.saveRpdState(state);
    window.AdmisiApp.toast('Kegiatan dihapus & sisa pagu dikembalikan.', 'info');
    this.render();
  },

  exportRpdExcel() {
    if (typeof window.XLSX === 'undefined') {
      window.AdmisiApp.toast('Library Excel belum termuat.', 'error');
      return;
    }
    const state = this.getRpdState();
    const yearFilter = this.rpdFilterYear;
    const monthFilter = this.rpdFilterMonth === 'Semua' ? 'Januari' : this.rpdFilterMonth;
    const viewFilter = this.rpdFilterView;
    const accounts = (state.accounts || []).filter((a) => yearFilter === 'Semua' || String(a.tahun || '2027') === yearFilter);
    const kegiatan = (state.kegiatan || []).filter((k) => (yearFilter === 'Semua' || String(k.tahun || '2027') === yearFilter) && (this.rpdFilterMonth === 'Semua' || k.bulan === this.rpdFilterMonth));

    const wb = window.XLSX.utils.book_new();
    const totPagu = accounts.reduce((s, a) => s + (Number(a.pagu) || 0), 0);
    const totBlokir = accounts.reduce((s, a) => s + (Number(a.blokir) || 0), 0);
    const totJumlah = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).jumlahTahunan, 0);
    const totSisaTahunan = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).sisaTahunan, 0);

    if (viewFilter === 'Semua' || viewFilter === 'Tahunan') {
      const rows1 = [
        ['RENCANA PENARIKAN DANA DAN KAS BULANAN'],
        ['UNIVERSITAS ISLAM NEGERI SIBER SYEKH NURJATI CIREBON'],
        [`TAHUN ANGGARAN ${yearFilter}`],
        [],
        ['KODE', 'AKUN', 'URAIAN', 'PAGU', 'BLOKIR', ...this.RPD_MONTHS.map((m) => m.toUpperCase()), 'JUMLAH', 'SISA', '%'],
        ['', '', 'PUSAT ADMISI DAN PROMOSI', totPagu, totBlokir, ...this.RPD_MONTHS.map((m) => accounts.reduce((s, a) => s + (Number((a.months || {})[m]) || 0), 0)), totJumlah, totSisaTahunan, totPagu > 0 ? Math.round((totJumlah / totPagu) * 1000) / 10 : 0],
        ['KD', '', 'KEGIATAN OPERASIONAL RUTIN PERKANTORAN DAN LAYANAN PADA PUSAT ADMISI DAN PROMOSI UIN SIBER SYEKH NURJATI CIREBON', totPagu, totBlokir, ...this.RPD_MONTHS.map((m) => accounts.reduce((s, a) => s + (Number((a.months || {})[m]) || 0), 0)), totJumlah, totSisaTahunan, '']
      ];
      accounts.forEach((a) => {
        const m = this.getRpdAccountMetrics(a);
        rows1.push([a.kode || 'KD', a.akun, a.uraian, m.pagu, m.blokir, ...this.RPD_MONTHS.map((mon) => Number((a.months || {})[mon]) || 0), m.jumlahTahunan, m.sisaTahunan, `${m.pct}%`]);
      });
      const ws1 = window.XLSX.utils.aoa_to_sheet(rows1);
      window.XLSX.utils.book_append_sheet(wb, ws1, 'Form RPD Tahunan');
    }

    if (viewFilter === 'Semua' || viewFilter === 'Bulanan') {
      const totRealSd = accounts.reduce((s, a) => s + (Number(a.realisasi_sd) || 0), 0);
      const totRpdBln = accounts.reduce((s, a) => s + (Number((a.months || {})[monthFilter]) || 0), 0);
      const totSisaBln = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).sisaBulanan, 0);
      const rows2 = [
        ['RENCANA PENARIKAN DANA DAN KAS BULANAN'],
        ['UNIVERSITAS ISLAM NEGERI SIBER SYEKH NURJATI CIREBON'],
        [`TAHUN ANGGARAN ${yearFilter}`],
        [],
        ['Lembaga', ': PUSAT ADMISI DAN PROMOSI'],
        ['Periode', `: ${monthFilter} ${yearFilter}`],
        ['KODE', 'AKUN', 'URAIAN', 'PAGU', 'BLOKIR', 'REALISASI SD SAAT INI', `RPD BULAN ${monthFilter.toUpperCase()}`, 'SISA'],
        ['', '', 'PUSAT ADMISI DAN PROMOSI', totPagu, totBlokir, totRealSd, totRpdBln, totSisaBln],
        ['25.423532.4.DK.2132.BGC.1.62.KD', '', 'KEGIATAN OPERASIONAL RUTIN PERKANTORAN DAN LAYANAN PADA PUSAT ADMISI DAN PROMOSI UIN SIBER SYEKH NURJATI CIREBON', totPagu, totBlokir, totRealSd, totRpdBln, totSisaBln]
      ];
      accounts.forEach((a) => {
        const m = this.getRpdAccountMetrics(a);
        rows2.push([`25.423532.4.DK.2132.BGC.1.62.${a.kode || 'KD'}`, a.akun, a.uraian, m.pagu, m.blokir, m.realisasiSd, Number((a.months || {})[monthFilter]) || 0, m.sisaBulanan]);
      });
      rows2.push([], ['', '', '', '', '', `Cirebon, ${monthFilter} ${yearFilter}`], ['', '', '', '', '', 'Kepala Pusat Admisi dan Promosi'], [], ['', '', '', '', '', 'Basiran, MA'], ['', '', '', '', '', 'NIP. 197109192002121001']);
      const ws2 = window.XLSX.utils.aoa_to_sheet(rows2);
      window.XLSX.utils.book_append_sheet(wb, ws2, 'Form RPD bulanan');
    }

    if (viewFilter === 'Semua' || viewFilter === 'Kegiatan') {
      const totKeg = kegiatan.reduce((s, k) => s + (Number(k.pagu) || 0), 0);
      const rows3 = [
        ['JADWAL PROGRAM KEGIATAN'],
        ['UNIVERSITAS ISLAM NEGERI SIBER SYEKH NURJATI CIREBON'],
        [`TAHUN ANGGARAN ${yearFilter}`],
        [],
        ['Lembaga', ': PUSAT ADMISI DAN PROMOSI'],
        ['Periode', `: ${this.rpdFilterMonth === 'Semua' ? 'Semua Bulan' : this.rpdFilterMonth} ${yearFilter}`],
        ['NO', 'URAIAN KEGIATAN', 'PAGU', 'TANGGAL PELAKSANAAN', 'PIC', 'TEMPAT', 'KET'],
        ['', 'PUSAT ADMISI DAN PROMOSI', totKeg, '', '', '', '']
      ];
      kegiatan.forEach((k, idx) => {
        rows3.push([idx + 1, k.uraian, Number(k.pagu) || 0, k.tanggal || '', k.pic || '', k.tempat || '', k.ket || '']);
      });
      rows3.push([], ['', '', '', '', `Cirebon, ${monthFilter} ${yearFilter}`], ['', '', '', '', 'Kepala Pusat Admisi dan Promosi'], [], ['', '', '', '', 'Basiran, MA'], ['', '', '', '', 'NIP. 197109192002121001']);
      const ws3 = window.XLSX.utils.aoa_to_sheet(rows3);
      window.XLSX.utils.book_append_sheet(wb, ws3, 'Form Kegiatan');
    }

    window.XLSX.writeFile(wb, `Lampiran_RPD_dan_Kegiatan_TA_${yearFilter}_${viewFilter}.xlsx`);
    window.AdmisiApp.toast('File Excel RPD & Kegiatan berhasil diunduh.', 'success');
  },

  printRpdReport() {
    const state = this.getRpdState();
    const { escapeHtml } = window.AdmisiUtils;
    const fmtNum = (n) => (Number(n) || 0).toLocaleString('id-ID');
    const yearFilter = this.rpdFilterYear;
    const monthFilter = this.rpdFilterMonth === 'Semua' ? 'Januari' : this.rpdFilterMonth;
    const viewFilter = this.rpdFilterView;
    const accounts = (state.accounts || []).filter((a) => yearFilter === 'Semua' || String(a.tahun || '2027') === yearFilter);
    const kegiatan = (state.kegiatan || []).filter((k) => (yearFilter === 'Semua' || String(k.tahun || '2027') === yearFilter) && (this.rpdFilterMonth === 'Semua' || k.bulan === this.rpdFilterMonth));
    const sigHtml = typeof window.AdmisiUtils.buildPrintSignatureHtml === 'function' ? window.AdmisiUtils.buildPrintSignatureHtml() : '';

    const totPagu = accounts.reduce((s, a) => s + (Number(a.pagu) || 0), 0);
    const totBlokir = accounts.reduce((s, a) => s + (Number(a.blokir) || 0), 0);
    const totJumlah = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).jumlahTahunan, 0);
    const totSisaTahunan = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).sisaTahunan, 0);
    const totRealSd = accounts.reduce((s, a) => s + (Number(a.realisasi_sd) || 0), 0);
    const totRpdBln = accounts.reduce((s, a) => s + (Number((a.months || {})[monthFilter]) || 0), 0);
    const totSisaBln = accounts.reduce((s, a) => s + this.getRpdAccountMetrics(a).sisaBulanan, 0);
    const totKeg = kegiatan.reduce((s, k) => s + (Number(k.pagu) || 0), 0);

    const kopHtml = `
      <div style="text-align:center;border-bottom:3px double #0f172a;padding-bottom:8px;margin-bottom:14px;">
        <div style="font-size:12px;font-weight:700;">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
        <div style="font-size:15px;font-weight:800;">UNIVERSITAS ISLAM NEGERI SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:11px;font-weight:700;">PUSAT ADMISI DAN PROMOSI</div>
      </div>
    `;

    let bodySections = '';
    if (viewFilter === 'Semua' || viewFilter === 'Tahunan') {
      bodySections += `
        <h3 style="text-align:center;margin:8px 0 2px;">RENCANA PENARIKAN DANA DAN KAS BULANAN (TAHUNAN)</h3>
        <div style="text-align:center;font-size:11px;margin-bottom:10px;">TAHUN ANGGARAN ${escapeHtml(yearFilter)}</div>
        <table>
          <thead><tr><th>Kode</th><th>Akun</th><th>Uraian</th><th class="num">Pagu</th><th class="num">Blokir</th>${this.RPD_MONTHS.map((m) => `<th class="num">${m.slice(0, 3)}</th>`).join('')}<th class="num">Jumlah</th><th class="num">Sisa</th><th class="num">%</th></tr></thead>
          <tbody>
            <tr style="background:#fef08a;font-weight:bold;"><td></td><td></td><td>PUSAT ADMISI DAN PROMOSI</td><td class="num">${fmtNum(totPagu)}</td><td class="num">${fmtNum(totBlokir)}</td>${this.RPD_MONTHS.map((m) => `<td class="num">${fmtNum(accounts.reduce((s, a) => s + (Number((a.months || {})[m]) || 0), 0))}</td>`).join('')}<td class="num">${fmtNum(totJumlah)}</td><td class="num">${fmtNum(totSisaTahunan)}</td><td class="num">${totPagu > 0 ? Math.round((totJumlah / totPagu) * 1000) / 10 : 0}%</td></tr>
            ${accounts.map((a) => {
              const m = this.getRpdAccountMetrics(a);
              return `<tr><td>${escapeHtml(a.kode || 'KD')}</td><td>${escapeHtml(a.akun)}</td><td>${escapeHtml(a.uraian)}</td><td class="num">${fmtNum(m.pagu)}</td><td class="num">${fmtNum(m.blokir)}</td>${this.RPD_MONTHS.map((mon) => `<td class="num">${(Number((a.months || {})[mon]) || 0) > 0 ? fmtNum(a.months[mon]) : '-'}</td>`).join('')}<td class="num">${fmtNum(m.jumlahTahunan)}</td><td class="num">${fmtNum(m.sisaTahunan)}</td><td class="num">${m.pct}%</td></tr>`;
            }).join('')}
          </tbody>
        </table>
      `;
    }

    if (viewFilter === 'Semua' || viewFilter === 'Bulanan') {
      bodySections += `
        <h3 style="text-align:center;margin:16px 0 2px;">RENCANA PENARIKAN DANA DAN KAS BULANAN</h3>
        <div style="text-align:center;font-size:11px;margin-bottom:8px;">Lembaga: PUSAT ADMISI DAN PROMOSI &bull; Periode: ${escapeHtml(monthFilter)} ${escapeHtml(yearFilter)}</div>
        <table>
          <thead><tr><th>Kode</th><th>Akun</th><th>Uraian</th><th class="num">Pagu</th><th class="num">Blokir</th><th class="num">Realisasi s.d. Saat Ini</th><th class="num">RPD Bulan ${escapeHtml(monthFilter)}</th><th class="num">Sisa</th></tr></thead>
          <tbody>
            <tr style="background:#fde68a;font-weight:bold;"><td>25.423532.4.DK.2132.BGC.1.62.KD</td><td></td><td>PUSAT ADMISI DAN PROMOSI</td><td class="num">${fmtNum(totPagu)}</td><td class="num">${fmtNum(totBlokir)}</td><td class="num">${fmtNum(totRealSd)}</td><td class="num">${fmtNum(totRpdBln)}</td><td class="num">${fmtNum(totSisaBln)}</td></tr>
            ${accounts.map((a) => {
              const m = this.getRpdAccountMetrics(a);
              return `<tr><td>25.423532.4.DK.2132.BGC.1.62.${escapeHtml(a.kode || 'KD')}</td><td>${escapeHtml(a.akun)}</td><td>${escapeHtml(a.uraian)}</td><td class="num">${fmtNum(m.pagu)}</td><td class="num">${fmtNum(m.blokir)}</td><td class="num">${fmtNum(m.realisasiSd)}</td><td class="num">${(Number((a.months || {})[monthFilter]) || 0) > 0 ? fmtNum(a.months[monthFilter]) : '-'}</td><td class="num">${fmtNum(m.sisaBulanan)}</td></tr>`;
            }).join('')}
          </tbody>
        </table>
      `;
    }

    if (viewFilter === 'Semua' || viewFilter === 'Kegiatan') {
      bodySections += `
        <h3 style="text-align:center;margin:16px 0 2px;">JADWAL PROGRAM KEGIATAN</h3>
        <div style="text-align:center;font-size:11px;margin-bottom:8px;">Lembaga: PUSAT ADMISI DAN PROMOSI &bull; Periode: ${escapeHtml(this.rpdFilterMonth)} ${escapeHtml(yearFilter)}</div>
        <table>
          <thead><tr><th style="width:30px;">No</th><th>Uraian Kegiatan</th><th class="num">Pagu</th><th>Tanggal Pelaksanaan</th><th>PIC</th><th>Tempat</th><th>Ket</th></tr></thead>
          <tbody>
            <tr style="background:#fde68a;font-weight:bold;"><td></td><td>PUSAT ADMISI DAN PROMOSI</td><td class="num">${fmtNum(totKeg)}</td><td colspan="4"></td></tr>
            ${kegiatan.map((k, idx) => `<tr><td>${idx + 1}</td><td>${escapeHtml(k.uraian)}</td><td class="num">${fmtNum(k.pagu)}</td><td>${escapeHtml(k.tanggal || '-')}</td><td>${escapeHtml(k.pic || '-')}</td><td>${escapeHtml(k.tempat || '-')}</td><td>${escapeHtml(k.ket || '')}</td></tr>`).join('')}
          </tbody>
        </table>
      `;
    }

    const printStyles = `
      <style id="rpd-print-style">
        @media print {
          @page { margin: 0; size: landscape; }
          body > *:not(#rpd-print-area) { display: none !important; }
          #rpd-print-area { display: block !important; position: static !important; width: 100% !important; padding: 10mm 12mm !important; box-sizing: border-box !important; background: #fff !important; color: #0f172a !important; font-family: Arial, sans-serif !important; font-size: 10px !important; }
          #rpd-print-area table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
          #rpd-print-area th, #rpd-print-area td { border: 1px solid #94a3b8; padding: 4px 5px; text-align: left; }
          #rpd-print-area th { background: #f1f5f9 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-weight: 700; text-transform: uppercase; }
          #rpd-print-area .num { text-align: right; white-space: nowrap; }
        }
      </style>
    `;

    let oldStyle = document.getElementById('rpd-print-style');
    if (oldStyle) oldStyle.remove();
    document.head.insertAdjacentHTML('beforeend', printStyles);

    let printArea = document.getElementById('rpd-print-area');
    if (!printArea) {
      printArea = document.createElement('div');
      printArea.id = 'rpd-print-area';
      printArea.className = 'hidden';
      document.body.appendChild(printArea);
    }
    printArea.innerHTML = `${kopHtml}${bodySections}${sigHtml}`;

    window.AdmisiApp.openModal(
      `Preview Cetak KOP Resmi — TA ${escapeHtml(yearFilter)}`,
      `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <span class="text-xs text-slate-600">Preview dokumen siap cetak (otomatis membuka dialog Print / Simpan PDF).</span>
          <button type="button" onclick="window.print()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
            <i class="fa-solid fa-print mr-1.5"></i>Cetak / Simpan PDF
          </button>
        </div>
        <div class="overflow-x-auto max-h-[60vh] border border-slate-200 rounded-xl p-4 bg-white text-[11px]">
          <style>
            .rpd-prev table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10px; }
            .rpd-prev th, .rpd-prev td { border: 1px solid #94a3b8; padding: 4px 5px; text-align: left; }
            .rpd-prev th { background: #f1f5f9; font-weight: 700; text-transform: uppercase; }
            .rpd-prev .num { text-align: right; white-space: nowrap; }
          </style>
          <div class="rpd-prev">${kopHtml}${bodySections}${sigHtml}</div>
        </div>
      </div>
      `
    );

    setTimeout(() => {
      try { window.print(); } catch (_) {}
    }, 250);
  },

  getDefaultRkklRevisiData() {
    const awal2026 = [
      {
        akun: '525112',
        nama_akun: 'Belanja Barang',
        sumber_dana: 'BLU',
        items: [
          { id: 'a1', uraian: 'Banner Sosialisasi MABA', vol: '', harga: 250000, jumlah: 1000000, highlight: true },
          { id: 'a2', uraian: 'Brosur Sosialisasi MABA', vol: '', harga: 2500, jumlah: 12500000, highlight: true },
          { id: 'a3', uraian: 'Leafleat Sosialisasi MABA', vol: '', harga: 6000, jumlah: 3000000, highlight: true },
          { id: 'a4', uraian: 'Spanduk Sosialisasi MABA', vol: '', harga: 300000, jumlah: 15000000, highlight: true },
          { id: 'a5', uraian: 'Konsumsi Pelatihan/ Bimtek', vol: '600,00 KTK', harga: 45000, jumlah: 27000000, highlight: false },
          { id: 'a6', uraian: 'ATK dan Bahan Cetakan Baner/ Brosur/ leafleat/ Spanduk keg. Sosialisasi MABA', vol: '1,00 THN', harga: 29650000, jumlah: 29650000, highlight: false },
          { id: 'a7', uraian: 'ATK/ Perlengkapan/ Brosur Sosialisasi MABA', vol: '', harga: 3482000, jumlah: 6964000, highlight: true }
        ]
      },
      {
        akun: '525113',
        nama_akun: 'Belanja Jasa',
        sumber_dana: 'BLU',
        items: [
          { id: 'b1', uraian: 'Honorarium Narasumber Pelatihan/ Bimtek', vol: '', harga: 32400000, jumlah: 32400000, highlight: true },
          { id: 'b2', uraian: 'Honorarium Narasumber Pelatihan/ Bimtek', vol: '18,00 OJ', harga: 900000, jumlah: 16200000, highlight: false },
          { id: 'b3', uraian: 'Biaya Jasa Pembuatan Vidio dan Konten Sosialisasi MABA', vol: '2,00 PKT', harga: 3500000, jumlah: 7000000, highlight: false }
        ]
      },
      {
        akun: '525115',
        nama_akun: 'Belanja Perjalanan',
        sumber_dana: 'BLU',
        items: [
          { id: 'c1', uraian: 'Transportasi', vol: '24,00 THN', harga: 750000, jumlah: 18000000, highlight: false },
          { id: 'c2', uraian: 'Penginapan 2 ORG x 2 HR x 12 KEG', vol: '48,00 THN', harga: 730000, jumlah: 35040000, highlight: false },
          { id: 'c3', uraian: 'Uang Harian', vol: '72,00 THN', harga: 530000, jumlah: 38160000, highlight: false }
        ]
      },
      {
        akun: '525119',
        nama_akun: 'Belanja Penyediaan Barang dan Jasa BLU Lainnya',
        sumber_dana: 'BLU',
        items: [
          { id: 'd1', uraian: 'Biaya Iklan dan langganan pada Media Elektronik dan Media Sosial', vol: '3,00 BLN', harga: 7500000, jumlah: 22500000, highlight: false },
          { id: 'd2', uraian: 'Biaya Pelatihan dan Diklat Peningkatan Kompetensi SDM', vol: '', harga: 47250000, jumlah: 47250000, highlight: true },
          { id: 'd3', uraian: 'Biaya Pelatihan dan Diklat Peningkatan Kompetensi SDM', vol: '3,00 OK', harga: 5000000, jumlah: 15000000, highlight: false }
        ]
      },
      {
        akun: '525171',
        nama_akun: 'Belanja Imbalan Kerja untuk Pegawai BLU - Nonremunerasi BLU',
        sumber_dana: 'BLU',
        items: [
          { id: 'e1', uraian: 'Ketua', vol: '12,00 OB', harga: 1480000, jumlah: 17760000, highlight: false },
          { id: 'e2', uraian: 'Sekretaris', vol: '12,00 OB', harga: 750000, jumlah: 9000000, highlight: false },
          { id: 'e3', uraian: 'Uang Lembur ASN Gol. III', vol: '864,00 OH', harga: 30000, jumlah: 25920000, highlight: false },
          { id: 'e4', uraian: 'Uang Makan ASN Gol. III', vol: '288,00 OH', harga: 37000, jumlah: 10656000, highlight: false },
          { id: 'e5', uraian: 'Honorarium Penulis Artikel Website', vol: '100,00 OH', harga: 100000, jumlah: 10000000, highlight: false }
        ]
      }
    ];

    const revisi2026 = JSON.parse(JSON.stringify(awal2026));
    const acc525119 = revisi2026.find((a) => a.akun === '525119');
    if (acc525119 && acc525119.items[1]) {
      acc525119.items[1].uraian = 'Biaya Langganan pada Aplikasi Editing Conten Promosi (/Canva/Capcut)';
      acc525119.items[1].highlight = true;
    }

    return {
      years: {
        '2026': {
          tahun: '2026',
          program: '025.04.DK — Program Pendidikan Tinggi',
          kegiatan: '2132 — Peningkatan Akses, Mutu, Relevansi, dan Daya Saing Pendidikan Tinggi Keagamaan Islam',
          kro: '2132.BGC — Tata Kelola Kelembagaan Publik Bidang Pendidikan [Base Line] Lokasi : JAWA BARAT',
          ro: '2132.BGC.001 — PTKIN yang meningkat kualitas layanan pendidikannya melalui BLU',
          komponen: 'KD — KEGIATAN OPERASIONAL RUTIN PERKANTORAN DAN LAYANAN PADA PUSAT ADMISI DAN PROMOSI',
          realisasi_serapan: 228252524,
          awal: awal2026,
          revisi: revisi2026
        },
        '2027': this.buildRkklYearFromMaster('2027')
      },
      version: '2027_from_master'
    };
  },

  buildRkklYearFromMaster(targetYear = '2027') {
    const db = window.AdmisiStore.getDB();
    const masterList = (db.master_rkkl || []).filter((r) => String(r.tahun_anggaran || '2027') === String(targetYear));
    const groups = masterList.map((r, gIdx) => {
      const comps = Array.isArray(r.detail_komponen) && r.detail_komponen.length > 0
        ? r.detail_komponen
        : [{ item: r.nama_akun || 'Operasional', volume: '1 THN', harga_satuan: Number(r.pagu_awal) || 0, jumlah: Number(r.pagu_awal) || 0 }];
      return {
        akun: String(r.kode_akun || '').trim(),
        nama_akun: String(r.nama_akun || '').trim(),
        sumber_dana: r.sumber_dana || 'BLU',
        items: comps.map((c, iIdx) => ({
          id: `m_${targetYear}_${gIdx}_${iIdx}`,
          uraian: String(c.item || '').trim(),
          vol: String(c.volume || '').trim(),
          harga: Number(c.harga_satuan) || 0,
          jumlah: Number(c.jumlah) || 0,
          highlight: false
        }))
      };
    });
    const fin = window.AdmisiStore.getTotalKeuanganSummary();
    return {
      tahun: String(targetYear),
      program: '025.04.DK — Program Pendidikan Tinggi',
      kegiatan: '2132 — Peningkatan Akses, Mutu, Relevansi, dan Daya Saing Pendidikan Tinggi Keagamaan Islam',
      kro: '2132.BGC — Tata Kelola Kelembagaan Publik Bidang Pendidikan [Base Line] Lokasi : JAWA BARAT',
      ro: '2132.BGC.001 — PTKIN yang meningkat kualitas layanan pendidikannya melalui BLU',
      komponen: 'KD — KEGIATAN OPERASIONAL RUTIN PERKANTORAN DAN LAYANAN PADA PUSAT ADMISI DAN PROMOSI',
      realisasi_serapan: String(targetYear) === '2027' ? (Number(fin.totalRealisasi) || 0) : 0,
      awal: groups,
      revisi: JSON.parse(JSON.stringify(groups))
    };
  },

  getRkklRevisiState() {
    let data = window.AdmisiStore.getRkklRevisiData();
    if (!data || !data.years || !data.years['2026']) {
      data = this.getDefaultRkklRevisiData();
      window.AdmisiStore.saveRkklRevisiData(data);
    } else if (data.version !== '2027_from_master' || !data.years['2027']) {
      data.years['2027'] = this.buildRkklYearFromMaster('2027');
      data.version = '2027_from_master';
      window.AdmisiStore.saveRkklRevisiData(data);
    }
    return data;
  },

  saveRkklRevisiState(data) {
    window.AdmisiStore.saveRkklRevisiData(data);
  },

  calcRkklGroupTotal(groups) {
    return (groups || []).reduce((sum, g) => sum + (g.items || []).reduce((s, it) => s + (Number(it.jumlah) || 0), 0), 0);
  },

  renderRkklRevisiTab() {
    const state = this.getRkklRevisiState();
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const fmtNum = (n) => (Number(n) || 0).toLocaleString('id-ID');
    const yearKeys = Object.keys(state.years || {}).sort();
    if (!state.years[this.rkklRevisiYear]) this.rkklRevisiYear = yearKeys[0] || '2026';
    const cur = state.years[this.rkklRevisiYear];

    const totAwal = this.calcRkklGroupTotal(cur.awal);
    const totRevisi = this.calcRkklGroupTotal(cur.revisi);
    const selisih = totRevisi - totAwal;
    const fin2027 = window.AdmisiStore.getTotalKeuanganSummary();

    // Multi-year comparison rows
    const comparisonRows = yearKeys.map((yr) => {
      const yData = state.years[yr];
      const pAwal = this.calcRkklGroupTotal(yData.awal);
      const pRev = this.calcRkklGroupTotal(yData.revisi);
      const basisPagu = pRev > 0 ? pRev : pAwal;
      const realisasi = yr === '2027' && !yData.realisasi_serapan ? fin2027.totalRealisasi : (Number(yData.realisasi_serapan) || 0);
      const sisa = basisPagu - realisasi;
      const pct = basisPagu > 0 ? Math.round((realisasi / basisPagu) * 1000) / 10 : 0;
      return { yr, pAwal, pRev, realisasi, sisa, pct };
    });
    if (!yearKeys.includes('2027')) {
      comparisonRows.push({
        yr: '2027 (Master RKKL)',
        pAwal: fin2027.totalPagu,
        pRev: fin2027.totalPagu,
        realisasi: fin2027.totalRealisasi,
        sisa: fin2027.totalSisa,
        pct: fin2027.serapanPct
      });
    }

    const renderSideTable = (groups, side) => (groups || []).map((g) => {
      const accTotal = (g.items || []).reduce((s, it) => s + (Number(it.jumlah) || 0), 0);
      const otherSide = side === 'awal' ? cur.revisi : cur.awal;
      const otherGroup = (otherSide || []).find((og) => og.akun === g.akun);
      return `
        <tr class="bg-slate-100/90 font-bold text-slate-900 border-t border-slate-300">
          <td class="p-2 font-mono text-indigo-800">${escapeHtml(g.akun)}</td>
          <td class="p-2 underline">${escapeHtml(g.nama_akun)}</td>
          <td class="p-2 text-right font-mono">-</td>
          <td class="p-2 text-right font-mono">-</td>
          <td class="p-2 text-right font-extrabold">${fmtNum(accTotal)}</td>
          <td class="p-2 text-center font-bold">${escapeHtml(g.sumber_dana || 'BLU')}</td>
          <td class="p-2 text-right whitespace-nowrap">
            <button type="button" onclick="AdmisiModules.keuangan.openRkklRevisiItemModal('${side}', '${escapeHtml(g.akun)}')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold cursor-pointer" title="Tambah Item pada ${escapeHtml(g.akun)}"><i class="fa-solid fa-plus"></i></button>
          </td>
        </tr>
        ${(g.items || []).map((it) => {
          const isChanged = side === 'revisi' && !(otherGroup?.items || []).some((oi) => oi.uraian === it.uraian && Number(oi.jumlah) === Number(it.jumlah));
          return `
            <tr class="hover:bg-slate-50 ${it.highlight || isChanged ? 'text-rose-700' : 'text-slate-700'}">
              <td class="p-1.5 pl-4 text-slate-400">&bull;</td>
              <td class="p-1.5">
                <span>- ${escapeHtml(it.uraian)}</span>
                ${isChanged ? '<span class="ml-1.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold">Revisi</span>' : ''}
              </td>
              <td class="p-1.5 text-right whitespace-nowrap">${escapeHtml(it.vol || '')}</td>
              <td class="p-1.5 text-right whitespace-nowrap">${fmtNum(it.harga)}</td>
              <td class="p-1.5 text-right font-semibold whitespace-nowrap">${fmtNum(it.jumlah)}</td>
              <td class="p-1.5"></td>
              <td class="p-1.5 text-right whitespace-nowrap">
                <button type="button" onclick="AdmisiModules.keuangan.openRkklRevisiItemModal('${side}', '${escapeHtml(g.akun)}', '${escapeHtml(it.id)}')" class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold mr-0.5 cursor-pointer" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
                <button type="button" onclick="AdmisiModules.keuangan.deleteRkklRevisiItem('${side}', '${escapeHtml(g.akun)}', '${escapeHtml(it.id)}')" class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold cursor-pointer" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>
              </td>
            </tr>
          `;
        }).join('')}
      `;
    }).join('');

    return `
      <div class="space-y-5">
        <!-- Perbandingan Serapan Anggaran Tahunan -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Perbandingan Pagu &amp; Serapan Anggaran per Tahun</h3>
              <p class="text-xs text-slate-500">Membandingkan RKKL Awal (Perencanaan), Revisi ("Menjadi"), dan Realisasi Serapan Anggaran lintas tahun.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select onchange="AdmisiModules.keuangan.rkklCompareYearFilter=this.value; AdmisiModules.keuangan.render();" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50">
                <option value="Semua" ${this.rkklCompareYearFilter === 'Semua' ? 'selected' : ''}>Semua Tahun</option>
                ${yearKeys.map((y) => `<option value="${escapeHtml(y)}" ${this.rkklCompareYearFilter === y ? 'selected' : ''}>TA ${escapeHtml(y)}</option>`).join('')}
              </select>
              <button type="button" onclick="AdmisiModules.keuangan.openUpdateSerapanModal('${escapeHtml(this.rkklRevisiYear)}')" class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-pen mr-1"></i>Update Serapan TA ${escapeHtml(this.rkklRevisiYear)}
              </button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <th class="p-2.5">Tahun Anggaran</th>
                  <th class="p-2.5 text-right">RKKL Awal (Perencanaan)</th>
                  <th class="p-2.5 text-right">RKKL Revisi (Menjadi)</th>
                  <th class="p-2.5 text-right">Realisasi / Serapan</th>
                  <th class="p-2.5 text-right">Sisa Anggaran</th>
                  <th class="p-2.5 text-right">% Serapan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${comparisonRows.filter((r) => this.rkklCompareYearFilter === 'Semua' || String(r.yr).startsWith(this.rkklCompareYearFilter)).map((r) => `
                  <tr class="hover:bg-slate-50">
                    <td class="p-2.5 font-extrabold text-slate-900">TA ${escapeHtml(r.yr)}</td>
                    <td class="p-2.5 text-right font-semibold">${formatRupiah(r.pAwal)}</td>
                    <td class="p-2.5 text-right font-bold text-indigo-700">${formatRupiah(r.pRev)}</td>
                    <td class="p-2.5 text-right font-bold text-emerald-700">${formatRupiah(r.realisasi)}</td>
                    <td class="p-2.5 text-right font-semibold">${formatRupiah(r.sisa)}</td>
                    <td class="p-2.5 text-right">
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${r.pct >= 75 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${r.pct}%</span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Toolbar RKKL Awal vs Revisi -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <select onchange="AdmisiModules.keuangan.rkklRevisiYear=this.value; AdmisiModules.keuangan.render();" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50">
              ${yearKeys.map((y) => `<option value="${escapeHtml(y)}" ${this.rkklRevisiYear === y ? 'selected' : ''}>RKKL TA ${escapeHtml(y)}</option>`).join('')}
            </select>
            <button type="button" onclick="AdmisiModules.keuangan.sync2027FromMaster()" class="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-arrows-rotate mr-1"></i>Sinkron TA 2027 dari Master RKKL
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.syncAwalToRevisi('${escapeHtml(this.rkklRevisiYear)}')" class="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer" title="Reset kolom Revisi agar mengikuti RKKL Awal sebelum diubah">
              <i class="fa-solid fa-rotate mr-1"></i>Reset Revisi dari Awal
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.keuangan.exportRkklRevisiExcel('revisi_only')" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Revisi Saja (.xlsx)
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.printRkklRevisiReport('revisi_only')" class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak Revisi Saja
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.exportRkklRevisiExcel('perbandingan')" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Perbandingan (.xlsx)
            </button>
            <button type="button" onclick="AdmisiModules.keuangan.printRkklRevisiReport('perbandingan')" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak Perbandingan
            </button>
          </div>
        </div>

        <!-- Hierarki Program & Ringkasan -->
        <div class="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-xs space-y-1">
          <div class="font-bold text-slate-900">${escapeHtml(cur.program)}</div>
          <div class="text-slate-700">${escapeHtml(cur.kegiatan)}</div>
          <div class="text-slate-600">${escapeHtml(cur.kro)}</div>
          <div class="text-slate-600">${escapeHtml(cur.ro)}</div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 mt-2 border-t border-slate-200">
            <span class="font-extrabold text-[#065232]">${escapeHtml(cur.komponen)}</span>
            <span class="font-bold text-slate-700">Selisih Revisi vs Awal: <span class="${selisih === 0 ? 'text-emerald-700' : 'text-amber-700'}">${formatRupiah(selisih)}</span></span>
          </div>
        </div>

        <!-- Side-by-Side: RKKL Awal (Kiri) -> Revisi (Kanan) -->
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <!-- KIRI: RKKL Awal -->
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h4 class="text-sm font-extrabold text-slate-900">SEBELAH KIRI: RKKL Awal (Perencanaan)</h4>
                <p class="text-[11px] text-slate-500">Data perencanaan awal tetap tersimpan utuh sebagai acuan.</p>
              </div>
              <span class="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-900 text-xs font-extrabold">${formatRupiah(totAwal)}</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr class="bg-slate-100 border-b border-slate-200 font-bold text-slate-700 uppercase">
                    <th class="p-2">Kode</th>
                    <th class="p-2">Uraian</th>
                    <th class="p-2 text-right">Vol</th>
                    <th class="p-2 text-right">Harga</th>
                    <th class="p-2 text-right">Jumlah</th>
                    <th class="p-2 text-center">SD</th>
                    <th class="p-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">${renderSideTable(cur.awal, 'awal')}</tbody>
              </table>
            </div>
          </div>

          <!-- KANAN: RKKL Revisi (Menjadi) -->
          <div class="bg-white rounded-2xl border-2 border-emerald-200 p-4 shadow-xs space-y-3">
            <div class="flex items-center justify-between border-b border-emerald-100 pb-2.5">
              <div>
                <h4 class="text-sm font-extrabold text-[#065232]">SEBELAH KANAN: RKKL Revisi (Menjadi)</h4>
                <p class="text-[11px] text-slate-500">Template revisi TA ${escapeHtml(this.rkklRevisiYear)} — ubah/tambah/hapus item yang direvisi.</p>
              </div>
              <span class="px-2.5 py-1 rounded-xl bg-emerald-50 text-[#065232] text-xs font-extrabold">${formatRupiah(totRevisi)}</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr class="bg-emerald-50 border-b border-emerald-200 font-bold text-emerald-900 uppercase">
                    <th class="p-2">Kode</th>
                    <th class="p-2">Uraian</th>
                    <th class="p-2 text-right">Vol</th>
                    <th class="p-2 text-right">Harga</th>
                    <th class="p-2 text-right">Jumlah</th>
                    <th class="p-2 text-center">SD</th>
                    <th class="p-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">${renderSideTable(cur.revisi, 'revisi')}</tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  openRkklRevisiItemModal(side, akun, itemId = null) {
    const state = this.getRkklRevisiState();
    const cur = state.years[this.rkklRevisiYear];
    const group = (cur[side] || []).find((g) => g.akun === akun);
    if (!group) return;
    const item = itemId ? (group.items || []).find((it) => it.id === itemId) : null;
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      `${item ? 'Edit' : 'Tambah'} Item ${side === 'awal' ? 'RKKL Awal' : 'RKKL Revisi (Menjadi)'} — ${akun}`,
      `
      <form onsubmit="AdmisiModules.keuangan.submitRkklRevisiItem(event, '${side}', '${escapeHtml(akun)}', '${escapeHtml(itemId || '')}')" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Uraian Belanja / Komponen *</label>
          <input name="uraian" required value="${escapeHtml(item?.uraian || '')}" placeholder="Contoh: Biaya Langganan Aplikasi Editing Konten" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Volume</label>
            <input name="vol" value="${escapeHtml(item?.vol || '')}" placeholder="Contoh: 12,00 OB" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Harga Satuan (Rp) *</label>
            <input type="number" min="0" name="harga" required value="${Number(item?.harga || 0)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jumlah Total (Rp) *</label>
            <input type="number" min="0" name="jumlah" required value="${Number(item?.jumlah || 0)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <label class="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="highlight" ${item?.highlight ? 'checked' : ''} class="accent-rose-600" />
          <span class="font-semibold text-slate-700">Tandai sebagai item perubahan/revisi (warna merah)</span>
        </label>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
          <i class="fa-solid fa-floppy-disk mr-1"></i>Simpan Item RKKL
        </button>
      </form>
      `
    );
  },

  submitRkklRevisiItem(e, side, akun, itemId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const state = this.getRkklRevisiState();
    const cur = state.years[this.rkklRevisiYear];
    const group = (cur[side] || []).find((g) => g.akun === akun);
    if (!group) return;
    const payload = {
      id: itemId || `rkkl_it_${Date.now()}`,
      uraian: String(fd.get('uraian') || '').trim(),
      vol: String(fd.get('vol') || '').trim(),
      harga: Number(fd.get('harga') || 0),
      jumlah: Number(fd.get('jumlah') || 0),
      highlight: fd.get('highlight') === 'on'
    };
    if (itemId) {
      const idx = group.items.findIndex((it) => it.id === itemId);
      if (idx >= 0) group.items[idx] = payload;
    } else {
      group.items.push(payload);
    }
    this.saveRkklRevisiState(state);
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Item RKKL berhasil disimpan.', 'success');
    this.render();
  },

  deleteRkklRevisiItem(side, akun, itemId) {
    if (!confirm('Hapus item rincian RKKL ini?')) return;
    const state = this.getRkklRevisiState();
    const cur = state.years[this.rkklRevisiYear];
    const group = (cur[side] || []).find((g) => g.akun === akun);
    if (!group) return;
    group.items = (group.items || []).filter((it) => it.id !== itemId);
    this.saveRkklRevisiState(state);
    window.AdmisiApp.toast('Item RKKL dihapus.', 'info');
    this.render();
  },

  openUpdateSerapanModal(yr) {
    const state = this.getRkklRevisiState();
    const cur = state.years[yr];
    if (!cur) return;
    window.AdmisiApp.openModal(
      `Update Realisasi Serapan Anggaran TA ${yr}`,
      `
      <form onsubmit="AdmisiModules.keuangan.submitUpdateSerapan(event, '${yr}')" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Total Realisasi / Serapan Anggaran TA ${yr} (Rp) *</label>
          <input type="number" min="0" name="realisasi_serapan" required value="${Number(cur.realisasi_serapan || 0)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <p class="text-[11px] text-slate-400 mt-1">Digunakan untuk tabel perbandingan persentase serapan anggaran antar tahun.</p>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">Simpan Realisasi TA ${yr}</button>
      </form>
      `
    );
  },

  submitUpdateSerapan(e, yr) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const state = this.getRkklRevisiState();
    if (state.years[yr]) {
      state.years[yr].realisasi_serapan = Number(fd.get('realisasi_serapan') || 0);
      this.saveRkklRevisiState(state);
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Serapan anggaran TA ${yr} diperbarui.`, 'success');
    this.render();
  },

  sync2027FromMaster() {
    const state = this.getRkklRevisiState();
    const built = this.buildRkklYearFromMaster('2027');
    if (state.years['2027'] && !confirm('Perbarui RKKL Awal & Revisi TA 2027 sesuai item terbaru di Master RKKL?')) return;
    state.years['2027'] = built;
    state.version = '2027_from_master';
    this.rkklRevisiYear = '2027';
    this.saveRkklRevisiState(state);
    window.AdmisiApp.toast('RKKL TA 2027 berhasil disinkronkan dari Master RKKL (template 2026).', 'success');
    this.render();
  },

  copyTemplateToYear(targetYear) {
    const state = this.getRkklRevisiState();
    const src = state.years['2026'] || state.years[this.rkklRevisiYear];
    if (!src) return;
    if (state.years[targetYear] && !confirm(`Template RKKL TA ${targetYear} sudah ada. Timpa dengan template TA 2026?`)) return;
    state.years[targetYear] = {
      ...JSON.parse(JSON.stringify(src)),
      tahun: String(targetYear),
      realisasi_serapan: 0
    };
    this.rkklRevisiYear = String(targetYear);
    this.saveRkklRevisiState(state);
    window.AdmisiApp.toast(`Template RKKL berhasil disalin ke TA ${targetYear}.`, 'success');
    this.render();
  },

  syncAwalToRevisi(yr) {
    if (!confirm('Salin ulang seluruh RKKL Awal ke kolom Revisi (Menjadi)? Perubahan revisi saat ini akan diganti.')) return;
    const state = this.getRkklRevisiState();
    if (state.years[yr]) {
      state.years[yr].revisi = JSON.parse(JSON.stringify(state.years[yr].awal));
      this.saveRkklRevisiState(state);
      window.AdmisiApp.toast('Kolom Revisi berhasil disinkronkan dari RKKL Awal.', 'success');
      this.render();
    }
  },

  async exportRkklRevisiExcel(mode = 'perbandingan') {
    if (typeof window.ExcelJS === 'undefined') {
      window.AdmisiApp.toast('Library ExcelJS belum termuat.', 'error');
      return;
    }
    const state = this.getRkklRevisiState();
    const cur = state.years[this.rkklRevisiYear];
    const db = window.AdmisiStore.getDB();
    const u = db.unit_settings || {};
    const pimpinan = u.pimpinan_unit || 'Basiran, MA';
    const jabatan = u.ttd_jabatan || 'Kepala Pusat Admisi dan Promosi';
    const nip = u.ttd_nip ? `NIP. ${u.ttd_nip}` : 'NIP. 197109192002121001';
    const tglStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    const wb = new window.ExcelJS.Workbook();
    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF94A3B8' } },
      left: { style: 'thin', color: { argb: 'FF94A3B8' } },
      bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
      right: { style: 'thin', color: { argb: 'FF94A3B8' } }
    };

    const addKopHeader = (ws, lastColLetter, titleText) => {
      ws.mergeCells(`A1:${lastColLetter}1`);
      ws.getCell('A1').value = 'KEMENTERIAN AGAMA REPUBLIK INDONESIA';
      ws.getCell('A1').font = { name: 'Arial', size: 11, bold: true };
      ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

      ws.mergeCells(`A2:${lastColLetter}2`);
      ws.getCell('A2').value = 'UNIVERSITAS ISLAM NEGERI SIBER SYEKH NURJATI CIREBON';
      ws.getCell('A2').font = { name: 'Arial', size: 13, bold: true };
      ws.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' };

      ws.mergeCells(`A3:${lastColLetter}3`);
      ws.getCell('A3').value = 'PUSAT ADMISI DAN PROMOSI';
      ws.getCell('A3').font = { name: 'Arial', size: 10, bold: true };
      ws.getCell('A3').alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getRow(3).eachCell((cell) => {
        cell.border = { bottom: { style: 'double', color: { argb: 'FF0F172A' } } };
      });

      ws.mergeCells(`A5:${lastColLetter}5`);
      ws.getCell('A5').value = titleText;
      ws.getCell('A5').font = { name: 'Arial', size: 11, bold: true };
      ws.getCell('A5').alignment = { horizontal: 'center', vertical: 'middle' };
    };

    const addSignatureBlock = (ws, colLetter) => {
      const start = ws.rowCount + 2;
      ws.getCell(`${colLetter}${start}`).value = `Cirebon, ${tglStr}`;
      ws.getCell(`${colLetter}${start}`).alignment = { horizontal: 'center' };
      ws.getCell(`${colLetter}${start + 1}`).value = 'Mengetahui,';
      ws.getCell(`${colLetter}${start + 1}`).alignment = { horizontal: 'center' };
      ws.getCell(`${colLetter}${start + 2}`).value = jabatan;
      ws.getCell(`${colLetter}${start + 2}`).font = { name: 'Arial', size: 10, bold: true };
      ws.getCell(`${colLetter}${start + 2}`).alignment = { horizontal: 'center' };
      ws.getCell(`${colLetter}${start + 6}`).value = pimpinan;
      ws.getCell(`${colLetter}${start + 6}`).font = { name: 'Arial', size: 10, bold: true, underline: true };
      ws.getCell(`${colLetter}${start + 6}`).alignment = { horizontal: 'center' };
      ws.getCell(`${colLetter}${start + 7}`).value = nip;
      ws.getCell(`${colLetter}${start + 7}`).alignment = { horizontal: 'center' };
    };

    if (mode === 'revisi_only') {
      const ws = wb.addWorksheet(`RKKL Revisi ${cur.tahun}`, {
        pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
      });
      ws.columns = [
        { width: 14 },
        { width: 58 },
        { width: 16 },
        { width: 18 },
        { width: 20 },
        { width: 12 }
      ];
      addKopHeader(ws, 'F', `RENCANA KERJA DAN ANGGARAN (RKKL REVISI) — TAHUN ANGGARAN ${cur.tahun}`);

      [cur.program, cur.kegiatan, cur.kro, cur.ro, cur.komponen].forEach((line, i) => {
        const rIdx = 7 + i;
        ws.mergeCells(`A${rIdx}:F${rIdx}`);
        const c = ws.getCell(`A${rIdx}`);
        c.value = line;
        c.font = { name: 'Arial', size: 9, bold: i === 0 || i === 4 };
      });

      const hdrRow = ws.addRow(['KODE / AKUN', 'URAIAN', 'VOLUME', 'HARGA SATUAN', 'JUMLAH', 'SUMBER DANA']);
      ws.spliceRows(12, 0);
      hdrRow.eachCell((cell, col) => {
        cell.font = { name: 'Arial', size: 10, bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
        cell.border = thinBorder;
        cell.alignment = { horizontal: col === 4 || col === 5 ? 'right' : col === 6 ? 'center' : 'left', vertical: 'middle' };
      });

      const totRevisi = this.calcRkklGroupTotal(cur.revisi);
      (cur.revisi || []).forEach((g) => {
        const tot = (g.items || []).reduce((s, i) => s + (Number(i.jumlah) || 0), 0);
        const gRow = ws.addRow([g.akun, g.nama_akun, '', '', tot, g.sumber_dana || 'BLU']);
        gRow.eachCell((cell, col) => {
          cell.font = { name: 'Arial', size: 10, bold: true };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
          cell.border = thinBorder;
          if (col === 5) {
            cell.numFmt = '#,##0';
            cell.alignment = { horizontal: 'right', vertical: 'middle' };
          } else if (col === 6) {
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
          }
        });
        (g.items || []).forEach((it) => {
          const iRow = ws.addRow(['', `- ${it.uraian}`, it.vol || '', Number(it.harga) || 0, Number(it.jumlah) || 0, '']);
          iRow.eachCell((cell, col) => {
            cell.font = { name: 'Arial', size: 9, color: { argb: it.highlight ? 'FFBE123C' : 'FF0F172A' } };
            cell.border = thinBorder;
            if (col === 2) cell.alignment = { wrapText: true, vertical: 'middle' };
            if (col === 3) cell.alignment = { horizontal: 'right', vertical: 'middle' };
            if (col === 4 || col === 5) {
              cell.numFmt = '#,##0';
              cell.alignment = { horizontal: 'right', vertical: 'middle' };
            }
          });
        });
      });

      const tRow = ws.addRow(['', 'TOTAL RKKL REVISI', '', '', totRevisi, 'BLU']);
      tRow.eachCell((cell, col) => {
        cell.font = { name: 'Arial', size: 10, bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
        cell.border = thinBorder;
        if (col === 5) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col === 6) {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
      });

      addSignatureBlock(ws, 'E');
      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `RKKL_Revisi_TA_${cur.tahun}.xlsx`;
      a.click();
      window.AdmisiApp.toast(`File Excel RKKL Revisi TA ${cur.tahun} berhasil diunduh.`, 'success');
      return;
    }

    const ws1 = wb.addWorksheet(`RKKL Awal vs Revisi ${cur.tahun}`, {
      pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
    });
    ws1.columns = [
      { width: 12 }, { width: 42 }, { width: 13 }, { width: 15 }, { width: 16 },
      { width: 6 },
      { width: 12 }, { width: 42 }, { width: 13 }, { width: 15 }, { width: 16 }
    ];
    addKopHeader(ws1, 'K', `PERBANDINGAN RKKL AWAL (SEMULA) VS REVISI (MENJADI) — TAHUN ANGGARAN ${cur.tahun}`);

    ws1.mergeCells('A7:K7');
    ws1.getCell('A7').value = `${cur.program} | ${cur.komponen}`;
    ws1.getCell('A7').font = { name: 'Arial', size: 9, bold: true };

    const hdr1 = ws1.addRow(['AKUN', 'URAIAN AWAL (SEMULA)', 'VOL', 'HARGA', 'JUMLAH', '-->', 'AKUN', 'URAIAN REVISI (MENJADI)', 'VOL', 'HARGA', 'JUMLAH']);
    hdr1.eachCell((cell, col) => {
      cell.font = { name: 'Arial', size: 9, bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      cell.border = thinBorder;
      cell.alignment = { horizontal: [4, 5, 10, 11].includes(col) ? 'right' : col === 6 ? 'center' : 'left', vertical: 'middle' };
    });

    (cur.awal || []).forEach((g) => {
      const rg = (cur.revisi || []).find((x) => x.akun === g.akun) || { items: [] };
      const totA = (g.items || []).reduce((s, i) => s + (Number(i.jumlah) || 0), 0);
      const totR = (rg.items || []).reduce((s, i) => s + (Number(i.jumlah) || 0), 0);
      const gRow = ws1.addRow([g.akun, g.nama_akun, '', '', totA, '-->', g.akun, rg.nama_akun || g.nama_akun, '', '', totR]);
      gRow.eachCell((cell, col) => {
        cell.font = { name: 'Arial', size: 9, bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
        cell.border = thinBorder;
        if ([5, 11].includes(col)) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col === 6) {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
      });
      const maxLen = Math.max((g.items || []).length, (rg.items || []).length);
      for (let i = 0; i < maxLen; i++) {
        const ia = (g.items || [])[i];
        const ir = (rg.items || [])[i];
        const r = ws1.addRow([
          '', ia ? `- ${ia.uraian}` : '', ia?.vol || '', ia ? Number(ia.harga) || 0 : '', ia ? Number(ia.jumlah) || 0 : '',
          '',
          '', ir ? `- ${ir.uraian}` : '', ir?.vol || '', ir ? Number(ir.harga) || 0 : '', ir ? Number(ir.jumlah) || 0 : ''
        ]);
        r.eachCell((cell, col) => {
          cell.font = { name: 'Arial', size: 9 };
          cell.border = thinBorder;
          if (col === 2 || col === 8) cell.alignment = { wrapText: true, vertical: 'middle' };
          if ([4, 5, 10, 11].includes(col) && typeof cell.value === 'number') {
            cell.numFmt = '#,##0';
            cell.alignment = { horizontal: 'right', vertical: 'middle' };
          }
        });
      }
    });

    const totRow1 = ws1.addRow(['', 'TOTAL RKKL AWAL', '', '', this.calcRkklGroupTotal(cur.awal), '-->', '', 'TOTAL RKKL REVISI', '', '', this.calcRkklGroupTotal(cur.revisi)]);
    totRow1.eachCell((cell, col) => {
      cell.font = { name: 'Arial', size: 10, bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
      cell.border = thinBorder;
      if ([5, 11].includes(col)) {
        cell.numFmt = '#,##0';
        cell.alignment = { horizontal: 'right', vertical: 'middle' };
      } else if (col === 6) {
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      }
    });
    addSignatureBlock(ws1, 'I');

    const ws2 = wb.addWorksheet('Perbandingan Serapan', {
      pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
    });
    ws2.columns = [{ width: 18 }, { width: 22 }, { width: 22 }, { width: 22 }, { width: 22 }, { width: 14 }];
    addKopHeader(ws2, 'F', 'PERBANDINGAN PAGU & SERAPAN ANGGARAN LINTAS TAHUN');
    const hdr2 = ws2.addRow(['TAHUN', 'PAGU AWAL', 'PAGU REVISI', 'REALISASI SERAPAN', 'SISA', '% SERAPAN']);
    hdr2.eachCell((cell, col) => {
      cell.font = { name: 'Arial', size: 10, bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      cell.border = thinBorder;
      cell.alignment = { horizontal: col >= 2 ? 'right' : 'left', vertical: 'middle' };
    });
    Object.keys(state.years || {}).sort().forEach((yr) => {
      const yData = state.years[yr];
      const pA = this.calcRkklGroupTotal(yData.awal);
      const pR = this.calcRkklGroupTotal(yData.revisi);
      const real = Number(yData.realisasi_serapan) || 0;
      const basis = pR > 0 ? pR : pA;
      const rr = ws2.addRow([`TA ${yr}`, pA, pR, real, basis - real, `${basis > 0 ? Math.round((real / basis) * 1000) / 10 : 0}%`]);
      rr.eachCell((cell, col) => {
        cell.font = { name: 'Arial', size: 10 };
        cell.border = thinBorder;
        if (col >= 2 && col <= 5) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col === 6) {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        }
      });
    });
    addSignatureBlock(ws2, 'E');

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `RKKL_Awal_vs_Revisi_TA_${cur.tahun}.xlsx`;
    a.click();
    window.AdmisiApp.toast('File Excel RKKL Awal vs Revisi berhasil diunduh.', 'success');
  },

  printRkklRevisiReport(mode = 'perbandingan') {
    const state = this.getRkklRevisiState();
    const cur = state.years[this.rkklRevisiYear];
    const { escapeHtml } = window.AdmisiUtils;
    const fmtNum = (n) => (Number(n) || 0).toLocaleString('id-ID');
    const sigHtml = typeof window.AdmisiUtils.buildPrintSignatureHtml === 'function' ? window.AdmisiUtils.buildPrintSignatureHtml() : '';
    const isRevisiOnly = mode === 'revisi_only';

    const buildRows = (groups) => (groups || []).map((g) => {
      const tot = (g.items || []).reduce((s, it) => s + (Number(it.jumlah) || 0), 0);
      return `
        <tr style="background:#f1f5f9;font-weight:bold;">
          <td>${escapeHtml(g.akun)}</td><td>${escapeHtml(g.nama_akun)}</td><td></td><td></td><td class="num">${fmtNum(tot)}</td><td>${escapeHtml(g.sumber_dana || 'BLU')}</td>
        </tr>
        ${(g.items || []).map((it) => `<tr><td></td><td>- ${escapeHtml(it.uraian)}</td><td class="num">${escapeHtml(it.vol || '')}</td><td class="num">${fmtNum(it.harga)}</td><td class="num">${fmtNum(it.jumlah)}</td><td></td></tr>`).join('')}
      `;
    }).join('');

    const kopHtml = `
      <div style="text-align:center;border-bottom:3px double #0f172a;padding-bottom:8px;margin-bottom:12px;">
        <div style="font-size:12px;font-weight:700;">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
        <div style="font-size:15px;font-weight:800;">UNIVERSITAS ISLAM NEGERI SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:11px;font-weight:700;">PUSAT ADMISI DAN PROMOSI</div>
      </div>
      <h3 style="text-align:center;margin:6px 0 4px;">${isRevisiOnly ? 'RENCANA KERJA DAN ANGGARAN (RKKL REVISI)' : 'PERBANDINGAN RKKL AWAL VS REVISI'} — TAHUN ANGGARAN ${escapeHtml(cur.tahun)}</h3>
      <div style="font-size:9px;color:#334155;margin-bottom:8px;">
        <div><strong>${escapeHtml(cur.program)}</strong></div>
        <div>${escapeHtml(cur.kegiatan)} &bull; ${escapeHtml(cur.ro)}</div>
        <div><strong>${escapeHtml(cur.komponen)}</strong></div>
      </div>
    `;

    const tablesHtml = isRevisiOnly ? `
      <div>
        <div style="font-weight:bold;margin-bottom:4px;">RKKL REVISI (MENJADI) — Total Pagu: Rp ${fmtNum(this.calcRkklGroupTotal(cur.revisi))}</div>
        <table><thead><tr><th>Akun</th><th>Uraian</th><th>Vol</th><th class="num">Harga</th><th class="num">Jumlah</th><th>SD</th></tr></thead><tbody>${buildRows(cur.revisi)}</tbody></table>
      </div>
    ` : `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div>
          <div style="font-weight:bold;margin-bottom:4px;">RKKL AWAL (PERENCANAAN) — Total: Rp ${fmtNum(this.calcRkklGroupTotal(cur.awal))}</div>
          <table><thead><tr><th>Akun</th><th>Uraian</th><th>Vol</th><th class="num">Harga</th><th class="num">Jumlah</th><th>SD</th></tr></thead><tbody>${buildRows(cur.awal)}</tbody></table>
        </div>
        <div>
          <div style="font-weight:bold;margin-bottom:4px;">RKKL REVISI (MENJADI) — Total: Rp ${fmtNum(this.calcRkklGroupTotal(cur.revisi))}</div>
          <table><thead><tr><th>Akun</th><th>Uraian</th><th>Vol</th><th class="num">Harga</th><th class="num">Jumlah</th><th>SD</th></tr></thead><tbody>${buildRows(cur.revisi)}</tbody></table>
        </div>
      </div>
    `;

    const printStyles = `
      <style id="rpd-print-style">
        @media print {
          @page { margin: 0; size: landscape; }
          body > *:not(#rpd-print-area) { display: none !important; }
          #rpd-print-area { display: block !important; position: static !important; width: 100% !important; padding: 8mm 10mm !important; box-sizing: border-box !important; background: #fff !important; color: #0f172a !important; font-family: Arial, sans-serif !important; font-size: 9px !important; }
          #rpd-print-area table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
          #rpd-print-area th, #rpd-print-area td { border: 1px solid #94a3b8; padding: 3px 4px; text-align: left; }
          #rpd-print-area th { background: #f1f5f9 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-weight: 700; }
          #rpd-print-area .num { text-align: right; white-space: nowrap; }
        }
      </style>
    `;

    let oldStyle = document.getElementById('rpd-print-style');
    if (oldStyle) oldStyle.remove();
    document.head.insertAdjacentHTML('beforeend', printStyles);

    let printArea = document.getElementById('rpd-print-area');
    if (!printArea) {
      printArea = document.createElement('div');
      printArea.id = 'rpd-print-area';
      printArea.className = 'hidden';
      document.body.appendChild(printArea);
    }
    printArea.innerHTML = `${kopHtml}${tablesHtml}${sigHtml}`;

    window.AdmisiApp.openModal(
      `Preview Cetak RKKL Awal vs Revisi TA ${escapeHtml(cur.tahun)}`,
      `
      <div class="space-y-3">
        <div class="flex items-center justify-between pb-2 border-b border-slate-200">
          <span class="text-xs text-slate-600">Preview dokumen perbandingan RKKL siap cetak.</span>
          <button type="button" onclick="window.print()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
            <i class="fa-solid fa-print mr-1.5"></i>Cetak / Simpan PDF
          </button>
        </div>
        <div class="overflow-x-auto max-h-[60vh] border border-slate-200 rounded-xl p-3 bg-white text-[10px]">
          <style>
            .rkkl-prev table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 9px; }
            .rkkl-prev th, .rkkl-prev td { border: 1px solid #94a3b8; padding: 3px 4px; text-align: left; }
            .rkkl-prev th { background: #f1f5f9; font-weight: 700; }
            .rkkl-prev .num { text-align: right; white-space: nowrap; }
          </style>
          <div class="rkkl-prev">${kopHtml}${tablesHtml}${sigHtml}</div>
        </div>
      </div>
      `
    );
    setTimeout(() => {
      try { window.print(); } catch (_) {}
    }, 250);
  }
};
