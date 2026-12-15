// Vercel Serverless Function: Pengingat Otomatis WA Duta Kampus
// Jadwal: Senin–Jumat, 07:30 WIB (Absen Masuk) & 16:00 WIB (Absen Pulang)
// Libur otomatis: Sabtu & Minggu

function getJakartaTimeInfo(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour);
  const minute = Number(parts.minute);
  const weekday = parts.weekday; // Mon, Tue, Wed, Thu, Fri, Sat, Sun
  const isWeekend = weekday === 'Sat' || weekday === 'Sun';
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  return { weekday, isWeekend, hour, minute, dateStr };
}

function normalizeWa(phone) {
  let cleaned = String(phone || '').replace(/\D/g, '');
  if (cleaned.startsWith('0')) cleaned = '62' + cleaned.slice(1);
  if (!cleaned.startsWith('62') && cleaned.length > 0) cleaned = '62' + cleaned;
  return cleaned.length >= 9 ? cleaned : '';
}

async function fetchDutaNumbersFromFirestore() {
  const projectId = process.env.FIREBASE_PROJECT_ID || 'admisisuperapps';
  const apiKey = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyAIC9oXg1Y-0DAhFG93o-d7UiI_5gBkn9g';
  let idToken = process.env.FIREBASE_ID_TOKEN || '';

  // Ambil idToken Anonymous Auth jika Anonymous Auth aktif di Firebase
  if (!idToken && apiKey) {
    const authRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true }),
      }
    );
    if (authRes.ok) {
      const authJson = await authRes.json();
      idToken = authJson.idToken || '';
    }
  }

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/admisi_db/duta_kampus`;
  const headers = idToken ? { Authorization: `Bearer ${idToken}` } : {};
  const res = await fetch(url, { headers });
  if (!res.ok) return { numbers: [], source: 'firestore_error', status: res.status };

  const doc = await res.json();
  const values = doc?.fields?.payload?.arrayValue?.values || [];
  const numbers = values
    .map((item) => item?.mapValue?.fields?.no_hp?.stringValue || '')
    .map(normalizeWa)
    .filter(Boolean);

  return { numbers: Array.from(new Set(numbers)), source: 'firestore' };
}

async function sendViaGateway(numbers, message, override = {}) {
  const provider = (override.provider || process.env.WA_GATEWAY_PROVIDER || 'fonnte').toLowerCase();
  const rawToken = (override.token || process.env.WA_GATEWAY_TOKEN || process.env.FONNTE_TOKEN || '').trim();
  const token = provider === 'webhook' ? '' : rawToken;
  const webhookUrl = provider === 'webhook' ? rawToken || process.env.WA_GATEWAY_WEBHOOK_URL || '' : process.env.WA_GATEWAY_WEBHOOK_URL || '';

  if (!token && !webhookUrl) {
    return {
      ok: false,
      status: 400,
      error: 'WA_GATEWAY_TOKEN (atau FONNTE_TOKEN) belum diset di Environment Variables Vercel.',
    };
  }

  if (provider === 'webhook' || webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: token } : {}),
      },
      body: JSON.stringify({ targets: numbers, message }),
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, provider: 'webhook', response: text };
  }

  if (provider === 'wablas') {
    const results = [];
    for (const target of numbers) {
      const res = await fetch('https://pati.wablas.com/api/send-message', {
        method: 'POST',
        headers: {
          Authorization: token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone: target, message }),
      });
      results.push({ target, status: res.status });
    }
    return { ok: true, status: 200, provider: 'wablas', results };
  }

  // Default: Fonnte (supports comma-separated targets in one request)
  const form = new URLSearchParams();
  form.append('target', numbers.join(','));
  form.append('message', message);
  form.append('countryCode', '62');

  const res = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: { Authorization: token },
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  const ok = res.ok && data?.status !== false;
  return {
    ok,
    status: res.status,
    provider: 'fonnte',
    error: ok ? undefined : data?.reason || data?.detail || 'Fonnte menolak permintaan.',
    data,
  };
}

module.exports = async function handler(req, res) {
  const cronSecret = process.env.CRON_SECRET;
  if (req.method !== 'POST' && cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  let body = {};
  if (req.method === 'POST') {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  }

  const info = getJakartaTimeInfo();
  const force = req.query?.force === '1' || req.query?.force === 'true' || body?.force === true;

  if (info.isWeekend && !force) {
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: `Hari libur (${info.weekday}), pengingat hanya aktif Senin–Jumat.`,
      jakartaTime: info,
    });
  }

  const slotParam = (req.query?.slot || body?.slot || '').toLowerCase();
  const slot = slotParam === 'pagi' || slotParam === 'sore' ? slotParam : info.hour < 12 ? 'pagi' : 'sore';

  const msgPagi =
    process.env.WA_MSG_PAGI ||
    "Assalamu'alaikum Wr. Wb.\nPengingat Absen Masuk Duta Kampus UIN Siber Syekh Nurjati Cirebon (07:30 WIB).\nSilakan segera melakukan Absen Masuk (GPS + Rekam Wajah) melalui Admisi Superapps. Semangat bertugas!";

  const msgSore =
    process.env.WA_MSG_SORE ||
    "Assalamu'alaikum Wr. Wb.\nPengingat Absen Pulang Duta Kampus UIN Siber Syekh Nurjati Cirebon (16:00 WIB).\nJangan lupa mengisi Laporan Harian terlebih dahulu sebelum melakukan Absen Pulang di Admisi Superapps. Terima kasih.";

  const message = (body?.message || '').trim() || (slot === 'pagi' ? msgPagi : msgSore);

  const dryrun = req.query?.dryrun === '1' || req.query?.dryrun === 'true';
  let numbers = Array.isArray(body?.targets)
    ? body.targets.map(normalizeWa).filter(Boolean)
    : [];
  let source = numbers.length > 0 ? 'request' : '';
  if (numbers.length === 0) {
    const fsRes = await fetchDutaNumbersFromFirestore();
    if (fsRes.numbers.length > 0) {
      numbers = fsRes.numbers;
      source = fsRes.source;
    }
  }
  if (numbers.length === 0 && process.env.DUTA_WA_NUMBERS) {
    numbers = process.env.DUTA_WA_NUMBERS.split(',').map(normalizeWa).filter(Boolean);
    if (numbers.length > 0) source = 'env';
  }

  if (dryrun) {
    return res.status(200).json({
      ok: numbers.length > 0,
      dryrun: true,
      source: source || 'none',
      recipientCount: numbers.length,
      hasToken: Boolean(process.env.WA_GATEWAY_TOKEN || process.env.FONNTE_TOKEN),
    });
  }

  if (numbers.length === 0) {
    return res.status(200).json({
      ok: false,
      slot,
      error: 'Tidak ada nomor WA Duta ditemukan (pastikan Anonymous Auth Firebase aktif atau DUTA_WA_NUMBERS diisi).',
    });
  }

  const result = await sendViaGateway(numbers, message, {
    provider: body?.provider,
    token: body?.token,
  });
  return res.status(result.ok ? 200 : 400).json({
    ...result,
    slot,
    date: info.dateStr,
    weekday: info.weekday,
    recipientCount: numbers.length,
  });
};
