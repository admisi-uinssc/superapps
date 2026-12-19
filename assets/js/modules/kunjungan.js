window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.kunjungan = {
  preselectedSuratId: '',
  filterStatus: 'Semua',
  searchQuery: '',

  scheduleFromSuratMasuk(smId) {
    this.preselectedSuratId = smId;
    window.AdmisiApp.navigate('kunjungan');
  },

  waConfirmUrl(phone, sekolah, tgl, jam) {
    let n = String(phone || '').replace(/\D/g, '');
    if (n.startsWith('0')) n = '62' + n.slice(1);
    if (!n.startsWith('62') && n) n = '62' + n;
    if (n.length < 9) return '';
    const msg = `Assalamu'alaikum Wr. Wb.\nKonfirmasi jadwal Kunjungan Sekolah (Edu-Visit) ${sekolah} ke Gedung Siber UIN Siber Syekh Nurjati Cirebon pada ${tgl} pukul ${jam} WIB. Terima kasih.`;
    return `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
  },

  render() {
    const list = window.AdmisiStore.getDB().kunjungan_sekolah || [];
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;

    const total = list.length;
    const upcoming = list.filter((k) => k.status !== 'Selesai').length;
    const selesai = list.filter((k) => k.status === 'Selesai').length;
    const peserta = list.reduce((s, k) => s + (Number(k.jumlah_peserta) || 0), 0);

    const badge = (st) => {
      if (st === 'Selesai') return 'bg-emerald-50 text-emerald-700';
      if (st === 'Dikonfirmasi') return 'bg-indigo-50 text-indigo-700';
      return 'bg-amber-50 text-amber-700';
    };

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Kunjungan</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">${total}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Terjadwal / Aktif</div>
            <div class="text-2xl font-extrabold text-indigo-700 mt-1">${upcoming}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Selesai</div>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${selesai}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Peserta</div>
            <div class="text-2xl font-extrabold text-amber-600 mt-1">${peserta.toLocaleString('id-ID')}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Form Inline Kunjungan Sekolah -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
            <h3 class="text-sm font-bold text-slate-900 mb-1">Form Kunjungan Sekolah</h3>
            <p class="text-xs text-slate-500 mb-4">Daftarkan jadwal Edu-Visit / Campus Tour sekolah ke UINSSC.</p>
            <form onsubmit="AdmisiModules.kunjungan.submit(event)" class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Nama Sekolah / Lembaga *</label>
                <input id="knj-nama-sekolah" name="nama_sekolah" required placeholder="Contoh: MAN 1 Indramayu" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Kota / Kab.</label>
                  <input id="knj-kota" name="kota" placeholder="Indramayu" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Jumlah Peserta</label>
                  <input name="jumlah_peserta" type="number" min="1" value="50" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Tanggal *</label>
                  <input name="tanggal" type="date" required value="${new Date().toISOString().slice(0, 10)}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Jam</label>
                  <input name="jam" type="time" value="09:00" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Ruang Penerimaan</label>
                <input name="ruang_penerimaan" value="Auditorium Gedung Siber" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Petugas / Pendamping</label>
                  <input name="pendamping" placeholder="Tim Admisi & Duta" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Kontak WA PIC</label>
                  <input name="kontak_pic" placeholder="08xxx" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Status</label>
                <select id="knj-status" name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  <option value="Menunggu">Menunggu</option>
                  <option value="Dikonfirmasi">Dikonfirmasi</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Catatan</label>
                <textarea id="knj-catatan" name="catatan" rows="2" placeholder="Kebutuhan konsumsi, materi, dll..." class="w-full px-3 py-2 rounded-xl border border-slate-200"></textarea>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold cursor-pointer">
                <i class="fa-solid fa-plus mr-1.5"></i>Simpan Jadwal Kunjungan
              </button>
            </form>
          </div>

          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Jadwal Kunjungan Sekolah (Campus Tour / Edu-Visit)</h3>
                <p class="text-xs text-slate-500">Catat kunjungan sekolah ke Gedung Siber UINSSC beserta ruangan &amp; Duta pendamping.</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input type="text" value="${escapeHtml(this.searchQuery)}" oninput="AdmisiModules.kunjungan.searchQuery=this.value;AdmisiModules.kunjungan.render()" placeholder="Cari sekolah / kota / pendamping..." class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <select onchange="AdmisiModules.kunjungan.filterStatus=this.value;AdmisiModules.kunjungan.render()" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white">
                  ${['Semua', 'Menunggu Konfirmasi', 'Menunggu', 'Dikonfirmasi', 'Selesai'].map((st) => `<option value="${st}" ${this.filterStatus === st ? 'selected' : ''}>${st === 'Semua' ? 'Semua Status' : st}</option>`).join('')}
                </select>
                <button type="button" onclick="AdmisiModules.kunjungan.openPortalQR()" class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer">
                  <i class="fa-solid fa-qrcode mr-1"></i>QR Portal Kunjungan
                </button>
              </div>
            </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th class="pb-2.5 pr-3">Tanggal &amp; Jam</th>
                  <th class="pb-2.5 pr-3">Sekolah &amp; Peserta</th>
                  <th class="pb-2.5 pr-3">Ruangan &amp; Pendamping</th>
                  <th class="pb-2.5 pr-3">Kontak PIC</th>
                  <th class="pb-2.5 pr-3">Status</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${(() => {
                  const q = (this.searchQuery || '').toLowerCase().trim();
                  const filtered = list.filter((k) => {
                    const matchSt = this.filterStatus === 'Semua' || k.status === this.filterStatus;
                    const matchQ = !q || (k.nama_sekolah || '').toLowerCase().includes(q) || (k.kota || '').toLowerCase().includes(q) || (k.pendamping || '').toLowerCase().includes(q);
                    return matchSt && matchQ;
                  });
                  return filtered.length === 0 ? '<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada jadwal kunjungan sekolah yang sesuai.</td></tr>' : filtered.map((k) => {
                    const wa = this.waConfirmUrl(k.kontak_pic, k.nama_sekolah, k.tanggal, k.jam);
                    return `
                      <tr class="hover:bg-slate-50/70">
                        <td class="py-3 pr-3 whitespace-nowrap">
                          <div class="font-bold text-slate-800">${escapeHtml(k.tanggal)}</div>
                          <div class="text-[11px] text-slate-500">${escapeHtml(k.jam || '09:00')} WIB</div>
                        </td>
                        <td class="py-3 pr-3">
                          <div class="font-bold text-slate-900">${escapeHtml(k.nama_sekolah)} (${escapeHtml(k.kota || '-')})</div>
                          <div class="text-[11px] text-slate-500">${Number(k.jumlah_peserta) || 0} peserta &bull; ${escapeHtml(k.catatan || '')}</div>
                        </td>
                        <td class="py-3 pr-3">
                          <div class="font-semibold text-slate-800">${escapeHtml(k.ruang_penerimaan || '-')}</div>
                          <div class="text-[11px] text-slate-500">Pendamping: ${escapeHtml(k.pendamping || '-')}</div>
                        </td>
                        <td class="py-3 pr-3">
                          ${wa ? `<a href="${wa}" target="_blank" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold"><i class="fa-brands fa-whatsapp"></i>${escapeHtml(k.kontak_pic)}</a>` : escapeHtml(k.kontak_pic || '-')}
                        </td>
                        <td class="py-3 pr-3"><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badge(k.status)}">${escapeHtml(k.status)}</span></td>
                        <td class="py-3 text-right whitespace-nowrap">
                          <button type="button" onclick="AdmisiModules.kunjungan.printRundown('${k.id}')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-bold mr-1 cursor-pointer" title="Cetak Rundown Penerimaan Tamu"><i class="fa-solid fa-print"></i></button>
                          ${roleCfg.canEdit ? `<button type="button" onclick="AdmisiModules.kunjungan.openModal('${k.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold mr-1 cursor-pointer"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                          ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.kunjungan.remove('${k.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                        </td>
                      </tr>
                    `;
                  }).join('');
                })()}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      </div>
    `;

    if (this.preselectedSuratId) {
      const db = window.AdmisiStore.getDB();
      const sm = (db.surat_masuk || []).find((x) => x.id === this.preselectedSuratId);
      this.preselectedSuratId = '';
      if (sm) {
        const sek = (db.sekolah_mitra || []).find((s) =>
          String(s.nama_sekolah || '').toLowerCase() === String(sm.pengirim || '').toLowerCase()
        );
        const namaEl = document.getElementById('knj-nama-sekolah');
        const kotaEl = document.getElementById('knj-kota');
        const statusEl = document.getElementById('knj-status');
        const catatanEl = document.getElementById('knj-catatan');
        if (namaEl) namaEl.value = sm.pengirim || '';
        if (kotaEl && sek?.kota) kotaEl.value = sek.kota;
        if (statusEl && sm.asal_disposisi && sm.asal_disposisi !== 'Langsung ke Pusat Admisi') {
          statusEl.value = 'Dikonfirmasi';
        }
        if (catatanEl) {
          const parts = [
            sm.asal_disposisi ? `${sm.asal_disposisi}` : '',
            sm.no_surat_asal ? `Surat ${sm.no_surat_asal}` : '',
            sm.disposisi_catatan || sm.perihal || ''
          ].filter(Boolean);
          catatanEl.value = parts.join(' • ');
        }
        window.AdmisiApp.toast(`Data sekolah dari ${sm.no_agenda} dimuat ke form Kunjungan Sekolah.`, 'info');
      }
    }
  },

  openModal(id = '') {
    const list = window.AdmisiStore.getDB().kunjungan_sekolah || [];
    const cur = id ? list.find((r) => r.id === id) || {} : {};
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      id ? 'Edit Jadwal Kunjungan' : 'Tambah Kunjungan Sekolah',
      `
      <form onsubmit="AdmisiModules.kunjungan.submit(event)" class="space-y-3 text-xs">
        <input type="hidden" name="id" value="${escapeHtml(cur.id || '')}" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nama Sekolah / Lembaga *</label>
            <input name="nama_sekolah" required value="${escapeHtml(cur.nama_sekolah || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kota / Kab.</label>
            <input name="kota" value="${escapeHtml(cur.kota || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Tanggal *</label>
            <input name="tanggal" type="date" required value="${escapeHtml(cur.tanggal || new Date().toISOString().slice(0, 10))}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jam</label>
            <input name="jam" type="time" value="${escapeHtml(cur.jam || '09:00')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Jumlah Peserta</label>
            <input name="jumlah_peserta" type="number" min="1" value="${Number(cur.jumlah_peserta) || 40}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Ruang Penerimaan</label>
            <input name="ruang_penerimaan" value="${escapeHtml(cur.ruang_penerimaan || 'Auditorium Gedung Siber')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Petugas / Duta Pendamping</label>
            <input name="pendamping" value="${escapeHtml(cur.pendamping || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Kontak WA PIC Sekolah</label>
            <input name="kontak_pic" value="${escapeHtml(cur.kontak_pic || '')}" placeholder="08xxx" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              ${['Menunggu', 'Dikonfirmasi', 'Selesai'].map((st) => `<option value="${st}" ${cur.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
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
    data.jumlah_peserta = Number(data.jumlah_peserta) || 0;
    const res = window.AdmisiStore.upsertCollectionItem('kunjungan_sekolah', 'knj', data, 'kunjungan');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.closeModal();
    window.AdmisiApp.toast('Jadwal kunjungan disimpan!', 'success');
    this.render();
  },

  remove(id) {
    if (!confirm('Hapus jadwal kunjungan ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('kunjungan_sekolah', id, 'kunjungan');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message, 'error');
      return;
    }
    window.AdmisiApp.toast('Jadwal kunjungan dihapus.', 'success');
    this.render();
  },

  printRundown(id) {
    const k = (window.AdmisiStore.getDB().kunjungan_sekolah || []).find((x) => x.id === id);
    if (!k) return;
    const { escapeHtml, formatDateID } = window.AdmisiUtils;
    const sigHtml = window.AdmisiUtils.buildPrintSignatureHtml();
    const jamMulai = k.jam || '09:00';
    const w = window.open('', '_blank', 'width=880,height=720');
    if (!w) return;
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Rundown Kunjungan - ${escapeHtml(k.nama_sekolah)}</title>
      <style>@page{margin:0;} body{font-family:Arial,sans-serif;font-size:12px;color:#0f172a;margin:0;padding:14mm 16mm;} table{width:100%;border-collapse:collapse;margin-top:12px;} th,td{border:1px solid #cbd5e1;padding:7px 9px;} th{background:#f1f5f9;}</style>
      </head><body>
      <div style="text-align:center;border-bottom:3px double #0f172a;padding-bottom:8px;margin-bottom:14px;">
        <div style="font-size:12px;font-weight:700;">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
        <div style="font-size:15px;font-weight:800;">UIN SIBER SYEKH NURJATI CIREBON</div>
        <div style="font-size:11px;font-weight:700;">PUSAT ADMISI DAN PROMOSI</div>
      </div>
      <h3 style="text-align:center;margin:0 0 12px;">RUNDOWN &amp; JADWAL PENERIMAAN KUNJUNGAN SEKOLAH (EDU-VISIT)</h3>
      <table style="border:none;margin-bottom:14px;">
        <tr><td style="border:none;width:160px;padding:3px 0;">Sekolah Asal</td><td style="border:none;">: <b>${escapeHtml(k.nama_sekolah)}</b> (${escapeHtml(k.kota || '-')})</td></tr>
        <tr><td style="border:none;padding:3px 0;">Hari / Tanggal</td><td style="border:none;">: ${formatDateID(k.tanggal)} • Pukul ${escapeHtml(jamMulai)} WIB</td></tr>
        <tr><td style="border:none;padding:3px 0;">Jumlah Peserta</td><td style="border:none;">: ${Number(k.jumlah_peserta) || 0} Siswa &amp; Guru Pendamping</td></tr>
        <tr><td style="border:none;padding:3px 0;">Ruang Penerimaan</td><td style="border:none;">: ${escapeHtml(k.ruang_penerimaan || 'Auditorium Gedung Siber')}</td></tr>
        <tr><td style="border:none;padding:3px 0;">PIC / Duta Pendamping</td><td style="border:none;">: ${escapeHtml(k.pendamping || 'Tim Admisi & Duta Kampus')}</td></tr>
      </table>
      <table>
        <thead><tr><th style="width:110px;">Waktu (WIB)</th><th>Susunan Acara / Kegiatan</th><th style="width:170px;">Penanggung Jawab</th></tr></thead>
        <tbody>
          <tr><td style="text-align:center;">${escapeHtml(jamMulai)} - +15 mnt</td><td>Penyambutan Tamu, Registrasi QR Buku Tamu &amp; Pengarahan ke Ruangan</td><td>Duta Kampus</td></tr>
          <tr><td style="text-align:center;">+15 - +30 mnt</td><td>Pembukaan, Sambutan Perwakilan Sekolah &amp; Kepala Pusat Admisi</td><td>MC / Kepala Pusat</td></tr>
          <tr><td style="text-align:center;">+30 - +60 mnt</td><td>Sosialisasi Profil UINSSC, Fakultas, Jalur PMB 2027 &amp; Beasiswa</td><td>Tim Pusat Admisi</td></tr>
          <tr><td style="text-align:center;">+60 - +80 mnt</td><td>Sesi Tanya Jawab Interaktif &amp; Pembagian Media Kit Promosi</td><td>Tim Admisi &amp; Duta</td></tr>
          <tr><td style="text-align:center;">+80 - +105 mnt</td><td>Campus Tour Gedung Siber, Foto Bersama &amp; Pengisian Survey Kepuasan</td><td>Duta Pendamping</td></tr>
        </tbody>
      </table>
      ${sigHtml}
      <script>window.onload=()=>window.print();</script>
      </body></html>`);
    w.document.close();
  },

  openPortalQR() {
    const portalUrl = `${window.location.origin}/?mode=kunjungan-sekolah`;
    window.AdmisiApp.openModal(
      'Link & QR Code Portal Pengajuan Kunjungan Sekolah',
      `
      <div class="text-center space-y-4">
        <p class="text-xs text-slate-600">Bagikan link atau QR Code ini kepada pihak sekolah agar dapat mengajukan jadwal kunjungan (Edu-Visit) secara mandiri tanpa login.</p>
        <div id="kunjungan-qr-box" class="inline-block p-3 bg-white border border-slate-200 rounded-2xl shadow-xs"></div>
        <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs">
          <input type="text" readonly value="${portalUrl}" class="flex-1 bg-transparent text-slate-700 font-mono text-[11px] focus:outline-none" />
          <button type="button" onclick="navigator.clipboard?.writeText('${portalUrl}');AdmisiApp.toast('Link Portal Kunjungan disalin!','success')" class="px-3 py-1.5 rounded-lg bg-[#00873E] text-white font-bold cursor-pointer">Salin Link</button>
        </div>
      </div>
      `
    );
    setTimeout(() => {
      const box = document.getElementById('kunjungan-qr-box');
      if (box && typeof window.QRCode !== 'undefined') {
        box.innerHTML = '';
        new window.QRCode(box, { text: portalUrl, width: 180, height: 180, colorDark: '#042417', colorLight: '#ffffff' });
      }
    }, 60);
  }
};
