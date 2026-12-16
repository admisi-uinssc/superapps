window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.rekapwa = {
  filterStatus: 'Semua',
  filterKategori: 'Semua',
  searchQuery: '',
  selectedIds: null, // null means all matching selected by default
  messageText: 'Halo {nama}, kami dari Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon ingin menyampaikan informasi terbaru seputar Penerimaan Mahasiswa Baru (PMB) & Beasiswa 2027. Silakan kunjungi https://pmb.uinssc.ac.id atau balas pesan ini untuk konsultasi langsung. Terima kasih!',
  sentSessionIds: {},

  normalizeWa(phone) {
    let cleaned = String(phone || '').replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = '62' + cleaned.slice(1);
    if (cleaned && !cleaned.startsWith('62')) cleaned = '62' + cleaned;
    return cleaned;
  },

  getUniqueVisitors() {
    const db = window.AdmisiStore.getDB();
    const seen = {};
    const unique = [];
    (db.pengunjung_admisi || []).forEach((v) => {
      const wa = this.normalizeWa(v.nomor_wa);
      if (!wa) return;
      if (!seen[wa]) {
        seen[wa] = true;
        unique.push({ ...v, wa_normalized: wa });
      }
    });
    return unique;
  },

  getFilteredList() {
    const list = this.getUniqueVisitors();
    const q = this.searchQuery.toLowerCase();
    return list.filter((v) => {
      const matchSt = this.filterStatus === 'Semua' || v.status_prospek === this.filterStatus;
      const matchKat = this.filterKategori === 'Semua' || v.kategori === this.filterKategori;
      const matchQ = !q ||
        (v.nama_lengkap || '').toLowerCase().includes(q) ||
        (v.asal_sekolah || '').toLowerCase().includes(q) ||
        (v.wa_normalized || '').includes(q);
      return matchSt && matchKat && matchQ;
    });
  },

  render() {
    const allUnique = this.getUniqueVisitors();
    const filtered = this.getFilteredList();
    if (this.selectedIds === null) {
      this.selectedIds = {};
      filtered.forEach((v) => { this.selectedIds[v.id] = true; });
    }
    const selectedList = filtered.filter((v) => this.selectedIds[v.id]);
    const { escapeHtml } = window.AdmisiUtils;

    const html = `
      <div class="space-y-6">
        <!-- Summary Strip -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <i class="fa-brands fa-whatsapp text-xl"></i>
            </div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Total No. WA Terekap (Unik)</div>
              <div class="text-xl font-extrabold text-slate-900">${allUnique.length}</div>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-check-double"></i>
            </div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Penerima Dipilih</div>
              <div class="text-xl font-extrabold text-indigo-600">${selectedList.length} <span class="text-xs font-medium text-slate-400">dari ${filtered.length}</span></div>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-paper-plane"></i>
            </div>
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Terkirim (Sesi Ini)</div>
              <div class="text-xl font-extrabold text-amber-600">${Object.keys(this.sentSessionIds).length}</div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <!-- Left: Composer Pesan Broadcast -->
          <div class="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit space-y-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Buat Pesan Informasi / Broadcast WA</h3>
              <p class="text-xs text-slate-500 mt-0.5">Gunakan <code class="text-indigo-600">{nama}</code> dan <code class="text-indigo-600">{sekolah}</code> untuk personalisasi otomatis.</p>
            </div>

            <!-- Template Cepat -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">Pilih Template Cepat</label>
              <div class="flex flex-wrap gap-1.5">
                <button type="button" onclick="AdmisiModules.rekapwa.applyTemplate('pmb')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer">Info PMB 2027</button>
                <button type="button" onclick="AdmisiModules.rekapwa.applyTemplate('beasiswa')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer">Info Beasiswa</button>
                <button type="button" onclick="AdmisiModules.rekapwa.applyTemplate('followup')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer">Follow-up Pendaftaran</button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Isi Pesan yang Akan Dibagikan</label>
              <textarea id="rekapwa-msg" rows="5" oninput="AdmisiModules.rekapwa.setMessage(this.value)" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">${escapeHtml(this.messageText)}</textarea>
            </div>

            <div class="space-y-2 pt-1">
              <button type="button" onclick="AdmisiModules.rekapwa.shareBatch()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer">
                <i class="fa-brands fa-whatsapp mr-1.5 text-sm"></i>Share ke ${selectedList.length} Nomor WA Terpilih
              </button>
              <button type="button" onclick="AdmisiModules.rekapwa.sendViaFonnte()" class="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-sm transition cursor-pointer">
                <i class="fa-solid fa-paper-plane mr-1.5"></i>Kirim Massal Otomatis (WA Gateway Fonnte)
              </button>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="AdmisiModules.rekapwa.copyNumbers()" class="py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer">
                  <i class="fa-regular fa-copy mr-1"></i>Salin Daftar Nomor
                </button>
                <button type="button" onclick="AdmisiModules.rekapwa.copyMessage()" class="py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer">
                  <i class="fa-regular fa-message mr-1"></i>Salin Teks Pesan
                </button>
              </div>
              <button type="button" onclick="AdmisiModules.rekapwa.exportNumbersCSV()" class="w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1.5"></i>Ekspor Rekap Nomor WA (CSV)
              </button>
            </div>

            <div class="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-900">
              <i class="fa-solid fa-circle-info mr-1"></i>Saat klik <strong>Share ke Nomor WA Terpilih</strong>, browser akan membuka tab WhatsApp untuk tiap penerima (izinkan <em>pop-up</em> jika diminta). Untuk pengiriman massal via WA Broadcast / Gateway, gunakan tombol <strong>Salin Daftar Nomor</strong> atau <strong>Ekspor CSV</strong>.
            </div>
          </div>

          <!-- Right: Daftar Rekap Nomor WA -->
          <div class="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 class="text-sm font-bold text-slate-900">Daftar Nomor WhatsApp Pengunjung Terekap</h3>
              <div class="flex flex-wrap items-center gap-2">
                <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.rekapwa.setFilter('searchQuery', this.value)" placeholder="Cari nama / sekolah / WA..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <select onchange="AdmisiModules.rekapwa.setFilter('filterStatus', this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                  <option value="Semua" ${this.filterStatus === 'Semua' ? 'selected' : ''}>Semua Status</option>
                  ${['Baru Konsultasi', 'Perlu Follow-up', 'Ambil Formulir', 'Sudah Mendaftar'].map((st) =>
                    `<option value="${st}" ${this.filterStatus === st ? 'selected' : ''}>${st}</option>`
                  ).join('')}
                </select>
              </div>
            </div>

            <div class="flex items-center justify-between text-xs mb-3 pb-2 border-b border-slate-100">
              <label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" ${filtered.length > 0 && selectedList.length === filtered.length ? 'checked' : ''} onchange="AdmisiModules.rekapwa.toggleAll(this.checked)" class="rounded border-slate-300 text-emerald-600" />
                <span>Pilih Semua (${filtered.length})</span>
              </label>
              <span class="text-[11px] text-slate-400">Nomor otomatis berformat +62</span>
            </div>

            <div class="overflow-x-auto max-h-[480px] overflow-y-auto custom-scrollbar">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2 pr-2 w-8"></th>
                    <th class="pb-2 pr-3">Nama &amp; Asal</th>
                    <th class="pb-2 pr-3">No. WhatsApp</th>
                    <th class="pb-2 pr-3">Status</th>
                    <th class="pb-2 text-right">Kirim</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filtered.length === 0 ? `
                    <tr><td colspan="5" class="py-8 text-center text-slate-400">Tidak ada nomor WA yang sesuai filter.</td></tr>
                  ` : filtered.map((v) => {
                    const checked = Boolean(this.selectedIds[v.id]);
                    const sent = Boolean(this.sentSessionIds[v.id]);
                    const personalized = this.buildMessageFor(v);
                    const waUrl = `https://wa.me/${v.wa_normalized}?text=${encodeURIComponent(personalized)}`;
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-2.5 pr-2">
                          <input type="checkbox" ${checked ? 'checked' : ''} onchange="AdmisiModules.rekapwa.toggleOne('${v.id}', this.checked)" class="rounded border-slate-300 text-emerald-600 cursor-pointer" />
                        </td>
                        <td class="py-2.5 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(v.nama_lengkap)}</div>
                          <div class="text-[11px] text-slate-500">${escapeHtml(v.asal_sekolah)} (${escapeHtml(v.kota)})</div>
                        </td>
                        <td class="py-2.5 pr-3 font-mono font-semibold text-emerald-700 whitespace-nowrap">+${escapeHtml(v.wa_normalized)}</td>
                        <td class="py-2.5 pr-3 whitespace-nowrap">
                          ${AdmisiModules.pengunjung.statusBadge(v.status_prospek)}
                        </td>
                        <td class="py-2.5 text-right whitespace-nowrap">
                          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" onclick="AdmisiModules.rekapwa.markSent('${v.id}')" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${sent ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'} text-[11px] font-bold transition">
                            <i class="fa-brands fa-whatsapp"></i>
                            <span>${sent ? 'Dibuka' : 'Kirim'}</span>
                          </a>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
  },

  buildMessageFor(v) {
    return String(this.messageText || '')
      .replace(/\{nama\}/gi, v.nama_lengkap || '')
      .replace(/\{sekolah\}/gi, v.asal_sekolah || '');
  },

  applyTemplate(key) {
    const templates = {
      pmb: 'Halo {nama}, kami dari Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon ingin menyampaikan informasi terbaru seputar Penerimaan Mahasiswa Baru (PMB) 2027. Silakan balas pesan ini jika ada pertanyaan!',
      beasiswa: 'Halo {nama} ({sekolah}), tersedia informasi Program Beasiswa Prestasi & KIP-Kuliah 2027 di UIN Siber Syekh Nurjati Cirebon. Balas pesan ini untuk mendapatkan panduan pendaftarannya.',
      followup: 'Halo {nama}, terima kasih telah mengunjungi layanan Admisi kami. Apakah ada kendala atau informasi lanjutan yang dapat kami bantu terkait pendaftaran Anda?'
    };
    this.messageText = templates[key] || this.messageText;
    const ta = document.getElementById('rekapwa-msg');
    if (ta) ta.value = this.messageText;
  },

  setMessage(val) {
    this.messageText = val;
  },

  setFilter(key, val) {
    this[key] = val;
    this.selectedIds = null;
    this.render();
  },

  toggleAll(checked) {
    const filtered = this.getFilteredList();
    this.selectedIds = {};
    if (checked) {
      filtered.forEach((v) => { this.selectedIds[v.id] = true; });
    }
    this.render();
  },

  toggleOne(id, checked) {
    if (!this.selectedIds) this.selectedIds = {};
    this.selectedIds[id] = checked;
    this.render();
  },

  markSent(id) {
    this.sentSessionIds[id] = true;
    setTimeout(() => this.render(), 200);
  },

  shareBatch() {
    const filtered = this.getFilteredList();
    const targets = filtered.filter((v) => this.selectedIds && this.selectedIds[v.id]);
    if (targets.length === 0) {
      window.AdmisiApp.toast('Pilih minimal 1 nomor WA terlebih dahulu.', 'error');
      return;
    }
    if (targets.length > 5 && !confirm(`Akan membuka ${targets.length} tab WhatsApp sekaligus. Pastikan pop-up browser diizinkan. Lanjutkan?`)) {
      return;
    }
    targets.forEach((v) => {
      const msg = this.buildMessageFor(v);
      const url = `https://wa.me/${v.wa_normalized}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      this.sentSessionIds[v.id] = true;
    });
    window.AdmisiApp.toast(`Membuka WhatsApp untuk ${targets.length} penerima.`, 'success');
    this.render();
  },

  async sendViaFonnte() {
    const filtered = this.getFilteredList();
    const targets = filtered.filter((v) => this.selectedIds && this.selectedIds[v.id]);
    if (targets.length === 0) {
      window.AdmisiApp.toast('Pilih minimal 1 nomor WA terlebih dahulu.', 'error');
      return;
    }
    let token = '';
    try {
      const cfg = JSON.parse(localStorage.getItem('admisi_duta_wa_auto_cfg') || 'null');
      token = (cfg && cfg.token) ? cfg.token.trim() : '';
    } catch (_) {}
    if (!token) {
      token = (prompt('Masukkan Token API Fonnte Anda (tersimpan di Duta Kampus / browser ini):') || '').trim();
      if (!token) return;
    }
    if (!confirm(`Kirim pesan broadcast otomatis ke ${targets.length} nomor WA via Fonnte Gateway?`)) return;

    let okCount = 0;
    let failCount = 0;
    window.AdmisiApp.toast(`Mengirim ${targets.length} pesan via Fonnte...`, 'info');
    for (const v of targets) {
      try {
        const fd = new FormData();
        fd.append('target', v.wa_normalized);
        fd.append('message', this.buildMessageFor(v));
        const res = await fetch('https://api.fonnte.com/send', {
          method: 'POST',
          headers: { Authorization: token },
          body: fd
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.status !== false) {
          okCount += 1;
          this.sentSessionIds[v.id] = true;
        } else {
          failCount += 1;
        }
      } catch (_) {
        failCount += 1;
      }
    }
    window.AdmisiApp.toast(`Broadcast Fonnte selesai: ${okCount} terkirim, ${failCount} gagal.`, okCount > 0 ? 'success' : 'error');
    this.render();
  },

  copyNumbers() {
    const filtered = this.getFilteredList();
    const targets = filtered.filter((v) => this.selectedIds && this.selectedIds[v.id]);
    if (targets.length === 0) {
      window.AdmisiApp.toast('Tidak ada nomor terpilih.', 'error');
      return;
    }
    const text = targets.map((v) => v.wa_normalized).join('\n');
    navigator.clipboard.writeText(text).then(() => {
      window.AdmisiApp.toast(`${targets.length} nomor WA berhasil disalin ke clipboard.`, 'success');
    }).catch(() => {
      window.AdmisiApp.toast('Gagal menyalin otomatis. Gunakan Ekspor CSV.', 'error');
    });
  },

  copyMessage() {
    navigator.clipboard.writeText(this.messageText || '').then(() => {
      window.AdmisiApp.toast('Teks pesan berhasil disalin ke clipboard.', 'success');
    }).catch(() => {
      window.AdmisiApp.toast('Gagal menyalin pesan.', 'error');
    });
  },

  exportNumbersCSV() {
    const filtered = this.getFilteredList();
    const targets = filtered.filter((v) => this.selectedIds && this.selectedIds[v.id]);
    const list = targets.length > 0 ? targets : filtered;
    const headers = ['NO', 'NAMA', 'NO_WA', 'ASAL_SEKOLAH', 'KOTA', 'STATUS_PROSPEK'];
    const rows = list.map((v, i) => [
      i + 1, v.nama_lengkap, v.wa_normalized, v.asal_sekolah, v.kota, v.status_prospek
    ]);
    window.AdmisiUtils.exportCSV('Rekap_Nomor_WA_Pengunjung.csv', headers, rows);
    window.AdmisiApp.toast('File Rekap_Nomor_WA_Pengunjung.csv berhasil diunduh.', 'success');
  }
};
