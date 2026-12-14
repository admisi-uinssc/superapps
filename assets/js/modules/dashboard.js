window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.dashboard = {
  render() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const fin = window.AdmisiStore.getTotalKeuanganSummary();
    const { formatRupiah, formatNumber, escapeHtml } = window.AdmisiUtils;

    const totalMasuk = db.surat_masuk.length;
    const totalKeluar = db.surat_keluar.length;
    const disposisiPending = db.surat_masuk.filter((s) => s.disposisi_status !== 'Selesai').length;

    const totalKonten = db.rekap_link_promosi.length;
    const totalViews = db.rekap_link_promosi.reduce((sum, p) => sum + (Number(p.views_reach) || 0), 0);

    const totalVisitors = db.pengunjung_admisi.length;
    const convertedVisitors = db.pengunjung_admisi.filter((v) => v.status_prospek === 'Sudah Mendaftar').length;
    const convPct = totalVisitors > 0 ? Math.round((convertedVisitors / totalVisitors) * 100) : 0;

    const pendingRabs = db.kegiatan_rab.filter((k) => k.status_approval === 'Menunggu Persetujuan');
    const recentVisitors = db.pengunjung_admisi.slice(0, 5);

    const pmbAll = db.pmb_data || [];
    const pmb26 = pmbAll.filter((r) => Number(r.tahun) === 2026);
    const pmb27 = pmbAll.filter((r) => Number(r.tahun) === 2027);
    const sumJalurDaftar = (arr, key) => arr.reduce((s, r) => s + (Number(r[key]?.j_daftar) || 0), 0);
    const pmb26Kuota = pmb26.reduce((s, r) => s + (Number(r.kuota_pmb) || 0), 0);
    const pmb26Span = sumJalurDaftar(pmb26, 'span');
    const pmb26Um = sumJalurDaftar(pmb26, 'um');
    const pmb26Man = sumJalurDaftar(pmb26, 'mandiri');
    const pmb26Total = pmb26Span + pmb26Um + pmb26Man;
    const pmb27Total = sumJalurDaftar(pmb27, 'span') + sumJalurDaftar(pmb27, 'um') + sumJalurDaftar(pmb27, 'mandiri');

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayDate = new Date(todayStr + 'T00:00:00');
    const upcomingJadwal = (db.jadwal_sosialisasi || []).filter((j) => {
      if (j.status === 'Selesai' || !j.tanggal) return false;
      const target = new Date(j.tanggal + 'T00:00:00');
      const diffDays = Math.round((target - todayDate) / 86400000);
      return diffDays >= 0 && diffDays <= 3;
    }).sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''));

    const html = `
      <div class="space-y-6">
        <!-- Welcome Banner -->
        <div class="bg-gradient-to-r from-[#042417] via-[#065232] to-[#8f661c] rounded-2xl p-6 text-white shadow-lg border border-[#B8862D]/30 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div>
            <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-[#f7dfa4] text-[11px] font-semibold mb-2">
              <span class="w-2 h-2 rounded-full bg-[#e6c478] animate-pulse"></span>
              Control Tower &bull; Tahun Anggaran 2027 — Pusat Admisi &amp; Promosi
            </div>
            <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-white">Ringkasan Eksekutif Admisi &amp; Promosi</h2>
            <p class="text-xs sm:text-sm text-emerald-50/90 mt-1">Pantau serapan pagu RKKL, arus persuratan, performa kampanye digital, dan konversi pendaftar secara real-time.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button onclick="AdmisiApp.navigate('keuangan')" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition cursor-pointer">
              <i class="fa-solid fa-plus mr-1.5"></i>Ajukan RAB
            </button>
            <button onclick="AdmisiApp.navigate('pengunjung')" class="px-3.5 py-2 rounded-xl bg-[#B8862D] hover:bg-[#9e7122] text-white text-xs font-bold shadow-md transition cursor-pointer">
              <i class="fa-solid fa-user-plus mr-1.5"></i>Check-in Pengunjung
            </button>
          </div>
        </div>

        ${upcomingJadwal.length > 0 ? `
          <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <i class="fa-solid fa-bell"></i>
              </div>
              <div>
                <div class="text-xs font-extrabold text-amber-900">Pengingat Jadwal Sosialisasi / Promosi (H-3 s.d. Hari-H)</div>
                <div class="text-[11px] text-amber-800 mt-1 space-y-0.5">
                  ${upcomingJadwal.slice(0, 3).map((j) => `
                    <div>&bull; <strong>${escapeHtml(j.tanggal)}</strong> (${escapeHtml(j.waktu || '-')}) — <strong>${escapeHtml(j.judul)}</strong> di ${escapeHtml(j.lokasi || '-')} (PIC: ${escapeHtml(j.pic || '-')})</div>
                  `).join('')}
                </div>
              </div>
            </div>
            <button onclick="AdmisiApp.navigate('promosi'); AdmisiModules.promosi.setTab('jadwal');" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 cursor-pointer">
              Lihat Jadwal &rarr;
            </button>
          </div>
        ` : ''}

        <!-- 4 Main KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <!-- KPI 1: Serapan Anggaran RKKL -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Serapan Anggaran RKKL</p>
                <h3 class="text-xl font-extrabold text-slate-900 mt-1.5">${formatRupiah(fin.totalRealisasi)}</h3>
              </div>
              <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <i class="fa-solid fa-sack-dollar text-lg"></i>
              </div>
            </div>
            <div class="mt-3">
              <div class="flex items-center justify-between text-[11px] font-semibold mb-1">
                <span class="text-slate-500">dari Pagu ${formatRupiah(fin.totalPagu)}</span>
                <span class="text-indigo-600">${fin.serapanPct}%</span>
              </div>
              <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full transition-all duration-500" style="width: ${Math.min(fin.serapanPct, 100)}%"></div>
              </div>
            </div>
          </div>

          <!-- KPI 2: Agenda Persuratan -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Agenda Persuratan</p>
                <h3 class="text-xl font-extrabold text-slate-900 mt-1.5">${totalMasuk + totalKeluar} <span class="text-xs font-semibold text-slate-400">Dokumen</span></h3>
              </div>
              <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <i class="fa-solid fa-envelope-open-text text-lg"></i>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2 text-xs">
              <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">${totalMasuk} Masuk</span>
              <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">${totalKeluar} Keluar</span>
              <span class="ml-auto px-2 py-0.5 rounded-md ${disposisiPending > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'} font-bold">${disposisiPending} Pending</span>
            </div>
          </div>

          <!-- KPI 3: Rekap Link Promosi -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rekap Link Promosi</p>
                <h3 class="text-xl font-extrabold text-slate-900 mt-1.5">${formatNumber(totalViews)} <span class="text-xs font-semibold text-slate-400">Views</span></h3>
              </div>
              <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <i class="fa-solid fa-bullhorn text-lg"></i>
              </div>
            </div>
            <div class="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>Total Konten Terarsip</span>
              <span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold">${totalKonten} Tautan</span>
            </div>
          </div>

          <!-- KPI 4: Pengunjung Admisi -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pengunjung Admisi</p>
                <h3 class="text-xl font-extrabold text-slate-900 mt-1.5">${totalVisitors} <span class="text-xs font-semibold text-slate-400">Tamu</span></h3>
              </div>
              <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <i class="fa-solid fa-user-check text-lg"></i>
              </div>
            </div>
            <div class="mt-4 flex items-center justify-between text-xs">
              <span class="text-slate-500">${convertedVisitors} Terkonversi Mendaftar</span>
              <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold">${convPct}% Konversi</span>
            </div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Bar Chart: Pagu vs Realisasi -->
          <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Pagu Awal vs Realisasi LPJ per Akun RKKL</h3>
                <p class="text-xs text-slate-500">Perbandingan anggaran tersedia terhadap realisasi pertanggungjawaban</p>
              </div>
              <button onclick="AdmisiApp.navigate('keuangan')" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer print:hidden">Detail RKKL &rarr;</button>
            </div>
            <div class="h-64">
              <canvas id="dash-rkkl-chart"></canvas>
            </div>
          </div>

          <!-- Doughnut Chart: Sumber Informasi Pengunjung -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Sumber Informasi Pengunjung</h3>
                <p class="text-xs text-slate-500">Atribusi kanal promosi</p>
              </div>
              <button onclick="AdmisiApp.navigate('pengunjung')" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer print:hidden">Lihat CRM &rarr;</button>
            </div>
            <div class="h-64">
              <canvas id="dash-visitor-chart"></canvas>
            </div>
          </div>
        </div>

        <!-- Widgets Row -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Widget 1: Antrean Persetujuan Kegiatan -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <h3 class="text-sm font-bold text-slate-900">Antrean Persetujuan Kegiatan &amp; RAB</h3>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">${pendingRabs.length} Menunggu</span>
            </div>

            ${pendingRabs.length === 0 ? `
              <div class="py-8 text-center text-slate-400 text-xs">
                <i class="fa-solid fa-circle-check text-2xl text-emerald-400 mb-2"></i>
                <p>Seluruh pengajuan RAB telah diproses.</p>
              </div>
            ` : `
              <div class="space-y-3">
                ${pendingRabs.map((k) => {
                  const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
                  return `
                    <div class="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-slate-900 truncate">${escapeHtml(k.nama_kegiatan)}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">
                          <span class="font-semibold text-indigo-600">${rkkl ? escapeHtml(rkkl.kode_akun) : '-'}</span> &bull; PIC: ${escapeHtml(k.pic)} &bull; ${escapeHtml(k.tanggal_pelaksanaan)}
                        </div>
                        <div class="text-xs font-bold text-slate-800 mt-1">${formatRupiah(k.nominal_rab)}</div>
                      </div>
                      <div class="flex items-center gap-2 shrink-0 print:hidden">
                        ${roleCfg.canApproveRAB ? `
                          <button onclick="AdmisiModules.dashboard.quickApprove('${k.id}', 'Disetujui')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition cursor-pointer">
                            <i class="fa-solid fa-check mr-1"></i>Setujui
                          </button>
                          <button onclick="AdmisiModules.dashboard.quickApprove('${k.id}', 'Revisi / Ditolak')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-semibold transition cursor-pointer">
                            Tolak
                          </button>
                        ` : `
                          <span class="text-[11px] text-slate-400 italic">Menunggu Pimpinan/Keuangan</span>
                        `}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>

          <!-- Widget 2: Daftar Pengunjung Terbaru -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <h3 class="text-sm font-bold text-slate-900">Pengunjung Admisi Terbaru</h3>
              </div>
              <button onclick="AdmisiApp.navigate('pengunjung')" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer print:hidden">Semua Pengunjung &rarr;</button>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase">
                    <th class="pb-2">Nama &amp; Asal</th>
                    <th class="pb-2">Sumber</th>
                    <th class="pb-2 text-right">Status Prospek</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  ${recentVisitors.map((v) => `
                    <tr class="hover:bg-slate-50/60">
                      <td class="py-2.5 pr-2">
                        <div class="font-semibold text-slate-800">${escapeHtml(v.nama_lengkap)}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(v.asal_sekolah)} (${escapeHtml(v.kota)})</div>
                      </td>
                      <td class="py-2.5 pr-2">
                        <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">${escapeHtml(v.sumber_informasi)}</span>
                      </td>
                      <td class="py-2.5 text-right">
                        ${AdmisiModules.pengunjung.statusBadge(v.status_prospek)}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Ringkasan Rekap PMB (2026 vs 2027) -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Ringkasan Penerimaan Mahasiswa Baru (PMB)</h3>
              <p class="text-xs text-slate-500">Rekapitulasi pendaftar SPAN-PTKIN, UM-PTKIN, &amp; SPMB Mandiri (${pmb26.length} Prodi)</p>
            </div>
            <button onclick="AdmisiApp.navigate('pmb')" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer">
              Detail Rekap PMB &rarr;
            </button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div class="text-[10px] font-bold uppercase text-slate-400">Kuota PMB 2026</div>
              <div class="text-lg font-extrabold text-slate-900 mt-1">${formatNumber(pmb26Kuota)}</div>
            </div>
            <div class="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200">
              <div class="text-[10px] font-bold uppercase text-sky-700">SPAN-PTKIN 2026</div>
              <div class="text-lg font-extrabold text-sky-900 mt-1">${formatNumber(pmb26Span)}</div>
            </div>
            <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
              <div class="text-[10px] font-bold uppercase text-emerald-700">UM-PTKIN 2026</div>
              <div class="text-lg font-extrabold text-emerald-900 mt-1">${formatNumber(pmb26Um)}</div>
            </div>
            <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
              <div class="text-[10px] font-bold uppercase text-amber-700">SPMB Mandiri 2026</div>
              <div class="text-lg font-extrabold text-amber-900 mt-1">${formatNumber(pmb26Man)}</div>
            </div>
            <div class="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 col-span-2 sm:col-span-1">
              <div class="text-[10px] font-bold uppercase text-indigo-700">Total 2026 vs 2027</div>
              <div class="text-lg font-extrabold text-indigo-900 mt-1">${formatNumber(pmb26Total)} <span class="text-xs font-semibold text-slate-500">/ ${formatNumber(pmb27Total)}</span></div>
            </div>
          </div>
        </div>

        <!-- Pusat Rekap Semua Laporan -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs print:hidden">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Pusat Rekap Semua Laporan Lintas Modul</h3>
              <p class="text-xs text-slate-500">Unduh laporan CSV atau buka halaman rekap resmi masing-masing modul secara instan</p>
            </div>
            <button onclick="window.print()" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer self-start sm:self-auto">
              <i class="fa-solid fa-print mr-1.5"></i>Cetak Ringkasan Eksekutif
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">1. Laporan LRA &amp; RKKL</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Realisasi anggaran vs pagu 2027</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('keuangan'); AdmisiModules.keuangan.setTab('lra');" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.keuangan.exportLRA()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">2. Laporan Persuratan</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Rekap surat masuk, keluar &amp; berkas</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('persuratan'); AdmisiModules.persuratan.setTab('laporan');" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.persuratan.exportCSV()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">3. Rekap Link Promosi</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Performa konten &amp; views/reach</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('promosi'); AdmisiModules.promosi.setTab('laporan');" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.promosi.exportCSV()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">4. Jadwal Sosialisasi</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Agenda mendatang, proses &amp; selesai</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('promosi'); AdmisiModules.promosi.setTab('jadwal');" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.promosi.exportJadwalCSV()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">5. Laporan Pengunjung</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Buku tamu, sumber &amp; rasio konversi</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('pengunjung')" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.pengunjung.exportCSV()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
    window.AdmisiCharts.renderRkklBarChart('dash-rkkl-chart');
    window.AdmisiCharts.renderVisitorSourceDoughnut('dash-visitor-chart');
  },

  quickApprove(id, status) {
    const res = window.AdmisiStore.updateKegiatanStatus(id, status);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast(`Pengajuan kegiatan berhasil diubah menjadi "${status}".`, 'success');
    window.AdmisiApp.refreshAll();
  }
};
