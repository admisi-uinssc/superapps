window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.mediakit = {
  filterKategori: 'Semua',

  render() {
    const list = window.AdmisiStore.getDB().media_kit || [];
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;
    const cats = ['Semua', 'Brosur PMB', 'Profil Prodi', 'Info UKT & Beasiswa', 'Template Caption WA/Medsos', 'Logo & Desain'];
    const filtered = list.filter((m) => this.filterKategori === 'Semua' || m.kategori === this.filterKategori);

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Inline Tambah Media Kit -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Form Tambah Media Kit</h3>
            <p class="text-xs text-slate-500 mb-4">Unggah brosur, link Drive, atau template caption promosi.</p>
            <form onsubmit="AdmisiModules.mediakit.submit(event)" class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Judul Materi *</label>
                <input name="judul" required placeholder="Contoh: Brosur PMB 2026/2027" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Kategori</label>
                <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  <option value="Brosur PMB">Brosur PMB</option>
                  <option value="Profil Prodi">Profil Prodi</option>
                  <option value="Info UKT & Beasiswa">Info UKT &amp; Beasiswa</option>
                  <option value="Template Caption WA/Medsos">Template Caption WA/Medsos</option>
                  <option value="Logo & Desain">Logo &amp; Desain</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Tautan Google Drive / Web</label>
                <input name="tautan_drive" type="url" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Teks / Template Caption</label>
                <textarea name="teks_caption" rows="3" placeholder="Teks siap salin untuk WA atau medsos..." class="w-full px-3 py-2 rounded-xl border border-slate-200"></textarea>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Lampiran File (Opsional, maks 400KB)</label>
                <input name="berkas_file" type="file" accept="image/*,.pdf" class="w-full text-[11px]" />
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
                <i class="fa-solid fa-plus mr-1.5"></i>Simpan Materi
              </button>
            </form>
          </div>

          <div class="xl:col-span-2 space-y-4">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap gap-1.5">
              ${cats.map((c) => `
                <button type="button" onclick="AdmisiModules.mediakit.filterKategori='${c}'; AdmisiModules.mediakit.render();" class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${this.filterKategori === c ? 'bg-[#065232] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${c}</button>
              `).join('')}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${filtered.length === 0 ? '<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400 text-xs">Belum ada materi promosi di kategori ini.</div>' : filtered.map((m) => `
                <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
                  <div class="space-y-2">
                    <div class="flex items-start justify-between gap-2">
                      <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">${escapeHtml(m.kategori)}</span>
                      <div class="flex items-center gap-1">
                        ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.mediakit.openModal('${m.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 text-[11px] font-bold cursor-pointer"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.mediakit.remove('${m.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 text-[11px] font-bold cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                      </div>
                    </div>
                    <h3 class="text-sm font-extrabold text-slate-900">${escapeHtml(m.judul)}</h3>
                    ${m.teks_caption ? `<p class="text-xs text-slate-600 whitespace-pre-line bg-slate-50 border border-slate-200/80 rounded-xl p-3">${escapeHtml(m.teks_caption)}</p>` : ''}
                  </div>
                  <div class="flex flex-wrap gap-2 pt-2 border-t border-slate-100 text-xs">
                    ${m.teks_caption ? `<button type="button" onclick="AdmisiModules.mediakit.copyCaption('${m.id}')" class="flex-1 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold cursor-pointer"><i class="fa-regular fa-copy mr-1"></i>Salin Teks</button>` : ''}
                    ${m.tautan_drive ? `<a href="${escapeHtml(m.tautan_drive)}" target="_blank" rel="noopener noreferrer" class="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-center"><i class="fa-solid fa-arrow-up-right-from-square mr-1"></i>Buka Link</a>` : ''}
                    ${m.tautan_drive ? `<button type="button" onclick="AdmisiModules.mediakit.openQrModal('${m.id}')" class="py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold cursor-pointer" title="Generate QR Code Siap Cetak"><i class="fa-solid fa-qrcode mr-1"></i>QR Code</button>` : ''}
                    ${m.berkas_data ? `<a href="${m.berkas_data}" download="${escapeHtml(m.berkas_nama || 'materi-admisi')}" class="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-center"><i class="fa-solid fa-download mr-1"></i>Unduh</a>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  copyCaption(id) {
    const item = (window.AdmisiStore.getDB().media_kit || []).find((m) => m.id === id);
    if (!item || !item.teks_caption) return;
    navigator.clipboard?.writeText(item.teks_caption);
    window.AdmisiApp.toast('Teks / caption disalin ke clipboard!', 'success');
  },

  openQrModal(id) {
    const item = (window.AdmisiStore.getDB().media_kit || []).find((m) => m.id === id);
    if (!item || !item.tautan_drive) return;
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      'QR Code Media Kit Siap Cetak',
      `
      <div class="text-center space-y-4 py-2">
        <div class="text-sm font-extrabold text-slate-900">${escapeHtml(item.judul)}</div>
        <div class="text-[11px] text-slate-500 break-all">${escapeHtml(item.tautan_drive)}</div>
        <div id="mediakit-qr-box" class="inline-flex p-4 bg-white rounded-2xl border-2 border-emerald-700 shadow-sm mx-auto"></div>
        <div class="flex flex-wrap justify-center gap-2 pt-2">
          <button type="button" onclick="AdmisiModules.mediakit.downloadQr('${escapeHtml(item.judul)}')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
            <i class="fa-solid fa-download mr-1.5"></i>Unduh Gambar QR (PNG)
          </button>
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer">Tutup</button>
        </div>
      </div>
      `
    );
    setTimeout(() => {
      const box = document.getElementById('mediakit-qr-box');
      if (box && typeof window.QRCode !== 'undefined') {
        box.innerHTML = '';
        new window.QRCode(box, { text: item.tautan_drive, width: 200, height: 200, colorDark: '#065232', colorLight: '#ffffff' });
      } else if (box) {
        box.innerHTML = '<div class="text-xs text-rose-600">Library QRCode belum termuat.</div>';
      }
    }, 60);
  },

  downloadQr(title) {
    const box = document.getElementById('mediakit-qr-box');
    const canvas = box?.querySelector('canvas');
    const img = box?.querySelector('img');
    const dataUrl = canvas ? canvas.toDataURL('image/png') : img?.src;
    if (!dataUrl) {
      window.AdmisiApp.toast('QR Code belum siap diunduh.', 'warning');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `QR_${String(title || 'MediaKit').replace(/[^a-z0-9]+/gi, '_')}.png`;
    a.click();
  },

  openModal(id = '') {
    const list = window.AdmisiStore.getDB().media_kit || [];
    const cur = id ? list.find((r) => r.id === id) || {} : {};
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      id ? 'Edit Materi Promosi' : 'Tambah Materi Media Kit',
      `
      <form onsubmit="AdmisiModules.mediakit.submit(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id || '')}" />
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Judul Materi *</label>
          <input name="judul" required value="${escapeHtml(cur.judul || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['Brosur PMB', 'Profil Prodi', 'Info UKT & Beasiswa', 'Template Caption WA/Medsos', 'Logo & Desain'].map((c) => `<option value="${c}" ${cur.kategori === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tautan Google Drive / Web</label>
            <input name="tautan_drive" type="url" value="${escapeHtml(cur.tautan_drive || '')}" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Teks / Template Caption (Siap Salin)</label>
          <textarea name="teks_caption" rows="4" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(cur.teks_caption || '')}</textarea>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Lampiran File (Opsional, maks 400KB)</label>
          <input name="berkas_file" type="file" accept="image/*,.pdf" class="w-full text-[11px]" />
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-[#00873E] text-white font-bold cursor-pointer">Simpan</button>
        </div>
      </form>
      `
    );
  },

  async submit(e) {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form).entries());
    delete data.berkas_file;
    const file = form.querySelector('input[name="berkas_file"]')?.files?.[0];
    if (file) {
      const up = await window.AdmisiStore.uploadAttachment(file, 'media_kit');
      if (!up.ok) {
        window.AdmisiApp.toast(up.message, 'error');
        return;
      }
      data.berkas_nama = up.nama;
      data.berkas_data = up.data;
    }
    const res = window.AdmisiStore.upsertCollectionItem('media_kit', 'mk', data, 'mediakit');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Materi Media Kit disimpan!', 'success');
    this.render();
  },

  remove(id) {
    if (!confirm('Hapus materi promosi ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('media_kit', id, 'mediakit');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Materi dihapus.', 'success');
    this.render();
  }
};
