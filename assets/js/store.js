window.AdmisiStore = (function () {
  const STORAGE_KEY = 'admisi_superapps_db_v2_2027';
  const SESSION_KEY = 'admisi_superapps_session_v1';

  function cloneInitial() {
    return JSON.parse(JSON.stringify(window.AdmisiData.INITIAL_DB));
  }

  let db = load();
  let currentSession = loadSession();
  let firestoreDb = null;
  let cloudStatus = 'local'; // 'local' | 'connecting' | 'connected' | 'error'
  let isApplyingRemote = false;

  const COLLECTION_KEYS = [
    'master_rkkl',
    'kegiatan_rab',
    'surat_masuk',
    'surat_keluar',
    'rekap_link_promosi',
    'jadwal_sosialisasi',
    'pengunjung_admisi',
    'unit_settings',
    'auth_users',
    'audit_logs',
    'pmb_data',
    'notifications'
  ];

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = cloneInitial();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
        return init;
      }
      const parsed = JSON.parse(raw);
      if (!parsed.unit_settings) {
        parsed.unit_settings = cloneInitial().unit_settings;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.jadwal_sosialisasi) {
        parsed.jadwal_sosialisasi = cloneInitial().jadwal_sosialisasi;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.auth_users) {
        parsed.auth_users = cloneInitial().auth_users;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.audit_logs) {
        parsed.audit_logs = cloneInitial().audit_logs;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.pmb_data) {
        parsed.pmb_data = cloneInitial().pmb_data;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      return cloneInitial();
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    if (firestoreDb && !isApplyingRemote) {
      saveAllToFirestore();
    }
  }

  function isFirebaseConfigured() {
    const cfg = window.FIREBASE_CONFIG;
    return Boolean(
      typeof firebase !== 'undefined' &&
      cfg &&
      cfg.projectId &&
      cfg.projectId !== 'YOUR_FIREBASE_PROJECT_ID' &&
      cfg.apiKey &&
      cfg.apiKey !== 'YOUR_FIREBASE_API_KEY'
    );
  }

  function saveAllToFirestore() {
    if (!firestoreDb) return;
    const batch = firestoreDb.batch();
    const col = firestoreDb.collection('admisi_db');
    COLLECTION_KEYS.forEach((key) => {
      batch.set(col.doc(key), {
        payload: db[key],
        updatedAt: new Date().toISOString()
      });
    });
    batch.commit().catch((err) => {
      console.warn('Firestore sync write warning:', err);
    });
  }

  async function hashPassword(plain) {
    const str = String(plain || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      return 'sha256:' + hex;
    }
    return 'plain:' + btoa(unescape(encodeURIComponent(str)));
  }

  async function verifyPassword(plain, user) {
    if (!user) return false;
    if (user.password_hash) {
      const h = await hashPassword(plain);
      return h === user.password_hash;
    }
    return user.password === String(plain || '');
  }

  async function migratePlainPasswords() {
    if (!Array.isArray(db.auth_users)) return;
    let changed = false;
    for (const u of db.auth_users) {
      if (u.password && !u.password_hash) {
        u.password_hash = await hashPassword(u.password);
        delete u.password;
        changed = true;
      } else if (u.password && u.password_hash) {
        delete u.password;
        changed = true;
      }
    }
    if (changed) save();
  }

  function initCloudSync(onRemoteUpdate) {
    migratePlainPasswords();
    if (!isFirebaseConfigured()) {
      cloudStatus = 'local';
      return;
    }
    try {
      cloudStatus = 'connecting';
      if (!firebase.apps.length) {
        firebase.initializeApp(window.FIREBASE_CONFIG);
      }

      const startFirestore = () => {
        firestoreDb = firebase.firestore();
        const col = firestoreDb.collection('admisi_db');
        col.get().then((snap) => {
          if (snap.empty) {
            saveAllToFirestore();
          }
        }).catch((err) => {
          console.warn('Firestore initial check warning:', err);
        });

        col.onSnapshot((snapshot) => {
          if (snapshot.empty) return;
          let changed = false;
          isApplyingRemote = true;
          snapshot.forEach((doc) => {
            const key = doc.id;
            const data = doc.data();
            if (COLLECTION_KEYS.includes(key) && data && data.payload !== undefined) {
              db[key] = data.payload;
              changed = true;
            }
          });
          isApplyingRemote = false;
          cloudStatus = 'connected';
          migratePlainPasswords();
          if (changed) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
            if (typeof onRemoteUpdate === 'function') onRemoteUpdate();
          }
        }, (err) => {
          console.warn('Firestore listener error:', err);
          cloudStatus = 'error';
          if (typeof onRemoteUpdate === 'function') onRemoteUpdate();
        });
      };

      if (typeof firebase.auth === 'function') {
        const auth = firebase.auth();
        if (auth.currentUser) {
          startFirestore();
        } else {
          auth.signInAnonymously()
            .then(() => startFirestore())
            .catch((err) => {
              console.warn('Firebase Anonymous Auth belum aktif / gagal, mencoba Firestore langsung:', err);
              startFirestore();
            });
        }
      } else {
        startFirestore();
      }
    } catch (e) {
      console.warn('Firebase init error:', e);
      cloudStatus = 'error';
    }
  }

  function getCloudStatus() {
    return cloudStatus;
  }

  function getDB() {
    return db;
  }

  function getSession() {
    return currentSession;
  }

  async function login(portal, username, password) {
    const u = String(username || '').trim().toLowerCase();
    const p = String(password || '');
    const users = db.auth_users || window.AdmisiData.AUTH_USERS || [];
    const candidate = users.find(
      (acc) => acc.portal === portal && acc.username.toLowerCase() === u
    );
    const valid = await verifyPassword(p, candidate);
    if (!candidate || !valid) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Username atau password tidak sesuai untuk portal ini.' };
    }
    if (candidate.password && !candidate.password_hash) {
      candidate.password_hash = await hashPassword(p);
      delete candidate.password;
      save();
    }
    currentSession = {
      id: candidate.id || '',
      username: candidate.username,
      name: candidate.name,
      role: candidate.role,
      portal: candidate.portal,
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, session: currentSession };
  }

  async function addAuthUser(payload) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat menambah akun.' };
    }
    const username = String(payload.username || '').trim();
    const password = String(payload.password || '').trim();
    const name = String(payload.name || '').trim();
    const role = payload.role === 'Super Admin' ? 'Super Admin' : 'Admin Biasa';
    const portal = role === 'Super Admin' ? 'superadmin' : 'admin';

    if (!username || !password || !name) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Nama, username, dan password wajib diisi.' };
    }
    if (!db.auth_users) db.auth_users = [];
    const exists = db.auth_users.some((u) => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: `Username "${username}" sudah terdaftar.` };
    }

    const password_hash = await hashPassword(password);
    const newUser = {
      id: 'usr-' + Date.now(),
      username,
      password_hash,
      name,
      role,
      portal
    };
    db.auth_users.push(newUser);
    pushNotification('Akun Baru Ditambahkan', `${newUser.name} (${newUser.role})`, 'users');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: newUser };
  }

  async function updateAuthUser(id, payload) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat mengubah data akun.' };
    }
    const users = db.auth_users || [];
    const target = users.find((u) => u.id === id);
    if (!target) return { ok: false, message: 'Akun tidak ditemukan.' };

    const newUsername = String(payload.username || target.username).trim();
    const newName = String(payload.name || target.name).trim();
    const newRole = payload.role === 'Super Admin' ? 'Super Admin' : 'Admin Biasa';
    const newPassword = String(payload.password || '').trim();

    if (!newUsername || !newName) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Nama dan username wajib diisi.' };
    }
    const duplicate = users.some(
      (u) => u.id !== id && u.username.toLowerCase() === newUsername.toLowerCase()
    );
    if (duplicate) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: `Username "${newUsername}" sudah digunakan akun lain.` };
    }

    if (target.role === 'Super Admin' && newRole !== 'Super Admin') {
      const superCount = users.filter((u) => u.role === 'Super Admin').length;
      if (superCount <= 1) {
        function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Minimal harus tersisa 1 akun Super Admin.' };
      }
    }

    target.name = newName;
    target.username = newUsername;
    target.role = newRole;
    target.portal = newRole === 'Super Admin' ? 'superadmin' : 'admin';
    if (newPassword) {
      target.password_hash = await hashPassword(newPassword);
      delete target.password;
    }

    if (currentSession && currentSession.id === target.id) {
      currentSession.name = target.name;
      currentSession.username = target.username;
      currentSession.role = target.role;
      currentSession.portal = target.portal;
      localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
    }

    pushNotification('Akun Diperbarui', `${target.name} (${target.role})`, 'users');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: target };
  }

  async function changeOwnPassword(oldPassword, newPassword) {
    if (!currentSession) return { ok: false, message: 'Sesi tidak ditemukan.' };
    const users = db.auth_users || [];
    const me = users.find((u) => u.username.toLowerCase() === currentSession.username.toLowerCase());
    if (!me) return { ok: false, message: 'Akun tidak ditemukan.' };
    const validOld = await verifyPassword(oldPassword, me);
    if (!validOld) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Password lama tidak sesuai.' };
    }
    if (String(newPassword || '').trim().length < 4) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Password baru minimal 4 karakter.' };
    }
    me.password_hash = await hashPassword(String(newPassword).trim());
    delete me.password;
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function deleteAuthUser(id) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat menghapus akun.' };
    }
    const users = db.auth_users || [];
    const target = users.find((u) => u.id === id);
    if (!target) return { ok: false, message: 'Akun tidak ditemukan.' };

    if (currentSession && currentSession.username.toLowerCase() === target.username.toLowerCase()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Tidak dapat menghapus akun yang sedang aktif login.' };
    }
    if (target.role === 'Super Admin') {
      const superCount = users.filter((u) => u.role === 'Super Admin').length;
      if (superCount <= 1) {
        function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Minimal harus tersisa 1 akun Super Admin.' };
      }
    }

    db.auth_users = users.filter((u) => u.id !== id);
    pushNotification('Akun Dihapus', `${target.name} (${target.username}) telah dihapus.`, 'pengaturan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function logout() {
    currentSession = null;
    localStorage.removeItem(SESSION_KEY);
  }

  function getRole() {
    return currentSession ? currentSession.role : 'Admin Biasa';
  }

  function getRoleConfig() {
    const role = getRole();
    return window.AdmisiData.ROLES[role] || window.AdmisiData.ROLES['Admin Biasa'];
  }

  function isSuperAdmin() {
    return getRole() === 'Super Admin';
  }

  function resetSimulation() {
    db = cloneInitial();
    save();
  }

  function logActivity(module, action, detail) {
    if (!Array.isArray(db.audit_logs)) db.audit_logs = [];
    const actor = currentSession ? currentSession.name : 'Sistem';
    const role = currentSession ? currentSession.role : '-';
    db.audit_logs.unshift({
      id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      actor,
      role,
      module,
      action,
      detail
    });
    if (db.audit_logs.length > 200) db.audit_logs.length = 200;
  }

  async function uploadAttachment(file, folder = 'umum') {
    if (!file) return { ok: true, nama: '', data: '' };
    if (isFirebaseConfigured() && typeof firebase.storage === 'function') {
      if (file.size > 10 * 1024 * 1024) {
        function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Ukuran berkas maksimal 10 MB untuk Firebase Storage.' };
      }
      try {
        const ref = firebase.storage().ref(`admisi_uploads/${folder}/${Date.now()}_${file.name}`);
        await ref.put(file);
        const url = await ref.getDownloadURL();
        function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, nama: file.name, data: url };
      } catch (err) {
        console.warn('Firebase Storage fallback ke DataURL:', err);
      }
    }
    return window.AdmisiUtils.readFileForAttachment(file, 400);
  }

  function pushNotification(title, desc, target) {
    db.notifications.unshift({
      id: 'notif-' + Date.now(),
      title,
      desc,
      time: 'Baru saja',
      read: false,
      target: target || 'dashboard'
    });
    if (db.notifications.length > 20) db.notifications.pop();
    logActivity(target || 'sistem', title, desc);
    save();
  }

  function markAllNotificationsRead() {
    db.notifications.forEach((n) => { n.read = true; });
    save();
  }

  // --- RKKL & Keuangan Helpers ---
  function getRkklMetrics(rkklId) {
    const rkkl = db.master_rkkl.find((r) => r.id === rkklId);
    if (!rkkl) return { paguAwal: 0, komitmenRab: 0, realisasiLpj: 0, terpakai: 0, sisaPagu: 0 };

    const approved = db.kegiatan_rab.filter(
      (k) => k.rkkl_id === rkklId && k.status_approval === 'Disetujui'
    );

    const komitmenRab = approved.reduce((sum, k) => sum + (Number(k.nominal_rab) || 0), 0);
    const realisasiLpj = approved.reduce((sum, k) => sum + (Number(k.nominal_realisasi) || 0), 0);
    // Aturan Bisnis Validasi Pagu:
    // Sisa Pagu = pagu_awal - SUM(kegiatan disetujui: nominal_realisasi > 0 ? nominal_realisasi : nominal_rab)
    const terpakai = approved.reduce((sum, k) => {
      const val = Number(k.nominal_realisasi) > 0 ? Number(k.nominal_realisasi) : Number(k.nominal_rab);
      return sum + (val || 0);
    }, 0);

    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return {
      paguAwal: Number(rkkl.pagu_awal) || 0,
      komitmenRab,
      realisasiLpj,
      terpakai,
      sisaPagu: (Number(rkkl.pagu_awal) || 0) - terpakai
    };
  }

  function getTotalKeuanganSummary() {
    let totalPagu = 0;
    let totalKomitmen = 0;
    let totalRealisasi = 0;
    let totalSisa = 0;

    db.master_rkkl.forEach((r) => {
      const m = getRkklMetrics(r.id);
      totalPagu += m.paguAwal;
      totalKomitmen += m.komitmenRab;
      totalRealisasi += m.realisasiLpj;
      totalSisa += m.sisaPagu;
    });

    const serapanPct = totalPagu > 0 ? Math.round((totalRealisasi / totalPagu) * 100) : 0;
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { totalPagu, totalKomitmen, totalRealisasi, totalSisa, serapanPct };
  }

  function addMasterRkkl(payload) {
    const newItem = {
      id: 'rkkl-' + Date.now(),
      kode_akun: payload.kode_akun.trim(),
      nama_akun: payload.nama_akun.trim(),
      program_output: payload.program_output.trim(),
      sumber_dana: (payload.sumber_dana || 'BLU').trim(),
      pagu_awal: Number(payload.pagu_awal) || 0,
      tahun_anggaran: Number(payload.tahun_anggaran) || 2027,
      detail_komponen: []
    };
    db.master_rkkl.push(newItem);
    pushNotification('Akun RKKL Ditambahkan', `${newItem.kode_akun} - ${newItem.nama_akun}`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: newItem };
  }

  function updateMasterRkkl(id, payload) {
    const rkkl = db.master_rkkl.find((r) => r.id === id);
    if (!rkkl) return { ok: false, message: 'Akun RKKL tidak ditemukan.' };
    rkkl.kode_akun = payload.kode_akun.trim();
    rkkl.nama_akun = payload.nama_akun.trim();
    rkkl.program_output = payload.program_output.trim();
    rkkl.sumber_dana = (payload.sumber_dana || 'BLU').trim();
    rkkl.pagu_awal = Number(payload.pagu_awal) || 0;
    rkkl.tahun_anggaran = Number(payload.tahun_anggaran) || 2027;
    pushNotification('Akun RKKL Diperbarui', `${rkkl.kode_akun} - ${rkkl.nama_akun}`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: rkkl };
  }

  function saveRkklComponents(id, components, syncPagu = true) {
    const rkkl = db.master_rkkl.find((r) => r.id === id);
    if (!rkkl) return { ok: false, message: 'Akun RKKL tidak ditemukan.' };
    rkkl.detail_komponen = components.map((c) => ({
      item: String(c.item || '').trim(),
      volume: String(c.volume || '').trim(),
      harga_satuan: Number(c.harga_satuan) || 0,
      jumlah: Number(c.jumlah) || 0
    })).filter((c) => c.item.length > 0);

    if (syncPagu) {
      rkkl.pagu_awal = rkkl.detail_komponen.reduce((sum, c) => sum + (Number(c.jumlah) || 0), 0);
    }
    pushNotification('Komponen RKKL Diperbarui', `${rkkl.kode_akun} (${rkkl.detail_komponen.length} komponen)`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: rkkl };
  }

  function deleteMasterRkkl(id) {
    const used = db.kegiatan_rab.some((k) => k.rkkl_id === id);
    if (used) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Akun tidak dapat dihapus karena sudah digunakan pada pengajuan RAB.' };
    }
    db.master_rkkl = db.master_rkkl.filter((r) => r.id !== id);
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function addKegiatanRAB(payload) {
    const nominal = Number(payload.nominal_rab) || 0;
    const metrics = getRkklMetrics(payload.rkkl_id);

    if (nominal <= 0) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Nominal RAB harus lebih besar dari Rp 0.' };
    }

    if (nominal > metrics.sisaPagu) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return {
        ok: false,
        message: `Pengajuan ditolak otomatis! Nominal RAB (${window.AdmisiUtils.formatRupiah(nominal)}) melebihi Sisa Pagu (${window.AdmisiUtils.formatRupiah(metrics.sisaPagu)}).`
      };
    }

    const dStr = payload.tanggal_pelaksanaan || '2027-01-01';
    const year = dStr.slice(0, 4) || '2027';
    const month = dStr.slice(5, 7) || '01';
    const seq = String(db.kegiatan_rab.length + 1).padStart(4, '0');

    const newKeg = {
      id: 'keg-' + Date.now(),
      nomor_pengajuan: `SPI/${year}/${month}/${seq}`,
      rkkl_id: payload.rkkl_id,
      nama_kegiatan: payload.nama_kegiatan.trim(),
      tanggal_pelaksanaan: dStr,
      pic: payload.pic.trim(),
      rincian_rab: payload.rincian_rab.trim(),
      nominal_rab: nominal,
      status_approval: 'Menunggu Persetujuan',
      fase: 'Pra-Kegiatan',
      nominal_realisasi: 0,
      nomor_kuitansi_lpj: '',
      berkas_pengajuan_nama: payload.berkas_pengajuan_nama || '',
      berkas_pengajuan_data: payload.berkas_pengajuan_data || '',
      berkas_lpj_nama: '',
      berkas_lpj_data: ''
    };

    db.kegiatan_rab.unshift(newKeg);
    pushNotification('Pengajuan RAB Baru', `${newKeg.nama_kegiatan} (${window.AdmisiUtils.formatRupiah(nominal)})`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: newKeg };
  }

  function updateKegiatanStatus(id, status) {
    const keg = db.kegiatan_rab.find((k) => k.id === id);
    if (!keg) return { ok: false, message: 'Kegiatan tidak ditemukan.' };

    if (status === 'Disetujui') {
      const metrics = getRkklMetrics(keg.rkkl_id);
      if (keg.nominal_rab > metrics.sisaPagu) {
        function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return {
          ok: false,
          message: `Gagal menyetujui: Sisa Pagu (${window.AdmisiUtils.formatRupiah(metrics.sisaPagu)}) tidak mencukupi untuk RAB ini.`
        };
      }
    }

    keg.status_approval = status;
    keg.fase = status === 'Disetujui' ? 'Pelaksanaan' : status === 'Revisi / Ditolak' ? 'Dibatalkan' : 'Pra-Kegiatan';
    pushNotification(`RAB ${status}`, `${keg.nama_kegiatan} telah diubah statusnya menjadi ${status}.`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function recordLPJ(id, nominalRealisasi, nomorKuitansi, berkasNama = '', berkasData = '') {
    const keg = db.kegiatan_rab.find((k) => k.id === id);
    if (!keg) return { ok: false, message: 'Kegiatan tidak ditemukan.' };
    if (keg.status_approval !== 'Disetujui') {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya kegiatan berstatus Disetujui yang dapat dicatat LPJ-nya.' };
    }
    keg.nominal_realisasi = Number(nominalRealisasi) || 0;
    keg.nomor_kuitansi_lpj = nomorKuitansi.trim();
    keg.fase = 'Pencairan / LPJ';
    if (berkasNama) {
      keg.berkas_lpj_nama = berkasNama;
      keg.berkas_lpj_data = berkasData || '';
    }
    pushNotification('Realisasi LPJ Dicatat', `${keg.nama_kegiatan} (${keg.nomor_kuitansi_lpj})`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function updateKegiatanRAB(id, payload) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat mengedit kegiatan & RAB.' };
    }
    const keg = db.kegiatan_rab.find((k) => k.id === id);
    if (!keg) return { ok: false, message: 'Kegiatan tidak ditemukan.' };

    const nominal = Number(payload.nominal_rab) || 0;
    if (nominal <= 0) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Nominal RAB harus lebih besar dari Rp 0.' };
    }

    const oldContrib = (keg.status_approval === 'Disetujui' && keg.rkkl_id === payload.rkkl_id)
      ? (Number(keg.nominal_realisasi) > 0 ? Number(keg.nominal_realisasi) : Number(keg.nominal_rab))
      : 0;
    const metrics = getRkklMetrics(payload.rkkl_id);
    const availablePagu = metrics.sisaPagu + oldContrib;

    if (nominal > availablePagu) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return {
        ok: false,
        message: `Gagal menyimpan! Nominal RAB (${window.AdmisiUtils.formatRupiah(nominal)}) melebihi Sisa Pagu (${window.AdmisiUtils.formatRupiah(availablePagu)}).`
      };
    }

    keg.nomor_pengajuan = (payload.nomor_pengajuan || keg.nomor_pengajuan).trim();
    keg.rkkl_id = payload.rkkl_id;
    keg.nama_kegiatan = (payload.nama_kegiatan || '').trim();
    keg.tanggal_pelaksanaan = payload.tanggal_pelaksanaan || keg.tanggal_pelaksanaan;
    keg.pic = (payload.pic || '').trim();
    keg.rincian_rab = (payload.rincian_rab || '').trim();
    keg.nominal_rab = nominal;
    if (payload.status_approval) keg.status_approval = payload.status_approval;
    if (payload.fase) keg.fase = payload.fase;
    if (payload.berkas_pengajuan_nama) {
      keg.berkas_pengajuan_nama = payload.berkas_pengajuan_nama;
      keg.berkas_pengajuan_data = payload.berkas_pengajuan_data || '';
    }

    pushNotification('Kegiatan Diperbarui', `${keg.nomor_pengajuan} - ${keg.nama_kegiatan}`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: keg };
  }

  function deleteKegiatanRAB(id) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat menghapus kegiatan.' };
    }
    const target = db.kegiatan_rab.find((k) => k.id === id);
    if (!target) return { ok: false, message: 'Kegiatan tidak ditemukan.' };
    db.kegiatan_rab = db.kegiatan_rab.filter((k) => k.id !== id);
    pushNotification('Kegiatan Dihapus', `${target.nomor_pengajuan || target.id} - ${target.nama_kegiatan}`, 'keuangan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  // --- Persuratan ---
  function getNextAgendaNumber() {
    const count = db.surat_masuk.length + 1;
    return `AGD-2026-${String(count).padStart(3, '0')}`;
  }

  function getNextSuratKeluarNumber(tanggalSurat) {
    let maxSeq = 115;
    db.surat_keluar.forEach((s) => {
      const m = String(s.nomor_surat || '').match(/^B-(\d+)/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxSeq) maxSeq = n;
      }
    });
    const nextSeq = String(maxSeq + 1).padStart(4, '0');
    const dStr = tanggalSurat || '2026-12-14';
    const year = dStr.slice(0, 4) || '2026';
    const month = dStr.slice(5, 7) || '12';
    return `B-${nextSeq}/Un.30/L.II.6/PP.006/${month}/${year}`;
  }

  function addSuratMasuk(payload) {
    const item = {
      id: 'sm-' + Date.now(),
      no_agenda: getNextAgendaNumber(),
      no_surat_asal: payload.no_surat_asal.trim(),
      tanggal_terima: payload.tanggal_terima,
      pengirim: payload.pengirim.trim(),
      kategori: payload.kategori,
      perihal: payload.perihal.trim(),
      disposisi_pic: payload.disposisi_pic || '-',
      disposisi_status: 'Belum Disposisi',
      disposisi_catatan: '',
      berkas_nama: payload.berkas_nama || '',
      berkas_data: payload.berkas_data || ''
    };
    db.surat_masuk.unshift(item);
    pushNotification('Surat Masuk Baru', `${item.no_agenda} dari ${item.pengirim}`, 'persuratan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: item };
  }

  function updateSuratMasuk(id, payload) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat mengedit surat masuk.' };
    }
    const sm = db.surat_masuk.find((s) => s.id === id);
    if (!sm) return { ok: false, message: 'Surat masuk tidak ditemukan.' };
    sm.no_surat_asal = (payload.no_surat_asal || sm.no_surat_asal).trim();
    sm.tanggal_terima = payload.tanggal_terima || sm.tanggal_terima;
    sm.pengirim = (payload.pengirim || '').trim();
    sm.kategori = payload.kategori || sm.kategori;
    sm.perihal = (payload.perihal || '').trim();
    if (payload.berkas_nama) {
      sm.berkas_nama = payload.berkas_nama;
      sm.berkas_data = payload.berkas_data || '';
    }
    pushNotification('Surat Masuk Diperbarui', `${sm.no_agenda} dari ${sm.pengirim}`, 'persuratan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: sm };
  }

  function deleteSuratMasuk(id) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat menghapus surat masuk.' };
    }
    const target = db.surat_masuk.find((s) => s.id === id);
    if (!target) return { ok: false, message: 'Surat masuk tidak ditemukan.' };
    db.surat_masuk = db.surat_masuk.filter((s) => s.id !== id);
    pushNotification('Surat Masuk Dihapus', `${target.no_agenda} - ${target.pengirim}`, 'persuratan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function updateDisposisi(id, pic, status, catatan) {
    const sm = db.surat_masuk.find((s) => s.id === id);
    if (!sm) return { ok: false };
    sm.disposisi_pic = pic;
    sm.disposisi_status = status;
    sm.disposisi_catatan = catatan.trim();
    pushNotification('Disposisi Diperbarui', `${sm.no_agenda} -> ${status} (${pic})`, 'persuratan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function addSuratKeluar(payload) {
    const manualNo = (payload.nomor_surat || '').trim();
    const item = {
      id: 'sk-' + Date.now(),
      nomor_surat: manualNo || getNextSuratKeluarNumber(payload.tanggal_surat),
      tanggal_surat: payload.tanggal_surat,
      tujuan: payload.tujuan.trim(),
      perihal: payload.perihal.trim(),
      penandatangan: payload.penandatangan.trim(),
      kegiatan_id: payload.kegiatan_id || '',
      status_kirim: payload.status_kirim || 'Menunggu Kirim',
      berkas_nama: payload.berkas_nama || '',
      berkas_data: payload.berkas_data || ''
    };
    db.surat_keluar.unshift(item);
    pushNotification('Surat Keluar Dibuat', `${item.nomor_surat} tujuan ${item.tujuan}`, 'persuratan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: item };
  }

  function updateSuratKeluar(id, payload) {
    const sk = db.surat_keluar.find((s) => s.id === id);
    if (!sk) return { ok: false, message: 'Surat keluar tidak ditemukan.' };
    sk.nomor_surat = (payload.nomor_surat || sk.nomor_surat).trim();
    sk.tanggal_surat = payload.tanggal_surat || sk.tanggal_surat;
    sk.tujuan = (payload.tujuan || '').trim();
    sk.perihal = (payload.perihal || '').trim();
    sk.penandatangan = (payload.penandatangan || '').trim();
    sk.kegiatan_id = payload.kegiatan_id || '';
    sk.status_kirim = payload.status_kirim || sk.status_kirim;
    if (payload.berkas_nama) {
      sk.berkas_nama = payload.berkas_nama;
      sk.berkas_data = payload.berkas_data || '';
    }
    pushNotification('Surat Keluar Diperbarui', `${sk.nomor_surat} tujuan ${sk.tujuan}`, 'persuratan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: sk };
  }

  function deleteSuratKeluar(id) {
    db.surat_keluar = db.surat_keluar.filter((s) => s.id !== id);
    save();
  }

  function toggleStatusSuratKeluar(id) {
    const sk = db.surat_keluar.find((s) => s.id === id);
    if (!sk) return;
    sk.status_kirim = sk.status_kirim === 'Terkirim' ? 'Menunggu Kirim' : 'Terkirim';
    save();
  }

  // --- Promosi ---
  function addLinkPromosi(payload) {
    const item = {
      id: 'prm-' + Date.now(),
      judul: payload.judul.trim(),
      kategori: payload.kategori || 'Promosi',
      url: payload.url.trim(),
      platform: payload.platform,
      tanggal_upload: payload.tanggal_upload,
      pic: payload.pic.trim(),
      views_reach: Number(payload.views_reach) || 0,
      kegiatan_id: payload.kegiatan_id || ''
    };
    db.rekap_link_promosi.unshift(item);
    pushNotification('Link Promosi Diarsipkan', `${item.platform}: ${item.judul}`, 'promosi');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: item };
  }

  function deleteLinkPromosi(id) {
    db.rekap_link_promosi = db.rekap_link_promosi.filter((p) => p.id !== id);
    save();
  }

  // --- Pengunjung ---
  function addPengunjung(payload) {
    const item = {
      id: 'vis-' + Date.now(),
      tanggal_kunjungan: payload.tanggal_kunjungan,
      nama_lengkap: payload.nama_lengkap.trim(),
      nomor_wa: payload.nomor_wa.trim(),
      kategori: payload.kategori,
      asal_sekolah: payload.asal_sekolah.trim(),
      kota: payload.kota.trim(),
      keperluan: payload.keperluan,
      sumber_informasi: payload.sumber_informasi,
      petugas_pic: payload.petugas_pic.trim(),
      status_prospek: payload.status_prospek,
      catatan_konsultasi: payload.catatan_konsultasi.trim()
    };
    db.pengunjung_admisi.unshift(item);
    pushNotification('Pengunjung Check-in', `${item.nama_lengkap} (${item.asal_sekolah})`, 'pengunjung');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: item };
  }

  function updateStatusProspek(id, status) {
    const vis = db.pengunjung_admisi.find((v) => v.id === id);
    if (!vis) return;
    vis.status_prospek = status;
    logActivity('pengunjung', 'Status Prospek Diubah', `${vis.nama_lengkap} -> ${status}`);
    save();
  }

  function updatePengunjung(id, payload) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat mengedit data pengunjung.' };
    }
    const vis = db.pengunjung_admisi.find((v) => v.id === id);
    if (!vis) return { ok: false, message: 'Data pengunjung tidak ditemukan.' };
    vis.tanggal_kunjungan = payload.tanggal_kunjungan || vis.tanggal_kunjungan;
    vis.nama_lengkap = (payload.nama_lengkap || '').trim();
    vis.nomor_wa = (payload.nomor_wa || '').trim();
    vis.kategori = payload.kategori || vis.kategori;
    vis.asal_sekolah = (payload.asal_sekolah || '').trim();
    vis.kota = (payload.kota || '').trim();
    vis.keperluan = payload.keperluan || vis.keperluan;
    vis.sumber_informasi = payload.sumber_informasi || vis.sumber_informasi;
    vis.petugas_pic = (payload.petugas_pic || '').trim();
    vis.status_prospek = payload.status_prospek || vis.status_prospek;
    vis.catatan_konsultasi = (payload.catatan_konsultasi || '').trim();
    pushNotification('Data Pengunjung Diperbarui', `${vis.nama_lengkap} (${vis.asal_sekolah})`, 'pengunjung');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: vis };
  }

  function deletePengunjung(id) {
    if (!isSuperAdmin()) {
      function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data pengunjung.' };
    }
    const target = db.pengunjung_admisi.find((v) => v.id === id);
    if (!target) return { ok: false, message: 'Data pengunjung tidak ditemukan.' };
    db.pengunjung_admisi = db.pengunjung_admisi.filter((v) => v.id !== id);
    pushNotification('Data Pengunjung Dihapus', `${target.nama_lengkap} (${target.asal_sekolah})`, 'pengunjung');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true };
  }

  function addJadwalSosialisasi(payload) {
    const item = {
      id: 'sch-' + Date.now(),
      judul: payload.judul.trim(),
      jenis: payload.jenis || 'Sosialisasi Sekolah',
      tanggal: payload.tanggal,
      waktu: (payload.waktu || '09:00 - 12:00 WIB').trim(),
      lokasi: payload.lokasi.trim(),
      pic: payload.pic.trim(),
      sumber: payload.surat_masuk_id ? 'Surat Masuk' : 'Input Manual',
      surat_masuk_id: payload.surat_masuk_id || '',
      kegiatan_id: payload.kegiatan_id || '',
      status: payload.status || 'Mendatang',
      catatan: (payload.catatan || '').trim()
    };
    db.jadwal_sosialisasi.unshift(item);
    pushNotification('Jadwal Sosialisasi Ditambahkan', `${item.judul} (${item.tanggal})`, 'promosi');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: item };
  }

  function updateStatusJadwalSosialisasi(id, status) {
    const item = db.jadwal_sosialisasi.find((s) => s.id === id);
    if (!item) return;
    item.status = status;
    pushNotification('Status Jadwal Diperbarui', `${item.judul} -> ${status}`, 'promosi');
    save();
  }

  function deleteJadwalSosialisasi(id) {
    db.jadwal_sosialisasi = db.jadwal_sosialisasi.filter((s) => s.id !== id);
    save();
  }

  function updateUnitSettings(payload) {
    db.unit_settings = {
      nama_unit: (payload.nama_unit || 'Pusat Admisi dan Promosi').trim(),
      kode_unit: (payload.kode_unit || 'PUSAT - P.AP').trim(),
      instansi: (payload.instansi || 'UIN Siber Syekh Nurjati Cirebon').trim(),
      pimpinan_unit: (payload.pimpinan_unit || 'Basiran').trim(),
      ppk: Array.isArray(payload.ppk) ? payload.ppk : db.unit_settings.ppk,
      spi: Array.isArray(payload.spi) ? payload.spi : db.unit_settings.spi,
      operator: Array.isArray(payload.operator) ? payload.operator : db.unit_settings.operator,
      penanggung_jawab: Array.isArray(payload.penanggung_jawab) ? payload.penanggung_jawab : db.unit_settings.penanggung_jawab
    };
    pushNotification('Pengaturan Unit Disimpan', `Profil & personel ${db.unit_settings.nama_unit} diperbarui.`, 'pengaturan');
    save();
    function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return { ok: true, data: db.unit_settings };
  }

  function normalizeJalur(j) {
    const k_awal = Number(j?.k_awal) || 0;
    const k_baru = Number(j?.k_baru) || 0;
    const k_akhir = Number(j?.k_akhir) || 0;
    const pil_1 = Number(j?.pil_1) || 0;
    const pil_2 = Number(j?.pil_2) || 0;
    const pil_3 = Number(j?.pil_3) || 0;
    const j_daftar = Number(j?.j_daftar) || (pil_1 + pil_2 + pil_3);
    const lulus = Number(j?.lulus) || 0;
    const afirm = Number(j?.afirm) || 0;
    const j_lulus = Number(j?.j_lulus) || (lulus + afirm);
    const regist = Number(j?.regist) || 0;
    const bayar = Number(j?.bayar) || 0;
    return { k_awal, k_baru, k_akhir, pil_1, pil_2, pil_3, j_daftar, lulus, afirm, j_lulus, regist, bayar };
  }

  function upsertPmbRow(payload) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const tahun = Number(payload.tahun) || 2026;
    const idProdi = String(payload.id_prodi || '').trim();
    const namaProdi = String(payload.nama_prodi || '').trim();
    if (!idProdi || !namaProdi) {
      return { ok: false, message: 'ID Prodi dan Nama Prodi wajib diisi.' };
    }

    const existing = db.pmb_data.find((r) =>
      (payload.id && r.id === payload.id) || (r.tahun === tahun && r.id_prodi === idProdi)
    );

    const record = {
      id: existing ? existing.id : `pmb-${tahun}-${idProdi}-${Date.now()}`,
      tahun,
      no_urut: Number(payload.no_urut) || (db.pmb_data.filter((r) => r.tahun === tahun).length + 1),
      id_prodi: idProdi,
      nama_prodi: namaProdi,
      kuota_pmb: Number(payload.kuota_pmb) || 0,
      span: normalizeJalur(payload.span),
      um: normalizeJalur(payload.um),
      mandiri: normalizeJalur(payload.mandiri)
    };

    if (existing) {
      Object.assign(existing, record);
      pushNotification('Data PMB Diperbarui', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    } else {
      db.pmb_data.push(record);
      pushNotification('Data PMB Ditambahkan', `PMB ${tahun}: ${namaProdi}`, 'pmb');
    }
    save();
    return { ok: true, data: record };
  }

  function deletePmbRow(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus data PMB.' };
    }
    const target = (db.pmb_data || []).find((r) => r.id === id);
    if (!target) return { ok: false, message: 'Data Prodi PMB tidak ditemukan.' };
    db.pmb_data = db.pmb_data.filter((r) => r.id !== id);
    pushNotification('Data PMB Dihapus', `PMB ${target.tahun}: ${target.nama_prodi}`, 'pmb');
    save();
    return { ok: true };
  }

  function importPmbBatch(tahun, rows) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const yr = Number(tahun) || 2026;
    let count = 0;
    rows.forEach((r) => {
      const idProdi = String(r.id_prodi || '').trim();
      const namaProdi = String(r.nama_prodi || '').trim();
      if (!idProdi || !namaProdi) return;
      const existing = db.pmb_data.find((x) => x.tahun === yr && x.id_prodi === idProdi);
      const record = {
        id: existing ? existing.id : `pmb-${yr}-${idProdi}`,
        tahun: yr,
        no_urut: Number(r.no_urut) || (count + 1),
        id_prodi: idProdi,
        nama_prodi: namaProdi,
        kuota_pmb: Number(r.kuota_pmb) || 0,
        span: normalizeJalur(r.span),
        um: normalizeJalur(r.um),
        mandiri: normalizeJalur(r.mandiri)
      };
      if (existing) Object.assign(existing, record);
      else db.pmb_data.push(record);
      count++;
    });
    pushNotification('Impor Excel PMB Berhasil', `${count} Prodi PMB ${yr} berhasil dimuat.`, 'pmb');
    save();
    return { ok: true, count };
  }

  function copyPmbProdiToYear(fromYear, toYear) {
    if (!Array.isArray(db.pmb_data)) db.pmb_data = [];
    const src = db.pmb_data.filter((r) => r.tahun === Number(fromYear));
    const emptyJalur = { k_awal: 0, k_baru: 0, k_akhir: 0, pil_1: 0, pil_2: 0, pil_3: 0, j_daftar: 0, lulus: 0, afirm: 0, j_lulus: 0, regist: 0, bayar: 0 };
    let added = 0;
    src.forEach((r) => {
      const exists = db.pmb_data.some((x) => x.tahun === Number(toYear) && x.id_prodi === r.id_prodi);
      if (!exists) {
        db.pmb_data.push({
          id: `pmb-${toYear}-${r.id_prodi}`,
          tahun: Number(toYear),
          no_urut: r.no_urut,
          id_prodi: r.id_prodi,
          nama_prodi: r.nama_prodi,
          kuota_pmb: r.kuota_pmb,
          span: { ...emptyJalur, k_awal: r.span?.k_awal || 0 },
          um: { ...emptyJalur, k_awal: r.um?.k_awal || 0 },
          mandiri: { ...emptyJalur, k_awal: r.mandiri?.k_awal || 0 }
        });
        added++;
      }
    });
    pushNotification(`Master Prodi PMB ${toYear} Disiapkan`, `${added} Prodi disalin dari PMB ${fromYear}.`, 'pmb');
    save();
    return { ok: true, added };
  }

  return {
    getDB,
    initCloudSync,
    getCloudStatus,
    uploadAttachment,
    logActivity,
    getSession,
    login,
    logout,
    addAuthUser,
    updateAuthUser,
    changeOwnPassword,
    deleteAuthUser,
    getRole,
    getRoleConfig,
    isSuperAdmin,
    resetSimulation,
    markAllNotificationsRead,
    getRkklMetrics,
    getTotalKeuanganSummary,
    addMasterRkkl,
    updateMasterRkkl,
    saveRkklComponents,
    deleteMasterRkkl,
    addKegiatanRAB,
    updateKegiatanRAB,
    updateKegiatanStatus,
    recordLPJ,
    deleteKegiatanRAB,
    getNextAgendaNumber,
    getNextSuratKeluarNumber,
    addSuratMasuk,
    updateSuratMasuk,
    deleteSuratMasuk,
    updateDisposisi,
    addSuratKeluar,
    updateSuratKeluar,
    deleteSuratKeluar,
    toggleStatusSuratKeluar,
    addLinkPromosi,
    deleteLinkPromosi,
    addPengunjung,
    updatePengunjung,
    deletePengunjung,
    updateStatusProspek,
    addJadwalSosialisasi,
    updateStatusJadwalSosialisasi,
    deleteJadwalSosialisasi,
    updateUnitSettings,
    upsertPmbRow,
    deletePmbRow,
    importPmbBatch,
    copyPmbProdiToYear
  };
})();
