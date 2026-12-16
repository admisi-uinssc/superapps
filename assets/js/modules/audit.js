window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.audit = {
  filterModule: 'Semua',
  filterActor: 'Semua',
  searchQuery: '',

  setFilter(key, val) {
    this[key] = val;
    this.render();
  },

  render() {
    if (!window.AdmisiStore.isSuperAdmin()) {
      document.getElementById('main-content').innerHTML = `
        <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          <i class="fa-solid fa-lock text-2xl text-slate-300 mb-2"></i>
          <p>Halaman Audit Log hanya dapat diakses oleh <strong>Super Admin</strong>.</p>
        </div>
      `;
      return;
    }

    const db = window.AdmisiStore.getDB();
    const logs = db.audit_logs || [];
    const { escapeHtml } = window.AdmisiUtils;

    const modules = ['Semua', ...Array.from(new Set(logs.map((l) => l.module || 'sistem')))];
    const actors = ['Semua', ...Array.from(new Set(logs.map((l) => l.actor || 'Sistem')))];
    const q = this.searchQuery.toLowerCase();
    const filtered = logs.filter((l) => {
      const matchMod = this.filterModule === 'Semua' || (l.module || 'sistem') === this.filterModule;
      const matchActor = this.filterActor === 'Semua' || (l.actor || 'Sistem') === this.filterActor;
      const matchQ = !q ||
        (l.actor || '').toLowerCase().includes(q) ||
        (l.action || '').toLowerCase().includes(q) ||
        (l.detail || '').toLowerCase().includes(q);
      return matchMod && matchActor && matchQ;
    });

    const html = `
      <div class="space-y-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Audit Log &amp; Riwayat Aktivitas Sistem</h3>
              <p class="text-xs text-slate-500">Mencatat setiap perubahan data, approval, dan aktivitas pengguna (${logs.length} log tersimpan)</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 print:hidden">
              <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.audit.setFilter('searchQuery', this.value)" placeholder="Cari aktor / aksi / detail..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <select onchange="AdmisiModules.audit.setFilter('filterModule', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                ${modules.map((m) => `<option value="${escapeHtml(m)}" ${this.filterModule === m ? 'selected' : ''}>Modul: ${escapeHtml(m)}</option>`).join('')}
              </select>
              <select onchange="AdmisiModules.audit.setFilter('filterActor', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                ${actors.map((a) => `<option value="${escapeHtml(a)}" ${this.filterActor === a ? 'selected' : ''}>User: ${escapeHtml(a)}</option>`).join('')}
              </select>
              <button onclick="AdmisiModules.audit.exportCSV()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1"></i>Ekspor CSV
              </button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Waktu</th>
                  <th class="pb-2.5 pr-3">Pengguna</th>
                  <th class="pb-2.5 pr-3">Modul</th>
                  <th class="pb-2.5 pr-3">Aksi</th>
                  <th class="pb-2.5">Detail</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filtered.length === 0 ? `
                  <tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada riwayat aktivitas yang sesuai filter.</td></tr>
                ` : filtered.map((l) => {
                  const dt = l.timestamp ? new Date(l.timestamp).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '-';
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-2.5 pr-3 text-slate-500 whitespace-nowrap">${escapeHtml(dt)}</td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">
                        <div class="font-bold text-slate-800">${escapeHtml(l.actor)}</div>
                        <div class="text-[10px] text-slate-400">${escapeHtml(l.role)}</div>
                      </td>
                      <td class="py-2.5 pr-3 whitespace-nowrap">
                        <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase">${escapeHtml(l.module)}</span>
                      </td>
                      <td class="py-2.5 pr-3 font-semibold text-slate-800 whitespace-nowrap">${escapeHtml(l.action)}</td>
                      <td class="py-2.5 text-slate-600">${escapeHtml(l.detail)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
  },

  exportCSV() {
    const db = window.AdmisiStore.getDB();
    const logs = db.audit_logs || [];
    const headers = ['Waktu', 'Pengguna', 'Peran', 'Modul', 'Aksi', 'Detail'];
    const rows = logs.map((l) => [l.timestamp, l.actor, l.role, l.module, l.action, l.detail]);
    window.AdmisiUtils.exportCSV('Audit_Log_Admisi_Superapps.csv', headers, rows);
    window.AdmisiApp.toast('File Audit_Log_Admisi_Superapps.csv berhasil diunduh.', 'success');
  }
};
