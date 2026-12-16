window.AdmisiModules = window.AdmisiModules || {};

window.AdmisiModules.berita = {
  inputMode: '5w1h', // '5w1h' | 'notulensi'
  editingId: '',
  form5w1h: {
    what: '',
    who: '',
    whenDate: new Date().toISOString().slice(0, 10),
    whenTime: '09.00 WIB',
    where: 'Gedung Siber UIN Siber Syekh Nurjati Cirebon',
    why: '',
    how: '',
    quoteName: '',
    quoteText: '',
    style: 'resmi', // 'resmi' | 'liputan' | 'sosmed'
    dateline: 'CIREBON',
    penulis: ''
  },
  formNotulensi: {
    topik: '',
    tanggal: new Date().toISOString().slice(0, 10),
    tempat: 'Ruang Rapat Pusat Admisi dan Promosi, Gedung Siber UINSSC',
    peserta: '',
    isi: '',
    dateline: 'CIREBON',
    penulis: ''
  },
  generatedTitle: '',
  generatedBody: '',
  photos: [], // [{ id, dataUrl, caption }]
  photoCredit: 'Tim Dokumentasi Admisi UINSSC',

  formatIndoDate(dateStr) {
    if (!dateStr) return 'baru-baru ini';
    const d = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  },

  getDefaultAuthor() {
    const user = typeof window.AdmisiStore.getSession === 'function' ? window.AdmisiStore.getSession() : null;
    return user?.name || user?.username || 'Tim Humas & Admisi UINSSC';
  },

  render() {
    const db = window.AdmisiStore.getDB();
    const list = db.berita_draft || [];
    const roleCfg = window.AdmisiStore.getRoleConfig();
    const { escapeHtml } = window.AdmisiUtils;
    if (!this.form5w1h.penulis) this.form5w1h.penulis = this.getDefaultAuthor();
    if (!this.formNotulensi.penulis) this.formNotulensi.penulis = this.getDefaultAuthor();

    const mode5w = this.inputMode === '5w1h';

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-6">
        <!-- Mode Switcher & Header Info -->
        <div class="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.berita.setMode('5w1h')" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              mode5w ? 'bg-[#065232] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }">
              <i class="fa-solid fa-list-check"></i><span>Form Otomatis 5W + 1H</span>
            </button>
            <button type="button" onclick="AdmisiModules.berita.setMode('notulensi')" class="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              !mode5w ? 'bg-[#065232] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }">
              <i class="fa-solid fa-file-lines"></i><span>Notulensi Jadi Berita</span>
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AdmisiModules.berita.fillExample()" class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-wand-magic-sparkles mr-1"></i>Isi Contoh
            </button>
            <button type="button" onclick="AdmisiModules.berita.resetForm()" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-rotate-left mr-1"></i>Reset
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <!-- Left: Form Input (5W+1H atau Notulensi) + Upload Foto -->
          <div class="xl:col-span-5 space-y-5">
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5 text-xs">
              ${mode5w ? `
                <div>
                  <h3 class="text-sm font-bold text-slate-900">Input Unsur Berita (5W + 1H)</h3>
                  <p class="text-[11px] text-slate-500 mt-0.5">Isi poin-poin berikut, lalu klik <strong>Generate Berita Otomatis</strong>.</p>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">What (Apa kegiatannya?) *</label>
                  <input id="b5-what" value="${escapeHtml(this.form5w1h.what)}" oninput="AdmisiModules.berita.form5w1h.what=this.value" placeholder="Contoh: Sosialisasi PMB & Beasiswa UINSSC di SMAN 1 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Who (Siapa yang terlibat / narasumber / peserta?) *</label>
                  <input id="b5-who" value="${escapeHtml(this.form5w1h.who)}" oninput="AdmisiModules.berita.form5w1h.who=this.value" placeholder="Contoh: Tim Pusat Admisi & Promosi, Duta Kampus, dan 250 siswa kelas XII" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">When (Tanggal) *</label>
                    <input id="b5-date" type="date" value="${escapeHtml(this.form5w1h.whenDate)}" oninput="AdmisiModules.berita.form5w1h.whenDate=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Waktu</label>
                    <input id="b5-time" value="${escapeHtml(this.form5w1h.whenTime)}" oninput="AdmisiModules.berita.form5w1h.whenTime=this.value" placeholder="09.00 WIB" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Where (Di mana lokasinya?) *</label>
                  <input id="b5-where" value="${escapeHtml(this.form5w1h.where)}" oninput="AdmisiModules.berita.form5w1h.where=this.value" placeholder="Contoh: Aula SMAN 1 Cirebon" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Why (Mengapa / tujuan kegiatan?)</label>
                  <textarea id="b5-why" rows="2" oninput="AdmisiModules.berita.form5w1h.why=this.value" placeholder="Contoh: untuk memperkenalkan jalur masuk SPAN-PTKIN, UM-PTKIN, Mandiri, serta program beasiswa KIP-Kuliah." class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(this.form5w1h.why)}</textarea>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">How (Bagaimana jalannya acara / poin penting?)</label>
                  <textarea id="b5-how" rows="3" oninput="AdmisiModules.berita.form5w1h.how=this.value" placeholder="Contoh: Acara berlangsung interaktif melalui pemaparan profil kampus siber, sesi tanya jawab prodi, dan pembagian brosur PMB." class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(this.form5w1h.how)}</textarea>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Nama Narasumber Kutipan (Opsional)</label>
                    <input id="b5-qname" value="${escapeHtml(this.form5w1h.quoteName)}" oninput="AdmisiModules.berita.form5w1h.quoteName=this.value" placeholder="Contoh: Kepala Pusat Admisi" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Gaya Penulisan Berita</label>
                    <select id="b5-style" onchange="AdmisiModules.berita.form5w1h.style=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                      <option value="resmi" ${this.form5w1h.style === 'resmi' ? 'selected' : ''}>Resmi / Siaran Pers</option>
                      <option value="liputan" ${this.form5w1h.style === 'liputan' ? 'selected' : ''}>Liputan Website / Portal</option>
                      <option value="sosmed" ${this.form5w1h.style === 'sosmed' ? 'selected' : ''}>Ringkas / Caption Sosmed</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Kutipan Pernyataan Narasumber (Opsional)</label>
                  <input id="b5-qtext" value="${escapeHtml(this.form5w1h.quoteText)}" oninput="AdmisiModules.berita.form5w1h.quoteText=this.value" placeholder="Contoh: Kami berkomitmen memperluas akses pendidikan tinggi siber berkualitas." class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Kota Dateline</label>
                    <input value="${escapeHtml(this.form5w1h.dateline)}" oninput="AdmisiModules.berita.form5w1h.dateline=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Penulis / Reporter</label>
                    <input value="${escapeHtml(this.form5w1h.penulis)}" oninput="AdmisiModules.berita.form5w1h.penulis=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                </div>
                <button type="button" onclick="AdmisiModules.berita.generateFrom5W1H()" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold shadow-sm cursor-pointer">
                  <i class="fa-solid fa-newspaper mr-1.5"></i>Generate Berita Otomatis (5W+1H)
                </button>
              ` : `
                <div>
                  <h3 class="text-sm font-bold text-slate-900">Ubah Notulensi Menjadi Berita</h3>
                  <p class="text-[11px] text-slate-500 mt-0.5">Tempelkan catatan rapat / notulensi kegiatan, sistem akan menyusunnya menjadi naskah berita siap terbit.</p>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Topik / Judul Kegiatan / Rapat *</label>
                  <input value="${escapeHtml(this.formNotulensi.topik)}" oninput="AdmisiModules.berita.formNotulensi.topik=this.value" placeholder="Contoh: Rapat Koordinasi Persiapan Edufair & Roadshow PMB 2027" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Tanggal</label>
                    <input type="date" value="${escapeHtml(this.formNotulensi.tanggal)}" oninput="AdmisiModules.berita.formNotulensi.tanggal=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 mb-1">Kota Dateline</label>
                    <input value="${escapeHtml(this.formNotulensi.dateline)}" oninput="AdmisiModules.berita.formNotulensi.dateline=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Tempat / Lokasi</label>
                  <input value="${escapeHtml(this.formNotulensi.tempat)}" oninput="AdmisiModules.berita.formNotulensi.tempat=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Peserta / Pimpinan Rapat</label>
                  <input value="${escapeHtml(this.formNotulensi.peserta)}" oninput="AdmisiModules.berita.formNotulensi.peserta=this.value" placeholder="Contoh: Kepala Pusat Admisi, Koordinator Promosi, dan Duta Kampus" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Isi Notulensi / Poin Pembahasan *</label>
                  <textarea rows="6" oninput="AdmisiModules.berita.formNotulensi.isi=this.value" placeholder="- Pembahasan target kunjungan 50 sekolah di Ciayumajakuning&#10;- Penetapan jadwal roadshow mulai Januari 2027&#10;- Pembagian tim Duta Kampus dan media kit promosi" class="w-full px-3 py-2 rounded-xl border border-slate-200">${escapeHtml(this.formNotulensi.isi)}</textarea>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Penulis / Notulis</label>
                  <input value="${escapeHtml(this.formNotulensi.penulis)}" oninput="AdmisiModules.berita.formNotulensi.penulis=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <button type="button" onclick="AdmisiModules.berita.generateFromNotulensi()" class="w-full py-2.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white font-bold shadow-sm cursor-pointer">
                  <i class="fa-solid fa-wand-magic-sparkles mr-1.5"></i>Ubah Notulensi Jadi Berita
                </button>
              `}
            </div>

            <!-- Upload Foto Dokumentasi -->
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-sm font-bold text-slate-900"><i class="fa-solid fa-camera text-emerald-700 mr-1.5"></i>Upload Foto Berita</h3>
                  <p class="text-[11px] text-slate-500">Bisa pilih beberapa foto sekaligus (otomatis dikompres agar ringan).</p>
                </div>
                <label class="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer">
                  <i class="fa-solid fa-upload mr-1"></i>Pilih Foto
                  <input type="file" accept="image/*" multiple class="hidden" onchange="AdmisiModules.berita.handlePhotoUpload(event)" />
                </label>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Kredit / Fotografer</label>
                <input value="${escapeHtml(this.photoCredit)}" oninput="AdmisiModules.berita.photoCredit=this.value" class="w-full px-3 py-1.5 rounded-xl border border-slate-200" />
              </div>
              ${this.photos.length === 0 ? `
                <div class="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center text-slate-400">
                  Belum ada foto diunggah. Foto akan tampil di pratinjau berita, cetak PDF, dan dokumen Word.
                </div>
              ` : `
                <div class="space-y-2.5">
                  ${this.photos.map((ph, idx) => `
                    <div class="flex items-start gap-2.5 p-2 rounded-xl border border-slate-200 bg-slate-50">
                      <img src="${ph.dataUrl}" alt="Foto ${idx + 1}" class="w-16 h-16 rounded-lg object-cover shrink-0 border border-slate-200" />
                      <div class="flex-1 min-w-0 space-y-1">
                        <div class="text-[10px] font-bold text-slate-500">Foto ${idx + 1} ${idx === 0 ? '(Foto Utama)' : ''}</div>
                        <input value="${escapeHtml(ph.caption)}" oninput="AdmisiModules.berita.updatePhotoCaption(${idx}, this.value)" placeholder="Keterangan / caption foto..." class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]" />
                      </div>
                      <div class="flex flex-col gap-1">
                        <a href="${ph.dataUrl}" download="foto-berita-${idx + 1}.jpg" class="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer" title="Unduh foto untuk upload ke WordPress">
                          <i class="fa-solid fa-download"></i>
                        </a>
                        <button type="button" onclick="AdmisiModules.berita.removePhoto(${idx})" class="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer" title="Hapus foto">
                          <i class="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>

          <!-- Right: Editor & Preview Naskah Berita -->
          <div class="xl:col-span-7 space-y-5">
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 class="text-sm font-bold text-slate-900">Naskah Berita &amp; Pratinjau Siap Terbit</h3>
                  <p class="text-[11px] text-slate-500">Anda tetap dapat menyunting judul &amp; isi berita secara langsung sebelum disalin atau disimpan.</p>
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                  <button type="button" onclick="AdmisiModules.berita.copyArticle()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                    <i class="fa-regular fa-copy mr-1"></i>Salin Naskah
                  </button>
                  <button type="button" onclick="AdmisiModules.berita.saveDraft()" class="px-3 py-1.5 rounded-xl bg-[#00873E] hover:bg-[#046c32] text-white text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-floppy-disk mr-1"></i>Simpan Arsip
                  </button>
                  <button type="button" onclick="AdmisiModules.berita.printArticle()" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-print mr-1"></i>Cetak / PDF
                  </button>
                  <button type="button" onclick="AdmisiModules.berita.downloadWord()" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                    <i class="fa-solid fa-file-word mr-1"></i>Word (.doc)
                  </button>
                  <button type="button" onclick="AdmisiModules.berita.publishToPmb()" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer" title="Buka editor WordPress dengan judul & teks terisi">
                    <i class="fa-solid fa-up-right-from-square mr-1"></i>Editor Web PMB
                  </button>
                  <button type="button" onclick="AdmisiModules.berita.openPublishModal()" class="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs cursor-pointer" title="Kirim berita & foto langsung ke Website PMB via REST API">
                    <i class="fa-solid fa-cloud-arrow-up mr-1"></i>Publish + Foto 1-Klik
                  </button>
                </div>
              </div>

              <div class="space-y-3 text-xs">
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Judul Berita</label>
                  <input id="berita-out-title" value="${escapeHtml(this.generatedTitle)}" oninput="AdmisiModules.berita.generatedTitle=this.value" placeholder="Judul berita akan muncul otomatis di sini..." class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900" />
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 mb-1">Isi Naskah Berita</label>
                  <textarea id="berita-out-body" rows="12" oninput="AdmisiModules.berita.generatedBody=this.value" placeholder="Klik Generate Berita Otomatis (5W+1H) atau Ubah Notulensi Jadi Berita di sebelah kiri..." class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-800">${escapeHtml(this.generatedBody)}</textarea>
                </div>
              </div>

              ${(this.generatedTitle || this.generatedBody || this.photos.length > 0) ? `
                <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Pratinjau Tampilan Berita</div>
                  ${this.generatedTitle ? `<h4 class="text-base font-extrabold text-slate-900 leading-snug">${escapeHtml(this.generatedTitle)}</h4>` : ''}
                  <div class="text-[11px] text-slate-500">
                    Oleh: <strong>${escapeHtml(mode5w ? this.form5w1h.penulis : this.formNotulensi.penulis)}</strong> &bull; ${escapeHtml(this.formatIndoDate(mode5w ? this.form5w1h.whenDate : this.formNotulensi.tanggal))}
                  </div>
                  ${this.photos.length > 0 ? `
                    <div class="space-y-2">
                      <img src="${this.photos[0].dataUrl}" alt="Foto Utama" class="w-full max-h-72 object-cover rounded-xl border border-slate-200" />
                      <div class="text-[11px] italic text-slate-500">
                        ${escapeHtml(this.photos[0].caption || 'Dokumentasi kegiatan Pusat Admisi dan Promosi UINSSC.')} (${escapeHtml(this.photoCredit)})
                      </div>
                    </div>
                  ` : ''}
                  ${this.generatedBody ? `
                    <div class="text-xs text-slate-700 leading-relaxed whitespace-pre-line">${escapeHtml(this.generatedBody)}</div>
                  ` : ''}
                  ${this.photos.length > 1 ? `
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                      ${this.photos.slice(1).map((ph, i) => `
                        <div class="space-y-1">
                          <img src="${ph.dataUrl}" alt="Foto ${i + 2}" class="w-full h-24 object-cover rounded-lg border border-slate-200" />
                          ${ph.caption ? `<div class="text-[10px] text-slate-500">${escapeHtml(ph.caption)}</div>` : ''}
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            </div>

            <!-- Arsip Naskah Berita Tersimpan -->
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-900">Arsip Naskah Berita Tersimpan (${list.length})</h3>
                <button type="button" onclick="AdmisiApp.navigate('promosi'); AdmisiModules.promosi.setTab('berita');" class="text-xs font-bold text-sky-700 hover:underline cursor-pointer">
                  Buka Rekap Link Berita <i class="fa-solid fa-arrow-right ml-1"></i>
                </button>
              </div>
              ${list.length === 0 ? `
                <div class="py-6 text-center text-xs text-slate-400">Belum ada arsip naskah berita. Klik <strong>Simpan Arsip</strong> setelah membuat berita.</div>
              ` : `
                <div class="divide-y divide-slate-100">
                  ${list.map((item) => `
                    <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-3 min-w-0">
                        ${item.photos && item.photos[0] ? `<img src="${item.photos[0].dataUrl}" class="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200" />` : `<div class="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0"><i class="fa-regular fa-newspaper"></i></div>`}
                        <div class="min-w-0">
                          <div class="font-bold text-slate-900 truncate">${escapeHtml(item.judul)}</div>
                          <div class="text-[11px] text-slate-500">${escapeHtml(item.tanggal || '')} &bull; ${escapeHtml(item.penulis || '-')} &bull; ${(item.photos || []).length} foto</div>
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="AdmisiModules.berita.loadDraft('${item.id}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer">Muat</button>
                        ${roleCfg.canDelete ? `<button type="button" onclick="AdmisiModules.berita.deleteDraft('${item.id}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  setMode(mode) {
    this.inputMode = mode;
    this.render();
  },

  fillExample() {
    if (this.inputMode === '5w1h') {
      this.form5w1h = {
        ...this.form5w1h,
        what: 'Sosialisasi Penerimaan Mahasiswa Baru (PMB) dan Beasiswa KIP-Kuliah UIN Siber Syekh Nurjati Cirebon',
        who: 'Tim Pusat Admisi dan Promosi bersama Duta Kampus UINSSC serta 240 siswa kelas XII SMAN 1 Cirebon',
        whenDate: new Date().toISOString().slice(0, 10),
        whenTime: '09.00 WIB',
        where: 'Aula SMAN 1 Cirebon, Kota Cirebon',
        why: 'memberikan informasi menyeluruh mengenai jalur masuk SPAN-PTKIN, UM-PTKIN, SPMB Mandiri, serta keunggulan kuliah berbasis siber',
        how: 'Kegiatan diawali dengan sambutan Kepala Sekolah, dilanjutkan pemaparan profil fakultas dan program studi, sesi tanya jawab interaktif bersama Duta Kampus, serta konsultasi pendaftaran langsung bagi siswa.',
        quoteName: 'Koordinator Tim Promosi UINSSC',
        quoteText: 'Kami ingin memastikan seluruh siswa kelas XII memiliki informasi yang jelas mengenai akses kuliah negeri dan peluang beasiswa di UIN Siber Syekh Nurjati Cirebon.',
        dateline: 'CIREBON',
        penulis: this.getDefaultAuthor()
      };
      this.generateFrom5W1H();
    } else {
      this.formNotulensi = {
        ...this.formNotulensi,
        topik: 'Rapat Koordinasi Strategi Promosi PMB dan Roadshow Sekolah Ciayumajakuning 2027',
        tanggal: new Date().toISOString().slice(0, 10),
        tempat: 'Ruang Rapat Pusat Admisi dan Promosi, Gedung Siber UINSSC',
        peserta: 'Kepala Pusat Admisi dan Promosi, Tim Operator, dan Pengurus Duta Kampus UINSSC',
        isi: '- Evaluasi capaian sosialisasi PMB di wilayah Kota dan Kabupaten Cirebon.\n- Penetapan jadwal kunjungan ke 50 SMA/MA/SMK sasaran di Ciayumajakuning.\n- Penguatan publikasi konten reels Instagram, TikTok, dan rilis berita media.\n- Pembagian tugas Duta Kampus untuk pendampingan layanan pengunjung dan buku tamu.',
        dateline: 'CIREBON',
        penulis: this.getDefaultAuthor()
      };
      this.generateFromNotulensi();
    }
  },

  resetForm() {
    this.editingId = '';
    this.generatedTitle = '';
    this.generatedBody = '';
    this.photos = [];
    this.form5w1h.what = '';
    this.form5w1h.who = '';
    this.form5w1h.why = '';
    this.form5w1h.how = '';
    this.form5w1h.quoteName = '';
    this.form5w1h.quoteText = '';
    this.formNotulensi.topik = '';
    this.formNotulensi.peserta = '';
    this.formNotulensi.isi = '';
    this.render();
  },

  generateFrom5W1H() {
    const f = this.form5w1h;
    if (!f.what.trim() || !f.who.trim() || !f.where.trim()) {
      window.AdmisiApp.toast('Mohon lengkapi minimal What (Apa), Who (Siapa), dan Where (Di mana).', 'warning');
      return;
    }
    const tanggalIndo = this.formatIndoDate(f.whenDate);
    const dateline = (f.dateline || 'CIREBON').trim().toUpperCase();
    const waktuTxt = f.whenTime ? `, pukul ${f.whenTime}` : '';
    const whyTxt = f.why.trim() ? ` Kegiatan ini diselenggarakan ${f.why.trim().replace(/^[Tt]ujuan(nya)?\s*/i, '')}.` : '';
    const howTxt = f.how.trim() ? f.how.trim() : 'Rangkaian kegiatan berlangsung tertib, lancar, dan mendapat antusiasme tinggi dari seluruh peserta yang hadir.';
    const quoteTxt = f.quoteText.trim()
      ? `\n\n"${f.quoteText.trim()}" ujar ${f.quoteName.trim() || 'perwakilan Pusat Admisi dan Promosi UINSSC'}.`
      : '';

    if (f.style === 'sosmed') {
      this.generatedTitle = `${f.what.trim()} di ${f.where.trim()}`;
      this.generatedBody =
        `✨ ${f.what.trim().toUpperCase()} ✨\n\n` +
        `Pada ${tanggalIndo}${waktuTxt}, ${f.who.trim()} melaksanakan kegiatan ${f.what.trim()} bertempat di ${f.where.trim()}.${whyTxt}\n\n` +
        `${howTxt}${quoteTxt}\n\n` +
        `📌 Informasi lengkap Penerimaan Mahasiswa Baru (PMB) UIN Siber Syekh Nurjati Cirebon dapat diakses melalui: https://pmb.uinssc.ac.id/\n\n` +
        `#UINSSC #AdmisiUINSSC #PMB2027 #Cirebon #KampusSiber`;
    } else if (f.style === 'liputan') {
      this.generatedTitle = `${f.what.trim()} di ${f.where.trim()} Berlangsung Antusias`;
      this.generatedBody =
        `${dateline}, Admisi UINSSC — ${f.who.trim()} menggelar kegiatan ${f.what.trim()} bertempat di ${f.where.trim()} pada ${tanggalIndo}${waktuTxt}.\n\n` +
        `Kegiatan ini menjadi bagian dari upaya strategis Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon${whyTxt ? ' dalam ' + f.why.trim().replace(/^untuk\s+/i, '') : ' dalam memperluas jangkauan informasi pendidikan tinggi kepada masyarakat'}.\n\n` +
        `${howTxt}${quoteTxt}\n\n` +
        `Melalui kegiatan ini, diharapkan informasi mengenai program studi unggulan, sistem pembelajaran siber, dan berbagai skema beasiswa di UIN Siber Syekh Nurjati Cirebon semakin dikenal luas. Informasi pendaftaran resmi dapat diakses melalui laman https://pmb.uinssc.ac.id/.`;
    } else {
      this.generatedTitle = `Pusat Admisi dan Promosi UINSSC Gelar ${f.what.trim()}`;
      this.generatedBody =
        `${dateline} — Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon melalui ${f.who.trim()} melaksanakan ${f.what.trim()} di ${f.where.trim()}, ${tanggalIndo}${waktuTxt}.${whyTxt}\n\n` +
        `Dalam pelaksanaannya, ${howTxt.charAt(0).toLowerCase() + howTxt.slice(1)}${quoteTxt}\n\n` +
        `Kegiatan ini diharapkan dapat memberikan pemahaman yang komprehensif kepada peserta terkait jalur penerimaan mahasiswa baru, keunggulan akademik, serta layanan informasi admisi di UIN Siber Syekh Nurjati Cirebon (https://pmb.uinssc.ac.id/).`;
    }
    window.AdmisiApp.toast('Naskah berita 5W+1H berhasil dibuat!', 'success');
    this.render();
  },

  generateFromNotulensi() {
    const n = this.formNotulensi;
    if (!n.topik.trim() || !n.isi.trim()) {
      window.AdmisiApp.toast('Mohon isi Topik Kegiatan dan Isi Notulensi terlebih dahulu.', 'warning');
      return;
    }
    const tanggalIndo = this.formatIndoDate(n.tanggal);
    const dateline = (n.dateline || 'CIREBON').trim().toUpperCase();
    const pesertaTxt = n.peserta.trim() || 'jajaran tim Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon';
    const tempatTxt = n.tempat.trim() || 'Gedung Siber UIN Siber Syekh Nurjati Cirebon';

    const rawLines = n.isi
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter(Boolean);

    const poinList = rawLines.length > 0
      ? rawLines.map((l, idx) => `${idx === 0 ? 'Pertama,' : idx === rawLines.length - 1 && rawLines.length > 1 ? 'Selain itu,' : 'Selanjutnya,'} ${l.charAt(0).toLowerCase() + l.slice(1)}${l.endsWith('.') ? '' : '.'}`).join(' ')
      : n.isi.trim();

    this.generatedTitle = `${n.topik.trim()} Digelar di ${tempatTxt.split(',')[0]}`;
    this.generatedBody =
      `${dateline}, Admisi UINSSC — Pusat Admisi dan Promosi UIN Siber Syekh Nurjati Cirebon menyelenggarakan ${n.topik.trim()} pada ${tanggalIndo} bertempat di ${tempatTxt}.\n\n` +
      `Pertemuan ini dihadiri oleh ${pesertaTxt} untuk menyelaraskan langkah strategis serta merumuskan tindak lanjut program kerja admisi dan promosi.\n\n` +
      `Berdasarkan hasil pembahasan, terdapat beberapa poin penting yang disepakati. ${poinList}\n\n` +
      `Melalui hasil kesepakatan tersebut, diharapkan seluruh rangkaian program sosialisasi, layanan informasi PMB, dan publikasi UIN Siber Syekh Nurjati Cirebon dapat berjalan lebih efektif, terukur, dan berdampak luas bagi calon mahasiswa baru.`;

    window.AdmisiApp.toast('Notulensi berhasil diubah menjadi naskah berita!', 'success');
    this.render();
  },

  handlePhotoUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let processed = 0;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 1000;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          this.photos.push({
            id: 'ph-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            dataUrl,
            caption: file.name.replace(/\.[^.]+$/, '')
          });
          processed += 1;
          if (processed === files.length) {
            window.AdmisiApp.toast(`${files.length} foto dokumentasi ditambahkan.`, 'success');
            this.render();
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  },

  updatePhotoCaption(idx, val) {
    if (this.photos[idx]) this.photos[idx].caption = val;
  },

  removePhoto(idx) {
    this.photos.splice(idx, 1);
    this.render();
  },

  copyArticle() {
    if (!this.generatedTitle && !this.generatedBody) {
      window.AdmisiApp.toast('Belum ada naskah berita untuk disalin.', 'warning');
      return;
    }
    const text = `${this.generatedTitle}\n\n${this.generatedBody}`;
    navigator.clipboard?.writeText(text);
    window.AdmisiApp.toast('Judul dan naskah berita disalin ke clipboard!', 'success');
  },

  saveDraft() {
    if (!this.generatedTitle.trim() || !this.generatedBody.trim()) {
      window.AdmisiApp.toast('Generate atau isi Judul & Naskah Berita terlebih dahulu sebelum menyimpan.', 'warning');
      return;
    }
    const payload = {
      id: this.editingId || undefined,
      judul: this.generatedTitle.trim(),
      isi: this.generatedBody.trim(),
      mode: this.inputMode,
      tanggal: this.inputMode === '5w1h' ? this.form5w1h.whenDate : this.formNotulensi.tanggal,
      penulis: this.inputMode === '5w1h' ? this.form5w1h.penulis : this.formNotulensi.penulis,
      photoCredit: this.photoCredit,
      photos: this.photos.slice(0, 6)
    };
    const res = window.AdmisiStore.upsertCollectionItem('berita_draft', 'brt', payload, 'berita');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message || 'Gagal menyimpan arsip berita.', 'error');
      return;
    }
    this.editingId = res.data?.id || this.editingId;
    window.AdmisiApp.toast('Naskah berita & foto berhasil disimpan ke arsip!', 'success');
    this.render();
  },

  loadDraft(id) {
    const list = window.AdmisiStore.getDB().berita_draft || [];
    const item = list.find((x) => x.id === id);
    if (!item) return;
    this.editingId = item.id;
    this.generatedTitle = item.judul || '';
    this.generatedBody = item.isi || '';
    this.photos = Array.isArray(item.photos) ? JSON.parse(JSON.stringify(item.photos)) : [];
    this.photoCredit = item.photoCredit || 'Tim Dokumentasi Admisi UINSSC';
    window.AdmisiApp.toast('Naskah berita dimuat ke editor.', 'info');
    this.render();
  },

  deleteDraft(id) {
    if (!confirm('Hapus arsip naskah berita ini?')) return;
    const res = window.AdmisiStore.deleteCollectionItem('berita_draft', id, 'berita');
    if (!res.ok) {
      window.AdmisiApp.toast(res.message || 'Gagal menghapus arsip.', 'error');
      return;
    }
    if (this.editingId === id) this.editingId = '';
    window.AdmisiApp.toast('Arsip berita dihapus.', 'info');
    this.render();
  },

  printArticle() {
    if (!this.generatedTitle && !this.generatedBody) {
      window.AdmisiApp.toast('Belum ada naskah berita untuk dicetak.', 'warning');
      return;
    }
    const { escapeHtml } = window.AdmisiUtils;
    const tanggal = this.formatIndoDate(this.inputMode === '5w1h' ? this.form5w1h.whenDate : this.formNotulensi.tanggal);
    const penulis = this.inputMode === '5w1h' ? this.form5w1h.penulis : this.formNotulensi.penulis;
    const photosHtml = this.photos.map((ph, i) => `
      <figure style="margin:14px 0;">
        <img src="${ph.dataUrl}" style="max-width:100%;max-height:360px;object-fit:cover;border-radius:8px;border:1px solid #cbd5e1;" />
        <figcaption style="font-size:11px;color:#475569;font-style:italic;margin-top:4px;">Foto ${i + 1}: ${escapeHtml(ph.caption || 'Dokumentasi kegiatan')} (${escapeHtml(this.photoCredit)})</figcaption>
      </figure>
    `).join('');

    const w = window.open('', '_blank', 'width=900,height=720');
    if (!w) { window.print(); return; }
    w.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(this.generatedTitle || 'Siaran Pers')}</title>
        <style>
          @page { margin: 0; }
          body { font-family: Georgia, 'Times New Roman', serif; color: #0f172a; margin: 0; padding: 14mm 18mm; line-height: 1.7; }
          .kop { border-bottom: 2px solid #065232; padding-bottom: 8px; margin-bottom: 18px; font-family: Arial, sans-serif; }
          .kop h3 { margin: 0; font-size: 13px; color: #065232; text-transform: uppercase; }
          .kop p { margin: 2px 0 0; font-size: 11px; color: #475569; }
          h1 { font-size: 20px; line-height: 1.3; margin: 0 0 8px; }
          .meta { font-family: Arial, sans-serif; font-size: 12px; color: #475569; margin-bottom: 14px; }
          .body { font-size: 14px; white-space: pre-line; text-align: justify; }
          @media print { body { padding: 14mm 18mm; } }
        </style>
      </head>
      <body>
        <div class="kop">
          <h3>Siaran Pers &bull; Pusat Admisi dan Promosi</h3>
          <p>UIN Siber Syekh Nurjati Cirebon &bull; https://pmb.uinssc.ac.id/</p>
        </div>
        <h1>${escapeHtml(this.generatedTitle)}</h1>
        <div class="meta">Penulis: ${escapeHtml(penulis)} &bull; ${escapeHtml(tanggal)}</div>
        ${photosHtml}
        <div class="body">${escapeHtml(this.generatedBody)}</div>
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  },

  downloadWord() {
    if (!this.generatedTitle && !this.generatedBody) {
      window.AdmisiApp.toast('Belum ada naskah berita untuk diunduh.', 'warning');
      return;
    }
    const { escapeHtml } = window.AdmisiUtils;
    const tanggal = this.formatIndoDate(this.inputMode === '5w1h' ? this.form5w1h.whenDate : this.formNotulensi.tanggal);
    const penulis = this.inputMode === '5w1h' ? this.form5w1h.penulis : this.formNotulensi.penulis;
    const photosHtml = this.photos.map((ph, i) => `
      <p><img src="${ph.dataUrl}" width="520" /></p>
      <p style="font-size:10pt;color:#475569;font-style:italic;">Foto ${i + 1}: ${escapeHtml(ph.caption || 'Dokumentasi')} (${escapeHtml(this.photoCredit)})</p>
    `).join('');
    const htmlDoc = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset="utf-8"><title>${escapeHtml(this.generatedTitle)}</title></head>
      <body style="font-family:Calibri,Arial,sans-serif;line-height:1.6;">
        <p style="font-size:10pt;color:#065232;font-weight:bold;">PUSAT ADMISI DAN PROMOSI &bull; UIN SIBER SYEKH NURJATI CIREBON</p>
        <h1 style="font-size:16pt;">${escapeHtml(this.generatedTitle)}</h1>
        <p style="font-size:10pt;color:#475569;">Penulis: ${escapeHtml(penulis)} | ${escapeHtml(tanggal)}</p>
        ${photosHtml}
        <div style="font-size:11.5pt;white-space:pre-line;">${escapeHtml(this.generatedBody)}</div>
      </body></html>
    `;
    const blob = new Blob(['\ufeff', htmlDoc], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Berita_Admisi_${new Date().toISOString().slice(0, 10)}.doc`;
    a.click();
    window.AdmisiApp.toast('Dokumen berita (.doc) berhasil diunduh!', 'success');
  },

  publishToPmb() {
    const title = (this.generatedTitle || '').trim();
    const body = (this.generatedBody || '').trim();
    const baseUrl = 'https://pmb.uinssc.ac.id/wp-admin/post-new.php';

    if (!title && !body) {
      window.AdmisiApp.toast('Membuka halaman Upload Berita PMB (WordPress)...', 'info');
      window.open(baseUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const fullText = title && body ? `${title}\n\n${body}` : (title || body);
    navigator.clipboard?.writeText(fullText);

    if (title || body) {
      try { sessionStorage.setItem('admisi_pending_pmb_sync', '1'); } catch (_) {}
    }

    const params = new URLSearchParams();
    if (title) params.set('post_title', title);
    if (body) params.set('content', body);
    const targetUrl = `${baseUrl}?${params.toString()}`;

    if (targetUrl.length > 3500) {
      const shortParams = new URLSearchParams();
      if (title) shortParams.set('post_title', title);
      shortParams.set('content', body.slice(0, 1800) + '\n\n[Naskah lengkap sudah disalin ke clipboard — silakan Paste jika terpotong]');
      window.AdmisiApp.toast('Membuka WordPress PMB dengan judul & isi terisi otomatis (naskah lengkap juga disalin).', 'success');
      window.open(`${baseUrl}?${shortParams.toString()}`, '_blank', 'noopener,noreferrer');
    } else {
      window.AdmisiApp.toast('Membuka WordPress PMB dengan judul & isi berita terisi otomatis!', 'success');
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  },

  getWpCreds() {
    try {
      return JSON.parse(localStorage.getItem('admisi_wp_pmb_creds_v1') || '{}');
    } catch (_) {
      return {};
    }
  },

  openPublishModal() {
    const title = (this.generatedTitle || '').trim();
    const body = (this.generatedBody || '').trim();
    if (!title || !body) {
      window.AdmisiApp.toast('Buat atau isi Judul & Naskah Berita terlebih dahulu.', 'warning');
      return;
    }
    const creds = this.getWpCreds();
    const { escapeHtml } = window.AdmisiUtils;
    window.AdmisiApp.openModal(
      'Publish Berita + Foto 1-Klik ke Website PMB',
      `
      <form onsubmit="AdmisiModules.berita.submitPublishApi(event)" class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-900">
          <i class="fa-solid fa-circle-info mr-1"></i>Fitur ini mengirim <strong>Judul, Isi Berita, dan ${this.photos.length} Foto</strong> langsung ke <code>pmb.uinssc.ac.id</code> melalui WordPress REST API. Buat <em>Application Password</em> di WordPress: <strong>Users &rarr; Profile &rarr; Application Passwords</strong>.
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Username WordPress PMB *</label>
            <input name="wpUser" required value="${escapeHtml(creds.wpUser || '')}" placeholder="Username WP Admin" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Application Password *</label>
            <input name="wpAppPassword" type="password" required value="${escapeHtml(creds.wpAppPassword || '')}" placeholder="xxxx xxxx xxxx xxxx" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status Publikasi</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              <option value="publish">Langsung Publish (Tayang)</option>
              <option value="draft">Simpan sebagai Draft di WordPress</option>
            </select>
          </div>
          <div class="flex items-end pb-2">
            <label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input name="rememberCreds" type="checkbox" checked class="accent-sky-600 w-4 h-4" />
              <span>Simpan kredensial di browser ini</span>
            </label>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="AdmisiApp.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer">Batal</button>
          <button id="btn-wp-publish-submit" type="submit" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer">
            <i class="fa-solid fa-paper-plane mr-1.5"></i>Kirim ke Website PMB
          </button>
        </div>
      </form>
      `
    );
  },

  async submitPublishApi(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const wpUser = String(fd.get('wpUser') || '').trim();
    const wpAppPassword = String(fd.get('wpAppPassword') || '').trim();
    const status = String(fd.get('status') || 'publish');
    const rememberCreds = fd.get('rememberCreds') === 'on';

    if (rememberCreds) {
      try { localStorage.setItem('admisi_wp_pmb_creds_v1', JSON.stringify({ wpUser, wpAppPassword })); } catch (_) {}
    }

    const btn = document.getElementById('btn-wp-publish-submit');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Mengupload Berita & Foto...';
    }

    try {
      const resp = await fetch('/api/pmb-publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wpUser,
          wpAppPassword,
          title: this.generatedTitle.trim(),
          content: this.generatedBody.trim(),
          status,
          photos: this.photos.slice(0, 5),
          photoCredit: this.photoCredit
        })
      });
      const json = await resp.json();
      if (!resp.ok || !json?.ok) {
        window.AdmisiApp.toast(json?.error || 'Gagal mengirim berita ke Website PMB.', 'error');
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-paper-plane mr-1.5"></i>Kirim ke Website PMB';
        }
        return;
      }

      window.AdmisiApp.closeModal();
      if (json.status === 'publish' && json.link) {
        const existing = window.AdmisiStore.getDB().rekap_link_promosi || [];
        const normNew = json.link.replace(/\/+$/, '').toLowerCase();
        const dup = existing.some((x) => String(x.url || '').replace(/\/+$/, '').toLowerCase() === normNew);
        if (!dup) {
          window.AdmisiStore.addLinkPromosi({
            judul: this.generatedTitle.trim(),
            kategori: 'Berita',
            url: json.link,
            platform: 'Portal Berita',
            nama_media: 'Website PMB UINSSC',
            tanggal_upload: new Date().toISOString().slice(0, 10),
            pic: this.inputMode === '5w1h' ? this.form5w1h.penulis : this.formNotulensi.penulis,
            views_reach: 0
          });
        }
        window.AdmisiApp.toast(`Berita & ${json.uploadedPhotos || 0} foto berhasil terbit dan otomatis masuk ke Rekap Link Berita!`, 'success');
        window.open(json.link, '_blank', 'noopener,noreferrer');
      } else {
        window.AdmisiApp.toast(`Draft berita & ${json.uploadedPhotos || 0} foto tersimpan di WordPress PMB!`, 'success');
        window.open(json.editLink || 'https://pmb.uinssc.ac.id/wp-admin/edit.php', '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      window.AdmisiApp.toast('Gagal menghubungi server: ' + (err?.message || 'error'), 'error');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-paper-plane mr-1.5"></i>Kirim ke Website PMB';
      }
    }
  }
};
