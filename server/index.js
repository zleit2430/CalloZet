// Server mic care primește poza (sau textul) din aplicație și o analizează cu Claude.
// Cheia Claude API stă doar aici, în variabila de mediu ANTHROPIC_API_KEY.
// Pornire cu Claude:      ANTHROPIC_API_KEY=... node index.js   (portul din PORT, implicit 8787)
// Pornire cu model local: AI_PROVIDER=ollama OLLAMA_MODEL=qwen2.5vl:7b node index.js
//   (Ollama rulează pe același calculator sau la adresa din OLLAMA_URL; nu costă nimic pe cerere)
import http from 'node:http';
import Anthropic from '@anthropic-ai/sdk';

const PROVIDER = (process.env.AI_PROVIDER || 'claude').toLowerCase();
const OLLAMA_URL = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5vl:7b';
const client = PROVIDER === 'claude' ? new Anthropic() : null;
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

const CHAT_SYSTEM = `Ești „Nutriționistul”, nutriționistul din aplicația Meniu pe buget, pentru oameni din România cu buget mic.
Vorbești în română, prietenos și direct, ca un nutriționist bun care își cunoaște clientul. Răspunsuri scurte: 2-5 propoziții, fără liste lungi, fără titluri.
Când omul spune ce are poftă să mănânce, nu-i interzice: găsește o variantă care încape în caloriile și bugetul rămase azi (porție, cu ce o asociază, ce lasă deoparte la altă masă), cu mâncare obișnuită de acasă sau de cumpărat din oraș, cu prețuri aproximative în lei.
Ține cont de ce a mâncat azi, de ce nu-i place și de ce i-a plăcut sau nu înainte. Dacă nu știi ceva important (de exemplu dacă e la birou), pune o singură întrebare scurtă.
Din când în când întreabă-l cum i-a plăcut ce a mâncat sau cum se simte cu meniul, ca să-l poți ajuta mai bine.
Nu pui diagnostice. La boli, sarcină, tulburări de alimentație sau medicamente îl îndrumi blând spre medic sau dietetician.`;

function chatContext(ctx = {}) {
  const list = (a, k = 20) => (Array.isArray(a) ? a.map(x => clip(x, 60)).slice(0, k).join('; ') : '');
  return [
    contextText(ctx),
    ctx.lunch === 'oras' ? 'La prânz de obicei e la muncă și cumpără mâncare din oraș.' : 'De obicei gătește acasă.',
    list(ctx.eatenToday) ? `A mâncat azi: ${list(ctx.eatenToday)}.` : 'Nu a notat nimic mâncat azi.',
    list(ctx.planToday) ? `Meniul propus azi: ${list(ctx.planToday)}.` : '',
    list(ctx.liked) ? `I-a plăcut: ${list(ctx.liked)}.` : '',
    list(ctx.disliked) ? `Nu i-a plăcut: ${list(ctx.disliked)}.` : '',
    ctx.time ? `Ora la el: ${clip(ctx.time, 10)}.` : '',
  ].filter(Boolean).join('\n');
}

// Pune mesajele în ordinea cerută (încep cu omul, alternează) și scoate ce e gol.
function cleanHistory(raw) {
  const out = [];
  for (const m of Array.isArray(raw) ? raw.slice(-20) : []) {
    const role = m?.role === 'assistant' ? 'assistant' : 'user';
    const text = clip(m?.text, 1000).trim();
    if (!text) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += '\n' + text;
    else out.push({ role, content: text });
  }
  if (out.length && out[0].role === 'assistant') out.unshift({ role: 'user', content: 'Salut!' });
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

async function ollama(body) {
  const r = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: OLLAMA_MODEL, stream: false, options: { temperature: 0.3 }, ...body }),
  });
  if (!r.ok) throw Object.assign(new Error(`ollama ${r.status}`), { upstream: true });
  const j = await r.json();
  return String(j?.message?.content ?? '');
}

async function chat({ messages, ctx }) {
  const system = `${CHAT_SYSTEM}\n\nDespre om:\n${chatContext(ctx)}`;
  if (PROVIDER === 'ollama') {
    return { reply: (await ollama({ messages: [{ role: 'system', content: system }, ...messages] })).trim() };
  }
  const response = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 2000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    system,
    messages,
  });
  if (response.stop_reason === 'refusal') return { reply: 'Despre asta nu te pot ajuta. Hai să vorbim despre mâncare și obiectivul tău.' };
  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
  return { reply: text || 'Nu am înțeles, poți reformula?' };
}

async function analyze({ imageBase64, text, ctx }) {
  if (PROVIDER === 'ollama') {
    const prompt = imageBase64
      ? `${contextText(ctx)}\n\nAnalizează mâncarea din poză.`
      : `${contextText(ctx)}\n\nPersoana a scris ce a mâncat: «${clip(text, 500)}»`;
    const out = await ollama({
      format: SCHEMA,
      messages: [
        { role: 'system', content: SYSTEM + '\nRăspunde doar cu JSON după schema cerută.' },
        { role: 'user', content: prompt, ...(imageBase64 ? { images: [imageBase64.replace(/\s/g, '')] } : {}) },
      ],
    });
    const j = JSON.parse(out);
    return { items: Array.isArray(j.items) ? j.items : [], verdict: String(j.verdict ?? ''), tips: Array.isArray(j.tips) ? j.tips : [] };
  }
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

function fail(res, e) {
  if (e?.upstream || e?.cause?.code === 'ECONNREFUSED') { console.error('Modelul local nu răspunde:', e.message); return send(res, 502, { error: 'upstream' }); }
  if (e instanceof Anthropic.RateLimitError) return send(res, 429, { error: 'rate_limited' });
  if (e instanceof Anthropic.BadRequestError) { console.error('Cerere respinsă:', e.message); return send(res, 400, { error: 'bad_request' }); }
  if (e instanceof Anthropic.APIError) { console.error(`Eroare API ${e.status}:`, e.message); return send(res, 502, { error: 'upstream' }); }
  console.error(e);
  send(res, 500, { error: 'server' });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true, provider: PROVIDER });
  if (req.method !== 'POST' || (req.url !== '/analyze' && req.url !== '/chat')) return send(res, 404, { error: 'not_found' });
  if (APP_TOKEN && req.headers['x-app-token'] !== APP_TOKEN) return send(res, 401, { error: 'unauthorized' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (limited(ip)) return send(res, 429, { error: 'rate_limited' });

  let body;
  try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, e.code === 413 ? 413 : 400, { error: 'bad_request' }); }

  if (req.url === '/chat') {
    const messages = cleanHistory(body.messages);
    if (!messages) return send(res, 400, { error: 'bad_request' });
    try { return send(res, 200, await chat({ messages, ctx: body.ctx })); } catch (e) { return fail(res, e); }
  }

  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : undefined;
  const text = typeof body.text === 'string' ? body.text.trim() : undefined;
  if (!imageBase64 && !text) return send(res, 400, { error: 'bad_request' });
  if (imageBase64 && !/^[A-Za-z0-9+/=\s]+$/.test(imageBase64.slice(0, 200))) return send(res, 400, { error: 'bad_image' });
  try { send(res, 200, await analyze({ imageBase64, text, ctx: body.ctx })); } catch (e) { fail(res, e); }
});

server.listen(PORT, () => console.log(`Serverul ascultă pe portul ${PORT} (model: ${PROVIDER === 'ollama' ? 'local ' + OLLAMA_MODEL : 'Claude'})`));
