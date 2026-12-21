window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.dashboard = {
  periodFilter: 'Semua', // 'Semua' | 'Bulan Ini' | 'Tahun Ini'

  matchPeriod(dateStr) {
    if (this.periodFilter === 'Semua') return true;
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return false;
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const yr = String(now.getFullYear());
    if (this.periodFilter === 'Bulan Ini') return d.startsWith(ym);
    if (this.periodFilter === 'Tahun Ini') return d.startsWith(yr);
    return true;
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const fin = window.AdmisiStore.getTotalKeuanganSummary();
    const { formatRupiah, formatNumber, escapeHtml } = window.AdmisiUtils;

    const suratMasukList = (db.surat_masuk || []).filter((s) => this.matchPeriod(s.tanggal_terima));
    const suratKeluarList = (db.surat_keluar || []).filter((s) => this.matchPeriod(s.tanggal_surat));
    const totalMasuk = suratMasukList.length;
    const totalKeluar = suratKeluarList.length;
    const disposisiPending = suratMasukList.filter((s) => s.disposisi_status !== 'Selesai').length;

    const promosiList = (db.rekap_link_promosi || []).filter((p) => this.matchPeriod(p.tanggal_upload));
    const totalKonten = promosiList.length;
    const totalViews = promosiList.reduce((sum, p) => sum + (Number(p.views_reach) || 0), 0);
    const totalBeritaLinks = promosiList.filter((p) => p.kategori === 'Berita' || p.platform === 'Portal Berita').length;
    const totalDraftBerita = (db.berita_draft || []).length;

    const visitorsList = (db.pengunjung_admisi || []).filter((v) => this.matchPeriod(v.tanggal_kunjungan));
    const totalVisitors = visitorsList.length;
    const convertedVisitors = visitorsList.filter((v) => v.status_prospek === 'Sudah Mendaftar').length;
    const convPct = totalVisitors > 0 ? Math.round((convertedVisitors / totalVisitors) * 100) : 0;

    const surveys = (db.survey_kepuasan || []).filter((sv) => this.matchPeriod(sv.tanggal));
    const avgSurvey = surveys.length > 0
      ? (surveys.reduce((s, x) => s + ((Number(x.layanan_petugas) || 5) + (Number(x.kemudahan_info_pmb) || 5)) / 2, 0) / surveys.length).toFixed(1)
      : '5.0';

    const schools = db.sekolah_mitra || [];
    const schoolsVisited = schools.filter((s) => s.status_kunjungan === 'Sudah Dikunjungi').length;
    const schoolsWithApplicants = schools.filter((s) => {
      const pmb = s.pendaftar_pmb || {};
      const pmbTot = Object.keys(pmb).filter((y) => y >= '2026').reduce((acc, y) => acc + (Number(pmb[y]?.total) || 0), 0);
      const hasDaftar = Array.isArray(s.daftar_pendaftar) && s.daftar_pendaftar.length > 0;
      return pmbTot > 0 || hasDaftar;
    }).length;

    const pendingRabs = (db.kegiatan_rab || []).filter((k) => k.status_approval === 'Menunggu Persetujuan');
    const recentVisitors = visitorsList.slice(0, 5);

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

    const upcomingKunjungan = (db.kunjungan_sekolah || []).filter((k) => {
      if (k.status === 'Selesai' || !k.tanggal) return false;
      const target = new Date(k.tanggal + 'T00:00:00');
      const diffDays = Math.round((target - todayDate) / 86400000);
      return diffDays >= 0 && diffDays <= 3;
    }).sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''));

    const overdueInventaris = (db.inventaris_promosi || []).filter((inv) =>
      (Number(inv.stok_dipinjam) || 0) > 0 && inv.tanggal_kembali && inv.tanggal_kembali <= todayStr
    );

    const dutas = db.duta_kampus || [];
    const todayAbsensi = (db.duta_absensi || []).filter((a) => a.tanggal === todayStr);
    const dutaById = new Map(dutas.map((d) => [d.id, d]));

    const regions = [
      { id: 'Kota Cirebon', label: 'Kota Cirebon' },
      { id: 'Kab. Cirebon', label: 'Kab. Cirebon' },
      { id: 'Kab. Kuningan', label: 'Kab. Kuningan' },
      { id: 'Kab. Majalengka', label: 'Kab. Majalengka' },
      { id: 'Kab. Indramayu', label: 'Kab. Indramayu' }
    ];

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
            <select onchange="AdmisiModules.dashboard.periodFilter=this.value; AdmisiModules.dashboard.render();" class="px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-bold cursor-pointer focus:outline-none">
              <option value="Semua" class="text-slate-900" ${this.periodFilter === 'Semua' ? 'selected' : ''}>Semua Periode</option>
              <option value="Bulan Ini" class="text-slate-900" ${this.periodFilter === 'Bulan Ini' ? 'selected' : ''}>Bulan Ini</option>
              <option value="Tahun Ini" class="text-slate-900" ${this.periodFilter === 'Tahun Ini' ? 'selected' : ''}>Tahun Ini</option>
            </select>
            <button onclick="AdmisiApp.navigate('keuangan')" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition cursor-pointer">
              <i class="fa-solid fa-plus mr-1.5"></i>Ajukan RAB
            </button>
            <button onclick="AdmisiApp.navigate('pengunjung')" class="px-3.5 py-2 rounded-xl bg-[#B8862D] hover:bg-[#9e7122] text-white text-xs font-bold shadow-md transition cursor-pointer">
              <i class="fa-solid fa-user-plus mr-1.5"></i>Check-in Pengunjung
            </button>
          </div>
        </div>

        ${(upcomingJadwal.length > 0 || upcomingKunjungan.length > 0 || overdueInventaris.length > 0) ? `
          <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <i class="fa-solid fa-bell"></i>
              </div>
              <div>
                <div class="text-xs font-extrabold text-amber-900">Pengingat Terpadu (Sosialisasi, Kunjungan Sekolah &amp; Inventaris)</div>
                <div class="text-[11px] text-amber-800 mt-1 space-y-0.5">
                  ${upcomingJadwal.slice(0, 2).map((j) => `
                    <div>&bull; [Sosialisasi] <strong>${escapeHtml(j.tanggal)}</strong> (${escapeHtml(j.waktu || '-')}) — <strong>${escapeHtml(j.judul)}</strong> di ${escapeHtml(j.lokasi || '-')}</div>
                  `).join('')}
                  ${upcomingKunjungan.slice(0, 2).map((k) => `
                    <div>&bull; [Kunjungan] <strong>${escapeHtml(k.tanggal)}</strong> (${escapeHtml(k.jam || '09:00')}) — <strong>${escapeHtml(k.nama_sekolah)}</strong> (${Number(k.jumlah_peserta) || 0} siswa)</div>
                  `).join('')}
                  ${overdueInventaris.slice(0, 2).map((inv) => `
                    <div>&bull; [Inventaris Jatuh Tempo] <strong>${escapeHtml(inv.nama_barang)}</strong> (Peminjam: ${escapeHtml(inv.peminjam || '-')}, batas ${escapeHtml(inv.tanggal_kembali)})</div>
                  `).join('')}
                </div>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5 shrink-0">
              ${upcomingJadwal.length > 0 ? `<button onclick="AdmisiApp.navigate('promosi'); AdmisiModules.promosi.setTab('jadwal');" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Jadwal</button>` : ''}
              ${upcomingKunjungan.length > 0 ? `<button onclick="AdmisiApp.navigate('kunjungan')" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Kunjungan</button>` : ''}
              ${overdueInventaris.length > 0 ? `<button onclick="AdmisiApp.navigate('inventaris')" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">Inventaris</button>` : ''}
            </div>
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

        <!-- 4 Secondary KPI Cards: Sekolah, Duta, Berita & Survey -->
        <div class="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <div onclick="AdmisiApp.navigate('sekolah')" class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer">
            <div class="text-[11px] font-bold uppercase text-slate-400">Database Sekolah Mitra</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${schools.length} <span class="text-xs font-semibold text-slate-400">Sekolah</span></div>
            <div class="text-[11px] text-emerald-700 font-semibold mt-1">${schoolsVisited} dikunjungi &bull; ${schoolsWithApplicants} ada pendaftar</div>
          </div>
          <div onclick="AdmisiApp.navigate('duta')" class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer">
            <div class="text-[11px] font-bold uppercase text-slate-400">Absensi Duta Hari Ini</div>
            <div class="text-xl font-extrabold text-indigo-700 mt-1">${todayAbsensi.length} <span class="text-xs font-semibold text-slate-400">/ ${dutas.length} Duta</span></div>
            <div class="text-[11px] text-slate-500 mt-1">${todayAbsensi.filter((a) => Boolean(a.laporan_harian)).length} sudah isi laporan harian</div>
          </div>
          <div onclick="AdmisiApp.navigate('promosi'); AdmisiModules.promosi.setTab('berita');" class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer">
            <div class="text-[11px] font-bold uppercase text-slate-400">Publikasi &amp; Berita</div>
            <div class="text-xl font-extrabold text-sky-700 mt-1">${totalBeritaLinks} <span class="text-xs font-semibold text-slate-400">Link Berita</span></div>
            <div class="text-[11px] text-slate-500 mt-1">${totalDraftBerita} arsip naskah berita 5W+1H</div>
          </div>
          <div onclick="AdmisiApp.navigate('pengunjung'); AdmisiModules.pengunjung.setTab('survey');" class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer">
            <div class="text-[11px] font-bold uppercase text-slate-400">Indeks Kepuasan Layanan</div>
            <div class="text-xl font-extrabold text-amber-600 mt-1">${avgSurvey} <span class="text-xs font-semibold text-slate-400">/ 5.0 ★</span></div>
            <div class="text-[11px] text-slate-500 mt-1">${surveys.length} responden survey layanan</div>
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

        <!-- Widgets Row 2: Sebaran Sekolah Ciayumajakuning & Absensi Duta Hari Ini -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Sebaran Sekolah Mitra Ciayumajakuning</h3>
                <p class="text-xs text-slate-500">Klik wilayah untuk membuka daftar sekolah &amp; kontak WA/IG</p>
              </div>
              <button onclick="AdmisiApp.navigate('sekolah')" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer print:hidden">Database Sekolah &rarr;</button>
            </div>
            <div class="space-y-2.5 text-xs">
              ${regions.map((reg) => {
                const regList = schools.filter((s) => s.kota === reg.id);
                const waCnt = regList.filter((s) => Boolean(s.no_wa_bk)).length;
                const pendaftarCnt = regList.reduce((sum, s) => {
                  const pmb = s.pendaftar_pmb || {};
                  return sum + Object.keys(pmb).filter((y) => y >= '2026').reduce((acc, y) => acc + (Number(pmb[y]?.total) || 0), 0);
                }, 0);
                const pct = schools.length > 0 ? Math.round((regList.length / schools.length) * 100) : 0;
                return `
                  <div onclick="AdmisiModules.sekolah.filterKota='${reg.id}'; AdmisiApp.navigate('sekolah');" class="p-2.5 rounded-xl border border-slate-100 hover:border-emerald-300 bg-slate-50/70 cursor-pointer transition">
                    <div class="flex items-center justify-between mb-1">
                      <span class="font-bold text-slate-900">${reg.label}</span>
                      <span class="text-[11px] font-bold text-emerald-700">${regList.length} sekolah &bull; ${waCnt} WA &bull; ${pendaftarCnt} pendaftar</span>
                    </div>
                    <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div class="h-full bg-[#00873E] rounded-full" style="width:${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Kehadiran &amp; Laporan Duta Kampus Hari Ini</h3>
                <p class="text-xs text-slate-500">Tanggal ${escapeHtml(todayStr)} (${todayAbsensi.length} hadir)</p>
              </div>
              <button onclick="AdmisiApp.navigate('duta')" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer print:hidden">Buka Duta Kampus &rarr;</button>
            </div>
            ${todayAbsensi.length === 0 ? `
              <div class="py-10 text-center text-xs text-slate-400">Belum ada Duta Kampus yang melakukan absensi hari ini.</div>
            ` : `
              <div class="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
                ${todayAbsensi.map((a) => {
                  const d = dutaById.get(a.duta_id);
                  return `
                    <div class="py-2.5 flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="font-bold text-slate-900 truncate">${escapeHtml(d?.nama_lengkap || a.nama_duta || 'Duta Kampus')}</div>
                        <div class="text-[11px] text-slate-500">Masuk: <strong>${escapeHtml(a.jam_masuk || '-')}</strong> &bull; Pulang: <strong>${escapeHtml(a.jam_pulang || '-')}</strong></div>
                      </div>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${a.laporan_harian ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}">
                        ${a.laporan_harian ? 'Laporan Terisi' : 'Belum Isi Laporan'}
                      </span>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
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
            <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button onclick="AdmisiModules.dashboard.printExecutiveReport()" class="px-3.5 py-2 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-pdf mr-1.5"></i>Laporan Eksekutif Resmi (PDF)
              </button>
              <button onclick="window.print()" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1.5"></i>Cetak Halaman
              </button>
            </div>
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
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">6. Database Sekolah</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Sekolah mitra &amp; tracking 2026+</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('sekolah'); AdmisiModules.sekolah.activeTab='tracking';" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.sekolah.exportTrackingCSV()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">7. Rekap Link Berita</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Publikasi media &amp; Website PMB</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('promosi'); AdmisiModules.promosi.setTab('berita');" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.promosi.exportBeritaCSV()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">8. Duta Kampus</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Absensi, laporan &amp; kontak WA</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('duta')" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">9. Kunjungan Sekolah</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Jadwal Edu-Visit ke UINSSC</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('kunjungan')" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
              </div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900">10. Inventaris Admisi</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Stok barang &amp; peminjaman</div>
              </div>
              <div class="flex gap-1.5">
                <button onclick="AdmisiApp.navigate('inventaris')" class="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">Lihat</button>
                <button onclick="AdmisiModules.inventaris.exportCSV()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer" title="Ekspor CSV">CSV</button>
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
  },

  printExecutiveReport() {
    const db = window.AdmisiStore.getDB();
    const { formatRupiah, escapeHtml } = window.AdmisiUtils;
    const sigHtml = typeof window.AdmisiUtils.buildPrintSignatureHtml === 'function' ? window.AdmisiUtils.buildPrintSignatureHtml() : '';
    const sum = window.AdmisiStore.getTotalKeuanganSummary();
    const pmbList = db.pmb_data || [];
    const totalPendaftarPmb = pmbList.reduce((a, b) => a + Number(b.total_pendaftar || 0), 0);
    const totalDaftarUlang = pmbList.reduce((a, b) => a + Number(b.daftar_ulang || 0), 0);
    const sekolahList = db.sekolah_mitra || [];
    const dikunjungi = sekolahList.filter((s) => s.status_kunjungan === 'Sudah Dikunjungi').length;
    const suratMasuk = (db.surat_masuk || []).length;
    const suratKeluar = (db.surat_keluar || []).length;
    const proposal = (db.arsip_proposal || []).length;
    const pengunjung = (db.pengunjung_admisi || []).length;
    const surveys = db.survey_kepuasan || [];
    const avgSurvey = surveys.length
      ? (surveys.reduce((a, s) => a + ((Number(s.keramahan || 5) + Number(s.kecepatan || 5) + Number(s.kejelasan_info || 5)) / 3), 0) / surveys.length).toFixed(2)
      : '0.00';
    const invList = db.inventaris_promosi || [];
    const invStok = invList.reduce((a, i) => a + Number(i.stok_total || 0), 0);
    const invKeluar = invList.reduce((a, i) => a + Number(i.keluar || 0), 0);
    const dutaList = db.duta_kampus || [];
    const beritaCount = (db.berita_draft || []).length;
    const promoCount = (db.rekap_link_promosi || []).length;
    const kunjunganCount = (db.kunjungan_sekolah || []).length;

    const w = window.open('', '_blank', 'width=960,height=780');
    if (!w) {
      window.AdmisiApp.toast('Popup diblokir browser. Izinkan popup untuk mencetak laporan.', 'error');
      return;
    }
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Laporan Eksekutif Pusat Admisi dan Promosi</title>
      <style>
        @page{margin:0;}
        body{font-family:Arial,sans-serif;font-size:12px;color:#0f172a;margin:0;padding:16mm 18mm;}
        .kop{text-align:center;border-bottom:3px double #0f172a;padding-bottom:8px;margin-bottom:14px;}
        h2{text-align:center;margin:10px 0 4px;font-size:15px;text-transform:uppercase;}
        p.sub{text-align:center;margin:0 0 16px;color:#475569;font-size:11px;}
        table{width:100%;border-collapse:collapse;margin-bottom:16px;}
        th,td{border:1px solid #cbd5e1;padding:7px 9px;text-align:left;}
        th{background:#f1f5f9;font-size:11px;text-transform:uppercase;}
        .num{text-align:right;font-weight:bold;}
      </style></head><body>
      <div class="kop">
        <div style="font-size:12px;font-weight:700;">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
        <div style="font-size:15px;font-weight:800;">UIN SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:11px;font-weight:700;">PUSAT ADMISI DAN PROMOSI</div>
      </div>
      <h2>LAPORAN EKSEKUTIF KINERJA PUSAT ADMISI DAN PROMOSI</h2>
      <p class="sub">Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
      <table>
        <thead><tr><th style="width:40px;">No</th><th>Bidang / Modul Operasional</th><th>Ringkasan Capaian Utama</th><th style="width:160px;text-align:right;">Angka / Metrik</th></tr></thead>
        <tbody>
          <tr><td>1</td><td><strong>Penerimaan Mahasiswa Baru (PMB)</strong></td><td>Total pendaftar &amp; daftar ulang terekam</td><td class="num">${totalPendaftarPmb.toLocaleString('id-ID')} / ${totalDaftarUlang.toLocaleString('id-ID')}</td></tr>
          <tr><td>2</td><td><strong>Anggaran &amp; RKKL 2027</strong></td><td>Pagu: ${escapeHtml(formatRupiah(sum.totalPagu))} &bull; Terserap: ${escapeHtml(formatRupiah(sum.totalRealisasi))}</td><td class="num">${sum.serapanPct}%</td></tr>
          <tr><td>3</td><td><strong>Database Sekolah Mitra</strong></td><td>Total sekolah terdaftar (${dikunjungi} sudah dikunjungi)</td><td class="num">${sekolahList.length} Sekolah</td></tr>
          <tr><td>4</td><td><strong>Persuratan &amp; Proposal</strong></td><td>Surat Masuk: ${suratMasuk}, Surat Keluar: ${suratKeluar}, Proposal: ${proposal}</td><td class="num">${suratMasuk + suratKeluar + proposal} Berkas</td></tr>
          <tr><td>5</td><td><strong>Layanan Pengunjung &amp; Survei</strong></td><td>Total tamu layanan admisi &amp; skor IKM rata-rata (${surveys.length} responden)</td><td class="num">${pengunjung} Tamu (${avgSurvey}/5)</td></tr>
          <tr><td>6</td><td><strong>Kunjungan Sekolah (Edu-Visit)</strong></td><td>Jadwal kunjungan sekolah ke kampus UINSSC</td><td class="num">${kunjunganCount} Agenda</td></tr>
          <tr><td>7</td><td><strong>Duta Kampus UINSSC</strong></td><td>Total personel Duta Kampus aktif</td><td class="num">${dutaList.length} Duta</td></tr>
          <tr><td>8</td><td><strong>Inventaris &amp; Perlengkapan</strong></td><td>${invList.length} jenis barang (Keluar/Dipinjam: ${invKeluar})</td><td class="num">${invStok} Unit</td></tr>
          <tr><td>9</td><td><strong>Publikasi Berita &amp; Link Promosi</strong></td><td>Draft/rilis berita 5W+1H (${beritaCount}) &amp; rekap link promosi (${promoCount})</td><td class="num">${beritaCount + promoCount} Konten</td></tr>
        </tbody>
      </table>
      ${sigHtml}
      <script>window.onload=()=>window.print();</script>
      </body></html>`);
    w.document.close();
  }
};
