// Vercel Serverless Function: Publish Berita + Upload Foto 1-Klik ke Website PMB (WordPress REST API)
// Membutuhkan Username WordPress & Application Password (Users -> Profile -> Application Passwords).

const WP_BASE = 'https://pmb.uinssc.ac.id/wp-json/wp/v2';

function parseDataUrl(dataUrl) {
  const m = String(dataUrl || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!m) return null;
  return {
    mime: m[1],
    buffer: Buffer.from(m[2], 'base64'),
    ext: m[1].includes('png') ? 'png' : m[1].includes('webp') ? 'webp' : 'jpg'
  };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method Not Allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const wpUser = String(body.wpUser || process.env.WP_PMB_USER || '').trim();
    const wpAppPassword = String(body.wpAppPassword || process.env.WP_PMB_APP_PASSWORD || '').trim();
    const title = String(body.title || '').trim();
    const contentText = String(body.content || '').trim();
    const status = body.status === 'publish' ? 'publish' : 'draft';
    const photos = Array.isArray(body.photos) ? body.photos : [];
    const photoCredit = String(body.photoCredit || 'Tim Dokumentasi Admisi UINSSC').trim();

    if (!wpUser || !wpAppPassword) {
      return res.status(400).json({
        ok: false,
        error: 'Username WordPress dan Application Password wajib diisi.'
      });
    }
    if (!title || !contentText) {
      return res.status(400).json({
        ok: false,
        error: 'Judul dan isi berita wajib diisi.'
      });
    }

    const authHeader = 'Basic ' + Buffer.from(`${wpUser}:${wpAppPassword}`).toString('base64');

    // 1. Upload foto dokumentasi ke WordPress Media Library
    const uploadedMedia = [];
    for (let i = 0; i < photos.length; i++) {
      const parsed = parseDataUrl(photos[i]?.dataUrl);
      if (!parsed) continue;
      const filename = `berita-admisi-${Date.now()}-${i + 1}.${parsed.ext}`;
      const mediaResp = await fetch(`${WP_BASE}/media`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': parsed.mime,
          'Content-Disposition': `attachment; filename="${filename}"`,
          'User-Agent': 'AdmisiSuperapps/1.0'
        },
        body: parsed.buffer
      });
      if (!mediaResp.ok) {
        const errText = await mediaResp.text().catch(() => '');
        return res.status(mediaResp.status).json({
          ok: false,
          error: `Gagal upload foto ke-${i + 1} ke WordPress (HTTP ${mediaResp.status}). Pastikan Application Password benar & user punya izin upload media. ${errText.slice(0, 140)}`
        });
      }
      const mediaJson = await mediaResp.json();
      uploadedMedia.push({
        id: mediaJson.id,
        url: mediaJson.source_url,
        caption: String(photos[i]?.caption || '').trim()
      });
    }

    // 2. Cari ID kategori "Berita" jika tersedia
    let categoryIds = [];
    try {
      const catResp = await fetch(`${WP_BASE}/categories?search=Berita&per_page=10`, {
        headers: { 'Authorization': authHeader, 'User-Agent': 'AdmisiSuperapps/1.0' }
      });
      if (catResp.ok) {
        const cats = await catResp.json();
        const beritaCat = Array.isArray(cats)
          ? cats.find((c) => String(c.name || '').toLowerCase() === 'berita') || cats[0]
          : null;
        if (beritaCat?.id) categoryIds = [beritaCat.id];
      }
    } catch (_) {}

    // 3. Susun HTML konten + galeri foto tambahan
    const paragraphs = contentText
      .split(/\n{2,}/)
      .map((p) => `<p>${escapeHtml(p.trim()).replace(/\n/g, '<br />')}</p>`)
      .join('\n');

    const extraGalleryHtml = uploadedMedia.length > 1
      ? '\n' + uploadedMedia.slice(1).map((m, idx) => `
          <figure class="wp-block-image size-large">
            <img src="${escapeHtml(m.url)}" alt="${escapeHtml(m.caption || `Dokumentasi ${idx + 2}`)}" />
            <figcaption>${escapeHtml(m.caption || 'Dokumentasi kegiatan')} (${escapeHtml(photoCredit)})</figcaption>
          </figure>
        `).join('\n')
      : '';

    const postPayload = {
      title,
      content: paragraphs + extraGalleryHtml,
      status
    };
    if (uploadedMedia[0]?.id) postPayload.featured_media = uploadedMedia[0].id;
    if (categoryIds.length > 0) postPayload.categories = categoryIds;

    const postResp = await fetch(`${WP_BASE}/posts`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
        'User-Agent': 'AdmisiSuperapps/1.0'
      },
      body: JSON.stringify(postPayload)
    });

    const postData = await postResp.json().catch(() => ({}));
    if (!postResp.ok) {
      return res.status(postResp.status).json({
        ok: false,
        error: postData?.message || `Gagal membuat postingan WordPress (HTTP ${postResp.status}).`
      });
    }

    return res.status(200).json({
      ok: true,
      id: postData.id,
      status: postData.status,
      link: postData.link || '',
      editLink: `https://pmb.uinssc.ac.id/wp-admin/post.php?post=${postData.id}&action=edit`,
      uploadedPhotos: uploadedMedia.length
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Terjadi kesalahan saat mengirim berita ke WordPress PMB.'
    });
  }
};
