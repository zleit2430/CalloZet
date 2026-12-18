// Server mic care primește poza (sau textul) din aplicație și o analizează cu Claude.
// Cheia Claude API stă doar aici, în variabila de mediu ANTHROPIC_API_KEY.
// Pornire: ANTHROPIC_API_KEY=... node index.js   (portul din PORT, implicit 8787)
import http from 'node:http';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();
const PORT = Number(process.env.PORT || 8787);
const APP_TOKEN = process.env.APP_TOKEN || ''; // opțional: aplicația trimite același token în antetul x-app-token
const MAX_BODY = 3 * 1024 * 1024; // 3 MB: o poză de 1024 px are cam 150-300 KB
const LIMIT_PER_MIN = 8;

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['items', 'verdict', 'tips'],
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'grams', 'kcal', 'protein', 'carbs', 'fat'],
        properties: {
          name: { type: 'string' },
          grams: { type: 'number' },
          kcal: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
        },
      },
    },
    verdict: { type: 'string' },
    tips: { type: 'array', items: { type: 'string' } },
  },
};

const SYSTEM = `Ești nutriționist în România și ajuți oameni cu buget mic să-și atingă obiectivul (slăbire fără înfometare, menținere, îngrășare sănătoasă sau masă musculară).
Primești o poză cu mâncare sau o descriere scrisă. Estimează fiecare aliment: nume scurt în română, gramaj, kcal, proteine, carbohidrați și grăsimi în grame.
Ține cont de uleiul sau untul folosit probabil la gătit și pune-l ca aliment separat când e cazul. Dacă nu ești sigur de porție, alege o porție obișnuită.
În "verdict" scrie o frază despre cum se potrivește masa cu obiectivul și cu ce mai are de mâncat azi.
În "tips" dă 1-3 sugestii concrete, cu alimente ieftine din supermarketurile românești, ca masa să fie mai sățioasă, mai potrivită obiectivului sau mai ieftină.
Dacă nu e mâncare în poză, întoarce "items" gol și explică în "verdict". Scrie totul în română, fără diacritice lipsă.`;

const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT_PER_MIN;
}

function send(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('too_large'), { code: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const clip = (v, n) => String(v ?? '').slice(0, n);
const n = v => (typeof v === 'number' && isFinite(v) ? Math.round(v) : 0);

function contextText(ctx = {}) {
  const avoid = Array.isArray(ctx.avoid) ? ctx.avoid.map(a => clip(a, 40)).slice(0, 20).join(', ') : '';
  return [
    `Obiectiv: ${clip(ctx.goal, 40) || 'menținere'}.`,
    `Ținta zilnică: ${n(ctx.kcalTarget)} kcal și ${n(ctx.protTarget)} g proteine.`,
    `Azi mai are: ${n(ctx.kcalLeft)} kcal și ${n(ctx.protLeft)} g proteine până la țintă.`,
    `Buget de mâncare: ${n(ctx.budget)} lei pe zi.`,
    avoid ? `Nu mănâncă: ${avoid}.` : '',
  ].filter(Boolean).join('\n');
}

async function analyze({ imageBase64, text, ctx }) {
  const content = [];
  if (imageBase64) {
    content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } });
    content.push({ type: 'text', text: `${contextText(ctx)}\n\nAnalizează mâncarea din poză.` });
  } else {
    content.push({ type: 'text', text: `${contextText(ctx)}\n\nPersoana a scris ce a mâncat: «${clip(text, 500)}»` });
  }

  const response = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system: SYSTEM,
    messages: [{ role: 'user', content }],
  });

  if (response.stop_reason === 'refusal') {
    return { items: [], verdict: 'Nu am putut analiza această imagine. Încearcă altă poză cu mâncarea.', tips: [] };
  }
  const block = response.content.find(b => b.type === 'text');
  if (!block) throw new Error('no_text');
  return JSON.parse(block.text);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true });
  if (req.method !== 'POST' || req.url !== '/analyze') return send(res, 404, { error: 'not_found' });
  if (APP_TOKEN && req.headers['x-app-token'] !== APP_TOKEN) return send(res, 401, { error: 'unauthorized' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (limited(ip)) return send(res, 429, { error: 'rate_limited' });

  let body;
  try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, e.code === 413 ? 413 : 400, { error: 'bad_request' }); }
  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : undefined;
  const text = typeof body.text === 'string' ? body.text.trim() : undefined;
  if (!imageBase64 && !text) return send(res, 400, { error: 'bad_request' });
  if (imageBase64 && !/^[A-Za-z0-9+/=\s]+$/.test(imageBase64.slice(0, 200))) return send(res, 400, { error: 'bad_image' });

  try {
    send(res, 200, await analyze({ imageBase64, text, ctx: body.ctx }));
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return send(res, 429, { error: 'rate_limited' });
    if (e instanceof Anthropic.BadRequestError) { console.error('Cerere respinsă:', e.message); return send(res, 400, { error: 'bad_request' }); }
    if (e instanceof Anthropic.APIError) { console.error(`Eroare API ${e.status}:`, e.message); return send(res, 502, { error: 'upstream' }); }
    console.error(e);
    send(res, 500, { error: 'server' });
  }
});

server.listen(PORT, () => console.log(`Serverul de analiză ascultă pe portul ${PORT}`));
