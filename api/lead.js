// Vercel serverless function: receives a one-page lead and posts it to Telegram.
// Required env vars (Vercel > Settings > Environment Variables):
//   TELEGRAM_BOT_TOKEN  (from @BotFather)
//   TELEGRAM_CHAT_ID    (your Telegram user id or group id)

const MAX = 300;
const clean = (v) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, MAX);
const esc = (s) => s.replace(/&/g, '&amp;');

const ALLOWED = ['https://pixelstudioo.fr', 'https://www.pixelstudioo.fr'];

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  if (ALLOWED.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};

  // Honeypot: bots fill hidden fields, humans don't.
  if (body.website) {
    res.status(200).json({ ok: true });
    return;
  }

  const nom = clean(body.nom);
  const tel = clean(body.tel).replace(/[^\d+ ]/g, '');
  if (!nom || tel.replace(/\D/g, '').length < 8) {
    res.status(400).json({ ok: false, error: 'missing' });
    return;
  }

  // CRM Pixeldor : le lead y est enregistré et c'est le CRM qui poste dans Telegram (boutons Je prends / Qualifié / Disqualifié).
  // Si le CRM ne répond pas, on retombe sur le message Telegram simple ci-dessous : aucun lead n'est perdu.
  const crmUrl = process.env.CRM_INGEST_URL;
  const crmKey = process.env.CRM_INGEST_KEY;
  if (crmUrl && crmKey) {
    try {
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), 6000);
      const r = await fetch(crmUrl, {
        method: 'POST',
        signal: ac.signal,
        headers: { 'Content-Type': 'application/json', 'x-key': crmKey },
        body: JSON.stringify({
          name: nom,
          phone: tel,
          company: clean(body.entreprise),
          sector: clean(body.secteur),
          answers: (Array.isArray(body.answers) ? body.answers.slice(0, 12) : [])
            .filter((a) => a && a.q).map((a) => ({ q: clean(a.q), a: clean(a.r) })),
          web: {
            fbp: clean(body.fbp),
            fbc: clean(body.fbc),
            url: clean(body.url),
            ip: String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(),
            ua: clean(req.headers['user-agent']),
            offre: clean(body.offre),
            utm_source: clean(body.utm_source),
            utm_campaign: clean(body.utm_campaign),
            utm_content: clean(body.utm_content),
          },
        }),
      });
      clearTimeout(timer);
      if (r.ok) {
        res.status(200).json({ ok: true });
        return;
      }
    } catch (e) { /* on continue avec Telegram */ }
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    res.status(500).json({ ok: false, error: 'not_configured' });
    return;
  }

  const answers = Array.isArray(body.answers) ? body.answers.slice(0, 12) : [];
  const digits = tel.replace(/\D/g, '');
  const waNum = digits.startsWith('0') ? '212' + digits.slice(1) : digits;

  const lines = [
    '🔔 <b>Nouveau lead : ' + esc(clean(body.offre) || 'one page') + '</b>',
    '',
    '👤 ' + esc(nom),
    '📞 ' + esc(tel) + '  ·  <a href="https://wa.me/' + waNum + '">WhatsApp</a>',
  ];
  if (body.entreprise) lines.push('🏢 ' + esc(clean(body.entreprise)));
  if (body.secteur) lines.push('🧰 ' + esc(clean(body.secteur)));
  lines.push('');
  answers.forEach((a) => {
    if (a && a.q) lines.push('• ' + esc(clean(a.q)) + ' : <b>' + esc(clean(a.r)) + '</b>');
  });
  const src = [body.utm_source, body.utm_campaign, body.utm_content].map(clean).filter(Boolean);
  if (src.length) lines.push('', '📣 ' + esc(src.join(' / ')));

  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch (e) {
    res.status(502).json({ ok: false });
  }
};
