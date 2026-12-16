window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.konten = {
  filterPlatform: 'Semua',

  render() {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;
    const filtered = list.filter((k) => this.filterPlatform === 'Semua' || k.platform === this.filterPlatform);

    const ide = list.filter((k) => k.status === 'Ide').length;
    const prod = list.filter((k) => k.status === 'Produksi').length;
    const siap = list.filter((k) => k.status === 'Siap Tayang').length;
    const tayang = list.filter((k) => k.status === 'Tayang').length;

    const statusBadge = (st) => {
      if (st === 'Tayang') return 'bg-emerald-50 text-emerald-700';
      if (st === 'Siap Tayang') return 'bg-indigo-50 text-indigo-700';
      if (st === 'Produksi') return 'bg-amber-50 text-amber-700';
      return 'bg-slate-100 text-slate-600';
    };

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Ide Konten</div>
            <div class="text-2xl font-extrabold text-slate-700 mt-1">${ide}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Dalam Produksi</div>
            <div class="text-2xl font-extrabold text-amber-600 mt-1">${prod}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Siap Tayang</div>
            <div class="text-2xl font-extrabold text-indigo-600 mt-1">${siap}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sudah Tayang</div>
            <div class="text-2xl font-extrabold text-emerald-600 mt-1">${tayang}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Inline Kalender Konten -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Form Jadwal Konten</h3>
            <p class="text-xs text-slate-500 mb-4">Rencanakan produksi konten promosi &amp; jadwal tayangnya.</p>
            <form onsubmit="AdmisiModules.konten.submit(event)" class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Judul / Topik Konten *</label>
                <input name="judul" required placeholder="Contoh: Reels Jalur UM-PTKIN" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Platform</label>
                  <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="Instagram">Instagram</option>
                    <option value="TikTok">TikTok</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Website">Website</option>
                    <option value="WhatsApp Channel">WhatsApp Channel</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Target Tayang</label>
                  <input name="tanggal_tayang" type="date" value="${new Date().toISOString().slice(0, 10)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Status</label>
                  <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="Ide">Ide</option>
                    <option value="Produksi">Produksi</option>
                    <option value="Siap Tayang">Siap Tayang</option>
                    <option value="Tayang">Tayang</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">PIC / Kreator</label>
                  <input name="pic" placeholder="Nama PIC / Duta" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Link Hasil (Opsional)</label>
                <input name="link_hasil" type="url" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Catatan</label>
                <textarea name="catatan" rows="2" placeholder="Catatan konsep / brief..." class="w-full px-3 py-2 rounded-xl border border-slate-200"></textarea>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
                <i class="fa-solid fa-plus mr-1.5"></i>Jadwalkan Konten
              </button>
            </form>
          </div>

          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h3 class="text-sm font-bold text-slate-900">Daftar Jadwal Konten &amp; Publikasi</h3>
              <select onchange="AdmisiModules.konten.filterPlatform=this.value; AdmisiModules.konten.render();" class="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold">
                ${['Semua', 'Instagram', 'TikTok', 'YouTube', 'Website', 'WhatsApp Channel'].map((p) => `<option value="${p}" ${this.filterPlatform === p ? 'selected' : ''}>${p === 'Semua' ? 'Semua Platform' : p}</option>`).join('')}
              </select>
            </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Tgl Tayang</th>
                  <th class="pb-2.5 pr-3">Judul Konten</th>
                  <th class="pb-2.5 pr-3">Platform</th>
                  <th class="pb-2.5 pr-3">PIC</th>
                  <th class="pb-2.5 pr-3">Status</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filtered.length === 0 ? '<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada jadwal konten.</td></tr>' : filtered.map((k) => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="py-3 pr-3 font-semibold text-slate-700 whitespace-nowrap">${escapeHtml(k.tanggal_tayang || '-')}</td>
                    <td class="py-3 pr-3">
                      <div class="font-bold text-slate-900">${escapeHtml(k.judul)}</div>
                      <div class="text-[11px] text-slate-500">${escapeHtml(k.catatan || '')} ${k.link_hasil ? `&bull; <a href="${escapeHtml(k.link_hasil)}" target="_blank" class="text-emerald-700 font-bold underline">Lihat Link</a>` : ''}</div>
                    </td>
                    <td class="py-3 pr-3 font-semibold text-slate-700">${escapeHtml(k.platform)}</td>
                    <td class="py-3 pr-3 text-slate-600">${escapeHtml(k.pic || '-')}</td>
                    <td class="py-3 pr-3"><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusBadge(k.status)}">${escapeHtml(k.status)}</span></td>
                    <td class="py-3 text-right whitespace-nowrap">
                      ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.konten.openModal('${k.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                      ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.konten.remove('${k.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      </div>
    `;
  },

  openModal(id = '') {
    const list = window.AdmisiStore.getDB().kalender_konten || [];
    const cur = id ? list.find((r) => r.id === id) || {} : {};
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      id ? 'Edit Jadwal Konten' : 'Tambah Jadwal Konten',
      `
      <form onsubmit="AdmisiModules.konten.submit(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id || '')}" />
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Judul / Topik Konten *</label>
          <input name="judul" required value="${escapeHtml(cur.judul || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Platform</label>
            <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['Instagram', 'TikTok', 'YouTube', 'Website', 'WhatsApp Channel'].map((p) => `<option value="${p}" ${cur.platform === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Target Tayang</label>
            <input name="tanggal_tayang" type="date" value="${escapeHtml(cur.tanggal_tayang || new Date().toISOString().slice(0, 10))}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['Ide', 'Produksi', 'Siap Tayang', 'Tayang'].map((st) => `<option value="${st}" ${cur.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">PIC / Kreator</label>
            <input name="pic" value="${escapeHtml(cur.pic || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Link Hasil (jika sudah tayang)</label>
            <input name="link_hasil" type="url" value="${escapeHtml(cur.link_hasil || '')}" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Catatan</label>
          <textarea name="catatan" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(cur.catatan || '')}</textarea>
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
    const res = window.AdmisiStore.upsertCollectionItem('kalender_konten', 'ktn', data, 'konten');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    if ((data.status === 'Tayang' || data.status === 'Selesai') && data.link_hasil && /^https?:\/\//i.test(data.link_hasil.trim())) {
      const db = window.AdmisiStore.getDB();
      const targetUrl = data.link_hasil.trim();
      const exists = (db.rekap_link_promosi || []).some((l) => (l.url || '').trim() === targetUrl);
      if (!exists && typeof window.AdmisiStore.addLinkPromosi === 'function') {
        window.AdmisiStore.addLinkPromosi({
          tanggal: data.tanggal_tayang || new Date().toISOString().slice(0, 10),
          judul: data.judul || 'Konten Promosi',
          platform: data.platform || 'Instagram',
          url: targetUrl,
          pic: data.pic || 'Tim Konten',
          kategori: 'Konten Medsos'
        });
        window.AdmisiApp.toast('Konten tayang & link otomatis diarsipkan ke Rekap Link Promosi!', 'success');
      }
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Jadwal konten disimpan!', 'success');
    this.render();
  },

  remove(id) {
    if (!confirm('Hapus jadwal konten ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('kalender_konten', id, 'konten');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Jadwal konten dihapus.', 'success');
    this.render();
  }
};
