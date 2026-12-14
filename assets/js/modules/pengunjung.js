window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.pengunjung = {
  STATUS_LIST: ['Baru Konsultasi', 'Perlu Follow-up', 'Ambil Formulir', 'Sudah Mendaftar'],
  dateFrom: '',
  dateTo: '',

  setDateFilter(field, val) {
    this[field] = val;
    this.render();
  },

  getFilteredByDate() {
    const db = window.AdmisiStore.getDB();
    return (db.pengunjung_admisi || []).filter((v) => {
      const d = v.tanggal_kunjungan || '';
      if (this.dateFrom && d < this.dateFrom) return false;
      if (this.dateTo && d > this.dateTo) return false;
      return true;
    });
  },

  statusBadge(status) {
    const map = {
      'Sudah Mendaftar': 'bg-emerald-50 text-emerald-700',
      'Ambil Formulir': 'bg-indigo-50 text-indigo-700',
      'Perlu Follow-up': 'bg-amber-50 text-amber-700',
      'Baru Konsultasi': 'bg-slate-100 text-slate-700'
    };
    const cls = map[status] || 'bg-slate-100 text-slate-700';
    return `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cls}">${window.AdmisiUtils.escapeHtml(status)}</span>`;
  },

  getTopField(list, field) {
    if (!list.length) return '-';
    const counts = {};
    list.forEach((x) => {
      const k = x[field] || '-';
      counts[k] = (counts[k] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const visitors = db.pengunjung_admisi;
    const total = visitors.length;
    const followUp = visitors.filter((v) => v.status_prospek === 'Perlu Follow-up').length;
    const converted = visitors.filter((v) => v.status_prospek === 'Sudah Mendaftar').length;
    const convRate = total > 0 ? Math.round((converted / total) * 100) : 0;
    const topSchool = this.getTopField(visitors, 'asal_sekolah');
    const topSource = this.getTopField(visitors, 'sumber_informasi');
    const { escapeHtml, formatWaLink } = window.AdmisiUtils;

    const html = `
      <div class="space-y-6">
        <!-- Stats Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Kunjungan</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Perlu Follow-up</div>
            <div class="text-xl font-extrabold text-amber-600 mt-1">${followUp}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sudah Mendaftar</div>
            <div class="text-xl font-extrabold text-emerald-600 mt-1">${converted}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Rasio Konversi</div>
            <div class="text-xl font-extrabold text-indigo-600 mt-1">${convRate}%</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sekolah Terbanyak</div>
            <div class="text-xs font-extrabold text-slate-800 mt-1.5 truncate" title="${escapeHtml(topSchool)}">${escapeHtml(topSchool)}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Sumber Utama</div>
            <div class="text-xs font-extrabold text-indigo-700 mt-1.5 truncate">${escapeHtml(topSource)}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Quick Check-in -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit print:hidden">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Quick Check-in Buku Tamu Digital</h3>
            <p class="text-xs text-slate-500 mb-4">Catat pengunjung meja layanan admisi &amp; prospek pendaftar.</p>
            <form onsubmit="AdmisiModules.pengunjung.submit(event)" class="space-y-3">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                  <input name="tanggal_kunjungan" type="date" value="2026-12-14" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                  <input name="nomor_wa" required placeholder="081234567890" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input name="nama_lengkap" required placeholder="Nama pengunjung..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option>Calon Mahasiswa/Siswa</option>
                    <option>Orang Tua/Wali</option>
                    <option>Guru/Sekolah</option>
                    <option>Umum</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Sumber Info</label>
                  <select name="sumber_informasi" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option>Instagram</option>
                    <option>TikTok</option>
                    <option>Website</option>
                    <option>Roadshow Sekolah</option>
                    <option>Teman/Keluarga</option>
                    <option>Spanduk</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Asal Sekolah</label>
                  <input name="asal_sekolah" required placeholder="SMAN 1 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Kota</label>
                  <input name="kota" required placeholder="Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan</label>
                  <select name="keperluan" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    <option>Konsultasi Prodi</option>
                    <option>Info Biaya &amp; Beasiswa</option>
                    <option>Ambil Formulir</option>
                    <option>Campus Tour</option>
                    <option>Kerja Sama</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Status Prospek</label>
                  <select name="status_prospek" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                    ${this.STATUS_LIST.map((st) => `<option>${st}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Petugas PIC</label>
                <input name="petugas_pic" value="Rina Marlina" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Konsultasi</label>
                <textarea name="catatan_konsultasi" rows="2" placeholder="Minat prodi, pertanyaan beasiswa..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"></textarea>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer">
                <i class="fa-solid fa-user-check mr-1.5"></i>Check-in Pengunjung
              </button>
            </form>
          </div>

          <!-- Tabel Daftar Pengunjung -->
          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div class="flex items-center justify-between gap-3 mb-4">
              <h3 class="text-sm font-bold text-slate-900">Daftar Pengunjung &amp; Mini-CRM Prospek</h3>
              <div class="flex flex-wrap items-center gap-2 print:hidden">
                <button onclick="AdmisiModules.pengunjung.openQrModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
                  <i class="fa-solid fa-qrcode"></i>
                  <span>QR Buku Tamu</span>
                </button>
                <button onclick="AdmisiModules.pengunjung.exportExcel()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
                  <i class="fa-solid fa-file-excel"></i>
                  <span>Ekspor Excel (.xlsx)</span>
                </button>
                <button onclick="AdmisiModules.pengunjung.exportCSV()" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
                  <i class="fa-solid fa-file-csv"></i>
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th class="pb-2.5 pr-3">Pengunjung &amp; Asal</th>
                    <th class="pb-2.5 pr-3">Keperluan &amp; Sumber</th>
                    <th class="pb-2.5 pr-3">Status Prospek</th>
                    <th class="pb-2.5 text-right print:hidden">Follow-up</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  ${visitors.map((v) => `
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">${escapeHtml(v.nama_lengkap)}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(v.kategori)} &bull; ${escapeHtml(v.asal_sekolah)} (${escapeHtml(v.kota)})</div>
                        <div class="text-[11px] text-slate-400">${escapeHtml(v.tanggal_kunjungan)} &bull; PIC: ${escapeHtml(v.petugas_pic)}</div>
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-800">${escapeHtml(v.keperluan)}</div>
                        <div class="text-[11px] text-indigo-600 font-medium">Sumber: ${escapeHtml(v.sumber_informasi)}</div>
                        ${v.catatan_konsultasi ? `<div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(v.catatan_konsultasi)}</div>` : ''}
                      </td>
                      <td class="py-3 pr-3 whitespace-nowrap">
                        ${roleCfg.canEdit ? `
                          <select onchange="AdmisiModules.pengunjung.changeStatus('${v.id}', this.value)" class="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-bold bg-white cursor-pointer">
                            ${this.STATUS_LIST.map((st) => `<option value="${st}" ${v.status_prospek === st ? 'selected' : ''}>${st}</option>`).join('')}
                          </select>
                        ` : this.statusBadge(v.status_prospek)}
                      </td>
                      <td class="py-3 text-right whitespace-nowrap print:hidden">
                        <div class="inline-flex items-center gap-1.5">
                          <a href="${formatWaLink(v.nomor_wa, v.nama_lengkap, v.keperluan)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold transition">
                            <i class="fa-brands fa-whatsapp text-sm"></i>
                            <span>WA</span>
                          </a>
                          ${roleCfg.canEdit ? `
                            <button onclick="AdmisiModules.pengunjung.openEditPengunjungModal('${v.id}')" class="w-7 h-7 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer" title="Edit Pengunjung">
                              <i class="fa-solid fa-pen-to-square text-xs"></i>
                            </button>
                          ` : ''}
                          ${roleCfg.canDelete ? `
                            <button onclick="AdmisiModules.pengunjung.deletePengunjung('${v.id}')" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="Hapus Pengunjung">
                              <i class="fa-solid fa-trash-can text-xs"></i>
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Rekap Laporan Pengunjung -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Rekap Laporan Pengunjung &amp; Konversi</h3>
              <p class="text-xs text-slate-500">Ringkasan distribusi sumber informasi, keperluan kunjungan, dan status prospek</p>
            </div>
            <div class="flex items-center gap-2 print:hidden">
              <button onclick="AdmisiModules.pengunjung.printOfficialReport()" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-print mr-1"></i>Cetak Buku Tamu
              </button>
              <button onclick="AdmisiModules.pengunjung.exportExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-excel mr-1"></i>Ekspor Excel (.xlsx)
              </button>
              <button onclick="AdmisiModules.pengunjung.exportCSV()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-file-csv mr-1"></i>CSV
              </button>
            </div>
          </div>

          <!-- Filter Periode Tanggal -->
          <div class="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs mb-5 print:hidden">
            <span class="font-bold text-slate-600"><i class="fa-regular fa-calendar mr-1"></i>Periode Tanggal:</span>
            <input type="date" value="${this.dateFrom}" onchange="AdmisiModules.pengunjung.setDateFilter('dateFrom', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            <span class="text-slate-400">s/d</span>
            <input type="date" value="${this.dateTo}" onchange="AdmisiModules.pengunjung.setDateFilter('dateTo', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" />
            ${(this.dateFrom || this.dateTo) ? `
              <button onclick="AdmisiModules.pengunjung.setDateFilter('dateFrom',''); AdmisiModules.pengunjung.setDateFilter('dateTo','');" class="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold cursor-pointer">Reset</button>
            ` : ''}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs mb-6 print:hidden">
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div class="font-bold text-slate-800 mb-2">Berdasarkan Status Prospek</div>
              <div class="space-y-1.5">
                ${this.STATUS_LIST.map((st) => `
                  <div class="flex items-center justify-between">
                    <span class="text-slate-600">${escapeHtml(st)}</span>
                    <span class="font-bold text-slate-900">${visitors.filter((v) => v.status_prospek === st).length}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div class="font-bold text-slate-800 mb-2">Berdasarkan Sumber Informasi</div>
              <div class="space-y-1.5">
                ${['Instagram', 'TikTok', 'Website', 'Roadshow Sekolah', 'Teman/Keluarga', 'Spanduk'].map((src) => `
                  <div class="flex items-center justify-between">
                    <span class="text-slate-600">${escapeHtml(src)}</span>
                    <span class="font-bold text-indigo-700">${visitors.filter((v) => v.sumber_informasi === src).length}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div class="font-bold text-slate-800 mb-2">Berdasarkan Keperluan</div>
              <div class="space-y-1.5">
                ${['Konsultasi Prodi', 'Info Biaya & Beasiswa', 'Ambil Formulir', 'Campus Tour', 'Kerja Sama'].map((kep) => `
                  <div class="flex items-center justify-between">
                    <span class="text-slate-600">${escapeHtml(kep)}</span>
                    <span class="font-bold text-emerald-700">${visitors.filter((v) => v.keperluan === kep).length}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Template Resmi Buku Tamu / Daftar Pengunjung -->
          ${this.buildOfficialTableHtml()}
        </div>
      </div>
    `;

    document.getElementById('main-content').innerHTML = html;
  },

  submit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    window.AdmisiStore.addPengunjung(Object.fromEntries(fd.entries()));
    window.AdmisiApp.toast('Data pengunjung berhasil dicatat.', 'success');
    window.AdmisiApp.refreshAll();
  },

  changeStatus(id, status) {
    window.AdmisiStore.updateStatusProspek(id, status);
    window.AdmisiApp.toast(`Status prospek diubah menjadi "${status}".`, 'success');
    window.AdmisiApp.refreshAll();
  },

  buildOfficialTableHtml() {
    const db = window.AdmisiStore.getDB();
    const unit = db.unit_settings || {};
    const namaUnit = (unit.nama_unit || 'PUSAT ADMISI DAN PROMOSI').toUpperCase();
    const instansi = (unit.instansi || 'UIN SIBER SYEKH NURJATI CIREBON').toUpperCase();
    const visitors = this.getFilteredByDate();
    const { escapeHtml } = window.AdmisiUtils;

    return `
      <div class="bg-white p-4 sm:p-6 border border-slate-200 rounded-2xl">
        <div class="text-center mb-4 leading-snug">
          <div class="text-sm font-extrabold text-slate-900 tracking-wide uppercase">BUKU TAMU/DAFTAR PENGUNJUNG</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(namaUnit)}</div>
          <div class="text-xs font-bold text-slate-800 uppercase">${escapeHtml(instansi)}</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse border border-slate-800 text-xs">
            <thead>
              <tr class="bg-slate-50 text-slate-900 font-bold text-center">
                <th class="border border-slate-800 px-2.5 py-2 w-12">NO</th>
                <th class="border border-slate-800 px-3 py-2">TANGGAL</th>
                <th class="border border-slate-800 px-3 py-2">NAMA</th>
                <th class="border border-slate-800 px-3 py-2">ALAMAT/ASAL</th>
                <th class="border border-slate-800 px-3 py-2">KEPERLUAN/SUMBER</th>
                <th class="border border-slate-800 px-3 py-2">STATUS/PROSPEK</th>
                <th class="border border-slate-800 px-3 py-2">NO.WA</th>
              </tr>
            </thead>
            <tbody>
              ${visitors.length === 0 ? `
                <tr>
                  <td colspan="7" class="border border-slate-800 px-3 py-6 text-center text-slate-400 italic">Belum ada data pengunjung.</td>
                </tr>
              ` : visitors.map((v, idx) => `
                <tr class="hover:bg-slate-50/70">
                  <td class="border border-slate-800 px-2.5 py-2 text-center font-medium text-slate-800">${idx + 1}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(v.tanggal_kunjungan)}</td>
                  <td class="border border-slate-800 px-3 py-2 font-semibold text-slate-900">${escapeHtml(v.nama_lengkap)}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(v.asal_sekolah)}${v.kota ? `, ${escapeHtml(v.kota)}` : ''}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(v.keperluan)} / ${escapeHtml(v.sumber_informasi)}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800">${escapeHtml(v.status_prospek)}</td>
                  <td class="border border-slate-800 px-3 py-2 text-slate-800 whitespace-nowrap">${escapeHtml(v.nomor_wa)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  printOfficialReport() {
    const content = this.buildOfficialTableHtml();
    const w = window.open('', '_blank', 'width=960,height=720');
    if (!w) {
      window.print();
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Cetak Buku Tamu / Daftar Pengunjung</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 24px; }
          .text-center { text-align: center; }
          .mb-4 { margin-bottom: 16px; }
          .uppercase { text-transform: uppercase; }
          .font-extrabold { font-weight: 800; font-size: 15px; }
          .font-bold { font-weight: 700; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
          th, td { border: 1px solid #1e293b; padding: 6px 8px; text-align: left; }
          th { background: #f8fafc; text-align: center; font-weight: 700; }
          td:first-child { text-align: center; width: 36px; }
          @media print { body { margin: 12px; } }
        </style>
      </head>
      <body>${content}${window.AdmisiUtils.buildPrintSignatureHtml()}</body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  },

  openEditPengunjungModal(id) {
    const db = window.AdmisiStore.getDB();
    const v = db.pengunjung_admisi.find((x) => x.id === id);
    if (!v) return;
    const { escapeHtml } = window.AdmisiUtils;

    const body = `
      <form onsubmit="AdmisiModules.pengunjung.submitEditPengunjung(event, '${v.id}')" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
            <input name="tanggal_kunjungan" type="date" value="${escapeHtml(v.tanggal_kunjungan)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
            <input name="nomor_wa" value="${escapeHtml(v.nomor_wa)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
          <input name="nama_lengkap" value="${escapeHtml(v.nama_lengkap)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Calon Mahasiswa/Siswa', 'Orang Tua/Wali', 'Guru/Sekolah', 'Umum'].map((opt) =>
                `<option ${v.kategori === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Sumber Informasi</label>
            <select name="sumber_informasi" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Instagram', 'TikTok', 'Website', 'Roadshow Sekolah', 'Teman/Keluarga', 'Spanduk'].map((opt) =>
                `<option ${v.sumber_informasi === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Asal Sekolah</label>
            <input name="asal_sekolah" value="${escapeHtml(v.asal_sekolah)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kota</label>
            <input name="kota" value="${escapeHtml(v.kota)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan</label>
            <select name="keperluan" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Konsultasi Prodi', 'Info Biaya & Beasiswa', 'Ambil Formulir', 'Campus Tour', 'Kerja Sama'].map((opt) =>
                `<option ${v.keperluan === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Prospek</label>
            <select name="status_prospek" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${this.STATUS_LIST.map((st) => `<option ${v.status_prospek === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Petugas PIC</label>
          <input name="petugas_pic" value="${escapeHtml(v.petugas_pic)}" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Konsultasi</label>
          <textarea name="catatan_konsultasi" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">${escapeHtml(v.catatan_konsultasi)}</textarea>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `;
    window.AdmisiApp.openModal(`Edit Pengunjung: ${v.nama_lengkap}`, body);
  },

  submitEditPengunjung(e, id) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = window.AdmisiStore.updatePengunjung(id, Object.fromEntries(fd.entries()));
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Data pengunjung berhasil diperbarui.', 'success');
    window.AdmisiApp.refreshAll();
  },

  deletePengunjung(id) {
    if (!confirm('Yakin ingin menghapus data pengunjung ini?')) return;
    const res = window.AdmisiStore.deletePengunjung(id);
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Data pengunjung dihapus.', 'info');
    window.AdmisiApp.refreshAll();
  },

  exportCSV() {
    const visitors = this.getFilteredByDate();
    const headers = ['NO', 'TANGGAL', 'NAMA', 'ALAMAT/ASAL', 'KEPERLUAN/SUMBER', 'STATUS/PROSPEK', 'NO.WA'];
    const rows = visitors.map((v, idx) => [
      idx + 1,
      v.tanggal_kunjungan,
      v.nama_lengkap,
      `${v.asal_sekolah}${v.kota ? ', ' + v.kota : ''}`,
      `${v.keperluan} / ${v.sumber_informasi}`,
      v.status_prospek,
      v.nomor_wa
    ]);
    window.AdmisiUtils.exportCSV('Laporan_Pengunjung_Admisi.csv', headers, rows);
    window.AdmisiApp.toast('File Laporan_Pengunjung_Admisi.csv berhasil diunduh.', 'success');
  },

  async exportExcel() {
    const visitors = this.getFilteredByDate();
    const headers = ['NO', 'TANGGAL', 'NAMA', 'ALAMAT/ASAL', 'KEPERLUAN/SUMBER', 'STATUS/PROSPEK', 'NO.WA'];
    const rows = visitors.map((v, idx) => [
      idx + 1,
      v.tanggal_kunjungan,
      v.nama_lengkap,
      `${v.asal_sekolah}${v.kota ? ', ' + v.kota : ''}`,
      `${v.keperluan} / ${v.sumber_informasi}`,
      v.status_prospek,
      v.nomor_wa
    ]);
    await window.AdmisiUtils.exportStyledExcel({
      filename: 'Laporan_Pengunjung_Admisi.xlsx',
      sheetName: 'Daftar Pengunjung',
      title: 'BUKU TAMU / DAFTAR PENGUNJUNG',
      headers, rows, colWidths: [5, 13, 24, 28, 30, 18, 16]
    });
    window.AdmisiApp.toast('File Laporan_Pengunjung_Admisi.xlsx (berborder rapi) berhasil diunduh.', 'success');
  },

  openQrModal() {
    const guestUrl = `${window.location.origin}${window.location.pathname}?mode=buku-tamu`;
    const body = `
      <div class="space-y-4 text-center text-xs">
        <p class="text-slate-600">Scan QR Code atau bagikan tautan di bawah agar tamu/pengunjung dapat mengisi <strong>Buku Tamu Layanan Admisi</strong> secara mandiri dari HP:</p>
        <div id="pengunjung-qr-box" class="inline-flex p-4 rounded-2xl bg-white border border-slate-200 shadow-xs mx-auto"></div>
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700 break-all select-all">${window.AdmisiUtils.escapeHtml(guestUrl)}</div>
        <div class="flex flex-wrap justify-center gap-2">
          <button type="button" onclick="navigator.clipboard?.writeText('${guestUrl}'); AdmisiApp.toast('Link Buku Tamu disalin!', 'success');" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
            <i class="fa-regular fa-copy mr-1.5"></i>Salin Link
          </button>
          <a href="${guestUrl}" target="_blank" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <i class="fa-solid fa-arrow-up-right-from-square mr-1.5"></i>Buka Form
          </a>
          <button type="button" onclick="AdmisiModules.pengunjung.printQrPoster('${guestUrl}')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold cursor-pointer">
            <i class="fa-solid fa-print mr-1.5"></i>Cetak Poster QR
          </button>
        </div>
      </div>
    `;
    window.AdmisiApp.openModal('QR Code & Link Buku Tamu Mandiri', body);
    setTimeout(() => {
      const box = document.getElementById('pengunjung-qr-box');
      if (box && typeof QRCode !== 'undefined') {
        box.innerHTML = '';
        new QRCode(box, { text: guestUrl, width: 180, height: 180, colorDark: '#042417', colorLight: '#ffffff' });
      }
    }, 50);
  },

  printQrPoster(guestUrl) {
    const qrCanvas = document.querySelector('#pengunjung-qr-box canvas');
    const qrImg = document.querySelector('#pengunjung-qr-box img');
    const dataUrl = qrCanvas ? qrCanvas.toDataURL('image/png') : (qrImg ? qrImg.src : '');
    const w = window.open('', '_blank', 'width=700,height=850');
    if (!w) {
      window.AdmisiApp.toast('Pop-up diblokir browser.', 'warning');
      return;
    }
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Poster QR Buku Tamu Admisi UINSSC</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 40px 24px; color: #0f172a; }
          .card { max-width: 440px; margin: 0 auto; border: 3px solid #065232; border-radius: 24px; padding: 32px 24px; }
          h1 { font-size: 20px; margin: 0 0 6px; color: #065232; }
          p { font-size: 13px; color: #475569; margin: 0 0 24px; }
          img.qr { width: 240px; height: 240px; margin: 0 auto 20px; display: block; }
          .url { font-size: 11px; color: #64748b; word-break: break-all; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>BUKU TAMU LAYANAN ADMISI</h1>
          <p>PUSAT ADMISI DAN PROMOSI<br/>UIN SIBER SYEKH NURJATI CIREBON</p>
          ${dataUrl ? `<img class="qr" src="${dataUrl}" />` : ''}
          <p style="font-weight:700;color:#0f172a;margin-bottom:8px;">Silakan Scan QR Code untuk Mengisi Daftar Hadir Pengunjung</p>
          <div class="url">${guestUrl}</div>
        </div>
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `);
    w.document.close();
  }
};
