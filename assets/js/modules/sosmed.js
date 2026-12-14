window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.sosmed = {
  activeTab: 'compose', // 'compose' | 'accounts' | 'webhook'

  PLATFORM_META: {
    Instagram: { icon: 'fa-brands fa-instagram', color: 'bg-pink-50 text-pink-700 border-pink-200', btn: 'bg-pink-600 hover:bg-pink-700' },
    TikTok: { icon: 'fa-brands fa-tiktok', color: 'bg-slate-100 text-slate-800 border-slate-300', btn: 'bg-slate-900 hover:bg-slate-800' },
    YouTube: { icon: 'fa-brands fa-youtube', color: 'bg-rose-50 text-rose-700 border-rose-200', btn: 'bg-rose-600 hover:bg-rose-700' },
    Facebook: { icon: 'fa-brands fa-facebook', color: 'bg-blue-50 text-blue-700 border-blue-200', btn: 'bg-blue-600 hover:bg-blue-700' },
    'WhatsApp Channel': { icon: 'fa-brands fa-whatsapp', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', btn: 'bg-emerald-600 hover:bg-emerald-700' }
  },

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const accounts = db.sosmed_accounts || [];
    const posts = db.sosmed_posts || [];
    const webhookUrl = (db.unit_settings && db.unit_settings.sosmed_webhook_url) || '';

    const tabs = [
      { id: 'compose', label: `Buat & Publish Konten (${posts.length})`, icon: 'fa-paper-plane' },
      { id: 'accounts', label: `Akun Platform (${accounts.length})`, icon: 'fa-users-gear' },
      { id: 'webhook', label: 'Webhook Auto-Publish', icon: 'fa-plug' }
    ];

    const html = `
      <div class="space-y-6">
        <!-- Info Banner -->
        <div class="bg-gradient-to-r from-[#042417] via-[#065232] to-[#8f661c] rounded-2xl p-5 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/15 text-[#f7dfa4] text-[11px] font-bold mb-1.5">
              <i class="fa-solid fa-share-nodes"></i> Multi-Platform Social Media Hub
            </div>
            <h2 class="text-lg font-extrabold">Kontrol &amp; Publikasi Konten Lintas Platform</h2>
            <p class="text-xs text-emerald-50/90 mt-0.5">Kelola Instagram, TikTok, YouTube, Facebook, &amp; WhatsApp Channel dalam 1 tempat. Siap Mode Manual Cepat maupun Auto-Publish via Webhook (Make/n8n).</p>
          </div>
          <div class="flex items-center gap-2 shrink-0 text-xs">
            <span class="px-3 py-1.5 rounded-xl bg-white/15 font-semibold">
              <i class="fa-solid ${webhookUrl ? 'fa-circle-check text-emerald-300' : 'fa-circle-info text-amber-300'} mr-1.5"></i>
              ${webhookUrl ? 'Webhook Auto-Publish Aktif' : 'Mode Studio Cepat (Tanpa Token)'}
            </span>
          </div>
        </div>

        <!-- Tabs -->
        <div class="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-xs flex-wrap gap-1">
          ${tabs.map((t) => `
            <button onclick="AdmisiModules.sosmed.setTab('${t.id}')" class="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              this.activeTab === t.id ? 'bg-[#065232] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }">
              <i class="fa-solid ${t.icon}"></i>
              <span>${t.label}</span>
            </button>
          `).join('')}
        </div>

        <div>
          ${this.activeTab === 'compose' ? this.renderComposeTab() : ''}
          ${this.activeTab === 'accounts' ? this.renderAccountsTab() : ''}
          ${this.activeTab === 'webhook' ? this.renderWebhookTab() : ''}
        </div>
      </div>
    `;
    document.getElementById('main-content').innerHTML = html;
  },

  renderComposeTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const posts = db.sosmed_posts || [];
    const webhookUrl = (db.unit_settings && db.unit_settings.sosmed_webhook_url) || '';
    const { escapeHtml } = window.AdmisiUtils;
    const platforms = ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'WhatsApp Channel'];

    return `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <!-- Form Compose Once -->
        <div class="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs self-start">
          <h3 class="text-sm font-bold text-slate-900 mb-1">1x Upload &amp; Siapkan Konten</h3>
          <p class="text-xs text-slate-500 mb-4">Tulis 1 caption &amp; upload materi sekali untuk dibagikan ke seluruh platform.</p>
          <form onsubmit="AdmisiModules.sosmed.submitPost(event)" class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Konten / Kampanye</label>
              <input name="judul" required placeholder="Contoh: Pembukaan Pendaftaran SPAN-PTKIN 2027" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600" />
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                  <option value="Promosi">Promosi</option>
                  <option value="Sosialisasi">Sosialisasi</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Jadwal Tayang</label>
                <input name="jadwal_tayang" type="datetime-local" value="${new Date().toISOString().slice(0, 16)}" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Caption &amp; Hashtag</label>
              <textarea name="caption" rows="4" required placeholder="Tulis caption lengkap + #UINSSC #AdmisiUINSSC #PMB2027..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"></textarea>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Upload Media (Foto / Video, maks 10 MB ke Cloud)</label>
              <input name="media_file" type="file" accept="image/*,video/*,.pdf" class="w-full text-[11px] text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 cursor-pointer" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">Target Platform Publikasi</label>
              <div class="grid grid-cols-2 gap-2">
                ${platforms.map((p) => {
                  const meta = this.PLATFORM_META[p];
                  return `
                    <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer text-xs">
                      <input type="checkbox" name="targets" value="${p}" checked class="accent-emerald-600" />
                      <i class="${meta.icon}"></i>
                      <span class="font-semibold text-slate-800">${p}</span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>
            ${webhookUrl ? `
              <label class="flex items-center gap-2 p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-800 cursor-pointer">
                <input type="checkbox" name="send_webhook" value="1" checked class="accent-indigo-600" />
                <span class="font-bold">Langsung kirim ke Webhook Auto-Publish (n8n/Make)</span>
              </label>
            ` : ''}
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold shadow-xs transition cursor-pointer">
              <i class="fa-solid fa-paper-plane mr-1.5"></i>Simpan &amp; Siapkan Konten Multi-Platform
            </button>
          </form>
        </div>

        <!-- Antrean & Kontrol Publikasi -->
        <div class="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Antrean &amp; Kontrol Publikasi</h3>
              <p class="text-xs text-slate-500">Klik platform untuk membuka Studio Upload, menyalin caption, &amp; menandai sudah tayang.</p>
            </div>
          </div>
          ${posts.length === 0 ? `
            <div class="py-12 text-center text-xs text-slate-400">
              <i class="fa-solid fa-photo-film text-3xl text-slate-300 mb-2"></i>
              <p>Belum ada konten yang disiapkan. Isi form di samping untuk mulai upload lintas platform.</p>
            </div>
          ` : `
            <div class="space-y-4">
              ${posts.map((post) => `
                <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">${escapeHtml(post.kategori)}</span>
                        <span class="text-[11px] text-slate-400"><i class="fa-regular fa-clock mr-1"></i>${escapeHtml((post.jadwal_tayang || '').replace('T', ' '))}</span>
                        ${post.webhook_sent ? '<span class="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-[10px] font-bold">Webhook Terkirim</span>' : ''}
                      </div>
                      <h4 class="text-sm font-extrabold text-slate-900 mt-1">${escapeHtml(post.judul)}</h4>
                    </div>
                    ${roleCfg.canDelete ? `
                      <button onclick="AdmisiModules.sosmed.deletePost('${post.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer" title="Hapus Konten">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                      </button>
                    ` : ''}
                  </div>

                  <div class="p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 whitespace-pre-line">${escapeHtml(post.caption)}</div>

                  <div class="flex flex-wrap items-center gap-2">
                    <button type="button" onclick="AdmisiModules.sosmed.copyCaption('${post.id}')" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                      <i class="fa-regular fa-copy mr-1"></i>Salin Caption
                    </button>
                    <button type="button" onclick="AdmisiModules.sosmed.nativeShare('${post.id}')" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold cursor-pointer">
                      <i class="fa-solid fa-share-from-square mr-1"></i>Bagikan via HP
                    </button>
                    ${post.media_data ? `
                      <a href="${post.media_data}" target="_blank" download="${escapeHtml(post.media_nama || 'media')}" class="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                        <i class="fa-solid fa-paperclip mr-1"></i>Media: ${escapeHtml(post.media_nama || 'Lihat File')}
                      </a>
                    ` : ''}
                  </div>

                  <div class="pt-2 border-t border-slate-200/80">
                    <div class="text-[10px] font-bold uppercase text-slate-400 mb-1.5">Status Per Platform (Klik untuk Publish / Update Link)</div>
                    <div class="flex flex-wrap gap-1.5">
                      ${(post.targets || []).map((plat) => {
                        const meta = this.PLATFORM_META[plat] || this.PLATFORM_META.Instagram;
                        const st = (post.platform_status && post.platform_status[plat]) || { status: 'Siap Upload', url: '' };
                        const done = st.status === 'Sudah Tayang';
                        return `
                          <button type="button" onclick="AdmisiModules.sosmed.openPublishModal('${post.id}', '${escapeHtml(plat)}')" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                            done ? 'bg-emerald-600 text-white border-emerald-600' : meta.color
                          }">
                            <i class="${meta.icon}"></i>
                            <span>${escapeHtml(plat)}</span>
                            <span class="opacity-80">• ${done ? 'Tayang' : 'Siap'}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  },

  renderAccountsTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const accounts = db.sosmed_accounts || [];
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Daftar Akun Media Sosial Resmi Unit</h3>
            <p class="text-xs text-slate-500">Simpan akun &amp; pintasan langsung ke halaman upload (Studio) masing-masing platform.</p>
          </div>
          <button onclick="AdmisiModules.sosmed.openAccountModal(null)" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
            <i class="fa-solid fa-plus mr-1.5"></i>Tambah Akun Sosmed
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          ${accounts.map((acc) => {
            const meta = this.PLATFORM_META[acc.platform] || this.PLATFORM_META.Instagram;
            return `
              <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${meta.color}">
                      <i class="${meta.icon}"></i>${escapeHtml(acc.platform)}
                    </span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${acc.status === 'Aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${escapeHtml(acc.status || 'Aktif')}</span>
                  </div>
                  <div class="text-sm font-extrabold text-slate-900 mt-2.5">${escapeHtml(acc.handle || '-')}</div>
                  <div class="text-xs text-slate-500">${escapeHtml(acc.account_name || '-')}</div>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/80">
                  ${acc.studio_url ? `
                    <a href="${escapeHtml(acc.studio_url)}" target="_blank" class="flex-1 text-center px-3 py-1.5 rounded-lg text-white text-[11px] font-bold ${meta.btn}">
                      <i class="fa-solid fa-arrow-up-right-from-square mr-1"></i>Buka Studio Upload
                    </a>
                  ` : ''}
                  <button onclick="AdmisiModules.sosmed.openAccountModal('${acc.id}')" class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">
                    <i class="fa-solid fa-pen-to-square"></i>
                  </button>
                  ${roleCfg.canDelete ? `
                    <button onclick="AdmisiModules.sosmed.deleteAccount('${acc.id}')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold cursor-pointer">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  renderWebhookTab() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const webhookUrl = (db.unit_settings && db.unit_settings.sosmed_webhook_url) || '';
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 max-w-3xl">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Integrasi Auto-Publish via Webhook (n8n / Make.com / Zapier)</h3>
          <p class="text-xs text-slate-500 mt-1">Jika Anda ingin sekali klik langsung mem-posting otomatis ke Instagram, Facebook, TikTok, dan YouTube tanpa menyimpan token di browser, hubungkan akun sosmed Anda di <strong>Make.com</strong> atau <strong>n8n</strong> lalu tempel Webhook URL-nya di bawah ini.</p>
        </div>
        <form onsubmit="AdmisiModules.sosmed.submitWebhook(event)" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Webhook URL (POST JSON)</label>
            <input name="webhook_url" type="url" value="${escapeHtml(webhookUrl)}" ${roleCfg.canEdit ? '' : 'disabled'} placeholder="https://hook.eu2.make.com/..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono" />
          </div>
          ${roleCfg.canEdit ? `
            <div class="flex flex-wrap gap-2">
              <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Webhook URL</button>
              <button type="button" onclick="AdmisiModules.sosmed.testWebhook()" class="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer">Kirim Test Payload</button>
            </div>
          ` : '<div class="text-xs text-slate-400 italic">Hanya Super Admin yang dapat mengubah Webhook URL.</div>'}
        </form>
        <div class="p-4 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto">
          <div class="text-emerald-400 font-bold mb-1">// Contoh JSON yang dikirim ke Webhook saat Publish:</div>
          <pre>{
  "judul": "Pembukaan SPAN-PTKIN 2027",
  "kategori": "Promosi",
  "caption": "Segera daftar...",
  "jadwal_tayang": "2027-02-01T09:00",
  "media_url": "https://firebasestorage.googleapis.com/...",
  "targets": ["Instagram", "TikTok", "YouTube", "Facebook", "WhatsApp Channel"]
}</pre>
        </div>
      </div>
    `;
  },

  async submitPost(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const targets = fd.getAll('targets');
    if (targets.length === 0) {
      window.AdmisiApp.toast('Pilih minimal 1 target platform.', 'warning');
      return;
    }
    const fileInput = e.target.querySelector('input[name="media_file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    const attach = await window.AdmisiStore.uploadAttachment(file, 'sosmed');
    if (!attach.ok) {
      window.AdmisiApp.toast(attach.message, 'error');
      return;
    }

    const db = window.AdmisiStore.getDB();
    const webhookUrl = (db.unit_settings && db.unit_settings.sosmed_webhook_url) || '';
    const sendWebhook = Boolean(fd.get('send_webhook')) && Boolean(webhookUrl);
    let webhookSent = false;

    const payload = {
      judul: fd.get('judul'),
      kategori: fd.get('kategori'),
      caption: fd.get('caption'),
      jadwal_tayang: fd.get('jadwal_tayang'),
      media_nama: attach.nama,
      media_data: attach.data,
      targets
    };

    if (sendWebhook) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, media_url: attach.data })
        });
        webhookSent = true;
      } catch (err) {
        window.AdmisiApp.toast('Konten disimpan, namun pengiriman webhook gagal: ' + err.message, 'warning');
      }
    }

    window.AdmisiStore.addSosmedPost({ ...payload, webhook_sent: webhookSent });
    window.AdmisiApp.toast(webhookSent ? 'Konten disimpan & dikirim ke Webhook Auto-Publish!' : 'Konten siap! Klik tombol platform untuk publish & catat link.', 'success');
    this.render();
  },

  copyCaption(postId) {
    const post = (window.AdmisiStore.getDB().sosmed_posts || []).find((p) => p.id === postId);
    if (!post) return;
    navigator.clipboard?.writeText(post.caption || '');
    window.AdmisiApp.toast('Caption & hashtag disalin ke clipboard!', 'success');
  },

  async nativeShare(postId) {
    const post = (window.AdmisiStore.getDB().sosmed_posts || []).find((p) => p.id === postId);
    if (!post) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.judul,
          text: post.caption,
          url: post.media_data && post.media_data.startsWith('http') ? post.media_data : window.location.href
        });
      } catch (_) {}
    } else {
      this.copyCaption(postId);
      window.AdmisiApp.toast('Browser desktop tidak mendukung Share Sheet; caption telah disalin.', 'info');
    }
  },

  openPublishModal(postId, platform) {
    const db = window.AdmisiStore.getDB();
    const post = (db.sosmed_posts || []).find((p) => p.id === postId);
    if (!post) return;
    const acc = (db.sosmed_accounts || []).find((a) => a.platform === platform);
    const st = (post.platform_status && post.platform_status[platform]) || { status: 'Siap Upload', url: '' };
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.sosmed.submitPublishStatus(event, '${post.id}', '${escapeHtml(platform)}')" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div class="font-bold text-slate-900">${escapeHtml(post.judul)}</div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="AdmisiModules.sosmed.copyCaption('${post.id}')" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-bold cursor-pointer">
              <i class="fa-regular fa-copy mr-1"></i>1. Salin Caption
            </button>
            ${acc && acc.studio_url ? `
              <a href="${escapeHtml(acc.studio_url)}" target="_blank" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                <i class="fa-solid fa-arrow-up-right-from-square mr-1"></i>2. Buka Studio ${escapeHtml(platform)}
              </a>
            ` : ''}
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Status Publikasi</label>
          <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200">
            <option value="Siap Upload" ${st.status === 'Siap Upload' ? 'selected' : ''}>Siap Upload</option>
            <option value="Sudah Tayang" ${st.status === 'Sudah Tayang' ? 'selected' : ''}>Sudah Tayang</option>
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Link Postingan (Opsional, otomatis masuk Rekap Link Promosi)</label>
          <input name="url" type="url" value="${escapeHtml(st.url || '')}" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Simpan Status</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`Publish ke ${platform}`, body);
  },

  submitPublishStatus(e, postId, platform) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.updateSosmedPostStatus(postId, platform, fd.get('status'), fd.get('url'), true);
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast(`Status ${platform} diperbarui!`, 'success');
    this.render();
  },

  deletePost(id) {
    if (!confirm('Hapus konten ini dari antrean Social Media Hub?')) return;
    const res = window.AdmisiStore.deleteSosmedPost(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    this.render();
  },

  openAccountModal(id) {
    const acc = id ? (window.AdmisiStore.getDB().sosmed_accounts || []).find((a) => a.id === id) : {};
    const a = acc || {};
    const { escapeHtml } = window.AdmisiUtils;
    const body = `
      <form onsubmit="AdmisiModules.sosmed.submitAccount(event, '${id || ''}')" class="space-y-3 text-xs">
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Platform</label>
            <select name="platform" class="w-full px-3 py-2 rounded-xl border border-slate-200">
              ${['Instagram', 'TikTok', 'YouTube', 'Facebook', 'WhatsApp Channel'].map((p) =>
                `<option value="${p}" ${a.platform === p ? 'selected' : ''}>${p}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="Aktif" ${a.status !== 'Perlu Login' ? 'selected' : ''}>Aktif</option>
              <option value="Perlu Login" ${a.status === 'Perlu Login' ? 'selected' : ''}>Perlu Login</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Username / Handle</label>
          <input name="handle" value="${escapeHtml(a.handle || '')}" required placeholder="@uinssc.admisi" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Nama Akun / Halaman</label>
          <input name="account_name" value="${escapeHtml(a.account_name || '')}" required placeholder="Admisi UIN Siber Syekh Nurjati" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">URL Studio Upload</label>
          <input name="studio_url" type="url" value="${escapeHtml(a.studio_url || '')}" placeholder="https://business.facebook.com/latest/composer" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Simpan Akun</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(id ? 'Edit Akun Sosial Media' : 'Tambah Akun Sosial Media', body);
  },

  submitAccount(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.upsertSosmedAccount({ id: id || undefined, ...Object.fromEntries(fd.entries()) });
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Akun sosial media berhasil disimpan.', 'success');
    this.render();
  },

  deleteAccount(id) {
    if (!confirm('Hapus akun sosial media ini?')) return;
    const res = window.AdmisiStore.deleteSosmedAccount(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    this.render();
  },

  submitWebhook(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.saveSosmedWebhook(fd.get('webhook_url'));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Webhook URL berhasil disimpan.', 'success');
    this.render();
  },

  async testWebhook() {
    const db = window.AdmisiStore.getDB();
    const webhookUrl = (db.unit_settings && db.unit_settings.sosmed_webhook_url) || '';
    if (!webhookUrl) {
      window.AdmisiApp.toast('Simpan Webhook URL terlebih dahulu.', 'warning');
      return;
    }
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          test: true,
          judul: 'Test Koneksi Admisi Superapps',
          caption: 'Tes koneksi Social Media Hub UINSSC',
          targets: ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'WhatsApp Channel']
        })
      });
      window.AdmisiApp.toast('Test payload berhasil dikirim ke Webhook!', 'success');
    } catch (err) {
      window.AdmisiApp.toast('Gagal mengirim test payload: ' + err.message, 'error');
    }
  }
};
