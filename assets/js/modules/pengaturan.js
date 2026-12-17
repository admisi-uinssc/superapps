window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.pengaturan = {
  draft: null,

  initDraft() {
    const db = window.AdmisiStore.getDB();
    this.draft = JSON.parse(JSON.stringify(db.unit_settings));
  },

  render() {
    if (!this.draft) this.initDraft();
    const s = this.draft;
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const isAdmin = roleCfg.canManageUnit;
    const { escapeHtml } = window.AdmisiUtils;

    const initialLetter = (s.nama_unit || 'P').charAt(0).toUpperCase();

    const renderChipSection = (key, title, desc, placeholder) => {
      const list = s[key] || [];
      return `
        <div class="space-y-1.5">
          <div class="text-xs font-bold text-slate-800">${title}</div>
          <div class="text-[11px] text-slate-400">${desc}</div>
          <div class="p-2.5 rounded-xl border border-slate-200 bg-white space-y-2">
            <div class="flex flex-wrap gap-2">
              ${list.length === 0 ? `<span class="text-[11px] text-slate-400 italic">Belum ada personel ditambahkan.</span>` : list.map((person, idx) => `
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
                  ${isAdmin ? `
                    <button type="button" onclick="AdmisiModules.pengaturan.removePerson('${key}', ${idx})" class="text-slate-400 hover:text-rose-600 cursor-pointer" title="Hapus">
                      <i class="fa-solid fa-xmark text-[11px]"></i>
                    </button>
                  ` : ''}
                  <span>${escapeHtml(person)}</span>
                </span>
              `).join('')}
            </div>
            ${isAdmin ? `
              <div class="flex gap-2 pt-1">
                <input id="input-${key}" type="text" placeholder="${placeholder}" onkeydown="if(event.key==='Enter'){event.preventDefault(); AdmisiModules.pengaturan.addPerson('${key}');}" class="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <button type="button" onclick="AdmisiModules.pengaturan.addPerson('${key}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-plus mr-1"></i>Tambah
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    };

    const html = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <!-- Left: Profil Unit Kerja Card -->
        <div class="xl:col-span-4 space-y-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs text-center">
            <div class="w-20 h-20 rounded-2xl bg-white border border-slate-200 p-2 flex items-center justify-center mx-auto mb-4 shadow-xs">
              <img src="assets/img/logo-admisi.png" alt="Logo Admisi" class="w-full h-full object-contain" />
            </div>
            <h3 class="text-sm font-extrabold text-slate-900">${escapeHtml(s.nama_unit)}</h3>
            <div class="text-xs font-semibold text-slate-400 mt-0.5">${escapeHtml(s.kode_unit)}</div>
            <div class="text-[11px] text-slate-500 mt-1">${escapeHtml(s.instansi)}</div>

            <div class="mt-5 pt-4 border-t border-slate-100">
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pimpinan Unit</div>
              <div class="text-xs font-bold text-slate-800 mt-1">${escapeHtml(s.pimpinan_unit)}</div>
            </div>

            ${isAdmin ? `
              <div class="mt-5 pt-4 border-t border-slate-100 text-left space-y-2.5">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-600 mb-1">Nama Unit Kerja</label>
                  <input type="text" value="${escapeHtml(s.nama_unit)}" oninput="AdmisiModules.pengaturan.updateField('nama_unit', this.value)" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs" />
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-[11px] font-semibold text-slate-600 mb-1">Kode Unit</label>
                    <input type="text" value="${escapeHtml(s.kode_unit)}" oninput="AdmisiModules.pengaturan.updateField('kode_unit', this.value)" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs" />
                  </div>
                  <div>
                    <label class="block text-[11px] font-semibold text-slate-600 mb-1">Pimpinan Unit</label>
                    <input type="text" value="${escapeHtml(s.pimpinan_unit)}" oninput="AdmisiModules.pengaturan.updateField('pimpinan_unit', this.value)" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs" />
                  </div>
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-600 mb-1">URL Google Drive Auto-Sync (Apps Script)</label>
                  <input type="url" value="${escapeHtml(s.gdrive_webhook_url || '')}" oninput="AdmisiModules.pengaturan.updateField('gdrive_webhook_url', this.value)" placeholder="https://script.google.com/macros/s/.../exec" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono" />
                  <p class="text-[10px] text-slate-400 mt-1">Setiap berkas yang di-upload otomatis tersimpan ke Google Drive jika URL ini diisi &amp; disimpan.</p>
                </div>
                <div class="pt-2 border-t border-slate-100 space-y-2">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tanda Tangan Cetak Resmi</div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label class="block text-[11px] font-semibold text-slate-600 mb-1">Jabatan Penandatangan</label>
                      <input type="text" value="${escapeHtml(s.ttd_jabatan || 'Kepala Pusat Admisi dan Promosi')}" oninput="AdmisiModules.pengaturan.updateField('ttd_jabatan', this.value)" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs" />
                    </div>
                    <div>
                      <label class="block text-[11px] font-semibold text-slate-600 mb-1">NIP Pimpinan</label>
                      <input type="text" value="${escapeHtml(s.ttd_nip || '')}" oninput="AdmisiModules.pengaturan.updateField('ttd_nip', this.value)" placeholder="19xxxxxxxx..." class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-[11px] font-semibold text-slate-600 mb-1">Upload Scan TTD / Stempel (PNG/JPG, maks 300 KB)</label>
                    <input type="file" accept=".png,.jpg,.jpeg" onchange="AdmisiModules.pengaturan.handleTtdUpload(event)" class="w-full text-[11px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-indigo-50 file:text-indigo-700 cursor-pointer" />
                    ${s.ttd_image_data ? `
                      <div class="mt-2 flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                        <img src="${s.ttd_image_data}" alt="Preview TTD" class="h-10 object-contain" />
                        <button type="button" onclick="AdmisiModules.pengaturan.clearTtdImage()" class="text-[11px] text-rose-600 font-bold cursor-pointer">Hapus TTD</button>
                      </div>
                    ` : ''}
                  </div>
                </div>
              </div>
            ` : `
              <div class="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-400 text-left">
                <i class="fa-solid fa-circle-info mr-1"></i>Informasi dasar unit kerja hanya dapat diubah oleh Administrator / Pimpinan.
              </div>
            `}
          </div>
        </div>

        <!-- Right: Pengaturan Pejabat & Personel -->
        <div class="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div class="border-b border-slate-100 pb-3 mb-5">
            <h3 class="text-sm font-bold text-slate-900">Pengaturan Pejabat &amp; Personel</h3>
            <p class="text-xs text-slate-500 mt-0.5">Daftar pejabat &amp; operator ini terintegrasi dengan form pengajuan kegiatan, disposisi, dan penandatangan surat.</p>
          </div>

          <div class="space-y-5">
            ${renderChipSection(
              'ppk',
              'Pejabat Pembuat Komitmen (PPK)',
              'Pilih atau tambahkan PPK yang bertanggung jawab untuk unit ini.',
              'Nama PPK (NIP)...'
            )}
            ${renderChipSection(
              'spi',
              'Satuan Pengawas Internal (SPI)',
              'Personel SPI yang ditugaskan untuk melakukan reviu di unit ini.',
              'Nama Auditor SPI (NIP)...'
            )}
            ${renderChipSection(
              'operator',
              'Operator Penginput',
              'Personel yang memiliki akses untuk menginput dan mengelola kegiatan di unit ini.',
              'Nama Operator (NIP)...'
            )}
            ${renderChipSection(
              'penanggung_jawab',
              'Daftar Penanggung Jawab Kegiatan',
              'Daftar pejabat yang akan muncul sebagai pilihan penanggung jawab pada dokumen cetak.',
              'Nama Penanggung Jawab (NIP)...'
            )}
          </div>

          ${isAdmin ? `
            <div class="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button type="button" onclick="AdmisiModules.pengaturan.save()" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition cursor-pointer">
                <i class="fa-solid fa-floppy-disk mr-1.5"></i>Simpan Perubahan
              </button>
            </div>
          ` : `
            <div class="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400 italic">
              <i class="fa-solid fa-lock mr-1.5"></i>Hanya Super Admin yang dapat mengubah pengaturan pejabat &amp; personel.
            </div>
          `}
        </div>
      </div>

      <!-- Manajemen Akun Pengguna (Khusus Super Admin) -->
      <div class="mt-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-5">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Manajemen Akun Login (Super Admin &amp; Admin Biasa)</h3>
            <p class="text-xs text-slate-500 mt-0.5">Tambahkan akun Super Admin atau Admin Biasa (Uploader) baru serta kelola daftar pengguna aktif.</p>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 self-start sm:self-auto">
            ${(window.AdmisiStore.getDB().auth_users || []).length} Akun Terdaftar
          </span>
        </div>

        ${!isAdmin ? `
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
            <i class="fa-solid fa-lock mr-1.5"></i>Hanya <strong>Super Admin</strong> yang dapat melihat, menambah, atau menghapus akun pengguna.
          </div>
        ` : `
          <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <!-- Form Tambah Akun -->
            <form onsubmit="AdmisiModules.pengaturan.submitNewUser(event)" class="space-y-3 p-4 rounded-2xl bg-slate-50/80 border border-slate-200 h-fit">
              <div class="text-xs font-bold text-slate-800 mb-1">Tambah Akun Baru</div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input name="name" required placeholder="Contoh: Siti Rahmawati" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Username / NIP</label>
                <input name="username" required placeholder="Contoh: siti_admisi" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Password</label>
                <input name="password" type="password" required placeholder="Minimal 6 karakter" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Peran / Portal Login</label>
                <select name="role" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="Admin Biasa">Admin Biasa (Hanya Input &amp; Upload)</option>
                  <option value="Super Admin">Super Admin (Akses Penuh)</option>
                </select>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-user-plus mr-1.5"></i>Tambah Akun
              </button>
            </form>

            <!-- Daftar Akun -->
            <div class="xl:col-span-2 overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Nama Pengguna</th>
                    <th class="pb-2.5 pr-3">Username / NIP</th>
                    <th class="pb-2.5 pr-3">Peran &amp; Portal</th>
                    <th class="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  ${(window.AdmisiStore.getDB().auth_users || []).map((u) => {
                    const sess = window.AdmisiStore.getSession();
                    const isSelf = sess && sess.username.toLowerCase() === u.username.toLowerCase();
                    const isSuper = u.role === 'Super Admin';
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-3 pr-3 font-bold text-slate-900">${escapeHtml(u.name)}</td>
                        <td class="py-3 pr-3 font-mono text-slate-600">${escapeHtml(u.username)}</td>
                        <td class="py-3 pr-3 whitespace-nowrap">
                          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${isSuper ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'}">
                            <i class="fa-solid ${isSuper ? 'fa-user-shield' : 'fa-cloud-arrow-up'} mr-1"></i>${escapeHtml(u.role)}
                          </span>
                        </td>
                        <td class="py-3 text-right whitespace-nowrap">
                          ${isSelf ? `
                            <span class="text-[11px] font-semibold text-slate-400 italic">Akun Aktif</span>
                          ` : `
                            <button type="button" onclick="AdmisiModules.pengaturan.deleteUser('${u.id}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold transition cursor-pointer">
                              <i class="fa-solid fa-trash-can mr-1"></i>Hapus
                            </button>
                          `}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `}
      </div>

      <!-- Backup & Restore Database JSON (Khusus Super Admin) -->
      ${isAdmin ? `
        <div class="mt-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Backup &amp; Restore Database (.json)</h3>
              <p class="text-xs text-slate-500 mt-0.5">Unduh cadangan seluruh data aplikasi (RKKL, RAB, Persuratan, Promosi, Pengunjung, PMB, Duta, User) atau pulihkan dari file backup.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="AdmisiModules.pengaturan.backupToGoogleDrive()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-brands fa-google-drive mr-1.5"></i>Backup ke Google Drive
              </button>
              <button type="button" onclick="AdmisiModules.pengaturan.downloadBackupJSON()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-download mr-1.5"></i>Download Backup (.json)
              </button>
              <label class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-upload mr-1.5"></i>Restore Backup (.json)
                <input type="file" accept=".json,application/json" onchange="AdmisiModules.pengaturan.restoreBackupJSON(event)" class="hidden" />
              </label>
            </div>
          </div>
          <div class="pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/70 rounded-xl p-3.5 border border-slate-200/70">
            <div class="flex items-start gap-2.5">
              <input type="checkbox" id="auto-gdrive-backup-toggle" ${s.auto_backup_gdrive_enabled !== false ? 'checked' : ''} onchange="AdmisiModules.pengaturan.updateField('auto_backup_gdrive_enabled', this.checked)" class="mt-0.5 accent-emerald-600 w-4 h-4 cursor-pointer" />
              <div>
                <label for="auto-gdrive-backup-toggle" class="text-xs font-bold text-slate-800 cursor-pointer">Backup Otomatis Berkala ke Google Drive</label>
                <p class="text-[11px] text-slate-500">Mencadangkan seluruh database JSON otomatis ke folder <code class="font-mono">backup_database</code> saat Admin login (memerlukan URL Apps Script di atas).</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2.5 shrink-0">
              <select onchange="AdmisiModules.pengaturan.updateField('auto_backup_gdrive_freq', this.value)" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700">
                <option value="daily" ${(s.auto_backup_gdrive_freq || 'daily') === 'daily' ? 'selected' : ''}>Setiap Hari (24 Jam)</option>
                <option value="weekly" ${s.auto_backup_gdrive_freq === 'weekly' ? 'selected' : ''}>Setiap Minggu (7 Hari)</option>
              </select>
              <span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600">
                Terakhir: <strong>${s.last_gdrive_backup_at ? new Date(s.last_gdrive_backup_at).toLocaleString('id-ID') : 'Belum pernah'}</strong>
              </span>
              ${(() => {
                const hasUrl = !!(s.gdrive_webhook_url || '').trim();
                const lastMs = s.last_gdrive_backup_at ? new Date(s.last_gdrive_backup_at).getTime() : 0;
                const daysAgo = lastMs ? Math.floor((Date.now() - lastMs) / 86400000) : 999;
                if (!hasUrl) {
                  return '<span class="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>URL Apps Script belum diisi</span>';
                }
                if (!lastMs || daysAgo >= 7) {
                  return '<span class="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold"><i class="fa-solid fa-bell mr-1"></i>Perlu Backup Segera</span>';
                }
                return '<span class="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold"><i class="fa-solid fa-circle-check mr-1"></i>Backup Terjaga</span>';
              })()}
            </div>
          </div>
        </div>
      ` : ''}
    `;

    document.getElementById('main-content').innerHTML = html;
  },

  submitNewUser(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.addAuthUser(Object.fromEntries(fd.entries()));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    e.target.reset();
    window.AdmisiApp.toast(`Akun ${res.data.role} berhasil ditambahkan.`, 'success');
    this.render();
  },

  deleteUser(id) {
    if (!confirm('Yakin ingin menghapus akun pengguna ini?')) return;
    const res = window.AdmisiStore.deleteAuthUser(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Akun pengguna berhasil dihapus.', 'info');
    this.render();
  },

  updateField(field, value) {
    if (!this.draft) this.initDraft();
    this.draft[field] = value;
  },

  addPerson(key) {
    if (!this.draft) this.initDraft();
    const input = document.getElementById(`input-${key}`);
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;
    if (!Array.isArray(this.draft[key])) this.draft[key] = [];
    this.draft[key].push(val);
    input.value = '';
    this.render();
  },

  removePerson(key, idx) {
    if (!this.draft) this.initDraft();
    if (Array.isArray(this.draft[key])) {
      this.draft[key].splice(idx, 1);
      this.render();
    }
  },

  save() {
    if (!this.draft) this.initDraft();
    window.AdmisiStore.updateUnitSettings(this.draft);
    this.initDraft();
    window.AdmisiApp.toast('Pengaturan Unit Kerja & Pejabat berhasil disimpan.', 'success');
    window.AdmisiApp.refreshAll();
  },

  async handleTtdUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const res = await window.AdmisiUtils.readFileForAttachment(file, 10240);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    if (!this.draft) this.initDraft();
    this.draft.ttd_image_data = res.data;
    this.render();
    window.AdmisiApp.toast('Scan TTD dimuat. Klik Simpan Perubahan untuk menyimpan.', 'info');
  },

  clearTtdImage() {
    if (!this.draft) this.initDraft();
    this.draft.ttd_image_data = '';
    this.render();
  },

  async backupToGoogleDrive() {
    const res = await window.AdmisiStore.backupJsonToGoogleDrive();
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    this.draft = null;
    this.render();
    window.AdmisiApp.toast('Backup JSON berhasil dikirim ke Google Drive!', 'success');
  },

  downloadBackupJSON() {
    const db = window.AdmisiStore.getDB();
    const payload = {
      exported_at: new Date().toISOString(),
      app: 'Admisi Superapps UINSSC',
      ...db
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `Backup_Admisi_Superapps_${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.AdmisiApp.toast(`Backup_Admisi_Superapps_${dateStr}.json berhasil diunduh.`, 'success');
  },

  restoreBackupJSON(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!confirm('Restore database akan menimpa data saat ini dengan isi file backup. Lanjutkan?')) {
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        const res = window.AdmisiStore.restoreDatabaseJSON(parsed);
        if (!res.ok) {
          window.AdmisiApp.toast(res.message, 'error');
          return;
        }
        window.AdmisiApp.toast('Database berhasil dipulihkan dari file backup!', 'success');
        window.AdmisiApp.refreshAll();
      } catch (err) {
        window.AdmisiApp.toast('File JSON tidak valid: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }
};
