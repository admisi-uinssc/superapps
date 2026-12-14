window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.users = {
  dutaSearch: '',

  setDutaSearch(val) {
    this.dutaSearch = val;
    this.render();
  },

  toggleRowPassword(btn, elId, secret) {
    const span = document.getElementById(elId);
    if (!span) return;
    const isHidden = span.dataset.shown !== '1';
    if (isHidden) {
      span.textContent = secret;
      span.dataset.shown = '1';
      btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
      btn.title = 'Sembunyikan Password';
    } else {
      span.textContent = '••••••••';
      span.dataset.shown = '0';
      btn.innerHTML = '<i class="fa-solid fa-eye"></i>';
      btn.title = 'Tampilkan Password';
    }
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const session = window.AdmisiStore.getSession();
    const isSuper = window.AdmisiStore.isSuperAdmin();
    const users = db.auth_users || [];
    const dutas = db.duta_kampus || [];
    const { escapeHtml } = window.AdmisiUtils;

    const superCount = users.filter((u) => u.role === 'Super Admin').length;
    const adminCount = users.filter((u) => u.role === 'Admin Biasa').length;
    const dq = (this.dutaSearch || '').trim().toLowerCase();
    const filteredDutas = dutas.filter((d) =>
      !dq ||
      String(d.nama_lengkap || '').toLowerCase().includes(dq) ||
      String(d.nim || '').toLowerCase().includes(dq) ||
      String(d.gelar || '').toLowerCase().includes(dq)
    );

    const html = `
      <div class="space-y-6">
        <!-- Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-users"></i>
            </div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Total Akun Terdaftar</div>
              <div class="text-xl font-extrabold text-slate-900">${users.length + dutas.length}</div>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-user-shield"></i>
            </div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Super Admin</div>
              <div class="text-xl font-extrabold text-indigo-600">${superCount}</div>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-cloud-arrow-up"></i>
            </div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Admin Biasa (Uploader &amp; Duta)</div>
              <div class="text-xl font-extrabold text-emerald-600">${adminCount + dutas.length} <span class="text-[11px] font-semibold text-slate-400">(${adminCount} Admin + ${dutas.length} Duta)</span></div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Left Column: Tambah Akun (Super Admin) & Ganti Password Sendiri -->
          <div class="space-y-6">
            ${isSuper ? `
              <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 class="text-sm font-bold text-slate-900 mb-1">Tambah User Baru</h3>
                <p class="text-xs text-slate-500 mb-4">Buat akun Super Admin atau Admin Biasa (Uploader).</p>
                <form onsubmit="AdmisiModules.users.submitAdd(event)" class="space-y-3">
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                    <input name="name" required placeholder="Contoh: Siti Rahmawati" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Username / NIP</label>
                    <input name="username" required placeholder="Contoh: siti_admisi" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                    <input name="password" type="password" required placeholder="Minimal 4 karakter" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Peran &amp; Portal Login</label>
                    <select name="role" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="Admin Biasa">Admin Biasa (Hanya Upload / Input)</option>
                      <option value="Super Admin">Super Admin (Akses Penuh)</option>
                    </select>
                  </div>
                  <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">
                    <i class="fa-solid fa-user-plus mr-1.5"></i>Tambah User
                  </button>
                </form>
              </div>
            ` : `
              <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <i class="fa-solid fa-lock mr-1.5"></i>Penambahan, pengeditan, dan penghapusan user hanya dapat dilakukan oleh <strong>Super Admin</strong>.
                </div>
              </div>
            `}

            <!-- Ganti Password Sendiri -->
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <h3 class="text-sm font-bold text-slate-900 mb-1">Ganti Password Akun Saya</h3>
              <p class="text-xs text-slate-500 mb-4">Akun aktif: <strong>${session ? escapeHtml(session.username) : '-'}</strong></p>
              <form onsubmit="AdmisiModules.users.submitChangePassword(event)" class="space-y-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Password Lama</label>
                  <input name="old_password" type="password" required placeholder="Password saat ini..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Password Baru</label>
                  <input name="new_password" type="password" required placeholder="Password baru..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <button type="submit" class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition cursor-pointer">
                  <i class="fa-solid fa-key mr-1.5"></i>Perbarui Password
                </button>
              </form>
            </div>
          </div>

          <!-- Right Column: Daftar User -->
          <div class="xl:col-span-2 space-y-6">
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <h3 class="text-sm font-bold text-slate-900 mb-4">Daftar Akun Pengguna Sistem</h3>
              ${!isSuper ? `
                <div class="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  <i class="fa-solid fa-shield-halved text-2xl mb-2 text-slate-300"></i>
                  <p>Daftar seluruh user hanya dapat dilihat dan dikelola oleh <strong>Super Admin</strong>.</p>
                </div>
              ` : `
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse">
                    <thead>
                      <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                        <th class="pb-2.5 pr-3">Nama Lengkap</th>
                        <th class="pb-2.5 pr-3">Username / NIP</th>
                        <th class="pb-2.5 pr-3">Password</th>
                        <th class="pb-2.5 pr-3">Peran &amp; Portal</th>
                        <th class="pb-2.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-xs">
                      ${users.map((u, idx) => {
                        const isSelf = session && session.username.toLowerCase() === u.username.toLowerCase();
                        const isSuperRow = u.role === 'Super Admin';
                        const pwdText = u.password_plain || '(Terenkripsi — klik Edit untuk set ulang)';
                        const pwdId = `usr-pwd-${idx}`;
                        return `
                          <tr class="hover:bg-slate-50/70">
                            <td class="py-3 pr-3 font-bold text-slate-900">
                              ${escapeHtml(u.name)}
                              ${isSelf ? `<span class="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-semibold">Anda</span>` : ''}
                            </td>
                            <td class="py-3 pr-3 font-mono text-slate-600">${escapeHtml(u.username)}</td>
                            <td class="py-3 pr-3 whitespace-nowrap">
                              <div class="inline-flex items-center gap-1.5">
                                <span id="${pwdId}" data-shown="0" class="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded">••••••••</span>
                                <button type="button" onclick="AdmisiModules.users.toggleRowPassword(this, '${pwdId}', '${escapeHtml(pwdText).replace(/'/g, "\\'")}')" class="p-1 rounded-md hover:bg-slate-200 text-slate-500 cursor-pointer" title="Tampilkan Password">
                                  <i class="fa-solid fa-eye"></i>
                                </button>
                              </div>
                            </td>
                            <td class="py-3 pr-3 whitespace-nowrap">
                              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${isSuperRow ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'}">
                                <i class="fa-solid ${isSuperRow ? 'fa-user-shield' : 'fa-cloud-arrow-up'} mr-1"></i>${escapeHtml(u.role)}
                              </span>
                            </td>
                            <td class="py-3 text-right whitespace-nowrap">
                              <button onclick="AdmisiModules.users.openEditModal('${u.id}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold mr-1 transition cursor-pointer" title="Edit User">
                                <i class="fa-solid fa-pen-to-square mr-1"></i>Edit
                              </button>
                              ${!isSelf ? `
                                <button onclick="AdmisiModules.users.remove('${u.id}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold transition cursor-pointer" title="Hapus User">
                                  <i class="fa-solid fa-trash-can mr-1"></i>Hapus
                                </button>
                              ` : ''}
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              `}
            </div>

            ${isSuper ? `
              <!-- Daftar Akun Login Duta Kampus (Admin Biasa) -->
              <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 class="text-sm font-bold text-slate-900">Daftar Akun Login Duta Kampus (Admin Biasa)</h3>
                    <p class="text-xs text-slate-500">Login melalui portal <strong>Admin Biasa</strong> (Username: Nama Duta, Password default: NIM). Klik ikon mata untuk melihat password.</p>
                  </div>
                  <input type="text" value="${escapeHtml(this.dutaSearch)}" oninput="AdmisiModules.users.setDutaSearch(this.value)" placeholder="Cari nama / NIM..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600" />
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse">
                    <thead>
                      <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                        <th class="pb-2.5 pr-3">No</th>
                        <th class="pb-2.5 pr-3">Username (Nama Duta)</th>
                        <th class="pb-2.5 pr-3">Gelar &amp; NIM</th>
                        <th class="pb-2.5 pr-3">Password</th>
                        <th class="pb-2.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-xs">
                      ${filteredDutas.map((d, idx) => {
                        const pwd = d.password_plain || d.nim || '';
                        const pwdId = `duta-usr-pwd-${idx}`;
                        return `
                          <tr class="hover:bg-slate-50/70">
                            <td class="py-2.5 pr-3 text-slate-500">${idx + 1}</td>
                            <td class="py-2.5 pr-3 font-bold text-slate-900">${escapeHtml(d.nama_lengkap)}</td>
                            <td class="py-2.5 pr-3">
                              <div class="text-slate-700 font-semibold">${escapeHtml(d.gelar)}</div>
                              <div class="text-[10px] font-mono text-slate-400">NIM: ${escapeHtml(d.nim)}</div>
                            </td>
                            <td class="py-2.5 pr-3 whitespace-nowrap">
                              <div class="inline-flex items-center gap-1.5">
                                <span id="${pwdId}" data-shown="0" class="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">••••••••</span>
                                <button type="button" onclick="AdmisiModules.users.toggleRowPassword(this, '${pwdId}', '${escapeHtml(pwd).replace(/'/g, "\\'")}')" class="p-1 rounded-md hover:bg-slate-200 text-slate-500 cursor-pointer" title="Tampilkan Password">
                                  <i class="fa-solid fa-eye"></i>
                                </button>
                              </div>
                            </td>
                            <td class="py-2.5 text-right whitespace-nowrap">
                              <button type="button" onclick="AdmisiModules.duta.openResetPassModal('${d.id}')" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer" title="Reset Password Duta">
                                <i class="fa-solid fa-key mr-1"></i>Reset Password
                              </button>
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
  },

  async submitAdd(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await window.AdmisiStore.addAuthUser(Object.fromEntries(fd.entries()));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    e.target.reset();
    window.AdmisiApp.toast(`User ${res.data.name} (${res.data.role}) berhasil ditambahkan.`, 'success');
    window.AdmisiApp.refreshAll();
  },

  openEditModal(id) {
    const db = window.AdmisiStore.getDB();
    const u = (db.auth_users || []).find((x) => x.id === id);
    if (!u) return;
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.users.submitEdit(event, '${u.id}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
          <input name="name" value="${escapeHtml(u.name)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Username / NIP</label>
          <input name="username" value="${escapeHtml(u.username)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Peran &amp; Portal</label>
          <select name="role" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="Admin Biasa" ${u.role === 'Admin Biasa' ? 'selected' : ''}>Admin Biasa (Hanya Upload / Input)</option>
            <option value="Super Admin" ${u.role === 'Super Admin' ? 'selected' : ''}>Super Admin (Akses Penuh)</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Password Baru (Opsional)</label>
          <input name="password" type="password" placeholder="Kosongkan jika tidak ingin mengubah password" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`Edit User: ${u.username}`, body);
  },

  async submitEdit(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await window.AdmisiStore.updateAuthUser(id, Object.fromEntries(fd.entries()));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data user berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  remove(id) {
    if (!confirm('Yakin ingin menghapus user ini?')) return;
    const res = window.AdmisiStore.deleteAuthUser(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('User berhasil dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  async submitChangePassword(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await window.AdmisiStore.changeOwnPassword(fd.get('old_password'), fd.get('new_password'));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    e.target.reset();
    window.AdmisiApp.toast('Password akun Anda berhasil diperbarui.', 'success');
  }
};
