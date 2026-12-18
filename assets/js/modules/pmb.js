window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.pmb = {
  activeTab: 'data', // 'data' | 'compare'
  selectedYear: 2026,
  compareYearA: 2025,
  compareYearB: 2026,
  jalurFilter: 'all', // 'all' | 'span' | 'um' | 'mandiri'
  searchQuery: '',
  compareTrendFilter: 'all', // 'all' | 'up' | 'down'

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  setYear(yr) {
    this.selectedYear = Number(yr) || 2026;
    this.render();
  },

  setJalur(j) {
    this.jalurFilter = j;
    this.render();
  },

  setSearch(q) {
    this.searchQuery = q;
    this.render();
  },

  setCompareTrend(t) {
    this.compareTrendFilter = t;
    this.render();
  },

  setCompareYears(a, b) {
    this.compareYearA = Number(a) || 2025;
    this.compareYearB = Number(b) || 2026;
    this.render();
  },

  getYearRows(year) {
    const db = window.AdmisiStore.getDB();
    return (db.pmb_data || [])
      .filter((r) => Number(r.tahun) === Number(year))
      .sort((a, b) => (a.no_urut || 0) - (b.no_urut || 0));
  },

  getTotalDaftar(r) {
    return (Number(r.span?.j_daftar) || 0) + (Number(r.um?.j_daftar) || 0) + (Number(r.mandiri?.j_daftar) || 0);
  },

  getTotalLulus(r) {
    return (Number(r.span?.j_lulus) || 0) + (Number(r.um?.j_lulus) || 0) + (Number(r.mandiri?.j_lulus) || 0);
  },

  getTotalRegist(r) {
    return (Number(r.span?.regist) || 0) + (Number(r.um?.regist) || 0) + (Number(r.mandiri?.regist) || 0);
  },

  getTotalBayar(r) {
    return (Number(r.span?.bayar) || 0) + (Number(r.um?.bayar) || 0) + (Number(r.mandiri?.bayar) || 0);
  },

  render() {
    const tabs = [
      { id: 'data', label: 'Data Rekap PMB', icon: 'fa-table' },
      { id: 'rekap_total', label: 'Rekap Keseluruhan', icon: 'fa-layer-group' },
      { id: 'compare', label: `Perbandingan (${this.compareYearA} vs ${this.compareYearB})`, icon: 'fa-chart-line' }
    ];

    const html = `
      <div class="space-y-5">
        <!-- Sub-tabs Navigation -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
          <div class="flex flex-wrap items-center gap-2">
            ${tabs.map((t) => `
              <button onclick="AdmisiModules.pmb.setTab('${t.id}')" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                this.activeTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }">
                <i class="fa-solid ${t.icon}"></i>
                <span>${t.label}</span>
              </button>
            `).join('')}
            ${this.activeTab === 'data' || this.activeTab === 'rekap_total' ? `
              <div class="flex items-center gap-1.5 ml-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
                <span class="text-[11px] font-bold text-slate-500">Kategori Tahun:</span>
                <select onchange="AdmisiModules.pmb.setYear(this.value)" class="text-xs font-extrabold text-indigo-700 bg-transparent focus:outline-none cursor-pointer">
                  ${[2024, 2025, 2026, 2027, 2028].map((yr) => `<option value="${yr}" ${this.selectedYear === yr ? 'selected' : ''}>PMB ${yr}</option>`).join('')}
                </select>
              </div>
            ` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="AdmisiModules.pmb.printPmbReport(AdmisiModules.pmb.selectedYear)" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1.5"></i>Cetak Laporan Resmi
            </button>
            <button onclick="AdmisiModules.pmb.backupAllYearsToDrive()" class="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold inline-flex items-center cursor-pointer" title="Backup Excel PMB Semua Tahun ke Google Drive &amp; Unduh">
              <i class="fa-brands fa-google-drive text-indigo-600 mr-1.5"></i>Backup PMB ke Google Drive
            </button>
            <button onclick="AdmisiModules.pmb.downloadExcelTemplate()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel text-emerald-600 mr-1.5"></i>Template Excel
            </button>
            <label class="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-upload mr-1.5"></i>Upload Excel/CSV
              <input type="file" accept=".xlsx,.xls,.csv" onchange="AdmisiModules.pmb.handleExcelUpload(event)" class="hidden" />
            </label>
          </div>
        </div>

        <div>
          ${this.activeTab === 'compare'
            ? this.renderCompareTab()
            : this.activeTab === 'rekap_total'
              ? this.renderRekapKeseluruhanTab(this.selectedYear)
              : this.renderYearTab(this.selectedYear)}
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
    if (this.activeTab === 'compare') {
      this.renderCompareChart();
    }
  },

  renderYearTab(year) {
    const rows = this.getYearRows(year);
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { formatNumber, escapeHtml } = window.AdmisiUtils;

    const q = this.searchQuery.toLowerCase();
    const filtered = rows.filter((r) =>
      !q || (r.nama_prodi || '').toLowerCase().includes(q) || (r.id_prodi || '').toLowerCase().includes(q)
    );

    const sumKuota = filtered.reduce((s, r) => s + (Number(r.kuota_pmb) || 0), 0);
    const sumDaftar = filtered.reduce((s, r) => s + this.getTotalDaftar(r), 0);
    const sumLulus = filtered.reduce((s, r) => s + this.getTotalLulus(r), 0);
    const sumRegist = filtered.reduce((s, r) => s + this.getTotalRegist(r), 0);
    const sumBayar = filtered.reduce((s, r) => s + this.getTotalBayar(r), 0);

    const showSpan = this.jalurFilter === 'all' || this.jalurFilter === 'span';
    const showUm = this.jalurFilter === 'all' || this.jalurFilter === 'um';
    const showMandiri = this.jalurFilter === 'all' || this.jalurFilter === 'mandiri';

    const sumField = (jalur, field) => filtered.reduce((s, r) => s + (Number(r[jalur]?.[field]) || 0), 0);

    const renderJalurGroupHeader = (label, bgCls) => `
      <th colspan="12" class="border border-slate-300 px-2 py-1.5 text-center font-extrabold ${bgCls}">${label} ${year}</th>
    `;

    const renderJalurSubHeader1 = (bgCls) => `
      <th colspan="3" class="border border-slate-300 px-1 py-1 text-center ${bgCls}">Kuota</th>
      <th colspan="4" class="border border-slate-300 px-1 py-1 text-center ${bgCls}">Daftar</th>
      <th colspan="3" class="border border-slate-300 px-1 py-1 text-center ${bgCls}">Lulus</th>
      <th colspan="2" class="border border-slate-300 px-1 py-1 text-center bg-amber-50 text-amber-900">Camaba</th>
    `;

    const renderJalurSubHeader2 = () => `
      <th class="border border-slate-300 px-1.5 py-1 text-center">K.Awal</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center">K.Baru</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center">K.Akhir</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center">Pil.1</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center">Pil.2</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center">Pil.3</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center font-extrabold">J.Daftar</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center">Lulus</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center">Afirm</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center font-extrabold">J.Lulus</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center bg-orange-50/70">Regist</th>
      <th class="border border-slate-300 px-1.5 py-1 text-center bg-orange-50/70">Bayar</th>
    `;

    const renderJalurCells = (jObj) => {
      const j = jObj || {};
      const fmtCell = (v, blankIfEmpty = false) => {
        if (v === '-') return '-';
        if (v === '' || v === null || v === undefined) return blankIfEmpty ? '' : '0';
        return formatNumber(v);
      };
      return `
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${formatNumber(j.k_awal)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${fmtCell(j.k_baru)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${fmtCell(j.k_akhir)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${formatNumber(j.pil_1)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${formatNumber(j.pil_2)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${formatNumber(j.pil_3)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right font-bold text-slate-900 bg-slate-50/70">${formatNumber(j.j_daftar)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${formatNumber(j.lulus)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right">${fmtCell(j.afirm, true)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right font-bold text-emerald-700">${formatNumber(j.j_lulus)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right bg-orange-50/40 font-semibold">${formatNumber(j.regist)}</td>
        <td class="border border-slate-200 px-1.5 py-1.5 text-right bg-orange-50/40 font-semibold">${formatNumber(j.bayar)}</td>
      `;
    };

    const renderJalurTotals = (jalurKey) => `
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'k_awal'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'k_baru'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'k_akhir'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'pil_1'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'pil_2'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'pil_3'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right font-extrabold">${formatNumber(sumField(jalurKey, 'j_daftar'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'lulus'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'afirm'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right font-extrabold">${formatNumber(sumField(jalurKey, 'j_lulus'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'regist'))}</td>
      <td class="border border-slate-300 px-1.5 py-2 text-right">${formatNumber(sumField(jalurKey, 'bayar'))}</td>
    `;

    return `
      <div class="space-y-5">
        <!-- 5 KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Kuota PMB ${year}</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${formatNumber(sumKuota)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Pendaftar</div>
            <div class="text-xl font-extrabold text-indigo-600 mt-1">${formatNumber(sumDaftar)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Lulus</div>
            <div class="text-xl font-extrabold text-emerald-600 mt-1">${formatNumber(sumLulus)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Camaba Registrasi</div>
            <div class="text-xl font-extrabold text-amber-600 mt-1">${formatNumber(sumRegist)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs col-span-2 sm:col-span-1">
            <div class="text-[11px] font-bold uppercase text-slate-400">Camaba Bayar</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${formatNumber(sumBayar)}</div>
          </div>
        </div>

        <!-- Ringkasan per Fakultas & Rasio Lulus vs Daftar Ulang (%) -->
        ${this.renderFakultasSummaryCard(filtered, year)}

        <!-- Toolbar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 print:hidden">
          <div class="flex flex-wrap items-center gap-2">
            <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.pmb.setSearch(this.value)" placeholder="Cari ID / Nama Prodi..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <div class="inline-flex rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              ${[
                { id: 'all', label: 'Semua Jalur' },
                { id: 'span', label: 'SPAN-PTKIN' },
                { id: 'um', label: 'UM-PTKIN' },
                { id: 'mandiri', label: 'SPMB Mandiri' }
              ].map((j) => `
                <button onclick="AdmisiModules.pmb.setJalur('${j.id}')" class="px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                  this.jalurFilter === j.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }">${j.label}</button>
              `).join('')}
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${year === 2027 && rows.length === 0 ? `
              <button onclick="AdmisiModules.pmb.copyFrom2026()" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-copy mr-1"></i>Salin Daftar Prodi 2026
              </button>
            ` : ''}
            <button onclick="AdmisiModules.pmb.openEditModal(${year}, null)" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-plus mr-1"></i>Input Manual Prodi
            </button>
            <button onclick="AdmisiModules.pmb.openExportPrintModal(${year}, 'excel')" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel (.xlsx)
            </button>
            <button onclick="AdmisiModules.pmb.openExportPrintModal(${year}, 'csv')" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV
            </button>
            <button onclick="AdmisiModules.pmb.openExportPrintModal(${year}, 'print')" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak
            </button>
          </div>
        </div>

        <!-- Multi-Jalur Table -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          ${filtered.length === 0 ? `
            <div class="py-12 text-center text-xs text-slate-400">
              <i class="fa-solid fa-graduation-cap text-3xl text-slate-300 mb-2"></i>
              <p>Belum ada data PMB ${year}. Klik <strong>Input Manual Prodi</strong>, <strong>Upload Excel/CSV</strong>, atau <strong>Salin Daftar Prodi 2026</strong>.</p>
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full border-collapse text-[11px] whitespace-nowrap">
                <thead>
                  <tr class="bg-slate-100 text-slate-800">
                    <th rowspan="3" class="border border-slate-300 px-2 py-2 text-center">No</th>
                    <th rowspan="3" class="border border-slate-300 px-2 py-2 text-center">ID.Prodi</th>
                    <th rowspan="3" class="border border-slate-300 px-3 py-2 text-left min-w-[200px]">Program Studi</th>
                    <th rowspan="3" class="border border-slate-300 px-2 py-2 text-center">Kuota<br/>PMB ${year}</th>
                    ${showSpan ? renderJalurGroupHeader('SPAN-PTKIN', 'bg-sky-50 text-sky-900') : ''}
                    ${showUm ? renderJalurGroupHeader('UM-PTKIN', 'bg-emerald-50 text-emerald-900') : ''}
                    ${showMandiri ? renderJalurGroupHeader('SPMB-MANDIRI', 'bg-amber-50 text-amber-900') : ''}
                    <th rowspan="3" class="border border-slate-300 px-2 py-2 text-center print:hidden">Aksi</th>
                  </tr>
                  <tr class="bg-slate-50 text-slate-700 font-bold">
                    ${showSpan ? renderJalurSubHeader1('bg-sky-50/60') : ''}
                    ${showUm ? renderJalurSubHeader1('bg-emerald-50/60') : ''}
                    ${showMandiri ? renderJalurSubHeader1('bg-amber-50/60') : ''}
                  </tr>
                  <tr class="bg-slate-50 text-slate-600 font-semibold">
                    ${showSpan ? renderJalurSubHeader2() : ''}
                    ${showUm ? renderJalurSubHeader2() : ''}
                    ${showMandiri ? renderJalurSubHeader2() : ''}
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map((r) => `
                    <tr class="hover:bg-indigo-50/30">
                      <td class="border border-slate-200 px-2 py-1.5 text-center text-slate-500">${r.no_urut}</td>
                      <td class="border border-slate-200 px-2 py-1.5 text-center font-mono text-slate-600">${escapeHtml(r.id_prodi)}</td>
                      <td class="border border-slate-200 px-3 py-1.5 font-semibold text-slate-900">${escapeHtml(r.nama_prodi)}</td>
                      <td class="border border-slate-200 px-2 py-1.5 text-right font-bold text-slate-800">${formatNumber(r.kuota_pmb)}</td>
                      ${showSpan ? renderJalurCells(r.span) : ''}
                      ${showUm ? renderJalurCells(r.um) : ''}
                      ${showMandiri ? renderJalurCells(r.mandiri) : ''}
                      <td class="border border-slate-200 px-2 py-1.5 text-center print:hidden">
                        ${roleCfg.canEdit ? `
                          <button onclick="AdmisiModules.pmb.openEditModal(${year}, '${r.id}')" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold mr-1 cursor-pointer" title="Edit">
                            <i class="fa-solid fa-pen-to-square"></i>
                          </button>
                        ` : '<span class="text-[10px] text-slate-400">Read-only</span>'}
                        ${roleCfg.canDelete ? `
                          <button onclick="AdmisiModules.pmb.deleteRow('${r.id}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer" title="Hapus">
                            <i class="fa-solid fa-trash-can"></i>
                          </button>
                        ` : ''}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
                <tfoot>
                  <tr class="bg-slate-100 font-extrabold text-slate-900">
                    <td colspan="3" class="border border-slate-300 px-3 py-2 text-center uppercase">Jumlah (${filtered.length} Prodi)</td>
                    <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(sumKuota)}</td>
                    ${showSpan ? renderJalurTotals('span') : ''}
                    ${showUm ? renderJalurTotals('um') : ''}
                    ${showMandiri ? renderJalurTotals('mandiri') : ''}
                    <td class="border border-slate-300 px-2 py-2 print:hidden"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  },

  renderCompareTab() {
    const yrA = Number(this.compareYearA) || 2025;
    const yrB = Number(this.compareYearB) || 2026;
    const rows2026 = this.getYearRows(yrA);
    const rows2027 = this.getYearRows(yrB);
    const { formatNumber, escapeHtml } = window.AdmisiUtils;

    const sumJalur = (rows, key) => rows.reduce((s, r) => s + (Number(r[key]?.j_daftar) || 0), 0);
    const total2026 = rows2026.reduce((s, r) => s + this.getTotalDaftar(r), 0);
    const total2027 = rows2027.reduce((s, r) => s + this.getTotalDaftar(r), 0);

    const diffTotal = total2027 - total2026;
    const pctTotal = total2026 > 0 ? ((diffTotal / total2026) * 100).toFixed(1) : '0.0';

    const span26 = sumJalur(rows2026, 'span');
    const span27 = sumJalur(rows2027, 'span');
    const um26 = sumJalur(rows2026, 'um');
    const um27 = sumJalur(rows2027, 'um');
    const man26 = sumJalur(rows2026, 'mandiri');
    const man27 = sumJalur(rows2027, 'mandiri');

    const trendBadge = (v26, v27) => {
      if (v27 > v26) return `<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">&#9650; Meningkat (+${formatNumber(v27 - v26)})</span>`;
      if (v27 < v26) return `<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">&#9660; Menurun (${formatNumber(v27 - v26)})</span>`;
      return `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">&bull; Tetap</span>`;
    };

    const prodiMap = {};
    rows2026.forEach((r) => { prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, r26: r, r27: null }; });
    rows2027.forEach((r) => {
      if (prodiMap[r.id_prodi]) prodiMap[r.id_prodi].r27 = r;
      else prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, r26: null, r27: r };
    });

    const compared = Object.values(prodiMap).map((p) => {
      const d26 = p.r26 ? this.getTotalDaftar(p.r26) : 0;
      const d27 = p.r27 ? this.getTotalDaftar(p.r27) : 0;
      const diff = d27 - d26;
      const pct = d26 > 0 ? ((diff / d26) * 100).toFixed(1) : (d27 > 0 ? '100.0' : '0.0');
      return { ...p, d26, d27, diff, pct };
    }).filter((p) => {
      if (this.compareTrendFilter === 'up') return p.diff > 0;
      if (this.compareTrendFilter === 'down') return p.diff < 0;
      return true;
    });

    return `
      <div class="space-y-6">
        <!-- Year Selector Bar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Filter Tahun Perbandingan PMB</h3>
            <p class="text-xs text-slate-500">Pilih dua tahun PMB yang ingin dibandingkan (mis. 2025 vs 2026 atau 2026 vs 2027).</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <select onchange="AdmisiModules.pmb.setCompareYears(this.value, AdmisiModules.pmb.compareYearB)" class="px-3 py-1.5 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white">
              ${[2024, 2025, 2026, 2027, 2028].map((yr) => `<option value="${yr}" ${yrA === yr ? 'selected' : ''}>Tahun ${yr}</option>`).join('')}
            </select>
            <span class="font-extrabold text-slate-400">vs</span>
            <select onchange="AdmisiModules.pmb.setCompareYears(AdmisiModules.pmb.compareYearA, this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 font-bold text-indigo-700 bg-white">
              ${[2024, 2025, 2026, 2027, 2028].map((yr) => `<option value="${yr}" ${yrB === yr ? 'selected' : ''}>Tahun ${yr}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Overall & Per-Jalur Comparison Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Pendaftar Keseluruhan</div>
            <div class="flex items-baseline gap-2 mt-1">
              <span class="text-lg font-extrabold text-slate-900">${formatNumber(total2027)}</span>
              <span class="text-xs text-slate-400">vs ${formatNumber(total2026)} (${yrA})</span>
            </div>
            <div class="mt-2">${trendBadge(total2026, total2027)} <span class="text-[11px] font-bold text-slate-500 ml-1">(${pctTotal}%)</span></div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-sky-600">SPAN-PTKIN</div>
            <div class="flex items-baseline gap-2 mt-1">
              <span class="text-lg font-extrabold text-slate-900">${formatNumber(span27)}</span>
              <span class="text-xs text-slate-400">vs ${formatNumber(span26)}</span>
            </div>
            <div class="mt-2">${trendBadge(span26, span27)}</div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-emerald-600">UM-PTKIN</div>
            <div class="flex items-baseline gap-2 mt-1">
              <span class="text-lg font-extrabold text-slate-900">${formatNumber(um27)}</span>
              <span class="text-xs text-slate-400">vs ${formatNumber(um26)}</span>
            </div>
            <div class="mt-2">${trendBadge(um26, um27)}</div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-amber-600">SPMB Mandiri</div>
            <div class="flex items-baseline gap-2 mt-1">
              <span class="text-lg font-extrabold text-slate-900">${formatNumber(man27)}</span>
              <span class="text-xs text-slate-400">vs ${formatNumber(man26)}</span>
            </div>
            <div class="mt-2">${trendBadge(man26, man27)}</div>
          </div>
        </div>

        <!-- Comparison Chart -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 class="text-sm font-bold text-slate-900 mb-1">Grafik Perbandingan Pendaftar PMB ${yrA} vs ${yrB} per Jalur</h3>
          <p class="text-xs text-slate-500 mb-4">Perbandingan jumlah pendaftar SPAN-PTKIN, UM-PTKIN, dan SPMB Mandiri</p>
          <div class="h-64">
            <canvas id="pmb-compare-chart"></canvas>
          </div>
        </div>

        <!-- Per-Prodi Comparison Table -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Perbandingan Pendaftar Setiap Prodi (${yrA} vs ${yrB})</h3>
              <p class="text-xs text-slate-500">Pantau prodi mana saja yang mengalami peningkatan atau penurunan pendaftar</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 print:hidden">
              <select onchange="AdmisiModules.pmb.setCompareTrend(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold">
                <option value="all" ${this.compareTrendFilter === 'all' ? 'selected' : ''}>Semua Tren (${compared.length})</option>
                <option value="up" ${this.compareTrendFilter === 'up' ? 'selected' : ''}>Meningkat Saja</option>
                <option value="down" ${this.compareTrendFilter === 'down' ? 'selected' : ''}>Menurun Saja</option>
              </select>
              <button onclick="AdmisiModules.pmb.exportComparisonExcel()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel (.xlsx)
              </button>
              <button onclick="AdmisiModules.pmb.exportComparisonCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1"></i>CSV
              </button>
              <button onclick="AdmisiModules.pmb.printCompareReport()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1"></i>Cetak
              </button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">ID &amp; Program Studi</th>
                  <th class="pb-2.5 pr-3 text-right">Pendaftar ${yrA}</th>
                  <th class="pb-2.5 pr-3 text-right">Pendaftar ${yrB}</th>
                  <th class="pb-2.5 pr-3 text-right">Selisih</th>
                  <th class="pb-2.5 text-right">Status Tren</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${compared.map((p) => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="py-2.5 pr-3">
                      <span class="font-mono text-slate-400 mr-1.5">${escapeHtml(p.id_prodi)}</span>
                      <span class="font-bold text-slate-900">${escapeHtml(p.nama_prodi)}</span>
                    </td>
                    <td class="py-2.5 pr-3 text-right font-semibold text-slate-700">${formatNumber(p.d26)}</td>
                    <td class="py-2.5 pr-3 text-right font-extrabold text-indigo-700">${formatNumber(p.d27)}</td>
                    <td class="py-2.5 pr-3 text-right font-bold ${p.diff > 0 ? 'text-emerald-600' : p.diff < 0 ? 'text-rose-600' : 'text-slate-500'}">
                      ${p.diff > 0 ? '+' : ''}${formatNumber(p.diff)} (${p.pct}%)
                    </td>
                    <td class="py-2.5 text-right whitespace-nowrap">${trendBadge(p.d26, p.d27)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderCompareChart() {
    const canvas = document.getElementById('pmb-compare-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    const yrA = Number(this.compareYearA) || 2025;
    const yrB = Number(this.compareYearB) || 2026;
    const rows2026 = this.getYearRows(yrA);
    const rows2027 = this.getYearRows(yrB);
    const sumJalur = (rows, key) => rows.reduce((s, r) => s + (Number(r[key]?.j_daftar) || 0), 0);

    if (this._chartInstance) this._chartInstance.destroy();
    this._chartInstance = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['SPAN-PTKIN', 'UM-PTKIN', 'SPMB Mandiri'],
        datasets: [
          {
            label: `Pendaftar PMB ${yrA}`,
            data: [sumJalur(rows2026, 'span'), sumJalur(rows2026, 'um'), sumJalur(rows2026, 'mandiri')],
            backgroundColor: '#00873E',
            borderRadius: 6
          },
          {
            label: `Pendaftar PMB ${yrB}`,
            data: [sumJalur(rows2027, 'span'), sumJalur(rows2027, 'um'), sumJalur(rows2027, 'mandiri')],
            backgroundColor: '#B8862D',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 8 } }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          x: { grid: { display: false } }
        }
      }
    });
  },

  openEditModal(year, id) {
    const db = window.AdmisiStore.getDB();
    const existing = id ? (db.pmb_data || []).find((x) => x.id === id) : null;
    const r = existing || {
      tahun: year, no_urut: this.getYearRows(year).length + 1, id_prodi: '', nama_prodi: '', kuota_pmb: 0,
      span: { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 },
      um: { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 },
      mandiri: { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 }
    };
    const { escapeHtml } = window.AdmisiUtils;

    const jalurFields = (prefix, title, j) => `
      <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
        <div class="text-xs font-extrabold text-indigo-700">${title}</div>
        <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px]">
          ${[
            ['k_awal', 'K.Awal'], ['k_baru', 'K.Baru'], ['k_akhir', 'K.Akhir'],
            ['pil_1', 'Pil.1'], ['pil_2', 'Pil.2'], ['pil_3', 'Pil.3'],
            ['j_daftar', 'J.Daftar'], ['lulus', 'Lulus'], ['afirm', 'Afirm'],
            ['j_lulus', 'J.Lulus'], ['regist', 'Regist'], ['bayar', 'Bayar']
          ].map(([k, lbl]) => `
            <div>
              <label class="block text-[10px] font-semibold text-slate-500">${lbl}</label>
              <input name="${prefix}_${k}" type="number" min="0" value="${Number(j?.[k]) || 0}" class="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs" />
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const body = `
      <form onsubmit="AdmisiModules.pmb.submitManual(event, ${year}, '${existing ? existing.id : ''}')" class="space-y-3">
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">No. Urut</label>
            <input name="no_urut" type="number" value="${Number(r.no_urut) || 1}" required class="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">ID Prodi</label>
            <input name="id_prodi" value="${escapeHtml(r.id_prodi)}" required placeholder="211001" class="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kuota PMB ${year}</label>
            <input name="kuota_pmb" type="number" min="0" value="${Number(r.kuota_pmb) || 0}" required class="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Program Studi</label>
          <input name="nama_prodi" value="${escapeHtml(r.nama_prodi)}" required placeholder="Contoh: Informatika" class="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
        </div>
        ${jalurFields('span', `SPAN-PTKIN ${year}`, r.span)}
        ${jalurFields('um', `UM-PTKIN ${year}`, r.um)}
        ${jalurFields('mandiri', `SPMB-MANDIRI ${year}`, r.mandiri)}
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Data Prodi</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`${existing ? 'Edit' : 'Input Manual'} PMB ${year}`, body);
  },

  submitManual(e, year, existingId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const obj = Object.fromEntries(fd.entries());
    const extract = (prefix) => ({
      k_awal: obj[`${prefix}_k_awal`], k_baru: obj[`${prefix}_k_baru`], k_akhir: obj[`${prefix}_k_akhir`],
      pil_1: obj[`${prefix}_pil_1`], pil_2: obj[`${prefix}_pil_2`], pil_3: obj[`${prefix}_pil_3`],
      j_daftar: obj[`${prefix}_j_daftar`], lulus: obj[`${prefix}_lulus`], afirm: obj[`${prefix}_afirm`],
      j_lulus: obj[`${prefix}_j_lulus`], regist: obj[`${prefix}_regist`], bayar: obj[`${prefix}_bayar`]
    });
    const res = window.AdmisiStore.upsertPmbRow({
      id: existingId || undefined,
      tahun: year,
      no_urut: obj.no_urut,
      id_prodi: obj.id_prodi,
      nama_prodi: obj.nama_prodi,
      kuota_pmb: obj.kuota_pmb,
      span: extract('span'),
      um: extract('um'),
      mandiri: extract('mandiri')
    });
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Data PMB ${year} berhasil disimpan.`, 'success');
    this.render();
  },

  deleteRow(id) {
    if (!confirm('Yakin ingin menghapus data prodi PMB ini?')) return;
    const res = window.AdmisiStore.deletePmbRow(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Data Prodi PMB dihapus.', 'info');
    this.render();
  },

  copyFrom2026() {
    const res = window.AdmisiStore.copyPmbProdiToYear(2026, 2027);
    window.AdmisiApp.toast(`${res.added} Prodi berhasil disalin ke PMB 2027.`, 'success');
    this.render();
  },

  downloadExcelTemplate() {
    const targetYear = this.selectedYear || 2026;
    const rows = this.getYearRows(targetYear);
    const headers = [
      'No', 'ID.Prodi', 'Prodi', 'Kuota PMB',
      'SPAN_K.Awal', 'SPAN_K.Baru', 'SPAN_K.Akhir', 'SPAN_Pil.1', 'SPAN_Pil.2', 'SPAN_Pil.3', 'SPAN_J.Daftar', 'SPAN_Lulus', 'SPAN_Afirm', 'SPAN_J.Lulus', 'SPAN_Regist', 'SPAN_Bayar',
      'UM_K.Awal', 'UM_K.Baru', 'UM_K.Akhir', 'UM_Pil.1', 'UM_Pil.2', 'UM_Pil.3', 'UM_J.Daftar', 'UM_Lulus', 'UM_Afirm', 'UM_J.Lulus', 'UM_Regist', 'UM_Bayar',
      'MANDIRI_K.Awal', 'MANDIRI_K.Baru', 'MANDIRI_K.Akhir', 'MANDIRI_Pil.1', 'MANDIRI_Pil.2', 'MANDIRI_Pil.3', 'MANDIRI_J.Daftar', 'MANDIRI_Lulus', 'MANDIRI_Afirm', 'MANDIRI_J.Lulus', 'MANDIRI_Regist', 'MANDIRI_Bayar'
    ];
    const dataRows = (rows.length ? rows : this.getYearRows(2026)).map((r) => [
      r.no_urut, r.id_prodi, r.nama_prodi, r.kuota_pmb,
      r.span.k_awal, r.span.k_baru, r.span.k_akhir, r.span.pil_1, r.span.pil_2, r.span.pil_3, r.span.j_daftar, r.span.lulus, r.span.afirm, r.span.j_lulus, r.span.regist, r.span.bayar,
      r.um.k_awal, r.um.k_baru, r.um.k_akhir, r.um.pil_1, r.um.pil_2, r.um.pil_3, r.um.j_daftar, r.um.lulus, r.um.afirm, r.um.j_lulus, r.um.regist, r.um.bayar,
      r.mandiri.k_awal, r.mandiri.k_baru, r.mandiri.k_akhir, r.mandiri.pil_1, r.mandiri.pil_2, r.mandiri.pil_3, r.mandiri.j_daftar, r.mandiri.lulus, r.mandiri.afirm, r.mandiri.j_lulus, r.mandiri.regist, r.mandiri.bayar
    ]);

    if (typeof XLSX !== 'undefined') {
      const ws = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, `PMB_${targetYear}`);
      XLSX.writeFile(wb, `Template_Rekap_PMB_${targetYear}.xlsx`);
      window.AdmisiApp.toast(`Template_Rekap_PMB_${targetYear}.xlsx berhasil diunduh.`, 'success');
    } else {
      window.AdmisiUtils.exportCSV(`Template_Rekap_PMB_${targetYear}.csv`, headers, dataRows);
    }
  },

  handleExcelUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (typeof XLSX === 'undefined') {
      window.AdmisiApp.toast('Library Excel (SheetJS) belum termuat.', 'error');
      return;
    }
    const targetYear = this.selectedYear || 2026;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const jsonRows = XLSX.utils.sheet_to_json(ws, { defval: 0 });
        const parsed = jsonRows.map((row, idx) => ({
          no_urut: row['No'] || row['NO'] || (idx + 1),
          id_prodi: row['ID.Prodi'] || row['ID Prodi'] || row['id_prodi'] || '',
          nama_prodi: row['Prodi'] || row['Program Studi'] || row['nama_prodi'] || '',
          kuota_pmb: row['Kuota PMB'] || row['kuota_pmb'] || 0,
          span: {
            k_awal: row['SPAN_K.Awal'] || 0, k_baru: row['SPAN_K.Baru'] || 0, k_akhir: row['SPAN_K.Akhir'] || 0,
            pil_1: row['SPAN_Pil.1'] || 0, pil_2: row['SPAN_Pil.2'] || 0, pil_3: row['SPAN_Pil.3'] || 0,
            j_daftar: row['SPAN_J.Daftar'] || 0, lulus: row['SPAN_Lulus'] || 0, afirm: row['SPAN_Afirm'] || 0,
            j_lulus: row['SPAN_J.Lulus'] || 0, regist: row['SPAN_Regist'] || 0, bayar: row['SPAN_Bayar'] || 0
          },
          um: {
            k_awal: row['UM_K.Awal'] || 0, k_baru: row['UM_K.Baru'] || 0, k_akhir: row['UM_K.Akhir'] || 0,
            pil_1: row['UM_Pil.1'] || 0, pil_2: row['UM_Pil.2'] || 0, pil_3: row['UM_Pil.3'] || 0,
            j_daftar: row['UM_J.Daftar'] || 0, lulus: row['UM_Lulus'] || 0, afirm: row['UM_Afirm'] || 0,
            j_lulus: row['UM_J.Lulus'] || 0, regist: row['UM_Regist'] || 0, bayar: row['UM_Bayar'] || 0
          },
          mandiri: {
            k_awal: row['MANDIRI_K.Awal'] || 0, k_baru: row['MANDIRI_K.Baru'] || 0, k_akhir: row['MANDIRI_K.Akhir'] || 0,
            pil_1: row['MANDIRI_Pil.1'] || 0, pil_2: row['MANDIRI_Pil.2'] || 0, pil_3: row['MANDIRI_Pil.3'] || 0,
            j_daftar: row['MANDIRI_J.Daftar'] || 0, lulus: row['MANDIRI_Lulus'] || 0, afirm: row['MANDIRI_Afirm'] || 0,
            j_lulus: row['MANDIRI_J.Lulus'] || 0, regist: row['MANDIRI_Regist'] || 0, bayar: row['MANDIRI_Bayar'] || 0
          }
        })).filter((r) => r.id_prodi && r.nama_prodi);

        if (parsed.length === 0) {
          window.AdmisiApp.toast('Format kolom tidak cocok. Gunakan tombol Template Excel terlebih dahulu.', 'error');
          return;
        }
        const res = window.AdmisiStore.importPmbBatch(targetYear, parsed);
        window.AdmisiApp.toast(`${res.count} Prodi PMB ${targetYear} berhasil diimpor dari Excel!`, 'success');
        this.render();
      } catch (err) {
        window.AdmisiApp.toast('Gagal membaca file Excel: ' + err.message, 'error');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  },

  openExportPrintModal(year, defaultAction = 'excel') {
    const currentScope = this.jalurFilter || 'all';
    const body = `
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">Filter Tahun PMB</label>
          <select id="pmb-export-year" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-indigo-700 bg-white">
            ${[2024, 2025, 2026, 2027, 2028].map((yr) => `<option value="${yr}" ${Number(year) === yr ? 'selected' : ''}>PMB Tahun ${yr}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-2">Pilih Cakupan Jalur Masuk PMB</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${[
              { id: 'all', label: 'Semua Jalur', desc: 'SPAN-PTKIN + UM-PTKIN + SPMB Mandiri' },
              { id: 'span', label: 'SPAN-PTKIN Saja', desc: 'Khusus jalur SPAN-PTKIN' },
              { id: 'um', label: 'UM-PTKIN Saja', desc: 'Khusus jalur UM-PTKIN' },
              { id: 'mandiri', label: 'SPMB Mandiri Saja', desc: 'Khusus jalur SPMB Mandiri' }
            ].map((opt) => `
              <label class="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 hover:border-indigo-400 cursor-pointer bg-slate-50/70">
                <input type="radio" name="pmb_export_jalur" value="${opt.id}" ${currentScope === opt.id ? 'checked' : ''} class="mt-0.5 accent-indigo-600" />
                <div>
                  <div class="text-xs font-bold text-slate-800">${opt.label}</div>
                  <div class="text-[11px] text-slate-500">${opt.desc}</div>
                </div>
              </label>
            `).join('')}
          </div>
        </div>
        <div class="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] text-emerald-800">
          <i class="fa-solid fa-circle-info mr-1"></i>Ekspor Excel (<code>.xlsx</code>) sudah dilengkapi <strong>border tabel rapi</strong>, header ter-merge, warna jalur, dan baris <strong>JUMLAH</strong>.
        </div>
        <div class="flex flex-wrap justify-end gap-2 pt-1">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="button" onclick="AdmisiModules.pmb.runExportPrintAction(${year}, 'csv')" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer ${defaultAction === 'csv' ? 'ring-2 ring-teal-300' : ''}">
            <i class="fa-solid fa-file-csv mr-1"></i>Ekspor CSV
          </button>
          <button type="button" onclick="AdmisiModules.pmb.runExportPrintAction(${year}, 'excel')" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer ${defaultAction === 'excel' ? 'ring-2 ring-emerald-300' : ''}">
            <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel (.xlsx)
          </button>
          <button type="button" onclick="AdmisiModules.pmb.runExportPrintAction(${year}, 'print')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer ${defaultAction === 'print' ? 'ring-2 ring-slate-400' : ''}">
            <i class="fa-solid fa-print mr-1"></i>Cetak (Landscape)
          </button>
        </div>
      </div>
    `;
    window.AdmisiApp.openModal(`Opsi Cetak & Ekspor PMB`, body);
  },

  runExportPrintAction(year, action) {
    const selectedYear = Number(document.getElementById('pmb-export-year')?.value || year || this.selectedYear);
    const selected = document.querySelector('input[name="pmb_export_jalur"]:checked');
    const jalurScope = selected ? selected.value : (this.jalurFilter || 'all');
    window.AdmisiApp.closeModal();
    if (action === 'excel') this.exportExcel(selectedYear, jalurScope);
    else if (action === 'csv') this.exportCSV(selectedYear, jalurScope);
    else if (action === 'print') this.printYearReport(selectedYear, jalurScope);
  },

  exportCSV(year, jalurScope) {
    const scope = jalurScope || this.jalurFilter || 'all';
    const q = (this.searchQuery || '').trim().toLowerCase();
    const rows = this.getYearRows(year).filter((r) =>
      !q || String(r.id_prodi).toLowerCase().includes(q) || String(r.nama_prodi).toLowerCase().includes(q)
    );
    const activeJalurs = [];
    if (scope === 'all' || scope === 'span') activeJalurs.push({ key: 'span', prefix: 'SPAN' });
    if (scope === 'all' || scope === 'um') activeJalurs.push({ key: 'um', prefix: 'UM' });
    if (scope === 'all' || scope === 'mandiri') activeJalurs.push({ key: 'mandiri', prefix: 'MANDIRI' });

    const headers = ['No', 'ID.Prodi', 'Prodi', 'Kuota PMB'];
    const subCols = ['K.Awal', 'K.Baru', 'K.Akhir', 'Pil.1', 'Pil.2', 'Pil.3', 'J.Daftar', 'Lulus', 'Afirm', 'J.Lulus', 'Regist', 'Bayar'];
    const fields = ['k_awal', 'k_baru', 'k_akhir', 'pil_1', 'pil_2', 'pil_3', 'j_daftar', 'lulus', 'afirm', 'j_lulus', 'regist', 'bayar'];
    activeJalurs.forEach((j) => subCols.forEach((c) => headers.push(`${j.prefix}_${c}`)));

    const dataRows = rows.map((r) => {
      const line = [r.no_urut, r.id_prodi, r.nama_prodi, r.kuota_pmb];
      activeJalurs.forEach((j) => fields.forEach((f) => line.push(r[j.key]?.[f] || 0)));
      return line;
    });
    const suffix = scope === 'all' ? '' : `_${scope.toUpperCase()}`;
    window.AdmisiUtils.exportCSV(`Rekap_PMB_${year}${suffix}_Admisi.csv`, headers, dataRows);
    window.AdmisiApp.toast(`File Rekap_PMB_${year}${suffix}_Admisi.csv berhasil diunduh.`, 'success');
  },

  exportComparisonCSV() {
    const yrA = Number(this.compareYearA) || 2025;
    const yrB = Number(this.compareYearB) || 2026;
    const rows2026 = this.getYearRows(yrA);
    const rows2027 = this.getYearRows(yrB);
    const prodiMap = {};
    rows2026.forEach((r) => { prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, d26: this.getTotalDaftar(r), d27: 0 }; });
    rows2027.forEach((r) => {
      if (prodiMap[r.id_prodi]) prodiMap[r.id_prodi].d27 = this.getTotalDaftar(r);
      else prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, d26: 0, d27: this.getTotalDaftar(r) };
    });
    const headers = ['ID.Prodi', 'Program Studi', `Pendaftar ${yrA}`, `Pendaftar ${yrB}`, 'Selisih', 'Tren'];
    const rows = Object.values(prodiMap).map((p) => {
      const diff = p.d27 - p.d26;
      const tren = diff > 0 ? 'Meningkat' : diff < 0 ? 'Menurun' : 'Tetap';
      return [p.id_prodi, p.nama_prodi, p.d26, p.d27, diff, tren];
    });
    window.AdmisiUtils.exportCSV(`Perbandingan_PMB_${yrA}_vs_${yrB}.csv`, headers, rows);
    window.AdmisiApp.toast(`File Perbandingan_PMB_${yrA}_vs_${yrB}.csv berhasil diunduh.`, 'success');
  },

  async exportExcel(year, jalurScope) {
    const scope = jalurScope || this.jalurFilter || 'all';
    const q = (this.searchQuery || '').trim().toLowerCase();
    const rows = this.getYearRows(year).filter((r) =>
      !q || String(r.id_prodi).toLowerCase().includes(q) || String(r.nama_prodi).toLowerCase().includes(q)
    );
    const activeJalurs = [];
    if (scope === 'all' || scope === 'span') activeJalurs.push({ key: 'span', label: `SPAN-PTKIN ${year}`, fill: 'FFE0F2FE', subFill: 'FFF0F9FF' });
    if (scope === 'all' || scope === 'um') activeJalurs.push({ key: 'um', label: `UM-PTKIN ${year}`, fill: 'FFDCFCE7', subFill: 'FFF0FDF4' });
    if (scope === 'all' || scope === 'mandiri') activeJalurs.push({ key: 'mandiri', label: `SPMB-MANDIRI ${year}`, fill: 'FFFEF3C7', subFill: 'FFFFFBEB' });

    const fields = ['k_awal', 'k_baru', 'k_akhir', 'pil_1', 'pil_2', 'pil_3', 'j_daftar', 'lulus', 'afirm', 'j_lulus', 'regist', 'bayar'];
    const suffix = scope === 'all' ? '' : `_${scope.toUpperCase()}`;
    const filename = `Rekap_PMB_${year}${suffix}_Admisi.xlsx`;
    const scopeLabel = scope === 'all' ? 'SEMUA JALUR' : activeJalurs[0].label;

    if (typeof ExcelJS !== 'undefined') {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet(`Rekap PMB ${year}`, {
        pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
      });

      const totalCols = 4 + activeJalurs.length * 12;
      const thinBorder = {
        top: { style: 'thin', color: { argb: 'FF334155' } },
        left: { style: 'thin', color: { argb: 'FF334155' } },
        bottom: { style: 'thin', color: { argb: 'FF334155' } },
        right: { style: 'thin', color: { argb: 'FF334155' } }
      };

      // Title rows
      ws.addRow([`REKAPITULASI PENERIMAAN MAHASISWA BARU (PMB) TAHUN ${year} (${scopeLabel})`]);
      ws.addRow(['PUSAT ADMISI DAN PROMOSI • UIN SIBER SYEKH NURJATI CIREBON']);
      ws.addRow([]);
      ws.mergeCells(1, 1, 1, totalCols);
      ws.mergeCells(2, 1, 2, totalCols);
      ws.getCell(1, 1).font = { name: 'Arial', size: 13, bold: true, color: { argb: 'FF0F172A' } };
      ws.getCell(1, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getCell(2, 1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF334155' } };
      ws.getCell(2, 1).alignment = { horizontal: 'center', vertical: 'middle' };

      // Table Header Rows (4, 5, 6)
      const h1 = ['No', 'ID.Prodi', 'Program Studi', `Kuota PMB ${year}`];
      const h2 = ['', '', '', ''];
      const h3 = ['', '', '', ''];
      activeJalurs.forEach((j) => {
        h1.push(j.label, ...Array(11).fill(''));
        h2.push('Kuota', '', '', 'Daftar', '', '', '', 'Lulus', '', '', 'Camaba', '');
        h3.push('K.Awal', 'K.Baru', 'K.Akhir', 'Pil.1', 'Pil.2', 'Pil.3', 'J.Daftar', 'Lulus', 'Afirm', 'J.Lulus', 'Regist', 'Bayar');
      });
      ws.addRow(h1);
      ws.addRow(h2);
      ws.addRow(h3);

      // Merge base headers
      for (let c = 1; c <= 4; c++) ws.mergeCells(4, c, 6, c);
      // Merge jalur headers
      activeJalurs.forEach((j, idx) => {
        const base = 5 + idx * 12;
        ws.mergeCells(4, base, 4, base + 11);
        ws.mergeCells(5, base, 5, base + 2);
        ws.mergeCells(5, base + 3, 5, base + 6);
        ws.mergeCells(5, base + 7, 5, base + 9);
        ws.mergeCells(5, base + 10, 5, base + 11);
      });

      // Style header cells
      for (let r = 4; r <= 6; r++) {
        const rowObj = ws.getRow(r);
        rowObj.height = 19;
        for (let c = 1; c <= totalCols; c++) {
          const cell = rowObj.getCell(c);
          let fillArgb = 'FFE2E8F0';
          if (c >= 5) {
            const jIdx = Math.floor((c - 5) / 12);
            const offset = (c - 5) % 12;
            const jObj = activeJalurs[jIdx];
            if (r === 4) fillArgb = jObj.fill;
            else if (offset >= 10) fillArgb = 'FFFFEDD5';
            else fillArgb = jObj.subFill;
          }
          cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF0F172A' } };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
          cell.border = thinBorder;
        }
      }

      // Data rows
      rows.forEach((r, idx) => {
        const line = [Number(r.no_urut) || (idx + 1), String(r.id_prodi || ''), String(r.nama_prodi || ''), Number(r.kuota_pmb) || 0];
        activeJalurs.forEach((j) => {
          const obj = r[j.key] || {};
          fields.forEach((f) => line.push(Number(obj[f]) || 0));
        });
        const rowObj = ws.addRow(line);
        rowObj.height = 18;
        for (let c = 1; c <= totalCols; c++) {
          const cell = rowObj.getCell(c);
          cell.font = { name: 'Arial', size: 9, bold: c === 4 || (c >= 5 && ((c - 5) % 12 === 6 || (c - 5) % 12 === 9)) };
          cell.border = thinBorder;
          if (c <= 2) {
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
          } else if (c === 3) {
            cell.alignment = { horizontal: 'left', vertical: 'middle' };
          } else {
            cell.alignment = { horizontal: 'right', vertical: 'middle' };
            cell.numFmt = '#,##0';
          }
          if (c >= 5 && (c - 5) % 12 >= 10) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF7ED' } };
          }
        }
      });

      // Total row
      const totalLine = ['JUMLAH', '', '', rows.reduce((s, r) => s + (Number(r.kuota_pmb) || 0), 0)];
      activeJalurs.forEach((j) => {
        fields.forEach((f) => {
          totalLine.push(rows.reduce((s, r) => s + (Number(r[j.key]?.[f]) || 0), 0));
        });
      });
      const totalRowObj = ws.addRow(totalLine);
      totalRowObj.height = 21;
      const totalRowNum = totalRowObj.number;
      ws.mergeCells(totalRowNum, 1, totalRowNum, 3);
      for (let c = 1; c <= totalCols; c++) {
        const cell = totalRowObj.getCell(c);
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF0F172A' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCBD5E1' } };
        cell.border = thinBorder;
        if (c <= 3) cell.alignment = { horizontal: 'center', vertical: 'middle' };
        else {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
          cell.numFmt = '#,##0';
        }
      }

      // Column widths
      ws.getColumn(1).width = 5;
      ws.getColumn(2).width = 11;
      ws.getColumn(3).width = 38;
      ws.getColumn(4).width = 12;
      for (let c = 5; c <= totalCols; c++) ws.getColumn(c).width = 8.5;

      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.AdmisiApp.toast(`File ${filename} (dengan border rapi) berhasil diunduh.`, 'success');
      return;
    }

    if (typeof XLSX === 'undefined') {
      window.AdmisiApp.toast('Library Excel belum termuat.', 'error');
      return;
    }
    const rowTitle = [`REKAP PMB TAHUN ${year} (${scopeLabel}) - PUSAT ADMISI DAN PROMOSI UINSSC`];
    const h1 = ['No', 'ID.Prodi', 'Program Studi', `Kuota PMB ${year}`];
    const h2 = ['', '', '', ''];
    const h3 = ['', '', '', ''];
    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 3 + activeJalurs.length * 12 } },
      { s: { r: 2, c: 0 }, e: { r: 4, c: 0 } },
      { s: { r: 2, c: 1 }, e: { r: 4, c: 1 } },
      { s: { r: 2, c: 2 }, e: { r: 4, c: 2 } },
      { s: { r: 2, c: 3 }, e: { r: 4, c: 3 } }
    ];
    activeJalurs.forEach((j, idx) => {
      const base = 4 + idx * 12;
      h1.push(j.label, ...Array(11).fill(''));
      h2.push('Kuota', '', '', 'Daftar', '', '', '', 'Lulus', '', '', 'Camaba', '');
      h3.push('K.Awal', 'K.Baru', 'K.Akhir', 'Pil.1', 'Pil.2', 'Pil.3', 'J.Daftar', 'Lulus', 'Afirm', 'J.Lulus', 'Regist', 'Bayar');
      merges.push(
        { s: { r: 2, c: base }, e: { r: 2, c: base + 11 } },
        { s: { r: 3, c: base }, e: { r: 3, c: base + 2 } },
        { s: { r: 3, c: base + 3 }, e: { r: 3, c: base + 6 } },
        { s: { r: 3, c: base + 7 }, e: { r: 3, c: base + 9 } },
        { s: { r: 3, c: base + 10 }, e: { r: 3, c: base + 11 } }
      );
    });
    const dataRows = rows.map((r) => {
      const line = [Number(r.no_urut) || 0, r.id_prodi, r.nama_prodi, Number(r.kuota_pmb) || 0];
      activeJalurs.forEach((j) => fields.forEach((f) => line.push(Number(r[j.key]?.[f]) || 0)));
      return line;
    });
    const totalRow = ['JUMLAH', '', '', rows.reduce((s, r) => s + (Number(r.kuota_pmb) || 0), 0)];
    activeJalurs.forEach((j) => fields.forEach((f) => totalRow.push(rows.reduce((s, r) => s + (Number(r[j.key]?.[f]) || 0), 0))));
    const totalIdx = 5 + dataRows.length;
    merges.push({ s: { r: totalIdx, c: 0 }, e: { r: totalIdx, c: 2 } });
    const ws = XLSX.utils.aoa_to_sheet([rowTitle, [], h1, h2, h3, ...dataRows, totalRow]);
    ws['!merges'] = merges;
    ws['!cols'] = [{ wch: 5 }, { wch: 10 }, { wch: 36 }, { wch: 11 }, ...Array(activeJalurs.length * 12).fill({ wch: 8 })];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Rekap PMB ${year}`);
    XLSX.writeFile(wb, filename);
    window.AdmisiApp.toast(`File ${filename} berhasil diunduh.`, 'success');
  },

  printYearReport(year, jalurScope) {
    const scope = jalurScope || this.jalurFilter || 'all';
    const { escapeHtml, formatNumber } = window.AdmisiUtils;
    const q = (this.searchQuery || '').trim().toLowerCase();
    const rows = this.getYearRows(year).filter((r) =>
      !q || String(r.id_prodi).toLowerCase().includes(q) || String(r.nama_prodi).toLowerCase().includes(q)
    );
    const activeJalurs = [];
    if (scope === 'all' || scope === 'span') activeJalurs.push({ key: 'span', label: `SPAN-PTKIN ${year}` });
    if (scope === 'all' || scope === 'um') activeJalurs.push({ key: 'um', label: `UM-PTKIN ${year}` });
    if (scope === 'all' || scope === 'mandiri') activeJalurs.push({ key: 'mandiri', label: `SPMB-MANDIRI ${year}` });
    const scopeLabel = scope === 'all' ? 'SEMUA JALUR' : activeJalurs[0].label;

    const fields = ['k_awal', 'k_baru', 'k_akhir', 'pil_1', 'pil_2', 'pil_3', 'j_daftar', 'lulus', 'afirm', 'j_lulus', 'regist', 'bayar'];
    const sumKuota = rows.reduce((s, r) => s + (Number(r.kuota_pmb) || 0), 0);

    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) {
      window.AdmisiApp.toast('Pop-up diblokir browser. Izinkan pop-up untuk mencetak.', 'warning');
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Rekap PMB ${year} (${scopeLabel}) - Pusat Admisi & Promosi UINSSC</title>
        <style>
          @page { size: landscape; margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 8mm 10mm; }
          .header { text-align: center; margin-bottom: 10px; }
          .header h1 { font-size: 14px; margin: 0; font-weight: 800; letter-spacing: 0.3px; }
          .header p { font-size: 11px; margin: 2px 0 0; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; font-size: ${activeJalurs.length === 3 ? '7.5px' : '9.5px'}; }
          th, td { border: 1px solid #334155; padding: 2px 3px; }
          th { background: #e2e8f0; text-align: center; font-weight: 700; }
          td.num { text-align: right; }
          td.ctr { text-align: center; }
          td.bold { font-weight: 700; }
          tr.total { background: #cbd5e1; font-weight: 800; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>REKAPITULASI PENERIMAAN MAHASISWA BARU (PMB) TAHUN ${year} &bull; ${scopeLabel}</h1>
          <p>PUSAT ADMISI DAN PROMOSI &bull; UIN SIBER SYEKH NURJATI CIREBON</p>
        </div>
        <table>
          <thead>
            <tr>
              <th rowspan="3">No</th>
              <th rowspan="3">ID.Prodi</th>
              <th rowspan="3" style="text-align:left;min-width:130px;">Program Studi</th>
              <th rowspan="3">Kuota<br/>PMB</th>
              ${activeJalurs.map((j) => `<th colspan="12">${j.label}</th>`).join('')}
            </tr>
            <tr>
              ${activeJalurs.map(() => `<th colspan="3">Kuota</th><th colspan="4">Daftar</th><th colspan="3">Lulus</th><th colspan="2">Camaba</th>`).join('')}
            </tr>
            <tr>
              ${activeJalurs.map(() => `<th>K.Awl</th><th>K.Bru</th><th>K.Akh</th><th>P.1</th><th>P.2</th><th>P.3</th><th>J.Dft</th><th>Lls</th><th>Afr</th><th>J.Lls</th><th>Reg</th><th>Byr</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map((r) => `
              <tr>
                <td class="ctr">${r.no_urut}</td>
                <td class="ctr">${escapeHtml(r.id_prodi)}</td>
                <td>${escapeHtml(r.nama_prodi)}</td>
                <td class="num bold">${formatNumber(r.kuota_pmb)}</td>
                ${activeJalurs.map((j) => fields.map((f) => `<td class="num">${formatNumber(r[j.key]?.[f] || 0)}</td>`).join('')).join('')}
              </tr>
            `).join('')}
            <tr class="total">
              <td colspan="3" class="ctr">JUMLAH</td>
              <td class="num">${formatNumber(sumKuota)}</td>
              ${activeJalurs.map((j) => fields.map((f) => `<td class="num">${formatNumber(rows.reduce((s, r) => s + (Number(r[j.key]?.[f]) || 0), 0))}</td>`).join('')).join('')}
            </tr>
          </tbody>
        </table>
        ${window.AdmisiUtils.buildPrintSignatureHtml()}
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `);
    w.document.close();
  },

  async exportComparisonExcel() {
    const yrA = Number(this.compareYearA) || 2025;
    const yrB = Number(this.compareYearB) || 2026;
    const rows2026 = this.getYearRows(yrA);
    const rows2027 = this.getYearRows(yrB);
    const prodiMap = {};
    rows2026.forEach((r) => { prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, d26: this.getTotalDaftar(r), d27: 0 }; });
    rows2027.forEach((r) => {
      if (prodiMap[r.id_prodi]) prodiMap[r.id_prodi].d27 = this.getTotalDaftar(r);
      else prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, d26: 0, d27: this.getTotalDaftar(r) };
    });
    const list = Object.values(prodiMap);

    if (typeof ExcelJS !== 'undefined') {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet(`Perbandingan ${yrA} vs ${yrB}`);
      const thinBorder = {
        top: { style: 'thin', color: { argb: 'FF334155' } },
        left: { style: 'thin', color: { argb: 'FF334155' } },
        bottom: { style: 'thin', color: { argb: 'FF334155' } },
        right: { style: 'thin', color: { argb: 'FF334155' } }
      };
      ws.addRow([`PERBANDINGAN PENDAFTAR PMB ${yrA} VS ${yrB} - PUSAT ADMISI DAN PROMOSI UINSSC`]);
      ws.addRow([]);
      ws.mergeCells(1, 1, 1, 7);
      ws.getCell(1, 1).font = { name: 'Arial', size: 12, bold: true };
      ws.getCell(1, 1).alignment = { horizontal: 'center', vertical: 'middle' };

      const headerRow = ws.addRow(['No', 'ID.Prodi', 'Program Studi', `Pendaftar ${yrA}`, `Pendaftar ${yrB}`, 'Selisih', 'Status Tren']);
      headerRow.height = 20;
      for (let c = 1; c <= 7; c++) {
        const cell = headerRow.getCell(c);
        cell.font = { name: 'Arial', size: 9, bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = thinBorder;
      }

      list.forEach((p, i) => {
        const diff = p.d27 - p.d26;
        const tren = diff > 0 ? 'Meningkat' : diff < 0 ? 'Menurun' : 'Tetap';
        const rowObj = ws.addRow([i + 1, p.id_prodi, p.nama_prodi, p.d26, p.d27, diff, tren]);
        for (let c = 1; c <= 7; c++) {
          const cell = rowObj.getCell(c);
          cell.font = { name: 'Arial', size: 9 };
          cell.border = thinBorder;
          if (c <= 2 || c === 7) cell.alignment = { horizontal: 'center', vertical: 'middle' };
          else if (c === 3) cell.alignment = { horizontal: 'left', vertical: 'middle' };
          else {
            cell.alignment = { horizontal: 'right', vertical: 'middle' };
            cell.numFmt = '#,##0';
          }
        }
      });

      ws.getColumn(1).width = 5;
      ws.getColumn(2).width = 11;
      ws.getColumn(3).width = 38;
      ws.getColumn(4).width = 16;
      ws.getColumn(5).width = 16;
      ws.getColumn(6).width = 12;
      ws.getColumn(7).width = 14;

      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Perbandingan_PMB_${yrA}_vs_${yrB}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.AdmisiApp.toast(`File Perbandingan_PMB_${yrA}_vs_${yrB}.xlsx (dengan border rapi) berhasil diunduh.`, 'success');
      return;
    }

    if (typeof XLSX === 'undefined') {
      window.AdmisiApp.toast('Library Excel belum termuat.', 'error');
      return;
    }
    const aoa = [
      [`PERBANDINGAN PENDAFTAR PMB ${yrA} VS ${yrB} - PUSAT ADMISI DAN PROMOSI UINSSC`],
      [],
      ['No', 'ID.Prodi', 'Program Studi', `Pendaftar ${yrA}`, `Pendaftar ${yrB}`, 'Selisih', 'Status Tren'],
      ...list.map((p, i) => {
        const diff = p.d27 - p.d26;
        const tren = diff > 0 ? 'Meningkat' : diff < 0 ? 'Menurun' : 'Tetap';
        return [i + 1, p.id_prodi, p.nama_prodi, p.d26, p.d27, diff, tren];
      })
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
    ws['!cols'] = [{ wch: 5 }, { wch: 11 }, { wch: 38 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 14 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Perbandingan ${yrA} vs ${yrB}`);
    XLSX.writeFile(wb, `Perbandingan_PMB_${yrA}_vs_${yrB}.xlsx`);
    window.AdmisiApp.toast(`File Perbandingan_PMB_${yrA}_vs_${yrB}.xlsx berhasil diunduh.`, 'success');
  },

  printCompareReport() {
    const { escapeHtml, formatNumber } = window.AdmisiUtils;
    const yrA = Number(this.compareYearA) || 2025;
    const yrB = Number(this.compareYearB) || 2026;
    const rows2026 = this.getYearRows(yrA);
    const rows2027 = this.getYearRows(yrB);
    const prodiMap = {};
    rows2026.forEach((r) => { prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, d26: this.getTotalDaftar(r), d27: 0 }; });
    rows2027.forEach((r) => {
      if (prodiMap[r.id_prodi]) prodiMap[r.id_prodi].d27 = this.getTotalDaftar(r);
      else prodiMap[r.id_prodi] = { id_prodi: r.id_prodi, nama_prodi: r.nama_prodi, d26: 0, d27: this.getTotalDaftar(r) };
    });
    const list = Object.values(prodiMap);
    const w = window.open('', '_blank', 'width=1000,height=750');
    if (!w) {
      window.AdmisiApp.toast('Pop-up diblokir browser. Izinkan pop-up untuk mencetak.', 'warning');
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Perbandingan PMB ${yrA} vs ${yrB}</title>
        <style>
          @page { size: portrait; margin: 0; }
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 0; padding: 12mm 14mm; }
          .header { text-align: center; margin-bottom: 14px; }
          .header h1 { font-size: 14px; margin: 0; font-weight: 800; }
          .header p { font-size: 11px; margin: 3px 0 0; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; font-size: 10px; }
          th, td { border: 1px solid #334155; padding: 4px 6px; }
          th { background: #e2e8f0; text-align: center; }
          td.num { text-align: right; }
          td.ctr { text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>PERBANDINGAN PENDAFTAR PMB ${yrA} VS ${yrB}</h1>
          <p>PUSAT ADMISI DAN PROMOSI &bull; UIN SIBER SYEKH NURJATI CIREBON</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>No</th><th>ID.Prodi</th><th style="text-align:left;">Program Studi</th><th>Pendaftar ${yrA}</th><th>Pendaftar ${yrB}</th><th>Selisih</th><th>Status Tren</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((p, i) => {
              const diff = p.d27 - p.d26;
              const tren = diff > 0 ? 'Meningkat' : diff < 0 ? 'Menurun' : 'Tetap';
              return `<tr>
                <td class="ctr">${i + 1}</td>
                <td class="ctr">${escapeHtml(p.id_prodi)}</td>
                <td>${escapeHtml(p.nama_prodi)}</td>
                <td class="num">${formatNumber(p.d26)}</td>
                <td class="num">${formatNumber(p.d27)}</td>
                <td class="num">${diff > 0 ? '+' : ''}${formatNumber(diff)}</td>
                <td class="ctr">${tren}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
        ${window.AdmisiUtils.buildPrintSignatureHtml()}
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `);
    w.document.close();
  },

  getFakultasLabel(row) {
    if (row.fakultas) return row.fakultas;
    const nama = String(row.nama_prodi || '').toLowerCase();
    if (nama.includes('pascasarjana') || nama.includes('s2') || nama.includes('s3') || nama.includes('magister') || nama.includes('doktor')) return 'Pascasarjana';
    if (nama.includes('pjj')) return 'Program PJJ';
    if (nama.includes('ekonomi') || nama.includes('perbankan') || nama.includes('akuntansi') || nama.includes('manajemen')) return 'FEBI';
    if (nama.includes('hukum') || nama.includes('syariah') || nama.includes('falak') || nama.includes('pidana')) return 'FAS / Syariah';
    if (nama.includes('komunikasi') || nama.includes('dakwah') || nama.includes('bimbingan') || nama.includes('jurnalistik')) return 'FDK / Dakwah';
    if (nama.includes('ilmu al-qur') || nama.includes('tafsir') || nama.includes('hadis') || nama.includes('aqidah') || nama.includes('tasawuf') || nama.includes('sejarah') || nama.includes('sastra')) return 'FUA / Adab';
    return 'FITK / Tarbiyah & Sains';
  },

  getFakultasBreakdown(rows) {
    const map = {};
    (rows || []).forEach((r) => {
      const fak = this.getFakultasLabel(r);
      if (!map[fak]) map[fak] = { fakultas: fak, prodiCount: 0, kuota: 0, daftar: 0, lulus: 0, regist: 0, bayar: 0 };
      map[fak].prodiCount += 1;
      map[fak].kuota += Number(r.kuota_pmb) || 0;
      map[fak].daftar += this.getTotalDaftar(r);
      map[fak].lulus += this.getTotalLulus(r);
      map[fak].regist += this.getTotalRegist(r);
      map[fak].bayar += this.getTotalBayar(r);
    });
    return Object.values(map).sort((a, b) => b.daftar - a.daftar);
  },

  renderFakultasSummaryCard(rows, year) {
    const groups = this.getFakultasBreakdown(rows);
    const { formatNumber, escapeHtml } = window.AdmisiUtils;
    if (!groups.length) return '';
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h4 class="text-xs font-extrabold text-slate-900 uppercase tracking-wide">Ringkasan per Fakultas &amp; Rasio Daftar Ulang (PMB ${year})</h4>
            <p class="text-[11px] text-slate-500">Perbandingan Kuota, Pendaftar, Kelulusan, dan Persentase Lulus vs Daftar Ulang (Registrasi).</p>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500 bg-slate-50">
                <th class="py-2 px-3">Fakultas / Unit</th>
                <th class="py-2 px-3 text-center">Prodi</th>
                <th class="py-2 px-3 text-right">Kuota</th>
                <th class="py-2 px-3 text-right">Pendaftar</th>
                <th class="py-2 px-3 text-right">Lulus</th>
                <th class="py-2 px-3 text-right">Daftar Ulang</th>
                <th class="py-2 px-3 text-right">Bayar</th>
                <th class="py-2 px-3 text-right">Rasio Lulus → Daftar Ulang</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${groups.map((g) => {
                const ratio = g.lulus > 0 ? ((g.regist / g.lulus) * 100).toFixed(1) : '0.0';
                return `
                  <tr class="hover:bg-slate-50">
                    <td class="py-2 px-3 font-bold text-slate-800">${escapeHtml(g.fakultas)}</td>
                    <td class="py-2 px-3 text-center text-slate-600">${g.prodiCount}</td>
                    <td class="py-2 px-3 text-right">${formatNumber(g.kuota)}</td>
                    <td class="py-2 px-3 text-right font-semibold text-indigo-700">${formatNumber(g.daftar)}</td>
                    <td class="py-2 px-3 text-right font-semibold text-emerald-700">${formatNumber(g.lulus)}</td>
                    <td class="py-2 px-3 text-right font-bold text-amber-700">${formatNumber(g.regist)}</td>
                    <td class="py-2 px-3 text-right font-semibold">${formatNumber(g.bayar)}</td>
                    <td class="py-2 px-3 text-right">
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${Number(ratio) >= 75 ? 'bg-emerald-50 text-emerald-700' : Number(ratio) >= 50 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}">${ratio}%</span>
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

  printPmbReport(year) {
    const rows = this.getYearRows(year);
    const groups = this.getFakultasBreakdown(rows);
    const { formatNumber, escapeHtml } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const totK = rows.reduce((s, r) => s + (Number(r.kuota_pmb) || 0), 0);
    const totD = rows.reduce((s, r) => s + this.getTotalDaftar(r), 0);
    const totL = rows.reduce((s, r) => s + this.getTotalLulus(r), 0);
    const totR = rows.reduce((s, r) => s + this.getTotalRegist(r), 0);
    const totB = rows.reduce((s, r) => s + this.getTotalBayar(r), 0);
    const totRatio = totL > 0 ? ((totR / totL) * 100).toFixed(1) : '0.0';

    const w = window.open('', '_blank', 'width=960,height=720');
    if (!w) return;
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Laporan Resmi PMB ${year}</title>
      <style>@page{margin:0;} body{font-family:Arial,sans-serif;font-size:11px;color:#0f172a;margin:0;padding:12mm 14mm;} table{width:100%;border-collapse:collapse;margin-bottom:16px;} th,td{border:1px solid #cbd5e1;padding:5px 7px;} th{background:#f1f5f9;} .num{text-align:right;} .ctr{text-align:center;}</style>
      </head><body>
      <div style="text-align:center;border-bottom:3px double #0f172a;padding-bottom:8px;margin-bottom:14px;">
        <div style="font-size:12px;font-weight:700;">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
        <div style="font-size:15px;font-weight:800;">UIN SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:11px;font-weight:700;">PUSAT ADMISI DAN PROMOSI</div>
      </div>
      <h3 style="text-align:center;margin:0 0 12px;">LAPORAN REKAPITULASI PENERIMAAN MAHASISWA BARU (PMB) TAHUN ${year}</h3>
      <h4>A. Ringkasan per Fakultas &amp; Rasio Daftar Ulang</h4>
      <table>
        <thead><tr><th>No</th><th style="text-align:left;">Fakultas / Unit</th><th>Prodi</th><th>Kuota</th><th>Pendaftar</th><th>Lulus</th><th>Daftar Ulang</th><th>Bayar</th><th>Rasio (%)</th></tr></thead>
        <tbody>
          ${groups.map((g, idx) => `<tr>
            <td class="ctr">${idx + 1}</td>
            <td><b>${escapeHtml(g.fakultas)}</b></td>
            <td class="ctr">${g.prodiCount}</td>
            <td class="num">${formatNumber(g.kuota)}</td>
            <td class="num">${formatNumber(g.daftar)}</td>
            <td class="num">${formatNumber(g.lulus)}</td>
            <td class="num">${formatNumber(g.regist)}</td>
            <td class="num">${formatNumber(g.bayar)}</td>
            <td class="num"><b>${g.lulus > 0 ? ((g.regist / g.lulus) * 100).toFixed(1) : '0.0'}%</b></td>
          </tr>`).join('')}
        </tbody>
        <tfoot><tr style="font-weight:700;background:#f8fafc;">
          <td colspan="3" style="text-align:right;">TOTAL KESELURUHAN</td>
          <td class="num">${formatNumber(totK)}</td><td class="num">${formatNumber(totD)}</td><td class="num">${formatNumber(totL)}</td><td class="num">${formatNumber(totR)}</td><td class="num">${formatNumber(totB)}</td><td class="num">${totRatio}%</td>
        </tr></tfoot>
      </table>
      <h4>B. Rincian per Program Studi</h4>
      <table>
        <thead><tr><th>No</th><th>ID</th><th style="text-align:left;">Program Studi</th><th>Kuota</th><th>Pendaftar</th><th>Lulus</th><th>Daftar Ulang</th><th>Bayar</th><th>Rasio (%)</th></tr></thead>
        <tbody>
          ${rows.map((r, i) => {
            const l = this.getTotalLulus(r);
            const reg = this.getTotalRegist(r);
            return `<tr>
              <td class="ctr">${i + 1}</td>
              <td class="ctr">${escapeHtml(r.id_prodi)}</td>
              <td>${escapeHtml(r.nama_prodi)}</td>
              <td class="num">${formatNumber(r.kuota_pmb)}</td>
              <td class="num">${formatNumber(this.getTotalDaftar(r))}</td>
              <td class="num">${formatNumber(l)}</td>
              <td class="num">${formatNumber(reg)}</td>
              <td class="num">${formatNumber(this.getTotalBayar(r))}</td>
              <td class="num">${l > 0 ? ((reg / l) * 100).toFixed(1) : '0.0'}%</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      ${sigHtml}
      <script>window.onload = () => { window.print(); };</script>
      </body></html>`);
    w.document.close();
  },

  getRekapKeseluruhanData(year) {
    const rows = this.getYearRows(year);
    const q = (this.searchQuery || '').toLowerCase().trim();
    const filtered = rows.filter((r) => !q || (r.nama_prodi || '').toLowerCase().includes(q) || (r.id_prodi || '').toLowerCase().includes(q));
    const calcDaftar = (j) => Number(j.j_daftar) || ((Number(j.pil_1) || 0) + (Number(j.pil_2) || 0) + (Number(j.pil_3) || 0));
    const calcLulus = (j) => Number(j.j_lulus) || ((Number(j.lulus) || 0) + (Number(j.afirm) || 0));
    const calcMaba = (j) => Number(j.bayar) || 0;
    const items = filtered.map((r) => {
      const s = r.span || {};
      const u = r.um || {};
      const m = r.mandiri || {};
      const sDaftar = calcDaftar(s);
      const sLulus = calcLulus(s);
      const sMaba = calcMaba(s);
      const uDaftar = calcDaftar(u);
      const uLulus = calcLulus(u);
      const uMaba = calcMaba(u);
      const mDaftar = calcDaftar(m);
      const mLulus = calcLulus(m);
      const mMaba = calcMaba(m);
      return {
        id_prodi: r.id_prodi,
        nama_prodi: r.nama_prodi,
        sDaftar, sLulus, sMaba,
        uDaftar, uLulus, uMaba,
        mDaftar, mLulus, mMaba,
        tDaftar: sDaftar + uDaftar + mDaftar,
        tLulus: sLulus + uLulus + mLulus,
        tMaba: sMaba + uMaba + mMaba
      };
    });
    const totals = items.reduce((acc, it) => ({
      sDaftar: acc.sDaftar + it.sDaftar, sLulus: acc.sLulus + it.sLulus, sMaba: acc.sMaba + it.sMaba,
      uDaftar: acc.uDaftar + it.uDaftar, uLulus: acc.uLulus + it.uLulus, uMaba: acc.uMaba + it.uMaba,
      mDaftar: acc.mDaftar + it.mDaftar, mLulus: acc.mLulus + it.mLulus, mMaba: acc.mMaba + it.mMaba,
      tDaftar: acc.tDaftar + it.tDaftar, tLulus: acc.tLulus + it.tLulus, tMaba: acc.tMaba + it.tMaba
    }), { sDaftar: 0, sLulus: 0, sMaba: 0, uDaftar: 0, uLulus: 0, uMaba: 0, mDaftar: 0, mLulus: 0, mMaba: 0, tDaftar: 0, tLulus: 0, tMaba: 0 });
    return { items, totals };
  },

  renderRekapKeseluruhanTab(year) {
    const { items, totals } = this.getRekapKeseluruhanData(year);
    const { formatNumber, escapeHtml } = window.AdmisiUtils;
    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Rekap Keseluruhan PMB Tahun ${year} (Otomatis)</h3>
            <p class="text-xs text-slate-500">Ringkasan otomatis Daftar, Lulus, dan Maba untuk jalur SPAN-PTKIN, UM-PTKIN, Mandiri, serta Total Keseluruhan.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.pmb.setSearch(this.value)" placeholder="Cari prodi / ID..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <select id="rekap-total-year-select" onchange="AdmisiModules.pmb.setYear(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-indigo-700 bg-white">
              ${[2024, 2025, 2026, 2027, 2028].map((yr) => `<option value="${yr}" ${Number(year) === yr ? 'selected' : ''}>Tahun ${yr}</option>`).join('')}
            </select>
            <button type="button" onclick="AdmisiModules.pmb.exportRekapKeseluruhanCSV(${year})" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-csv mr-1"></i>CSV ${year}
            </button>
            <button type="button" onclick="AdmisiModules.pmb.exportRekapKeseluruhanExcel(${year})" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-file-excel mr-1"></i>Excel ${year}
            </button>
            <button type="button" onclick="AdmisiModules.pmb.printRekapKeseluruhan(${year})" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-print mr-1"></i>Cetak ${year}
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-100 text-slate-800 font-extrabold text-center">
                <th rowspan="2" class="border border-slate-300 px-2 py-2 w-10">No</th>
                <th rowspan="2" class="border border-slate-300 px-2 py-2 w-20">ID.Prodi</th>
                <th rowspan="2" class="border border-slate-300 px-3 py-2 text-left min-w-[220px]">Program Studi</th>
                <th colspan="3" class="border border-slate-300 px-2 py-1.5 bg-sky-100 text-sky-900">SPAN-PTKIN</th>
                <th colspan="3" class="border border-slate-300 px-2 py-1.5 bg-emerald-100 text-emerald-900">UM-PTKIN</th>
                <th colspan="3" class="border border-slate-300 px-2 py-1.5 bg-amber-100 text-amber-900">MANDIRI</th>
                <th colspan="3" class="border border-slate-300 px-2 py-1.5 bg-indigo-100 text-indigo-900">TOTAL KESELURUHAN</th>
              </tr>
              <tr class="bg-slate-50 text-[11px] font-bold text-slate-600 text-center">
                <th class="border border-slate-300 px-2 py-1">Daftar</th>
                <th class="border border-slate-300 px-2 py-1">Lulus</th>
                <th class="border border-slate-300 px-2 py-1">Maba</th>
                <th class="border border-slate-300 px-2 py-1">Daftar</th>
                <th class="border border-slate-300 px-2 py-1">Lulus</th>
                <th class="border border-slate-300 px-2 py-1">Maba</th>
                <th class="border border-slate-300 px-2 py-1">Daftar</th>
                <th class="border border-slate-300 px-2 py-1">Lulus</th>
                <th class="border border-slate-300 px-2 py-1">Maba</th>
                <th class="border border-slate-300 px-2 py-1 bg-indigo-50/70">Daftar</th>
                <th class="border border-slate-300 px-2 py-1 bg-indigo-50/70">Lulus</th>
                <th class="border border-slate-300 px-2 py-1 bg-indigo-50/70">Maba</th>
              </tr>
            </thead>
            <tbody>
              ${items.map((it, idx) => `
                <tr class="hover:bg-slate-50">
                  <td class="border border-slate-200 px-2 py-1.5 text-center text-slate-500">${idx + 1}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-center font-mono text-[11px]">${escapeHtml(it.id_prodi)}</td>
                  <td class="border border-slate-200 px-3 py-1.5 font-semibold text-slate-800">${escapeHtml(it.nama_prodi)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right">${formatNumber(it.sDaftar)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right">${formatNumber(it.sLulus)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right font-semibold">${formatNumber(it.sMaba)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right">${formatNumber(it.uDaftar)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right">${formatNumber(it.uLulus)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right font-semibold">${formatNumber(it.uMaba)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right">${formatNumber(it.mDaftar)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right">${formatNumber(it.mLulus)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right font-semibold">${formatNumber(it.mMaba)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right font-extrabold bg-indigo-50/40 text-indigo-800">${formatNumber(it.tDaftar)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right font-extrabold bg-indigo-50/40 text-emerald-800">${formatNumber(it.tLulus)}</td>
                  <td class="border border-slate-200 px-2 py-1.5 text-right font-extrabold bg-indigo-50/40 text-amber-800">${formatNumber(it.tMaba)}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr class="bg-slate-100 font-extrabold text-slate-900">
                <td colspan="3" class="border border-slate-300 px-3 py-2 text-right">JUMLAH KESELURUHAN PMB ${year}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.sDaftar)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.sLulus)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.sMaba)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.uDaftar)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.uLulus)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.uMaba)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.mDaftar)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.mLulus)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right">${formatNumber(totals.mMaba)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right text-indigo-800">${formatNumber(totals.tDaftar)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right text-emerald-800">${formatNumber(totals.tLulus)}</td>
                <td class="border border-slate-300 px-2 py-2 text-right text-amber-800">${formatNumber(totals.tMaba)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  },

  exportRekapKeseluruhanCSV(year) {
    const { items, totals } = this.getRekapKeseluruhanData(year);
    const headers = [
      'No', 'ID.Prodi', 'Program Studi',
      'SPAN_Daftar', 'SPAN_Lulus', 'SPAN_Maba',
      'UMPTKIN_Daftar', 'UMPTKIN_Lulus', 'UMPTKIN_Maba',
      'Mandiri_Daftar', 'Mandiri_Lulus', 'Mandiri_Maba',
      'Total_Daftar', 'Total_Lulus', 'Total_Maba'
    ];
    const rows = items.map((it, i) => [
      i + 1, it.id_prodi, it.nama_prodi,
      it.sDaftar, it.sLulus, it.sMaba,
      it.uDaftar, it.uLulus, it.uMaba,
      it.mDaftar, it.mLulus, it.mMaba,
      it.tDaftar, it.tLulus, it.tMaba
    ]);
    rows.push([
      'JUMLAH', '', `TOTAL PMB ${year}`,
      totals.sDaftar, totals.sLulus, totals.sMaba,
      totals.uDaftar, totals.uLulus, totals.uMaba,
      totals.mDaftar, totals.mLulus, totals.mMaba,
      totals.tDaftar, totals.tLulus, totals.tMaba
    ]);
    window.AdmisiUtils.exportCSV(`Rekap_Keseluruhan_PMB_${year}.csv`, headers, rows);
    window.AdmisiApp.toast(`File Rekap_Keseluruhan_PMB_${year}.csv berhasil diunduh.`, 'success');
  },

  async exportRekapKeseluruhanExcel(year) {
    const { items, totals } = this.getRekapKeseluruhanData(year);
    const headers = [
      'No', 'ID.Prodi', 'Program Studi',
      'SPAN Daftar', 'SPAN Lulus', 'SPAN Maba',
      'UM Daftar', 'UM Lulus', 'UM Maba',
      'Mandiri Daftar', 'Mandiri Lulus', 'Mandiri Maba',
      'Total Daftar', 'Total Lulus', 'Total Maba'
    ];
    const rows = items.map((it, i) => [
      i + 1, it.id_prodi, it.nama_prodi,
      it.sDaftar, it.sLulus, it.sMaba,
      it.uDaftar, it.uLulus, it.uMaba,
      it.mDaftar, it.mLulus, it.mMaba,
      it.tDaftar, it.tLulus, it.tMaba
    ]);
    const totalRow = [
      'JUMLAH', '', `TOTAL PMB ${year}`,
      totals.sDaftar, totals.sLulus, totals.sMaba,
      totals.uDaftar, totals.uLulus, totals.uMaba,
      totals.mDaftar, totals.mLulus, totals.mMaba,
      totals.tDaftar, totals.tLulus, totals.tMaba
    ];
    await window.AdmisiUtils.exportStyledExcel({
      filename: `Rekap_Keseluruhan_PMB_${year}.xlsx`,
      sheetName: `Rekap PMB ${year}`,
      title: `REKAP KESELURUHAN PENERIMAAN MAHASISWA BARU (PMB) TAHUN ${year}`,
      headers,
      rows,
      totalRow,
      numericCols: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
      colWidths: [5, 10, 34, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11]
    });
    window.AdmisiApp.toast(`File Rekap_Keseluruhan_PMB_${year}.xlsx berhasil diunduh.`, 'success');
  },

  printRekapKeseluruhan(year) {
    const { items, totals } = this.getRekapKeseluruhanData(year);
    const { formatNumber, escapeHtml } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const w = window.open('', '_blank', 'width=1100,height=760');
    if (!w) return;
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Rekap Keseluruhan PMB ${year}</title>
      <style>@page{size:landscape;margin:0;} body{font-family:Arial,sans-serif;font-size:10px;color:#0f172a;margin:0;padding:10mm 12mm;} table{width:100%;border-collapse:collapse;margin-top:8px;} th,td{border:1px solid #334155;padding:4px 6px;} th{background:#f1f5f9;text-align:center;} .num{text-align:right;} .ctr{text-align:center;}</style>
      </head><body>
      <div style="text-align:center;border-bottom:3px double #0f172a;padding-bottom:6px;margin-bottom:10px;">
        <div style="font-size:11px;font-weight:700;">KEMENTERIAN AGAMA REPUBLIK INDONESIA &bull; UIN SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:14px;font-weight:800;">REKAP KESELURUHAN PENERIMAAN MAHASISWA BARU (PMB) TAHUN ${year}</div>
        <div style="font-size:10px;font-weight:700;">PUSAT ADMISI DAN PROMOSI</div>
      </div>
      <table>
        <thead>
          <tr>
            <th rowspan="2">No</th><th rowspan="2">ID.Prodi</th><th rowspan="2" style="text-align:left;">Program Studi</th>
            <th colspan="3">SPAN-PTKIN</th><th colspan="3">UM-PTKIN</th><th colspan="3">MANDIRI</th><th colspan="3">TOTAL</th>
          </tr>
          <tr>
            <th>Daftar</th><th>Lulus</th><th>Maba</th>
            <th>Daftar</th><th>Lulus</th><th>Maba</th>
            <th>Daftar</th><th>Lulus</th><th>Maba</th>
            <th>Daftar</th><th>Lulus</th><th>Maba</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((it, idx) => `<tr>
            <td class="ctr">${idx + 1}</td><td class="ctr">${escapeHtml(it.id_prodi)}</td><td>${escapeHtml(it.nama_prodi)}</td>
            <td class="num">${formatNumber(it.sDaftar)}</td><td class="num">${formatNumber(it.sLulus)}</td><td class="num">${formatNumber(it.sMaba)}</td>
            <td class="num">${formatNumber(it.uDaftar)}</td><td class="num">${formatNumber(it.uLulus)}</td><td class="num">${formatNumber(it.uMaba)}</td>
            <td class="num">${formatNumber(it.mDaftar)}</td><td class="num">${formatNumber(it.mLulus)}</td><td class="num">${formatNumber(it.mMaba)}</td>
            <td class="num"><b>${formatNumber(it.tDaftar)}</b></td><td class="num"><b>${formatNumber(it.tLulus)}</b></td><td class="num"><b>${formatNumber(it.tMaba)}</b></td>
          </tr>`).join('')}
        </tbody>
        <tfoot><tr style="font-weight:700;background:#f8fafc;">
          <td colspan="3" style="text-align:right;">JUMLAH</td>
          <td class="num">${formatNumber(totals.sDaftar)}</td><td class="num">${formatNumber(totals.sLulus)}</td><td class="num">${formatNumber(totals.sMaba)}</td>
          <td class="num">${formatNumber(totals.uDaftar)}</td><td class="num">${formatNumber(totals.uLulus)}</td><td class="num">${formatNumber(totals.uMaba)}</td>
          <td class="num">${formatNumber(totals.mDaftar)}</td><td class="num">${formatNumber(totals.mLulus)}</td><td class="num">${formatNumber(totals.mMaba)}</td>
          <td class="num">${formatNumber(totals.tDaftar)}</td><td class="num">${formatNumber(totals.tLulus)}</td><td class="num">${formatNumber(totals.tMaba)}</td>
        </tr></tfoot>
      </table>
      ${sigHtml}
      <script>window.onload=()=>window.print();</script>
      </body></html>`);
    w.document.close();
  },

  async backupAllYearsToDrive() {
    const db = window.AdmisiStore.getDB();
    const allRows = db.pmb_data || [];
    const years = Array.from(new Set(allRows.map((r) => Number(r.tahun)).filter(Boolean))).sort((a, b) => a - b);
    if (!years.length) {
      window.AdmisiApp.toast('Belum ada data PMB untuk dibackup.', 'warning');
      return;
    }
    if (typeof XLSX === 'undefined') {
      window.AdmisiApp.toast('Library Excel belum termuat. Silakan refresh halaman.', 'error');
      return;
    }

    const wb = XLSX.utils.book_new();
    const summaryAoa = [
      ['REKAP KESELURUHAN PMB SEMUA TAHUN - PUSAT ADMISI DAN PROMOSI UINSSC'],
      ['Tahun', 'No', 'ID.Prodi', 'Program Studi', 'SPAN Daftar', 'SPAN Lulus', 'SPAN Maba', 'UM Daftar', 'UM Lulus', 'UM Maba', 'Mandiri Daftar', 'Mandiri Lulus', 'Mandiri Maba', 'Total Daftar', 'Total Lulus', 'Total Maba']
    ];
    years.forEach((yr) => {
      const { items } = this.getRekapKeseluruhanData(yr);
      items.forEach((it, idx) => {
        summaryAoa.push([
          yr, idx + 1, it.id_prodi, it.nama_prodi,
          it.sDaftar, it.sLulus, it.sMaba,
          it.uDaftar, it.uLulus, it.uMaba,
          it.mDaftar, it.mLulus, it.mMaba,
          it.tDaftar, it.tLulus, it.tMaba
        ]);
      });
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryAoa), 'Rekap Keseluruhan');

    years.forEach((yr) => {
      const yrRows = this.getYearRows(yr);
      const aoa = [
        [`REKAP DATA PMB TAHUN ${yr} - PUSAT ADMISI DAN PROMOSI UINSSC`],
        [
          'No', 'ID.Prodi', 'Program Studi', `Kuota PMB ${yr}`,
          'SPAN K.Awal', 'SPAN K.Baru', 'SPAN K.Akhir', 'SPAN Pil.1', 'SPAN Pil.2', 'SPAN Pil.3', 'SPAN J.Daftar', 'SPAN Lulus', 'SPAN Afirm', 'SPAN J.Lulus', 'SPAN Regist', 'SPAN Bayar',
          'UM K.Awal', 'UM K.Baru', 'UM K.Akhir', 'UM Pil.1', 'UM Pil.2', 'UM Pil.3', 'UM J.Daftar', 'UM Lulus', 'UM Afirm', 'UM J.Lulus', 'UM Regist', 'UM Bayar',
          'MANDIRI K.Awal', 'MANDIRI K.Baru', 'MANDIRI K.Akhir', 'MANDIRI Pil.1', 'MANDIRI Pil.2', 'MANDIRI Pil.3', 'MANDIRI J.Daftar', 'MANDIRI Lulus', 'MANDIRI Afirm', 'MANDIRI J.Lulus', 'MANDIRI Regist', 'MANDIRI Bayar'
        ]
      ];
      yrRows.forEach((r) => {
        const s = r.span || {};
        const u = r.um || {};
        const m = r.mandiri || {};
        aoa.push([
          r.no_urut, r.id_prodi, r.nama_prodi, Number(r.kuota_pmb) || 0,
          s.k_awal ?? 0, s.k_baru ?? 0, s.k_akhir ?? 0, Number(s.pil_1) || 0, Number(s.pil_2) || 0, Number(s.pil_3) || 0, Number(s.j_daftar) || 0, Number(s.lulus) || 0, s.afirm ?? '', Number(s.j_lulus) || 0, Number(s.regist) || 0, Number(s.bayar) || 0,
          u.k_awal ?? 0, u.k_baru ?? 0, u.k_akhir ?? 0, Number(u.pil_1) || 0, Number(u.pil_2) || 0, Number(u.pil_3) || 0, Number(u.j_daftar) || 0, Number(u.lulus) || 0, u.afirm ?? '', Number(u.j_lulus) || 0, Number(u.regist) || 0, Number(u.bayar) || 0,
          m.k_awal ?? 0, m.k_baru ?? 0, m.k_akhir ?? 0, Number(m.pil_1) || 0, Number(m.pil_2) || 0, Number(m.pil_3) || 0, Number(m.j_daftar) || 0, Number(m.lulus) || 0, m.afirm ?? '', Number(m.j_lulus) || 0, Number(m.regist) || 0, Number(m.bayar) || 0
        ]);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), `PMB ${yr}`);
    });

    const dateStr = new Date().toISOString().slice(0, 10);
    const fileName = `Backup_PMB_Semua_Tahun_${dateStr}.xlsx`;
    const base64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
    const webhookUrl = (db.unit_settings && db.unit_settings.gdrive_webhook_url || '').trim();

    if (webhookUrl) {
      window.AdmisiApp.toast('Mengirim Backup Excel PMB Semua Tahun ke Google Drive...', 'info');
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            folder: 'backup_database',
            fileName,
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            base64
          })
        });
        window.AdmisiApp.toast(`Backup "${fileName}" berhasil dikirim ke Google Drive (folder backup_database)!`, 'success');
      } catch (err) {
        window.AdmisiApp.toast('Gagal mengirim ke Google Drive, mengunduh salinan lokal...', 'warning');
        XLSX.writeFile(wb, fileName);
      }
    } else {
      XLSX.writeFile(wb, fileName);
      window.AdmisiApp.toast('URL Apps Script belum diisi di Pengaturan Unit. File backup diunduh ke perangkat Anda.', 'info');
    }
  }
};
