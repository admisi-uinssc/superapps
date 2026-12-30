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
    'sosmed_accounts',
    'sosmed_posts',
    'duta_kampus',
    'duta_absensi',
    'duta_laporan',
    'survey_kepuasan',
    'sekolah_mitra',
    'media_kit',
    'inventaris_promosi',
    'kalender_konten',
    'kunjungan_sekolah',
    'arsip_sk_st',
    'arsip_proposal',
    'berita_draft',
    'notifications'
  ];

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.loginAt) {
        const ageMs = Date.now() - new Date(parsed.loginAt).getTime();
        if (ageMs > 12 * 60 * 60 * 1000) {
          localStorage.removeItem(SESSION_KEY);
          return null;
        }
      }
      return parsed;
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
      if (!parsed.pmb_data) {
        parsed.pmb_data = cloneInitial().pmb_data;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.sosmed_accounts) {
        parsed.sosmed_accounts = cloneInitial().sosmed_accounts;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.sosmed_posts) {
        parsed.sosmed_posts = [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.duta_kampus) {
        parsed.duta_kampus = cloneInitial().duta_kampus;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.duta_absensi) {
        parsed.duta_absensi = [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.duta_laporan) {
        parsed.duta_laporan = [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.survey_kepuasan) {
        parsed.survey_kepuasan = [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      ['sekolah_mitra', 'media_kit', 'inventaris_promosi', 'kalender_konten', 'kunjungan_sekolah', 'berita_draft'].forEach((k) => {
        if (!Array.isArray(parsed[k])) {
          parsed[k] = cloneInitial()[k] || [];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
      });
      if (Array.isArray(parsed.sekolah_mitra)) {
        const seed = cloneInitial().sekolah_mitra || [];
        const seedById = Object.fromEntries(seed.map((s) => [s.id, s]));
        let sekChanged = false;
        parsed.sekolah_mitra.forEach((s) => {
          if (!s.instagram && seedById[s.id]?.instagram) {
            s.instagram = seedById[s.id].instagram;
            sekChanged = true;
          }
        });
        if (parsed.sekolah_mitra.length < 100) {
          const existingIds = new Set(parsed.sekolah_mitra.map((s) => s.id));
          seed.forEach((s) => {
            if (!existingIds.has(s.id)) {
              parsed.sekolah_mitra.push(s);
              sekChanged = true;
            }
          });
        }
        if (sekChanged) localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.auth_users) {
        parsed.auth_users = cloneInitial().auth_users;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (!parsed.audit_logs) {
        parsed.audit_logs = cloneInitial().audit_logs;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      return cloneInitial();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      console.warn('localStorage penuh, menyimpan versi ringkas tanpa lampiran besar:', err);
      try {
        const compact = {};
        Object.keys(db).forEach((k) => {
          const v = db[k];
          if (Array.isArray(v)) {
            compact[k] = v.map((item) => {
              if (!item || typeof item !== 'object') return item;
              const copy = { ...item };
              if (typeof copy.berkas_data === 'string' && copy.berkas_data.startsWith('data:') && copy.berkas_data.length > 150000) copy.berkas_data = '';
              if (typeof copy.berkas_lpj_data === 'string' && copy.berkas_lpj_data.startsWith('data:') && copy.berkas_lpj_data.length > 150000) copy.berkas_lpj_data = '';
              return copy;
            });
          } else {
            compact[k] = v;
          }
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      } catch (_) {}
    }
    if (firestoreDb && !isApplyingRemote) {
      if (window._admisiFirestoreSaveTimer) clearTimeout(window._admisiFirestoreSaveTimer);
      window._admisiFirestoreSaveTimer = setTimeout(() => {
        saveAllToFirestore();
      }, 400);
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

  function shrinkCollectionForFirestore(arr, maxBytes = 820000) {
    if (!Array.isArray(arr)) return arr;
    try {
      if (JSON.stringify(arr).length <= maxBytes) return arr;
      const bigFields = ['proposal_data', 'berkas_data', 'file_data', 'berkas_lpj_data', 'ttd_image_data', 'avatar_data'];
      let copy = arr.map((item) => (item && typeof item === 'object' ? { ...item } : item));
      for (const threshold of [300000, 100000, 0]) {
        for (let i = copy.length - 1; i >= 0; i--) {
          const it = copy[i];
          if (!it || typeof it !== 'object') continue;
          for (const f of bigFields) {
            if (typeof it[f] === 'string' && it[f].startsWith('data:') && it[f].length > threshold) {
              it[f] = '';
            }
          }
          if (JSON.stringify(copy).length <= maxBytes) return copy;
        }
      }
      return copy;
    } catch (_) {
      return arr;
    }
  }

  function saveAllToFirestore() {
    if (!firestoreDb) return;
    const col = firestoreDb.collection('admisi_db');
    const now = new Date().toISOString();
    COLLECTION_KEYS.forEach((key) => {
      const payload = shrinkCollectionForFirestore(db[key], 820000);
      col.doc(key).set({ payload, updatedAt: now }).catch((err) => {
        console.warn(`Firestore sync write warning (${key}):`, err);
      });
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
              if (key === 'sekolah_mitra') {
                const base = Array.isArray(data.payload) ? [...data.payload] : [];
                const seed = cloneInitial().sekolah_mitra || [];
                const seedById = Object.fromEntries(seed.map((s) => [s.id, s]));
                let needsSync = false;
                base.forEach((s) => {
                  if (!s.instagram && seedById[s.id]?.instagram) {
                    s.instagram = seedById[s.id].instagram;
                    needsSync = true;
                  }
                });
                const existingIds = new Set(base.map((s) => s.id));
                const existingNames = new Set(base.map((s) => String(s.nama_sekolah || '').trim().toLowerCase()));
                seed.forEach((s) => {
                  const nm = String(s.nama_sekolah || '').trim().toLowerCase();
                  if (!existingIds.has(s.id) && !existingNames.has(nm)) {
                    base.push(s);
                    needsSync = true;
                  }
                });
                db.sekolah_mitra = base;
                if (needsSync) {
                  col.doc('sekolah_mitra').set({
                    payload: db.sekolah_mitra,
                    updatedAt: new Date().toISOString()
                  }).catch(() => {});
                }
              } else if (key === 'pmb_data') {
                const base = Array.isArray(data.payload) ? [...data.payload] : [];
                const initPmb = cloneInitial().pmb_data || [];
                const seed2024 = initPmb.filter((r) => Number(r.tahun) === 2024);
                const seed2025 = initPmb.filter((r) => Number(r.tahun) === 2025);
                const has2024 = base.some((r) => Number(r.tahun) === 2024);
                const has2025 = base.some((r) => Number(r.tahun) === 2025);
                let nextBase = base;
                if (!has2025 && seed2025.length > 0) nextBase = [...seed2025, ...nextBase];
                if (!has2024 && seed2024.length > 0) nextBase = [...seed2024, ...nextBase];
                if (!has2024 || !has2025) {
                  db.pmb_data = nextBase;
                  col.doc('pmb_data').set({
                    payload: db.pmb_data,
                    updatedAt: new Date().toISOString()
                  }).catch(() => {});
                } else {
                  db.pmb_data = base;
                }
              } else {
                db[key] = data.payload;
              }
              changed = true;
            }
          });
          isApplyingRemote = false;
          cloudStatus = 'connected';
          migratePlainPasswords();
          if (changed) {
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
            } catch (_) {}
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

  const LOGIN_GUARD_KEY = 'admisi_login_guard_v1';

  function getLoginGuard() {
    try {
      return JSON.parse(localStorage.getItem(LOGIN_GUARD_KEY) || '{"fails":0,"lockedUntil":0}');
    } catch (_) {
      return { fails: 0, lockedUntil: 0 };
    }
  }

  function clearLoginGuard() {
    try { localStorage.removeItem(LOGIN_GUARD_KEY); } catch (_) {}
  }

  function recordFailedLogin() {
    const g = getLoginGuard();
    const fails = (Number(g.fails) || 0) + 1;
    const lockedUntil = fails >= 5 ? Date.now() + 180000 : 0;
    try {
      localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify({ fails: fails >= 5 ? 0 : fails, lockedUntil }));
    } catch (_) {}
    return lockedUntil;
  }

  async function login(portal, username, password) {
    const guard = getLoginGuard();
    if (guard.lockedUntil && Date.now() < guard.lockedUntil) {
      const sisa = Math.ceil((guard.lockedUntil - Date.now()) / 1000);
      return { ok: false, message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${sisa} detik.` };
    }
    const u = String(username || '').trim().toLowerCase();
    const p = String(password || '');
    const rawUsers = db.auth_users || window.AdmisiData.AUTH_USERS || [];
    const hasCustomSuperAdmin = rawUsers.some(
      (acc) => acc.role === 'Super Admin' && String(acc.username || '').trim().toLowerCase() !== 'superadmin'
    );
    const users = hasCustomSuperAdmin
      ? rawUsers.filter((acc) => String(acc.username || '').trim().toLowerCase() !== 'superadmin')
      : rawUsers;
    if (u === 'superadmin') {
      const lockedUntil = recordFailedLogin();
      return {
        ok: false,
        message: lockedUntil
          ? 'Terlalu banyak percobaan gagal (5x). Akun dikunci sementara selama 3 menit.'
          : 'Akun bawaan superadmin telah dinonaktifkan. Gunakan akun Super Admin terdaftar di Pengaturan User.'
      };
    }
    const candidate = users.find(
      (acc) => acc.portal === portal && acc.username.toLowerCase() === u
    );
    const valid = await verifyPassword(p, candidate);
    if (candidate && valid) {
      clearLoginGuard();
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
        avatar_data: candidate.avatar_data || '',
        loginAt: new Date().toISOString()
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
      return { ok: true, session: currentSession };
    }

    // Login Duta Kampus pada portal Admin Biasa (Username = Nama Duta / NIM / Email, Password = NIM / password_plain)
    const pTrim = p.trim();
    const normName = (val) => String(val || '')
      .trim()
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[–—‐‑‒]/g, '-')
      .replace(/\s+/g, ' ');
    const stripPunct = (val) => normName(val).replace(/['.,\-]/g, '').replace(/\s+/g, '');
    const uNorm = normName(u);
    const uStripped = stripPunct(u);
    const dutas = (Array.isArray(db.duta_kampus) && db.duta_kampus.length > 0)
      ? db.duta_kampus
      : (window.AdmisiData.INITIAL_DB.duta_kampus || []);
    let duta = dutas.find((d) =>
      normName(d.nama_lengkap) === uNorm ||
      (uStripped && stripPunct(d.nama_lengkap) === uStripped) ||
      String(d.nim || '').trim() === uNorm ||
      (d.email && String(d.email).trim().toLowerCase() === uNorm)
    );
    if (!duta && uStripped.length >= 5) {
      const prefixMatches = dutas.filter((d) => stripPunct(d.nama_lengkap).startsWith(uStripped));
      if (prefixMatches.length === 1) duta = prefixMatches[0];
    }
    const expectedPass = String(duta ? (duta.password_plain || duta.nim || '') : '').trim();
    if (duta && expectedPass && pTrim === expectedPass) {
      if (portal !== 'admin') {
        return { ok: false, message: 'Akun Duta Kampus login melalui tab portal Admin Biasa (Uploader).' };
      }
      clearLoginGuard();
      const isFahiraSuperAdmin = duta.id === 'duta-6'
        || String(duta.nim || '').trim() === '2481070043'
        || normName(duta.nama_lengkap).includes('fahira setyaning');
      currentSession = {
        id: duta.id,
        duta_id: duta.id,
        username: duta.nama_lengkap,
        name: `${duta.nama_lengkap} (${duta.gelar})`,
        role: isFahiraSuperAdmin ? 'Super Admin' : 'Duta Kampus',
        portal: 'admin',
        avatar_data: duta.avatar_data || '',
        loginAt: new Date().toISOString()
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
      return { ok: true, session: currentSession };
    }

    const lockedUntil = recordFailedLogin();
    if (lockedUntil) {
      return { ok: false, message: 'Terlalu banyak percobaan gagal (5x). Akun dikunci sementara selama 3 menit.' };
    }
    return { ok: false, message: 'Username atau password tidak sesuai untuk portal ini.' };
  }

  async function addAuthUser(payload) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menambah akun.' };
    }
    const username = String(payload.username || '').trim();
    const password = String(payload.password || '').trim();
    const name = String(payload.name || '').trim();
    const role = payload.role === 'Super Admin' ? 'Super Admin' : 'Admin Biasa';
    const portal = role === 'Super Admin' ? 'superadmin' : 'admin';

    if (!username || !password || !name) {
      return { ok: false, message: 'Nama, username, dan password wajib diisi.' };
    }
    if (!db.auth_users) db.auth_users = [];
    const exists = db.auth_users.some((u) => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      return { ok: false, message: `Username "${username}" sudah terdaftar.` };
    }

    const password_hash = await hashPassword(password);
    const newUser = {
      id: 'usr-' + Date.now(),
      username,
      password_hash,
      password_plain: password,
      name,
      role,
      portal
    };
    db.auth_users.push(newUser);
    pushNotification('Akun Baru Ditambahkan', `${newUser.name} (${newUser.role})`, 'users');
    save();
    return { ok: true, data: newUser };
  }

  async function updateAuthUser(id, payload) {
    if (!isSuperAdmin()) {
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
      return { ok: false, message: 'Nama dan username wajib diisi.' };
    }
    const duplicate = users.some(
      (u) => u.id !== id && u.username.toLowerCase() === newUsername.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, message: `Username "${newUsername}" sudah digunakan akun lain.` };
    }

    if (target.role === 'Super Admin' && newRole !== 'Super Admin') {
      const superCount = users.filter((u) => u.role === 'Super Admin').length;
      if (superCount <= 1) {
        return { ok: false, message: 'Minimal harus tersisa 1 akun Super Admin.' };
      }
    }

    target.name = newName;
    target.username = newUsername;
    target.role = newRole;
    target.portal = newRole === 'Super Admin' ? 'superadmin' : 'admin';
    if (newPassword) {
      target.password_hash = await hashPassword(newPassword);
      target.password_plain = newPassword;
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
    return { ok: true, data: target };
  }

  async function changeOwnPassword(oldPassword, newPassword) {
    if (!currentSession) return { ok: false, message: 'Sesi tidak ditemukan.' };
    if (currentSession.duta_id) {
      const duta = (db.duta_kampus || []).find((d) => d.id === currentSession.duta_id);
      if (!duta) return { ok: false, message: 'Akun Duta tidak ditemukan.' };
      const expected = String(duta.password_plain || duta.nim || '').trim();
      if (String(oldPassword || '') !== expected) {
        return { ok: false, message: 'Password lama tidak sesuai.' };
      }
      if (String(newPassword || '').trim().length < 4) {
        return { ok: false, message: 'Password baru minimal 4 karakter.' };
      }
      duta.password_plain = String(newPassword).trim();
      save();
      return { ok: true };
    }
    const users = db.auth_users || [];
    const me = users.find((u) => u.username.toLowerCase() === currentSession.username.toLowerCase());
    if (!me) return { ok: false, message: 'Akun tidak ditemukan.' };
    const validOld = await verifyPassword(oldPassword, me);
    if (!validOld) {
      return { ok: false, message: 'Password lama tidak sesuai.' };
    }
    if (String(newPassword || '').trim().length < 4) {
      return { ok: false, message: 'Password baru minimal 4 karakter.' };
    }
    me.password_hash = await hashPassword(String(newPassword).trim());
    me.password_plain = String(newPassword).trim();
    delete me.password;
    save();
    return { ok: true };
  }

  function getOwnProfile() {
    if (!currentSession) return null;
    if (currentSession.duta_id) {
      const d = (db.duta_kampus || []).find((x) => x.id === currentSession.duta_id);
      if (d) {
        return {
          name: d.nama_lengkap,
          displayName: `${d.nama_lengkap} (${d.gelar})`,
          username: d.nama_lengkap,
          role: 'Duta Kampus',
          avatar_data: d.avatar_data || currentSession.avatar_data || '',
          isDuta: true
        };
      }
    }
    const u = (db.auth_users || []).find((x) => x.username.toLowerCase() === currentSession.username.toLowerCase());
    return {
      name: u ? u.name : currentSession.name,
      displayName: u ? u.name : currentSession.name,
      username: u ? u.username : currentSession.username,
      role: currentSession.role,
      avatar_data: (u && u.avatar_data) || currentSession.avatar_data || '',
      isDuta: false
    };
  }

  async function updateOwnProfile({ name, oldPassword, newPassword, avatar_data }) {
    if (!currentSession) return { ok: false, message: 'Sesi tidak ditemukan.' };
    const cleanName = String(name || '').trim();
    if (!cleanName) return { ok: false, message: 'Nama pengguna wajib diisi.' };

    if (newPassword && String(newPassword).trim().length > 0) {
      const passRes = await changeOwnPassword(oldPassword, newPassword);
      if (!passRes.ok) return passRes;
    }

    if (currentSession.duta_id) {
      const d = (db.duta_kampus || []).find((x) => x.id === currentSession.duta_id);
      if (!d) return { ok: false, message: 'Akun Duta tidak ditemukan.' };
      d.nama_lengkap = cleanName;
      if (avatar_data !== undefined) d.avatar_data = avatar_data;
      currentSession.username = d.nama_lengkap;
      currentSession.name = `${d.nama_lengkap} (${d.gelar})`;
      currentSession.avatar_data = d.avatar_data || '';
    } else {
      const me = (db.auth_users || []).find((u) => u.username.toLowerCase() === currentSession.username.toLowerCase());
      if (!me) return { ok: false, message: 'Akun tidak ditemukan.' };
      me.name = cleanName;
      if (avatar_data !== undefined) me.avatar_data = avatar_data;
      currentSession.name = me.name;
      currentSession.avatar_data = me.avatar_data || '';
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
    save();
    return { ok: true, session: currentSession };
  }

  function deleteAuthUser(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus akun.' };
    }
    const users = db.auth_users || [];
    const target = users.find((u) => u.id === id);
    if (!target) return { ok: false, message: 'Akun tidak ditemukan.' };

    if (currentSession && currentSession.username.toLowerCase() === target.username.toLowerCase()) {
      return { ok: false, message: 'Tidak dapat menghapus akun yang sedang aktif login.' };
    }
    if (target.role === 'Super Admin') {
      const superCount = users.filter((u) => u.role === 'Super Admin').length;
      if (superCount <= 1) {
        return { ok: false, message: 'Minimal harus tersisa 1 akun Super Admin.' };
      }
    }

    db.auth_users = users.filter((u) => u.id !== id);
    pushNotification('Akun Dihapus', `${target.name} (${target.username}) telah dihapus.`, 'pengaturan');
    save();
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

  function isDutaOrSuperAdmin() {
    return isSuperAdmin() || Boolean(getDutaSessionId());
  }

  function getDutaSessionId() {
    return currentSession && currentSession.duta_id ? currentSession.duta_id : null;
  }

  function resetDutaPassword(dutaId, newPassword = '') {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat mereset password Duta Kampus.' };
    }
    const duta = (db.duta_kampus || []).find((d) => d.id === dutaId);
    if (!duta) return { ok: false, message: 'Duta Kampus tidak ditemukan.' };
    const nextPass = String(newPassword || '').trim() || String(duta.nim || '').trim();
    if (nextPass.length < 4) {
      return { ok: false, message: 'Password minimal 4 karakter.' };
    }
    duta.password_plain = nextPass;
    pushNotification('Password Duta Direset', `Password login ${duta.nama_lengkap} diperbarui.`, 'duta');
    save();
    return { ok: true, password: nextPass };
  }

  function resetSimulation() {
    if (!isSuperAdmin() || getDutaSessionId()) return;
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

  function syncFileToGoogleDrive(file, folder = 'umum') {
    const webhookUrl = (db.unit_settings && db.unit_settings.gdrive_webhook_url || '').trim();
    if (!webhookUrl || !file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const resultStr = String(reader.result || '');
        const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
        fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            folder,
            fileName: `${new Date().toISOString().slice(0, 10)}_${file.name}`,
            mimeType: file.type || 'application/octet-stream',
            base64
          })
        }).catch((err) => console.warn('Google Drive sync warning:', err));
      } catch (e) {
        console.warn('Google Drive sync encode warning:', e);
      }
    };
    reader.readAsDataURL(file);
  }

  async function backupJsonToGoogleDrive() {
    const webhookUrl = (db.unit_settings && db.unit_settings.gdrive_webhook_url || '').trim();
    if (!webhookUrl) {
      return { ok: false, message: 'URL Google Apps Script belum diisi di Pengaturan.' };
    }
    try {
      const payload = JSON.stringify({ exported_at: new Date().toISOString(), app: 'Admisi Superapps UINSSC', ...db }, null, 2);
      const base64 = btoa(unescape(encodeURIComponent(payload)));
      const dateStr = new Date().toISOString().slice(0, 10);
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          folder: 'backup_database',
          fileName: `Backup_Admisi_Superapps_${dateStr}.json`,
          mimeType: 'application/json',
          base64
        })
      });
      const lastIso = new Date().toISOString();
      localStorage.setItem('admisi_last_gdrive_backup_at', lastIso);
      if (db.unit_settings) {
        db.unit_settings.last_gdrive_backup_at = lastIso;
        save();
      }
      return { ok: true, backedUpAt: lastIso };
    } catch (err) {
      return { ok: false, message: 'Gagal mengirim backup ke Google Drive: ' + err.message };
    }
  }

  let _autoBackupRunning = false;
  async function checkAndRunAutoDriveBackup() {
    if (_autoBackupRunning || !isSuperAdmin()) return { skipped: true };
    const settings = db.unit_settings || {};
    const webhookUrl = (settings.gdrive_webhook_url || '').trim();
    if (!webhookUrl || settings.auto_backup_gdrive_enabled === false) {
      return { skipped: true };
    }
    const freq = settings.auto_backup_gdrive_freq === 'weekly' ? 'weekly' : 'daily';
    const intervalMs = freq === 'weekly' ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const lastIso = settings.last_gdrive_backup_at || localStorage.getItem('admisi_last_gdrive_backup_at') || '';
    const lastMs = lastIso ? new Date(lastIso).getTime() : 0;
    if (lastMs && Date.now() - lastMs < intervalMs) {
      return { skipped: true };
    }
    _autoBackupRunning = true;
    try {
      const res = await backupJsonToGoogleDrive();
      return res;
    } finally {
      _autoBackupRunning = false;
    }
  }

  function openFileIdb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB tidak tersedia'));
        return;
      }
      const req = indexedDB.open('admisi_files_db', 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains('files')) {
          req.result.createObjectStore('files');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function putFileIdb(key, dataUrl) {
    try {
      const idb = await openFileIdb();
      await new Promise((resolve, reject) => {
        const tx = idb.transaction('files', 'readwrite');
        tx.objectStore('files').put(dataUrl, key);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn('IDB put warning:', e);
    }
  }

  async function getFileIdb(key) {
    try {
      const idb = await openFileIdb();
      return await new Promise((resolve) => {
        const tx = idb.transaction('files', 'readonly');
        const req = tx.objectStore('files').get(key);
        req.onsuccess = () => resolve(req.result || '');
        req.onerror = () => resolve('');
      });
    } catch (_) {
      return '';
    }
  }

  async function saveLargeFile(dataUrl) {
    const fileKey = `f_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await putFileIdb(fileKey, dataUrl);
    if (firestoreDb) {
      const CHUNK_SIZE = 600000;
      const totalChunks = Math.ceil(dataUrl.length / CHUNK_SIZE);
      const filesCol = firestoreDb.collection('admisi_files');
      try {
        await filesCol.doc(fileKey).set({ totalChunks, updatedAt: new Date().toISOString() });
        for (let i = 0; i < totalChunks; i += 1) {
          await filesCol.doc(`${fileKey}_c${i}`).set({
            chunk: dataUrl.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)
          });
        }
      } catch (err) {
        console.warn('Firestore chunk upload warning:', err);
      }
    }
    return `admisi-file://${fileKey}`;
  }

  async function resolveFileUrl(raw) {
    const val = String(raw || '');
    if (!val || !val.startsWith('admisi-file://')) return val;
    const fileKey = val.replace('admisi-file://', '');
    const local = await getFileIdb(fileKey);
    if (local) return local;
    if (firestoreDb) {
      try {
        const filesCol = firestoreDb.collection('admisi_files');
        const metaSnap = await filesCol.doc(fileKey).get();
        if (metaSnap.exists) {
          const totalChunks = Number(metaSnap.data()?.totalChunks || 0);
          let combined = '';
          for (let i = 0; i < totalChunks; i += 1) {
            const cSnap = await filesCol.doc(`${fileKey}_c${i}`).get();
            if (cSnap.exists) combined += (cSnap.data()?.chunk || '');
          }
          if (combined) {
            await putFileIdb(fileKey, combined);
            return combined;
          }
        }
      } catch (err) {
        console.warn('Firestore chunk read warning:', err);
      }
    }
    return '';
  }

  async function uploadAttachment(file, folder = 'umum') {
    if (!file) return { ok: true, nama: '', data: '' };
    if (file.size > 10 * 1024 * 1024) {
      return {
        ok: false,
        message: `Ukuran berkas "${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal 10 MB.`
      };
    }
    if (isFirebaseConfigured() && typeof firebase.storage === 'function') {
      try {
        const ref = firebase.storage().ref(`admisi_uploads/${folder}/${Date.now()}_${file.name}`);
        await ref.put(file);
        const url = await ref.getDownloadURL();
        syncFileToGoogleDrive(file, folder);
        return { ok: true, nama: file.name, data: url };
      } catch (err) {
        console.warn('Firebase Storage fallback ke IndexedDB+Firestore:', err);
      }
    }
    const res = await window.AdmisiUtils.readFileForAttachment(file, 10240);
    if (res && res.ok) {
      syncFileToGoogleDrive(file, folder);
      if (res.data && res.data.length > 200000) {
        res.data = await saveLargeFile(res.data);
      }
    }
    return res;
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

    return {
      paguAwal: Number(rkkl.pagu_awal) || 0,
      komitmenRab,
      realisasiLpj,
      terpakai,
      sisaPagu: (Number(rkkl.pagu_awal) || 0) - terpakai
    };
  }

  function getTotalKeuanganSummary(tahun = '2027') {
    let totalPagu = 0;
    let totalKomitmen = 0;
    let totalRealisasi = 0;
    let totalSisa = 0;

    (db.master_rkkl || []).forEach((r) => {
      if (tahun !== 'Semua' && String(r.tahun_anggaran || '2027') !== String(tahun)) return;
      const m = getRkklMetrics(r.id);
      totalPagu += m.paguAwal;
      totalKomitmen += m.komitmenRab;
      totalRealisasi += m.realisasiLpj;
      totalSisa += m.sisaPagu;
    });

    const serapanPct = totalPagu > 0 ? Math.round((totalRealisasi / totalPagu) * 100) : 0;
    return { totalPagu, totalKomitmen, totalRealisasi, totalSisa, serapanPct };
  }

  function ensureRkkl2026Master() {
    if (!Array.isArray(db.master_rkkl)) db.master_rkkl = [];
    const has2026 = db.master_rkkl.some((r) => String(r.tahun_anggaran) === '2026');
    if (has2026) return false;
    const prog = '2132.BGC.001 (KD) — Operasional Rutin Perkantoran & Layanan Pusat Admisi dan Promosi';
    const items2026 = [
      {
        id: 'rkkl-2026-525112',
        kode_akun: '525112',
        nama_akun: 'Belanja Barang',
        program_output: prog,
        sumber_dana: 'BLU',
        pagu_awal: 95114000,
        tahun_anggaran: 2026,
        detail_komponen: [
          { item: 'Banner Sosialisasi MABA', volume: '', harga_satuan: 250000, jumlah: 1000000 },
          { item: 'Brosur Sosialisasi MABA', volume: '', harga_satuan: 2500, jumlah: 12500000 },
          { item: 'Leafleat Sosialisasi MABA', volume: '', harga_satuan: 6000, jumlah: 3000000 },
          { item: 'Spanduk Sosialisasi MABA', volume: '', harga_satuan: 300000, jumlah: 15000000 },
          { item: 'Konsumsi Pelatihan/ Bimtek', volume: '600,00 KTK', harga_satuan: 45000, jumlah: 27000000 },
          { item: 'ATK dan Bahan Cetakan Baner/ Brosur/ leafleat/ Spanduk keg. Sosialisasi MABA', volume: '1,00 THN', harga_satuan: 29650000, jumlah: 29650000 },
          { item: 'ATK/ Perlengkapan/ Brosur Sosialisasi MABA', volume: '', harga_satuan: 3482000, jumlah: 6964000 }
        ]
      },
      {
        id: 'rkkl-2026-525113',
        kode_akun: '525113',
        nama_akun: 'Belanja Jasa',
        program_output: prog,
        sumber_dana: 'BLU',
        pagu_awal: 55600000,
        tahun_anggaran: 2026,
        detail_komponen: [
          { item: 'Honorarium Narasumber Pelatihan/ Bimtek', volume: '', harga_satuan: 32400000, jumlah: 32400000 },
          { item: 'Honorarium Narasumber Pelatihan/ Bimtek', volume: '18,00 OJ', harga_satuan: 900000, jumlah: 16200000 },
          { item: 'Biaya Jasa Pembuatan Vidio dan Konten Sosialisasi MABA', volume: '2,00 PKT', harga_satuan: 3500000, jumlah: 7000000 }
        ]
      },
      {
        id: 'rkkl-2026-525115',
        kode_akun: '525115',
        nama_akun: 'Belanja Perjalanan',
        program_output: prog,
        sumber_dana: 'BLU',
        pagu_awal: 91200000,
        tahun_anggaran: 2026,
        detail_komponen: [
          { item: 'Transportasi', volume: '24,00 THN', harga_satuan: 750000, jumlah: 18000000 },
          { item: 'Penginapan 2 ORG x 2 HR x 12 KEG', volume: '48,00 THN', harga_satuan: 730000, jumlah: 35040000 },
          { item: 'Uang Harian', volume: '72,00 THN', harga_satuan: 530000, jumlah: 38160000 }
        ]
      },
      {
        id: 'rkkl-2026-525119',
        kode_akun: '525119',
        nama_akun: 'Belanja Penyediaan Barang dan Jasa BLU Lainnya',
        program_output: prog,
        sumber_dana: 'BLU',
        pagu_awal: 84750000,
        tahun_anggaran: 2026,
        detail_komponen: [
          { item: 'Biaya Iklan dan langganan pada Media Elektronik dan Media Sosial', volume: '3,00 BLN', harga_satuan: 7500000, jumlah: 22500000 },
          { item: 'Biaya Pelatihan dan Diklat Peningkatan Kompetensi SDM', volume: '', harga_satuan: 47250000, jumlah: 47250000 },
          { item: 'Biaya Pelatihan dan Diklat Peningkatan Kompetensi SDM', volume: '3,00 OK', harga_satuan: 5000000, jumlah: 15000000 }
        ]
      },
      {
        id: 'rkkl-2026-525171',
        kode_akun: '525171',
        nama_akun: 'Belanja Imbalan Kerja untuk Pegawai BLU - Nonremunerasi BLU',
        program_output: prog,
        sumber_dana: 'BLU',
        pagu_awal: 73336000,
        tahun_anggaran: 2026,
        detail_komponen: [
          { item: 'Ketua', volume: '12,00 OB', harga_satuan: 1480000, jumlah: 17760000 },
          { item: 'Sekretaris', volume: '12,00 OB', harga_satuan: 750000, jumlah: 9000000 },
          { item: 'Uang Lembur ASN Gol. III', volume: '864,00 OH', harga_satuan: 30000, jumlah: 25920000 },
          { item: 'Uang Makan ASN Gol. III', volume: '288,00 OH', harga_satuan: 37000, jumlah: 10656000 },
          { item: 'Honorarium Penulis Artikel Website', volume: '100,00 OH', harga_satuan: 100000, jumlah: 10000000 }
        ]
      }
    ];
    db.master_rkkl.push(...items2026);
    save();
    return true;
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
    return { ok: true, data: rkkl };
  }

  function deleteMasterRkkl(id) {
    const used = db.kegiatan_rab.some((k) => k.rkkl_id === id);
    if (used) {
      return { ok: false, message: 'Akun tidak dapat dihapus karena sudah digunakan pada pengajuan RAB.' };
    }
    db.master_rkkl = db.master_rkkl.filter((r) => r.id !== id);
    save();
    return { ok: true };
  }

  function addKegiatanRAB(payload) {
    const nominal = Number(payload.nominal_rab) || 0;
    const metrics = getRkklMetrics(payload.rkkl_id);

    if (nominal <= 0) {
      return { ok: false, message: 'Nominal RAB harus lebih besar dari Rp 0.' };
    }

    if (nominal > metrics.sisaPagu) {
      return {
        ok: false,
        message: `Pengajuan ditolak otomatis! Nominal RAB (${window.AdmisiUtils.formatRupiah(nominal)}) melebihi Sisa Pagu (${window.AdmisiUtils.formatRupiah(metrics.sisaPagu)}).`
      };
    }

    const dStr = payload.tanggal_pelaksanaan || '2027-01-01';
    const year = dStr.slice(0, 4) || '2027';
    const month = dStr.slice(5, 7) || '01';
    const seq = String(db.kegiatan_rab.length + 1).padStart(4, '0');

    const statusBerkas = (payload.status_berkas || 'Berkas Diajukan').trim();
    const catatanTracking = (payload.catatan_tracking || '').trim();
    const actor = currentSession ? currentSession.name : 'Sistem';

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
      status_berkas: statusBerkas,
      catatan_tracking: catatanTracking,
      tracking_history: [
        {
          status: statusBerkas,
          waktu: new Date().toISOString(),
          oleh: actor,
          catatan: catatanTracking || 'Pengajuan kegiatan & berkas dibuat.'
        }
      ],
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
    return { ok: true, data: newKeg };
  }

  function updateKegiatanStatus(id, status) {
    const keg = db.kegiatan_rab.find((k) => k.id === id);
    if (!keg) return { ok: false, message: 'Kegiatan tidak ditemukan.' };

    if (status === 'Disetujui') {
      const metrics = getRkklMetrics(keg.rkkl_id);
      if (keg.nominal_rab > metrics.sisaPagu) {
        return {
          ok: false,
          message: `Gagal menyetujui: Sisa Pagu (${window.AdmisiUtils.formatRupiah(metrics.sisaPagu)}) tidak mencukupi untuk RAB ini.`
        };
      }
    }

    keg.status_approval = status;
    keg.fase = status === 'Disetujui' ? 'Pelaksanaan' : status === 'Revisi / Ditolak' ? 'Dibatalkan' : 'Pra-Kegiatan';
    const autoBerkas = status === 'Disetujui'
      ? 'Disetujui / Siap Pencairan'
      : status === 'Revisi / Ditolak'
        ? 'Revisi Berkas'
        : 'Proses SPI / Review';
    keg.status_berkas = autoBerkas;
    if (!Array.isArray(keg.tracking_history)) keg.tracking_history = [];
    keg.tracking_history.unshift({
      status: autoBerkas,
      waktu: new Date().toISOString(),
      oleh: currentSession ? currentSession.name : 'Sistem',
      catatan: `Status approval diubah menjadi ${status}.`
    });
    pushNotification(`RAB ${status}`, `${keg.nama_kegiatan} telah diubah statusnya menjadi ${status}.`, 'keuangan');
    save();
    return { ok: true };
  }

  function updateTrackingBerkas(id, statusBerkas, catatan = '') {
    const keg = db.kegiatan_rab.find((k) => k.id === id);
    if (!keg) return { ok: false, message: 'Kegiatan tidak ditemukan.' };
    const nextStatus = (statusBerkas || '').trim();
    if (!nextStatus) return { ok: false, message: 'Status tracking berkas wajib dipilih.' };
    keg.status_berkas = nextStatus;
    keg.catatan_tracking = (catatan || '').trim();
    if (!Array.isArray(keg.tracking_history)) keg.tracking_history = [];
    keg.tracking_history.unshift({
      status: nextStatus,
      waktu: new Date().toISOString(),
      oleh: currentSession ? currentSession.name : 'Sistem',
      catatan: keg.catatan_tracking || `Status berkas diperbarui ke ${nextStatus}.`
    });
    pushNotification('Tracking Berkas Diperbarui', `${keg.nama_kegiatan}: ${nextStatus}`, 'keuangan');
    save();
    return { ok: true, data: keg };
  }

  function recordLPJ(id, nominalRealisasi, nomorKuitansi, berkasNama = '', berkasData = '') {
    const keg = db.kegiatan_rab.find((k) => k.id === id);
    if (!keg) return { ok: false, message: 'Kegiatan tidak ditemukan.' };
    if (keg.status_approval !== 'Disetujui') {
      return { ok: false, message: 'Hanya kegiatan berstatus Disetujui yang dapat dicatat LPJ-nya.' };
    }
    keg.nominal_realisasi = Number(nominalRealisasi) || 0;
    keg.nomor_kuitansi_lpj = nomorKuitansi.trim();
    keg.fase = 'Pencairan / LPJ';
    keg.status_berkas = 'Sudah Cair / LPJ Selesai';
    if (!Array.isArray(keg.tracking_history)) keg.tracking_history = [];
    keg.tracking_history.unshift({
      status: 'Sudah Cair / LPJ Selesai',
      waktu: new Date().toISOString(),
      oleh: currentSession ? currentSession.name : 'Sistem',
      catatan: `Realisasi LPJ dicatat (${keg.nomor_kuitansi_lpj}).`
    });
    if (berkasNama) {
      keg.berkas_lpj_nama = berkasNama;
      keg.berkas_lpj_data = berkasData || '';
    }
    pushNotification('Realisasi LPJ Dicatat', `${keg.nama_kegiatan} (${keg.nomor_kuitansi_lpj})`, 'keuangan');
    save();
    return { ok: true };
  }

  function updateKegiatanRAB(id, payload) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat mengedit kegiatan & RAB.' };
    }
    const keg = db.kegiatan_rab.find((k) => k.id === id);
    if (!keg) return { ok: false, message: 'Kegiatan tidak ditemukan.' };

    const nominal = Number(payload.nominal_rab) || 0;
    if (nominal <= 0) {
      return { ok: false, message: 'Nominal RAB harus lebih besar dari Rp 0.' };
    }

    const oldContrib = (keg.status_approval === 'Disetujui' && keg.rkkl_id === payload.rkkl_id)
      ? (Number(keg.nominal_realisasi) > 0 ? Number(keg.nominal_realisasi) : Number(keg.nominal_rab))
      : 0;
    const metrics = getRkklMetrics(payload.rkkl_id);
    const availablePagu = metrics.sisaPagu + oldContrib;

    if (nominal > availablePagu) {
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
    if (payload.status_berkas && payload.status_berkas !== keg.status_berkas) {
      keg.status_berkas = payload.status_berkas;
      if (!Array.isArray(keg.tracking_history)) keg.tracking_history = [];
      keg.tracking_history.unshift({
        status: payload.status_berkas,
        waktu: new Date().toISOString(),
        oleh: currentSession ? currentSession.name : 'Sistem',
        catatan: (payload.catatan_tracking || '').trim() || `Diubah melalui edit kegiatan.`
      });
    }
    if (payload.catatan_tracking !== undefined) {
      keg.catatan_tracking = (payload.catatan_tracking || '').trim();
    }
    if (payload.berkas_pengajuan_nama) {
      keg.berkas_pengajuan_nama = payload.berkas_pengajuan_nama;
      keg.berkas_pengajuan_data = payload.berkas_pengajuan_data || '';
    }

    pushNotification('Kegiatan Diperbarui', `${keg.nomor_pengajuan} - ${keg.nama_kegiatan}`, 'keuangan');
    save();
    return { ok: true, data: keg };
  }

  function deleteKegiatanRAB(id) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat menghapus kegiatan.' };
    }
    const target = db.kegiatan_rab.find((k) => k.id === id);
    if (!target) return { ok: false, message: 'Kegiatan tidak ditemukan.' };
    db.kegiatan_rab = db.kegiatan_rab.filter((k) => k.id !== id);
    pushNotification('Kegiatan Dihapus', `${target.nomor_pengajuan || target.id} - ${target.nama_kegiatan}`, 'keuangan');
    save();
    return { ok: true };
  }

  // --- Persuratan ---
  function getNextAgendaNumber() {
    const count = db.surat_masuk.length + 1;
    return `AGD-2026-${String(count).padStart(3, '0')}`;
  }

  function getNextSuratKeluarNumber(tanggalSurat, kodeKlasifikasi = 'PP.006') {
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
    const kode = String(kodeKlasifikasi || 'PP.006').trim() || 'PP.006';
    return `B-${nextSeq}/Un.30/L.II.6/${kode}/${month}/${year}`;
  }

  function classifySuratMasukAgenda(s) {
    const text = `${s?.perihal || ''} ${s?.kategori || ''} ${s?.berkas_nama || ''}`.toLowerCase();
    const isExpo = /(expo|edufair|pameran|career\s*day|carrer\s*day|carrerr\s*day|campus\s*fair)/i.test(text);
    const isKunjungan = /(kunjungan|edu-?visit|campus\s*tour|sosialisasi|roadshow|studi\s*banding)/i.test(text);
    if (!isExpo && !isKunjungan) return null;
    return isExpo ? 'Edufair / Pameran' : 'Sosialisasi Sekolah';
  }

  function autoSyncSuratMasukToSchedule(item) {
    if (!item || !item.tanggal_acara) return false;
    const jenis = classifySuratMasukAgenda(item) || 'Sosialisasi Sekolah';
    if (!Array.isArray(db.jadwal_sosialisasi)) db.jadwal_sosialisasi = [];
    const targetDate = item.tanggal_acara;
    const existing = db.jadwal_sosialisasi.find((j) => j.surat_masuk_id === item.id);
    if (existing) {
      existing.judul = item.perihal || item.kategori || existing.judul;
      existing.jenis = jenis;
      existing.tanggal = targetDate;
      existing.lokasi = item.pengirim || existing.lokasi;
      if (item.disposisi_pic && item.disposisi_pic !== '-') existing.pic = item.disposisi_pic;
    } else {
      db.jadwal_sosialisasi.unshift({
        id: 'jsos-sm-' + (item.id || Date.now()),
        surat_masuk_id: item.id,
        judul: `[${jenis === 'Edufair / Pameran' ? 'Expo' : 'Kunjungan/Sosialisasi'}] ${item.perihal || item.kategori}`,
        jenis,
        tanggal: targetDate,
        waktu: '08:00 - Selesai WIB',
        lokasi: item.pengirim || '-',
        pic: item.disposisi_pic && item.disposisi_pic !== '-' ? item.disposisi_pic : 'Tim Admisi & Promosi',
        status: 'Terjadwal',
        sumber: `Jadwal dari Surat Masuk (${item.no_agenda || ''})`
      });
    }
    return true;
  }

  function clearAutoSuratSchedules() {
    if (!Array.isArray(db.jadwal_sosialisasi)) return 0;
    const before = db.jadwal_sosialisasi.length;
    db.jadwal_sosialisasi = db.jadwal_sosialisasi.filter((j) => !j.surat_masuk_id && !String(j.id || '').startsWith('jsos-sm-'));
    const removed = before - db.jadwal_sosialisasi.length;
    if (removed > 0) save();
    return removed;
  }

  function clearAllJadwalSosialisasi() {
    db.jadwal_sosialisasi = [];
    if (Array.isArray(db.surat_masuk)) {
      db.surat_masuk.forEach((s) => { delete s.tanggal_acara; });
    }
    save();
    return true;
  }

  function syncExistingSuratMasukToCalendar() {
    if (!localStorage.getItem('admisi_cleared_auto_sm_v1')) {
      clearAutoSuratSchedules();
      localStorage.setItem('admisi_cleared_auto_sm_v1', '1');
    }
    return false;
  }

  function addSuratMasuk(payload) {
    const item = {
      id: 'sm-' + Date.now(),
      no_agenda: getNextAgendaNumber(),
      no_surat_asal: payload.no_surat_asal.trim(),
      tanggal_terima: payload.tanggal_terima,
      tanggal_acara: payload.tanggal_acara || payload.tanggal_terima,
      pengirim: payload.pengirim.trim(),
      kategori: payload.kategori,
      asal_disposisi: payload.asal_disposisi || 'Langsung ke Pusat Admisi',
      perihal: payload.perihal.trim(),
      disposisi_pic: payload.disposisi_pic || '-',
      disposisi_status: 'Belum Disposisi',
      disposisi_catatan: '',
      berkas_nama: payload.berkas_nama || '',
      berkas_data: payload.berkas_data || '',
      proposal_nama: payload.proposal_nama || '',
      proposal_data: payload.proposal_data || ''
    };
    db.surat_masuk.unshift(item);
    if (item.proposal_nama && item.proposal_data) {
      if (!Array.isArray(db.arsip_proposal)) db.arsip_proposal = [];
      db.arsip_proposal.unshift({
        id: 'prop-sm-' + item.id,
        judul: `Proposal: ${item.perihal || item.pengirim}`,
        sekolah_pengirim: item.pengirim,
        tanggal: item.tanggal_terima,
        berkas_nama: item.proposal_nama,
        berkas_data: item.proposal_data,
        surat_masuk_id: item.id
      });
    }
    const synced = autoSyncSuratMasukToSchedule(item);
    pushNotification(
      synced ? 'Surat Masuk & Agenda Kalender' : 'Surat Masuk Baru',
      synced ? `${item.no_agenda} (${item.pengirim}) otomatis masuk Kalender Kegiatan` : `${item.no_agenda} dari ${item.pengirim}`,
      synced ? 'kalender' : 'persuratan'
    );
    save();
    return { ok: true, data: item, calendarSynced: synced };
  }

  function updateSuratMasuk(id, payload) {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat mengedit surat masuk.' };
    }
    const sm = db.surat_masuk.find((s) => s.id === id);
    if (!sm) return { ok: false, message: 'Surat masuk tidak ditemukan.' };
    sm.no_surat_asal = (payload.no_surat_asal || sm.no_surat_asal).trim();
    sm.tanggal_terima = payload.tanggal_terima || sm.tanggal_terima;
    if (payload.tanggal_acara) sm.tanggal_acara = payload.tanggal_acara;
    sm.pengirim = (payload.pengirim || '').trim();
    sm.kategori = payload.kategori || sm.kategori;
    sm.asal_disposisi = payload.asal_disposisi || sm.asal_disposisi || 'Langsung ke Pusat Admisi';
    sm.perihal = (payload.perihal || '').trim();
    if (payload.berkas_nama) {
      sm.berkas_nama = payload.berkas_nama;
      sm.berkas_data = payload.berkas_data || '';
    }
    if (payload.proposal_nama) {
      sm.proposal_nama = payload.proposal_nama;
      sm.proposal_data = payload.proposal_data || '';
      if (!Array.isArray(db.arsip_proposal)) db.arsip_proposal = [];
      const existingProp = db.arsip_proposal.find((p) => p.surat_masuk_id === sm.id);
      if (existingProp) {
        existingProp.berkas_nama = sm.proposal_nama;
        existingProp.berkas_data = sm.proposal_data;
      } else {
        db.arsip_proposal.unshift({
          id: 'prop-sm-' + sm.id,
          judul: `Proposal: ${sm.perihal || sm.pengirim}`,
          sekolah_pengirim: sm.pengirim,
          tanggal: sm.tanggal_terima,
          berkas_nama: sm.proposal_nama,
          berkas_data: sm.proposal_data,
          surat_masuk_id: sm.id
        });
      }
    }
    autoSyncSuratMasukToSchedule(sm);
    pushNotification('Surat Masuk Diperbarui', `${sm.no_agenda} dari ${sm.pengirim}`, 'persuratan');
    save();
    return { ok: true, data: sm };
  }

  function deleteSuratMasuk(id) {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat menghapus surat masuk.' };
    }
    const target = db.surat_masuk.find((s) => s.id === id);
    if (!target) return { ok: false, message: 'Surat masuk tidak ditemukan.' };
    db.surat_masuk = db.surat_masuk.filter((s) => s.id !== id);
    pushNotification('Surat Masuk Dihapus', `${target.no_agenda} - ${target.pengirim}`, 'persuratan');
    save();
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
    return { ok: true };
  }

  function isNomorSuratUsed(nomor, excludeId = '') {
    const clean = String(nomor || '').trim().toLowerCase();
    if (!clean) return false;
    return (db.surat_keluar || []).some(
      (s) => s.id !== excludeId && String(s.nomor_surat || '').trim().toLowerCase() === clean
    );
  }

  function addSuratKeluar(payload) {
    const manualNo = (payload.nomor_surat || '').trim();
    const nomorFinal = manualNo || getNextSuratKeluarNumber(payload.tanggal_surat);
    if (isNomorSuratUsed(nomorFinal)) {
      return {
        ok: false,
        message: `Nomor surat "${nomorFinal}" sudah pernah dipakai! Gunakan nomor surat berikutnya.`
      };
    }
    const item = {
      id: 'sk-' + Date.now(),
      surat_masuk_id: payload.surat_masuk_id || '',
      nomor_surat: nomorFinal,
      tanggal_surat: payload.tanggal_surat,
      sifat: payload.sifat || 'Penting',
      tujuan: payload.tujuan.trim(),
      perihal: payload.perihal.trim(),
      isi_surat: (payload.isi_surat || '').trim(),
      tembusan: (payload.tembusan || '').trim(),
      penandatangan: payload.penandatangan.trim(),
      kegiatan_id: payload.kegiatan_id || '',
      status_kirim: payload.status_kirim || 'Menunggu Kirim',
      berkas_nama: payload.berkas_nama || '',
      berkas_data: payload.berkas_data || ''
    };
    db.surat_keluar.unshift(item);
    pushNotification('Surat Keluar Dibuat', `${item.nomor_surat} tujuan ${item.tujuan}`, 'persuratan');
    save();
    return { ok: true, data: item };
  }

  function updateSuratKeluar(id, payload) {
    const sk = db.surat_keluar.find((s) => s.id === id);
    if (!sk) return { ok: false, message: 'Surat keluar tidak ditemukan.' };
    const nextNomor = (payload.nomor_surat || sk.nomor_surat).trim();
    if (isNomorSuratUsed(nextNomor, id)) {
      return {
        ok: false,
        message: `Nomor surat "${nextNomor}" sudah pernah dipakai pada surat lain!`
      };
    }
    sk.nomor_surat = nextNomor;
    sk.tanggal_surat = payload.tanggal_surat || sk.tanggal_surat;
    sk.sifat = payload.sifat || sk.sifat || 'Penting';
    sk.tujuan = (payload.tujuan || '').trim();
    sk.perihal = (payload.perihal || '').trim();
    if (payload.isi_surat !== undefined) sk.isi_surat = (payload.isi_surat || '').trim();
    if (payload.tembusan !== undefined) sk.tembusan = (payload.tembusan || '').trim();
    sk.penandatangan = (payload.penandatangan || '').trim();
    sk.kegiatan_id = payload.kegiatan_id || '';
    sk.status_kirim = payload.status_kirim || sk.status_kirim;
    if (payload.berkas_nama) {
      sk.berkas_nama = payload.berkas_nama;
      sk.berkas_data = payload.berkas_data || '';
    }
    pushNotification('Surat Keluar Diperbarui', `${sk.nomor_surat} tujuan ${sk.tujuan}`, 'persuratan');
    save();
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
  function addLinkPromosiBatch(items = []) {
    if (!Array.isArray(items) || items.length === 0) return [];
    if (!Array.isArray(db.rekap_link_promosi)) db.rekap_link_promosi = [];
    const baseTs = Date.now();
    const created = items.map((payload, idx) => ({
      id: `prm-${baseTs}-${idx}`,
      judul: String(payload.judul || 'Konten Promosi').trim(),
      kategori: payload.kategori || 'Promosi',
      url: String(payload.url || '').trim(),
      platform: payload.platform || 'Instagram',
      nama_media: String(payload.nama_media || '').trim(),
      tanggal_upload: payload.tanggal_upload || new Date().toISOString().slice(0, 10),
      pic: String(payload.pic || 'Tim Admisi').trim(),
      views_reach: Number(payload.views_reach) || 0,
      kegiatan_id: payload.kegiatan_id || ''
    }));
    db.rekap_link_promosi = [...created.reverse(), ...db.rekap_link_promosi];
    pushNotification('Impor Massal Link Promosi', `${created.length} tautan baru berhasil ditambahkan.`, 'promosi');
    save();
    return created;
  }

  function addLinkPromosi(payload) {
    const item = {
      id: 'prm-' + Date.now(),
      judul: payload.judul.trim(),
      kategori: payload.kategori || 'Promosi',
      url: payload.url.trim(),
      platform: payload.platform,
      nama_media: (payload.nama_media || '').trim(),
      tanggal_upload: payload.tanggal_upload,
      pic: payload.pic.trim(),
      views_reach: Number(payload.views_reach) || 0,
      kegiatan_id: payload.kegiatan_id || ''
    };
    db.rekap_link_promosi.unshift(item);
    pushNotification('Link Promosi Diarsipkan', `${item.platform}: ${item.judul}`, 'promosi');
    save();
    return { ok: true, data: item };
  }

  function deleteLinkPromosi(id) {
    db.rekap_link_promosi = db.rekap_link_promosi.filter((p) => p.id !== id);
    save();
  }

  // --- Pengunjung ---
  function addPengunjung(payload = {}) {
    const item = {
      id: 'vis-' + Date.now(),
      tanggal_kunjungan: payload.tanggal_kunjungan || new Date().toISOString().slice(0, 10),
      nama_lengkap: String(payload.nama_lengkap || '').trim(),
      nomor_wa: String(payload.nomor_wa || '').trim(),
      kategori: payload.kategori || 'Calon Mahasiswa',
      asal_sekolah: String(payload.asal_sekolah || '').trim(),
      kota: String(payload.kota || '').trim(),
      keperluan: String(payload.keperluan || '').trim(),
      sumber_informasi: payload.sumber_informasi || 'Datang Langsung',
      petugas_pic: String(payload.petugas_pic || 'Buku Tamu QR').trim(),
      status_prospek: payload.status_prospek || 'Baru Konsultasi',
      catatan_konsultasi: String(payload.catatan_konsultasi || '').trim()
    };
    db.pengunjung_admisi.unshift(item);
    pushNotification('Pengunjung Check-in', `${item.nama_lengkap} (${item.asal_sekolah})`, 'pengunjung');
    save();
    return { ok: true, data: item };
  }

  function addSurveyKepuasan(payload = {}) {
    if (!Array.isArray(db.survey_kepuasan)) db.survey_kepuasan = [];
    const item = {
      id: 'srv-' + Date.now(),
      tanggal: payload.tanggal || new Date().toISOString().slice(0, 10),
      waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      nama_responden: String(payload.nama_responden || 'Anonim').trim() || 'Anonim',
      petugas_layanan: String(payload.petugas_layanan || '').trim(),
      layanan_petugas: Math.min(5, Math.max(1, Number(payload.layanan_petugas) || 5)),
      kemudahan_info_pmb: Math.min(5, Math.max(1, Number(payload.kemudahan_info_pmb) || 5)),
      saran: String(payload.saran || '').trim(),
      created_at: new Date().toISOString()
    };
    db.survey_kepuasan.unshift(item);
    pushNotification('Survey Kepuasan Baru', `${item.nama_responden} (Admin ${item.layanan_petugas}/5, PMB ${item.kemudahan_info_pmb}/5)`, 'pengunjung');
    save();
    return { ok: true, data: item };
  }

  function deleteSurveyKepuasan(id) {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat menghapus data survey.' };
    }
    if (!Array.isArray(db.survey_kepuasan)) db.survey_kepuasan = [];
    db.survey_kepuasan = db.survey_kepuasan.filter((s) => s.id !== id);
    logActivity('pengunjung', 'Hapus Survey Kepuasan', `ID ${id}`);
    save();
    return { ok: true };
  }

  function upsertCollectionItem(colKey, idPrefix, payload = {}, auditModule = 'sistem') {
    if (!Array.isArray(db[colKey])) db[colKey] = [];
    const isEdit = Boolean(payload.id);
    if (isEdit && !isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat mengedit data.' };
    }
    if (isEdit) {
      const idx = db[colKey].findIndex((r) => r.id === payload.id);
      if (idx === -1) return { ok: false, message: 'Data tidak ditemukan.' };
      db[colKey][idx] = { ...db[colKey][idx], ...payload, updated_at: new Date().toISOString().slice(0, 10) };
      logActivity(auditModule, `Edit ${colKey}`, payload.judul || payload.nama_sekolah || payload.nama_barang || payload.id);
      save();
      return { ok: true, data: db[colKey][idx] };
    }
    const item = {
      ...payload,
      id: `${idPrefix}-${Date.now()}`,
      updated_at: new Date().toISOString().slice(0, 10)
    };
    db[colKey].unshift(item);
    logActivity(auditModule, `Tambah ${colKey}`, item.judul || item.nama_sekolah || item.nama_barang || item.id);
    save();
    return { ok: true, data: item };
  }

  function deleteCollectionItem(colKey, id, auditModule = 'sistem') {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat menghapus data.' };
    }
    if (!Array.isArray(db[colKey])) db[colKey] = [];
    db[colKey] = db[colKey].filter((r) => r.id !== id);
    logActivity(auditModule, `Hapus ${colKey}`, `ID ${id}`);
    save();
    return { ok: true };
  }

  function submitKontenRevisionLink(id, payload = {}) {
    if (!Array.isArray(db.kalender_konten)) db.kalender_konten = [];
    const idx = db.kalender_konten.findIndex((r) => r.id === id);
    if (idx === -1) return { ok: false, message: 'Data konten tidak ditemukan.' };
    const linkHasil = String(payload.link_hasil || '').trim();
    if (!linkHasil) return { ok: false, message: 'Link Google Drive wajib diisi.' };
    const cur = db.kalender_konten[idx];
    const nextStatus = payload.status || 'Selesai';
    const catatanEditor = String(payload.catatan_editor || '').trim();
    const nowStr = new Date().toISOString().slice(0, 10);
    const wasRevisi = cur.status === 'Revisi' || Boolean(cur.catatan);
    db.kalender_konten[idx] = {
      ...cur,
      link_hasil: linkHasil,
      link_revisi: wasRevisi ? linkHasil : (cur.link_revisi || ''),
      status: nextStatus,
      catatan_editor: catatanEditor || cur.catatan_editor || '',
      revisi_dikirim_at: nowStr,
      updated_at: nowStr
    };
    const editorLabel = cur.editor_nama || cur.pic || 'Editor';
    const reviewerLabel = cur.reviewer || 'Reviewer';
    pushNotification(
      'Link Revisi Dikirim ke Reviewer',
      `${editorLabel} mengirim link revisi "${cur.judul || cur.kode_konten}" ke ${reviewerLabel}.`,
      'konten'
    );
    logActivity('konten', 'Kirim Link Revisi', `${cur.kode_konten || cur.id} -> ${reviewerLabel}`);
    save();
    return { ok: true, data: db.kalender_konten[idx] };
  }

  function updateStatusProspek(id, status) {
    const vis = db.pengunjung_admisi.find((v) => v.id === id);
    if (!vis) return;
    vis.status_prospek = status;
    logActivity('pengunjung', 'Status Prospek Diubah', `${vis.nama_lengkap} -> ${status}`);
    save();
  }

  function updatePengunjung(id, payload) {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat mengedit data pengunjung.' };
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
    return { ok: true, data: vis };
  }

  function deletePengunjung(id) {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat menghapus data pengunjung.' };
    }
    const target = db.pengunjung_admisi.find((v) => v.id === id);
    if (!target) return { ok: false, message: 'Data pengunjung tidak ditemukan.' };
    db.pengunjung_admisi = db.pengunjung_admisi.filter((v) => v.id !== id);
    pushNotification('Data Pengunjung Dihapus', `${target.nama_lengkap} (${target.asal_sekolah})`, 'pengunjung');
    save();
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
      penanggung_jawab: Array.isArray(payload.penanggung_jawab) ? payload.penanggung_jawab : db.unit_settings.penanggung_jawab,
      gdrive_webhook_url: (payload.gdrive_webhook_url !== undefined ? String(payload.gdrive_webhook_url) : (db.unit_settings.gdrive_webhook_url || '')).trim(),
      auto_backup_gdrive_enabled: payload.auto_backup_gdrive_enabled !== undefined ? !!payload.auto_backup_gdrive_enabled : (db.unit_settings.auto_backup_gdrive_enabled !== false),
      auto_backup_gdrive_freq: payload.auto_backup_gdrive_freq || db.unit_settings.auto_backup_gdrive_freq || 'daily',
      last_gdrive_backup_at: payload.last_gdrive_backup_at || db.unit_settings.last_gdrive_backup_at || '',
      ttd_jabatan: (payload.ttd_jabatan !== undefined ? String(payload.ttd_jabatan) : (db.unit_settings.ttd_jabatan || 'Kepala Pusat Admisi dan Promosi')).trim(),
      ttd_nip: (payload.ttd_nip !== undefined ? String(payload.ttd_nip) : (db.unit_settings.ttd_nip || '')).trim(),
      ttd_image_data: payload.ttd_image_data !== undefined ? payload.ttd_image_data : (db.unit_settings.ttd_image_data || ''),
      rpd_data: payload.rpd_data !== undefined ? payload.rpd_data : (db.unit_settings.rpd_data || null),
      rkkl_revisi_data: payload.rkkl_revisi_data !== undefined ? payload.rkkl_revisi_data : (db.unit_settings.rkkl_revisi_data || null)
    };
    pushNotification('Pengaturan Unit Disimpan', `Profil & personel ${db.unit_settings.nama_unit} diperbarui.`, 'pengaturan');
    save();
    return { ok: true, data: db.unit_settings };
  }

  function getRpdData() {
    return (db.unit_settings && db.unit_settings.rpd_data) ? db.unit_settings.rpd_data : null;
  }

  function saveRpdData(rpdData) {
    if (!db.unit_settings) db.unit_settings = {};
    db.unit_settings.rpd_data = rpdData;
    save();
    return { ok: true };
  }

  function getRkklRevisiData() {
    return (db.unit_settings && db.unit_settings.rkkl_revisi_data) ? db.unit_settings.rkkl_revisi_data : null;
  }

  function saveRkklRevisiData(data) {
    if (!db.unit_settings) db.unit_settings = {};
    db.unit_settings.rkkl_revisi_data = data;
    save();
    return { ok: true };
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

  function restoreDatabaseJSON(parsed) {
    if (!isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat melakukan restore database.' };
    }
    const payload = (parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.master_rkkl)) {
      return { ok: false, message: 'Format file backup JSON tidak valid.' };
    }
    const base = cloneInitial();
    COLLECTION_KEYS.forEach((key) => {
      if (payload[key] !== undefined) {
        db[key] = payload[key];
      } else if (db[key] === undefined) {
        db[key] = base[key];
      }
    });
    pushNotification('Restore Database Berhasil', 'Seluruh data aplikasi berhasil dipulihkan dari file backup.', 'pengaturan');
    save();
    return { ok: true };
  }

  function upsertSosmedAccount(payload) {
    if (!Array.isArray(db.sosmed_accounts)) db.sosmed_accounts = [];
    const existing = payload.id ? db.sosmed_accounts.find((a) => a.id === payload.id) : null;
    const record = {
      id: existing ? existing.id : 'sm-' + Date.now(),
      platform: (payload.platform || 'Instagram').trim(),
      handle: (payload.handle || '').trim(),
      account_name: (payload.account_name || '').trim(),
      studio_url: (payload.studio_url || '').trim(),
      profile_url: (payload.profile_url || '').trim(),
      status: (payload.status || 'Aktif').trim()
    };
    if (existing) Object.assign(existing, record);
    else db.sosmed_accounts.push(record);
    pushNotification('Akun Sosmed Disimpan', `${record.platform}: ${record.handle}`, 'sosmed');
    save();
    return { ok: true, data: record };
  }

  function deleteSosmedAccount(id) {
    if (!isSuperAdmin()) return { ok: false, message: 'Hanya Super Admin yang dapat menghapus akun sosmed.' };
    db.sosmed_accounts = (db.sosmed_accounts || []).filter((a) => a.id !== id);
    save();
    return { ok: true };
  }

  function addSosmedPost(payload) {
    if (!Array.isArray(db.sosmed_posts)) db.sosmed_posts = [];
    const targets = Array.isArray(payload.targets) ? payload.targets : [];
    const platformStatus = {};
    targets.forEach((p) => {
      platformStatus[p] = { status: 'Siap Upload', url: '' };
    });
    const post = {
      id: 'post-' + Date.now(),
      judul: (payload.judul || '').trim(),
      kategori: (payload.kategori || 'Promosi').trim(),
      caption: (payload.caption || '').trim(),
      jadwal_tayang: payload.jadwal_tayang || new Date().toISOString().slice(0, 16),
      pic: (payload.pic || (currentSession ? currentSession.name : 'Admin')).trim(),
      media_nama: payload.media_nama || '',
      media_data: payload.media_data || '',
      targets,
      platform_status: platformStatus,
      webhook_sent: Boolean(payload.webhook_sent),
      created_at: new Date().toISOString()
    };
    db.sosmed_posts.unshift(post);
    pushNotification('Konten Sosmed Disiapkan', `${post.judul} (${targets.join(', ')})`, 'sosmed');
    save();
    return { ok: true, data: post };
  }

  function updateSosmedPostStatus(postId, platform, status, publishedUrl = '', autoLogRekap = true) {
    const post = (db.sosmed_posts || []).find((p) => p.id === postId);
    if (!post) return { ok: false, message: 'Konten tidak ditemukan.' };
    if (!post.platform_status) post.platform_status = {};
    post.platform_status[platform] = {
      status: status || 'Sudah Tayang',
      url: (publishedUrl || '').trim()
    };
    if (autoLogRekap && publishedUrl && publishedUrl.trim()) {
      addLinkPromosi({
        judul: `${post.judul} (${platform})`,
        kategori: post.kategori || 'Promosi',
        url: publishedUrl.trim(),
        platform: platform === 'WhatsApp Channel' ? 'Lainnya' : platform,
        tanggal_upload: new Date().toISOString().slice(0, 10),
        pic: post.pic || 'Admin',
        views_reach: 0
      });
    }
    pushNotification(`Status Sosmed ${platform}`, `${post.judul}: ${status}`, 'sosmed');
    save();
    return { ok: true };
  }

  function deleteSosmedPost(id) {
    if (!isSuperAdmin()) return { ok: false, message: 'Hanya Super Admin yang dapat menghapus konten sosmed.' };
    db.sosmed_posts = (db.sosmed_posts || []).filter((p) => p.id !== id);
    save();
    return { ok: true };
  }

  function saveSosmedWebhook(url) {
    if (!isSuperAdmin()) return { ok: false, message: 'Hanya Super Admin yang dapat mengubah webhook.' };
    db.unit_settings.sosmed_webhook_url = String(url || '').trim();
    pushNotification('Webhook Sosmed Disimpan', 'Konfigurasi webhook multi-platform diperbarui.', 'sosmed');
    save();
    return { ok: true };
  }

  function upsertDuta(payload) {
    if (!Array.isArray(db.duta_kampus)) db.duta_kampus = [];
    const existing = payload.id ? db.duta_kampus.find((d) => d.id === payload.id) : null;
    if (existing && !isSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin yang dapat mengedit data Duta Kampus.' };
    }
    const record = {
      id: existing ? existing.id : 'duta-' + Date.now(),
      no: Number(payload.no) || (existing ? existing.no : db.duta_kampus.length + 1),
      nama_lengkap: (payload.nama_lengkap || '').trim(),
      gelar: (payload.gelar || 'Duta Kampus').trim(),
      nim: (payload.nim || '').trim(),
      fakultas: (payload.fakultas || '').trim(),
      jurusan: (payload.jurusan || '').trim(),
      semester: String(payload.semester || '1').trim(),
      jenis_kelamin: (payload.jenis_kelamin || 'Laki-laki').trim(),
      kewarganegaraan: (payload.kewarganegaraan || 'Indonesia').trim(),
      no_hp: (payload.no_hp || '-').trim(),
      email: (payload.email || '').trim()
    };
    if (!record.nama_lengkap || !record.nim) {
      return { ok: false, message: 'Nama Lengkap dan NIM wajib diisi.' };
    }
    if (existing) Object.assign(existing, record);
    else db.duta_kampus.push(record);
    pushNotification(existing ? 'Data Duta Diperbarui' : 'Duta Kampus Ditambahkan', `${record.nama_lengkap} (${record.gelar})`, 'duta');
    save();
    return { ok: true, data: record };
  }

  function deleteDuta(id) {
    if (!isSuperAdmin()) return { ok: false, message: 'Hanya Super Admin yang dapat menghapus Duta Kampus.' };
    db.duta_kampus = (db.duta_kampus || []).filter((d) => d.id !== id);
    save();
    return { ok: true };
  }

  function syncDataUrlToGoogleDrive(dataUrl, folder, fileName, mimeType = 'image/jpeg') {
    const webhookUrl = (db.unit_settings && db.unit_settings.gdrive_webhook_url || '').trim();
    if (!webhookUrl || !dataUrl) return;
    try {
      const base64 = String(dataUrl).includes(',') ? String(dataUrl).split(',')[1] : String(dataUrl);
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ folder, fileName, mimeType, base64 })
      }).catch((err) => console.warn('Google Drive dataUrl sync warning:', err));
    } catch (e) {
      console.warn('Google Drive sync error:', e);
    }
  }

  function syncAbsensiDayToGoogleDrive(tanggal) {
    const webhookUrl = (db.unit_settings && db.unit_settings.gdrive_webhook_url || '').trim();
    if (!webhookUrl) return { ok: false, message: 'URL Google Apps Script belum diatur di Pengaturan.' };
    const tgl = (tanggal || new Date().toISOString().slice(0, 10)).trim();
    const dutas = db.duta_kampus || [];
    const recs = (db.duta_absensi || []).filter((a) => a.tanggal === tgl).map((r) => {
      const d = dutas.find((x) => x.id === r.duta_id);
      return {
        tanggal: r.tanggal,
        nama_duta: d ? d.nama_lengkap : r.duta_id,
        nim: d ? d.nim : '',
        gelar: d ? d.gelar : '',
        status: r.status,
        jam_masuk: r.jam_masuk || '',
        coord_masuk: r.coord_masuk || '',
        jarak_masuk: r.jarak_masuk ?? '',
        jam_pulang: r.jam_pulang || '',
        coord_pulang: r.coord_pulang || '',
        jarak_pulang: r.jarak_pulang ?? '',
        keterangan: r.keterangan || ''
      };
    });
    const jsonStr = JSON.stringify({ tanggal: tgl, synced_at: new Date().toISOString(), total: recs.length, data: recs }, null, 2);
    const base64 = btoa(unescape(encodeURIComponent(jsonStr)));
    syncDataUrlToGoogleDrive(base64, 'duta_absensi_rekap', `Absensi_Duta_${tgl}.json`, 'application/json');
    return { ok: true, count: recs.length };
  }

  function saveDutaAbsensi(tanggal, records) {
    if (!Array.isArray(db.duta_absensi)) db.duta_absensi = [];
    const tgl = (tanggal || new Date().toISOString().slice(0, 10)).trim();
    const existingToday = db.duta_absensi.filter((a) => a.tanggal === tgl);
    const others = db.duta_absensi.filter((a) => a.tanggal !== tgl);
    const stamped = (records || []).map((r) => {
      const prev = existingToday.find((x) => x.duta_id === r.duta_id) || {};
      return {
        ...prev,
        id: `abs-${tgl}-${r.duta_id}`,
        tanggal: tgl,
        duta_id: r.duta_id,
        status: r.status || 'Hadir',
        jam_masuk: r.jam_masuk || prev.jam_masuk || new Date().toTimeString().slice(0, 5),
        jam_pulang: r.jam_pulang !== undefined ? r.jam_pulang : (prev.jam_pulang || ''),
        keterangan: (r.keterangan || '').trim()
      };
    });
    db.duta_absensi = [...stamped, ...others];
    pushNotification('Absensi Duta Disimpan', `Absensi tanggal ${tgl} (${stamped.length} Duta) berhasil dicatat.`, 'duta');
    save();
    syncAbsensiDayToGoogleDrive(tgl);
    return { ok: true };
  }

  function updateSingleDutaAbsensi(tanggal, dutaId, payload) {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat mengedit data absensi.' };
    }
    if (!Array.isArray(db.duta_absensi)) db.duta_absensi = [];
    const tgl = (tanggal || new Date().toISOString().slice(0, 10)).trim();
    const duta = (db.duta_kampus || []).find((d) => d.id === dutaId);
    let rec = db.duta_absensi.find((a) => a.tanggal === tgl && a.duta_id === dutaId);
    if (!rec) {
      rec = { id: `abs-${tgl}-${dutaId}`, tanggal: tgl, duta_id: dutaId };
      db.duta_absensi.unshift(rec);
    }
    rec.status = payload.status || rec.status || 'Hadir';
    rec.jam_masuk = payload.jam_masuk !== undefined ? payload.jam_masuk : (rec.jam_masuk || '');
    rec.jam_pulang = payload.jam_pulang !== undefined ? payload.jam_pulang : (rec.jam_pulang || '');
    rec.keterangan = (payload.keterangan !== undefined ? payload.keterangan : (rec.keterangan || '')).trim();
    pushNotification('Absensi Duta Diedit', `${duta ? duta.nama_lengkap : dutaId} (${tgl}) -> ${rec.status}`, 'duta');
    save();
    syncAbsensiDayToGoogleDrive(tgl);
    return { ok: true, data: rec };
  }

  function deleteDutaAbsensi(tanggal, dutaId) {
    if (!isDutaOrSuperAdmin()) {
      return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat menghapus data absensi.' };
    }
    const tgl = (tanggal || new Date().toISOString().slice(0, 10)).trim();
    const duta = (db.duta_kampus || []).find((d) => d.id === dutaId);
    db.duta_absensi = (db.duta_absensi || []).filter((a) => !(a.tanggal === tgl && a.duta_id === dutaId));
    pushNotification('Absensi Duta Dihapus', `${duta ? duta.nama_lengkap : dutaId} (${tgl})`, 'duta');
    save();
    syncAbsensiDayToGoogleDrive(tgl);
    return { ok: true };
  }

  function recordDutaFaceAbsensi({ duta_id, tanggal, tipe, jam, lat, lng, jarak_m, foto_data, keterangan }) {
    if (!Array.isArray(db.duta_absensi)) db.duta_absensi = [];
    const tgl = (tanggal || new Date().toISOString().slice(0, 10)).trim();
    const duta = (db.duta_kampus || []).find((d) => d.id === duta_id);
    if (!duta) return { ok: false, message: 'Duta Kampus tidak ditemukan.' };
    if (!foto_data) return { ok: false, message: 'Foto rekam wajah wajib diambil terlebih dahulu.' };

    let rec = db.duta_absensi.find((a) => a.tanggal === tgl && a.duta_id === duta_id);
    if (!rec) {
      rec = {
        id: `abs-${tgl}-${duta_id}`,
        tanggal: tgl,
        duta_id,
        status: 'Hadir',
        jam_masuk: '',
        jam_pulang: '',
        keterangan: ''
      };
      db.duta_absensi.unshift(rec);
    }

    const timeNow = jam || new Date().toTimeString().slice(0, 5);
    const coordStr = `${Number(lat).toFixed(6)}, ${Number(lng).toFixed(6)}`;
    rec.status = 'Hadir';
    if (keterangan && keterangan.trim()) rec.keterangan = keterangan.trim();

    if (tipe === 'pulang') {
      rec.jam_pulang = timeNow;
      rec.coord_pulang = coordStr;
      rec.jarak_pulang = Math.round(jarak_m || 0);
      rec.foto_pulang = foto_data;
    } else {
      rec.jam_masuk = timeNow;
      rec.coord_masuk = coordStr;
      rec.jarak_masuk = Math.round(jarak_m || 0);
      rec.foto_masuk = foto_data;
    }

    const safeName = (duta.nama_lengkap || duta_id).replace(/[^a-zA-Z0-9_-]/g, '_');
    syncDataUrlToGoogleDrive(foto_data, 'duta_absensi_foto', `${tgl}_${tipe}_${safeName}.jpg`, 'image/jpeg');

    // Jaga ukuran dokumen duta_absensi di bawah batas 1MB Firestore dengan memangkas foto lama jika > 700KB
    try {
      if (JSON.stringify(db.duta_absensi).length > 700000) {
        for (let i = db.duta_absensi.length - 1; i >= 0; i--) {
          if (db.duta_absensi[i].id === rec.id) continue;
          if (db.duta_absensi[i].foto_masuk || db.duta_absensi[i].foto_pulang) {
            delete db.duta_absensi[i].foto_masuk;
            delete db.duta_absensi[i].foto_pulang;
          }
          if (JSON.stringify(db.duta_absensi).length <= 650000) break;
        }
      }
    } catch (_) {}

    pushNotification(
      `Absen ${tipe === 'pulang' ? 'Pulang' : 'Masuk'} Duta`,
      `${duta.nama_lengkap} (${timeNow} • ${Math.round(jarak_m || 0)}m dari Gedung Siber)`,
      'duta'
    );
    save();
    syncAbsensiDayToGoogleDrive(tgl);
    return { ok: true, data: rec };
  }

  function addDutaLaporan(payload) {
    if (!Array.isArray(db.duta_laporan)) db.duta_laporan = [];
    const duta = (db.duta_kampus || []).find((d) => d.id === payload.duta_id);
    const record = {
      id: 'dlap-' + Date.now(),
      duta_id: payload.duta_id,
      nama_duta: duta ? duta.nama_lengkap : (payload.nama_duta || '-'),
      gelar: duta ? duta.gelar : '',
      kewarganegaraan: duta ? duta.kewarganegaraan : 'Indonesia',
      tanggal: payload.tanggal || new Date().toISOString().slice(0, 10),
      jam_mulai: payload.jam_mulai || '08:00',
      jam_selesai: payload.jam_selesai || '16:00',
      lokasi_tugas: (payload.lokasi_tugas || 'Ruang Layanan Admisi').trim(),
      uraian_kegiatan: (payload.uraian_kegiatan || '').trim(),
      output_capaian: (payload.output_capaian || '').trim(),
      berkas_nama: payload.berkas_nama || '',
      berkas_data: payload.berkas_data || '',
      created_at: new Date().toISOString()
    };
    db.duta_laporan.unshift(record);
    pushNotification('Laporan Harian Duta', `${record.nama_duta}: ${record.lokasi_tugas}`, 'duta');
    save();
    return { ok: true, data: record };
  }

  function deleteDutaLaporan(id) {
    if (!isDutaOrSuperAdmin()) return { ok: false, message: 'Hanya Super Admin atau Duta yang dapat menghapus laporan.' };
    db.duta_laporan = (db.duta_laporan || []).filter((l) => l.id !== id);
    save();
    return { ok: true };
  }

  return {
    getDB,
    initCloudSync,
    getCloudStatus,
    uploadAttachment,
    resolveFileUrl,
    logActivity,
    getSession,
    login,
    logout,
    addAuthUser,
    updateAuthUser,
    changeOwnPassword,
    getOwnProfile,
    updateOwnProfile,
    deleteAuthUser,
    getRole,
    getRoleConfig,
    isSuperAdmin,
    getDutaSessionId,
    resetDutaPassword,
    resetSimulation,
    markAllNotificationsRead,
    getRkklMetrics,
    getTotalKeuanganSummary,
    ensureRkkl2026Master,
    getRpdData,
    saveRpdData,
    getRkklRevisiData,
    saveRkklRevisiData,
    addMasterRkkl,
    updateMasterRkkl,
    saveRkklComponents,
    deleteMasterRkkl,
    addKegiatanRAB,
    updateKegiatanRAB,
    updateKegiatanStatus,
    updateTrackingBerkas,
    recordLPJ,
    deleteKegiatanRAB,
    getNextAgendaNumber,
    classifySuratMasukAgenda,
    syncExistingSuratMasukToCalendar,
    clearAutoSuratSchedules,
    clearAllJadwalSosialisasi,
    getNextSuratKeluarNumber,
    isNomorSuratUsed,
    addSuratMasuk,
    updateSuratMasuk,
    deleteSuratMasuk,
    updateDisposisi,
    addSuratKeluar,
    updateSuratKeluar,
    deleteSuratKeluar,
    toggleStatusSuratKeluar,
    addLinkPromosi,
    addLinkPromosiBatch,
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
    copyPmbProdiToYear,
    restoreDatabaseJSON,
    backupJsonToGoogleDrive,
    checkAndRunAutoDriveBackup,
    upsertSosmedAccount,
    deleteSosmedAccount,
    addSosmedPost,
    updateSosmedPostStatus,
    deleteSosmedPost,
    saveSosmedWebhook,
    upsertDuta,
    deleteDuta,
    saveDutaAbsensi,
    updateSingleDutaAbsensi,
    deleteDutaAbsensi,
    syncAbsensiDayToGoogleDrive,
    recordDutaFaceAbsensi,
    addDutaLaporan,
    deleteDutaLaporan,
    addSurveyKepuasan,
    deleteSurveyKepuasan,
    upsertCollectionItem,
    deleteCollectionItem,
    submitKontenRevisionLink
  };
})();
