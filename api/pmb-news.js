// Vercel Serverless Function: Proxy WordPress REST API (https://pmb.uinssc.ac.id)
// Mengambil daftar berita terbaru yang sudah dipublish agar otomatis terekap di Rekap Link Berita.

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .trim();
}

const ALLOWED_ORIGINS = [
  'https://admisisuperapps.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:5500'
];

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://admisisuperapps.vercel.app');
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const perPage = Math.min(Math.max(Number(req.query?.per_page) || 20, 1), 50);
  const wpUrl = `https://pmb.uinssc.ac.id/wp-json/wp/v2/posts?per_page=${perPage}&_embed=author`;

  try {
    const resp = await fetch(wpUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'AdmisiSuperapps/1.0'
      }
    });
    if (!resp.ok) {
      return res.status(resp.status).json({
        ok: false,
        error: `Gagal mengambil data dari Website PMB (HTTP ${resp.status})`
      });
    }
    const rawPosts = await resp.json();
    const posts = Array.isArray(rawPosts)
      ? rawPosts.map((p) => ({
          wp_id: p.id,
          judul: decodeHtmlEntities(p.title?.rendered || ''),
          url: p.link || '',
          tanggal_upload: String(p.date || '').slice(0, 10),
          pic: p._embedded?.author?.[0]?.name || 'Website PMB UINSSC',
          nama_media: 'Website PMB UINSSC'
        })).filter((p) => p.judul && p.url)
      : [];

    return res.status(200).json({ ok: true, count: posts.length, posts });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Gagal menghubungi Website PMB.'
    });
  }
};
