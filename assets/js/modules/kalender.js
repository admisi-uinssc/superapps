window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.kalender = {
  viewYear: new Date().getFullYear(),
  viewMonth: new Date().getMonth(),
  viewMode: 'bulan', // 'bulan' | 'daftar'

  MONTH_NAMES: [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ],
  DAY_NAMES: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],

  getIntegratedEvents() {
    if (typeof window.AdmisiStore.syncExistingSuratMasukToCalendar === 'function') {
      window.AdmisiStore.syncExistingSuratMasukToCalendar();
    }
    const db = window.AdmisiStore.getDB();
    const events = [];

    db.kegiatan_rab.forEach((k) => {
      const rkkl = db.master_rkkl.find((r) => r.id === k.rkkl_id);
      const color = k.status_approval === 'Disetujui'
        ? 'bg-emerald-500 text-white'
        : k.status_approval === 'Revisi / Ditolak'
          ? 'bg-rose-500 text-white'
          : 'bg-amber-500 text-white';

      events.push({
        id: k.id,
        source: 'keuangan',
        date: k.tanggal_pelaksanaan,
        title: k.nama_kegiatan,
        subtitle: `${rkkl ? rkkl.kode_akun : 'RKKL'} • PIC: ${k.pic}`,
        status: k.status_approval,
        nominal: k.nominal_rab,
        color
      });
    });

    db.surat_masuk.forEach((s) => {
      if (!s.tanggal_acara) return;
      const jenisAuto = typeof window.AdmisiStore.classifySuratMasukAgenda === 'function'
        ? window.AdmisiStore.classifySuratMasukAgenda(s)
        : null;
      const alreadyInJadwal = (db.jadwal_sosialisasi || []).some((j) => j.surat_masuk_id === s.id);
      if (alreadyInJadwal) return;
      events.push({
        id: s.id,
        source: 'persuratan',
        date: s.tanggal_acara,
        title: jenisAuto ? `[${jenisAuto === 'Edufair / Pameran' ? 'Expo' : 'Kunjungan'}] ${s.pengirim}` : `[Surat] ${s.pengirim}`,
        subtitle: `${s.no_agenda} • ${s.perihal}`,
        status: s.disposisi_status,
        nominal: null,
        color: jenisAuto ? 'bg-emerald-600 text-white' : 'bg-sky-500 text-white'
      });
    });

    (db.jadwal_sosialisasi || []).forEach((j) => {
      events.push({
        id: j.id,
        source: 'promosi',
        date: j.tanggal,
        title: `[Sosialisasi] ${j.judul}`,
        subtitle: `${j.waktu} • ${j.lokasi} • PIC: ${j.pic}`,
        status: j.status,
        nominal: null,
        color: 'bg-violet-600 text-white'
      });
    });

    (db.kunjungan_sekolah || []).forEach((k) => {
      events.push({
        id: k.id,
        source: 'kunjungan',
        date: k.tanggal,
        title: `[Kunjungan] ${k.nama_sekolah}`,
        subtitle: `${k.jam || '09:00'} WIB • ${k.ruang_penerimaan || '-'} • ${Number(k.jumlah_peserta) || 0} org`,
        status: k.status,
        nominal: null,
        color: 'bg-teal-600 text-white'
      });
    });

    (db.kalender_konten || []).forEach((c) => {
      events.push({
        id: c.id,
        source: 'konten',
        date: c.tanggal_tayang,
        title: `[Konten ${c.platform}] ${c.judul}`,
        subtitle: `PIC: ${c.pic || '-'} • Status: ${c.status}`,
        status: c.status,
        nominal: null,
        color: 'bg-pink-600 text-white'
      });
    });

    return events.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  },

  prevMonth() {
    if (this.viewMonth === 0) {
      this.viewMonth = 11;
      this.viewYear -= 1;
    } else {
      this.viewMonth -= 1;
    }
    this.render();
  },

  nextMonth() {
    if (this.viewMonth === 11) {
      this.viewMonth = 0;
      this.viewYear += 1;
    } else {
      this.viewMonth += 1;
    }
    this.render();
  },

  goToday() {
    const now = new Date();
    this.viewYear = now.getFullYear();
    this.viewMonth = now.getMonth();
    this.render();
  },

  setViewMode(mode) {
    this.viewMode = mode;
    this.render();
  },

  clearAllSchedules() {
    if (!confirm('Hapus seluruh jadwal sosialisasi/expo di Kalender Kegiatan agar Anda bisa menjadwalkan manual dari Surat Masuk?')) return;
    if (typeof window.AdmisiStore.clearAllJadwalSosialisasi === 'function') {
      window.AdmisiStore.clearAllJadwalSosialisasi();
    }
    window.AdmisiApp.toast('Semua jadwal sosialisasi/expo berhasil dihapus.', 'success');
    this.render();
  },

  render() {
    const events = this.getIntegratedEvents();
    const todayStr = new Date().toISOString().slice(0, 10);
    const monthPrefix = `${this.viewYear}-${String(this.viewMonth + 1).padStart(2, '0')}`;
    const yearPrefix = `${this.viewYear}-`;

    const totalCount = events.length;
    const yearCount = events.filter((e) => (e.date || '').startsWith(yearPrefix)).length;
    const monthCount = events.filter((e) => (e.date || '').startsWith(monthPrefix)).length;
    const todayCount = events.filter((e) => e.date === todayStr).length;

    const html = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <!-- Left Summary Column -->
        <div class="xl:col-span-3 space-y-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-calendar-check"></i>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-800">Total Kegiatan</div>
              <div class="text-[11px] text-slate-500">${totalCount} Kegiatan Terintegrasi</div>
            </div>
          </div>

          <button type="button" onclick="AdmisiModules.persuratan.scanExistingSuratMasukEventDates()" class="w-full py-2.5 px-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition">
            <i class="fa-solid fa-file-pdf"></i>
            <span>Pindai Tgl Acara dari PDF Undangan</span>
          </button>

          <button type="button" onclick="AdmisiModules.kalender.clearAllSchedules()" class="w-full py-2.5 px-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition">
            <i class="fa-solid fa-trash-can"></i>
            <span>Hapus Semua Jadwal Sosialisasi</span>
          </button>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-calendar-days"></i>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-800">Kegiatan Tahun ${this.viewYear}</div>
              <div class="text-[11px] text-slate-500">${yearCount} Kegiatan</div>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <i class="fa-regular fa-calendar"></i>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-800">Kegiatan Bulan Ini</div>
              <div class="text-[11px] text-slate-500">${monthCount} Kegiatan (${this.MONTH_NAMES[this.viewMonth]})</div>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <i class="fa-regular fa-clock"></i>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-800">Kegiatan Hari Ini</div>
              <div class="text-[11px] text-slate-500">${todayCount} Kegiatan</div>
            </div>
          </div>

          <!-- Legend -->
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
            <div class="text-[11px] font-bold uppercase text-slate-400">Legenda Integrasi</div>
            <div class="flex items-center gap-2 text-xs text-slate-600"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>RKKL Disetujui</div>
            <div class="flex items-center gap-2 text-xs text-slate-600"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>RKKL Menunggu Review</div>
            <div class="flex items-center gap-2 text-xs text-slate-600"><span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>RKKL Ditolak / Revisi</div>
            <div class="flex items-center gap-2 text-xs text-slate-600"><span class="w-2.5 h-2.5 rounded-full bg-sky-500"></span>Agenda Surat Masuk</div>
            <div class="flex items-center gap-2 text-xs text-slate-600"><span class="w-2.5 h-2.5 rounded-full bg-violet-600"></span>Jadwal Sosialisasi &amp; Promosi</div>
          </div>
        </div>

        <!-- Right Calendar Panel -->
        <div class="xl:col-span-9 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 class="text-sm font-bold text-slate-900">Jadwal Kegiatan Tahun ${this.viewYear}</h3>
            <button onclick="AdmisiApp.navigate('keuangan'); AdmisiModules.keuangan.setTab('rab');" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer print:hidden">
              <i class="fa-solid fa-plus mr-1"></i>Ajukan Kegiatan
            </button>
          </div>

          <!-- Calendar Toolbar -->
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="flex items-center gap-1.5">
              <button onclick="AdmisiModules.kalender.prevMonth()" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs flex items-center justify-center cursor-pointer" title="Bulan Sebelumnya">
                <i class="fa-solid fa-chevron-left"></i>
              </button>
              <button onclick="AdmisiModules.kalender.nextMonth()" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs flex items-center justify-center cursor-pointer" title="Bulan Berikutnya">
                <i class="fa-solid fa-chevron-right"></i>
              </button>
              <button onclick="AdmisiModules.kalender.goToday()" class="px-3 h-8 rounded-lg bg-slate-500 hover:bg-slate-600 text-white text-xs font-semibold cursor-pointer">
                Hari Ini
              </button>
            </div>

            <div class="text-base font-extrabold text-slate-900">
              ${this.MONTH_NAMES[this.viewMonth]} ${this.viewYear}
            </div>

            <div class="inline-flex rounded-lg overflow-hidden border border-slate-200">
              <button onclick="AdmisiModules.kalender.setViewMode('bulan')" class="px-3 py-1.5 text-xs font-bold cursor-pointer ${
                this.viewMode === 'bulan' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
              }">Bulan</button>
              <button onclick="AdmisiModules.kalender.setViewMode('daftar')" class="px-3 py-1.5 text-xs font-bold cursor-pointer ${
                this.viewMode === 'daftar' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
              }">Daftar</button>
            </div>
          </div>

          ${this.viewMode === 'bulan' ? this.renderMonthGrid(events, todayStr) : this.renderListView(events, monthPrefix)}
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
  },

  renderMonthGrid(events, todayStr) {
    const { escapeHtml } = window.AdmisiUtils;
    const firstDay = new Date(this.viewYear, this.viewMonth, 1).getDay();
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(this.viewYear, this.viewMonth, 0).getDate();

    const cells = [];

    // Previous month trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({ day: daysInPrevMonth - i, outside: true, dateStr: '' });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${this.viewYear}-${String(this.viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, outside: false, dateStr });
    }

    // Next month leading days to fill 35 or 42 cells
    const totalCells = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < totalCells) {
      cells.push({ day: nextDay++, outside: true, dateStr: '' });
    }

    return `
      <div class="border border-slate-200 rounded-xl overflow-x-auto">
        <div class="min-w-[640px]">
          <div class="grid grid-cols-7 bg-slate-50 border-b border-slate-200">
            ${this.DAY_NAMES.map((dn) => `
              <div class="py-2 text-center text-[11px] font-bold text-indigo-700 border-r last:border-r-0 border-slate-200">${dn}</div>
            `).join('')}
          </div>
          <div class="grid grid-cols-7">
          ${cells.map((cell) => {
            const dayEvents = cell.dateStr ? events.filter((e) => e.date === cell.dateStr) : [];
            const isToday = cell.dateStr === todayStr;

            return `
              <div class="min-h-[96px] p-1.5 border-b border-r border-slate-200 flex flex-col gap-1 ${
                cell.outside ? 'bg-slate-50/70 text-slate-300' : isToday ? 'bg-amber-50/60' : 'bg-white'
              }">
                <div class="text-right text-[11px] font-bold ${isToday ? 'text-amber-700' : cell.outside ? 'text-slate-300' : 'text-slate-600'}">
                  ${cell.day}
                </div>
                <div class="space-y-1 overflow-hidden">
                  ${dayEvents.map((ev) => `
                    <button onclick="AdmisiModules.kalender.openEventDetail('${ev.source}', '${ev.id}')" class="w-full text-left px-1.5 py-0.5 rounded text-[10px] font-semibold truncate cursor-pointer hover:opacity-90 transition ${ev.color}" title="${escapeHtml(ev.title)}">
                      ${escapeHtml(ev.title)}
                    </button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderListView(events, monthPrefix) {
    const { escapeHtml, formatRupiah } = window.AdmisiUtils;
    const monthEvents = events.filter((e) => (e.date || '').startsWith(monthPrefix));

    if (monthEvents.length === 0) {
      return `
        <div class="py-12 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
          <i class="fa-regular fa-calendar-xmark text-2xl mb-2"></i>
          <p>Tidak ada agenda kegiatan pada ${this.MONTH_NAMES[this.viewMonth]} ${this.viewYear}.</p>
        </div>
      `;
    }

    return `
      <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
        ${monthEvents.map((ev) => `
          <div onclick="AdmisiModules.kalender.openEventDetail('${ev.source}', '${ev.id}')" class="p-3.5 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold ${ev.color}">${escapeHtml(ev.date)}</span>
                <span class="text-xs font-bold text-slate-900 truncate">${escapeHtml(ev.title)}</span>
              </div>
              <div class="text-[11px] text-slate-500 mt-1">${escapeHtml(ev.subtitle)}</div>
            </div>
            <div class="text-right shrink-0">
              ${ev.nominal !== null ? `<div class="text-xs font-bold text-slate-800">${formatRupiah(ev.nominal)}</div>` : ''}
              <div class="text-[11px] font-semibold text-indigo-600">${escapeHtml(ev.status)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  openEventDetail(source, id) {
    const ev = this.getIntegratedEvents().find((e) => e.source === source && e.id === id);
    if (!ev) return;
    const { escapeHtml, formatRupiah } = window.AdmisiUtils;

    const body = `
      <div class="space-y-3 text-xs">
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[11px] font-bold uppercase text-slate-400">${source === 'keuangan' ? 'Kegiatan RKKL' : source === 'promosi' ? 'Jadwal Sosialisasi &amp; Promosi' : 'Agenda Persuratan'}</div>
          <div class="text-sm font-bold text-slate-900 mt-1">${escapeHtml(ev.title)}</div>
          <div class="text-slate-600 mt-1">${escapeHtml(ev.subtitle)}</div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="p-3 rounded-xl border border-slate-200">
            <div class="text-[10px] font-bold uppercase text-slate-400">Tanggal</div>
            <div class="font-bold text-slate-800 mt-0.5">${escapeHtml(ev.date)}</div>
          </div>
          <div class="p-3 rounded-xl border border-slate-200">
            <div class="text-[10px] font-bold uppercase text-slate-400">Status</div>
            <div class="font-bold text-indigo-600 mt-0.5">${escapeHtml(ev.status)}</div>
          </div>
        </div>
        ${ev.nominal !== null ? `
          <div class="p-3 rounded-xl border border-slate-200">
            <div class="text-[10px] font-bold uppercase text-slate-400">Nominal RAB</div>
            <div class="text-sm font-extrabold text-emerald-600 mt-0.5">${formatRupiah(ev.nominal)}</div>
          </div>
        ` : ''}
        <div class="flex justify-end gap-2 pt-2">
          <button onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Tutup</button>
          <button onclick="AdmisiApp.closeModal(); AdmisiApp.navigate('${source}');" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
            Buka di Modul ${source === 'keuangan' ? 'Keuangan' : source === 'promosi' ? 'Promosi &amp; Sosialisasi' : 'Persuratan'} &rarr;
          </button>
        </div>
      </div>
    `;
    window.AdmisiApp.openModal('Detail Agenda Kegiatan', body);
  }
};
