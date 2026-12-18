// Trimite poza (sau textul) la serverul nostru, care o analizează cu Claude.
// Cheia Claude API stă doar pe server, niciodată în aplicație.

export interface AnalyzeItem { name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number }
export interface AnalyzeResult { items: AnalyzeItem[]; verdict: string; tips: string[] }

export interface AnalyzeContext {
  goal: string; kcalTarget: number; protTarget: number; kcalLeft: number; protLeft: number; budget: number; avoid: string[];
}

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const APP_TOKEN = process.env.EXPO_PUBLIC_APP_TOKEN;

export class AnalyzeError extends Error {
  constructor(public code: 'no_server' | 'network' | 'server' | 'rate_limited', msg: string) { super(msg); }
}

async function post(path: string, body: unknown): Promise<Response> {
  if (!API_URL) throw new AnalyzeError('no_server', 'Serverul nu e configurat încă.');
  let res: Response;
  try {
    res = await fetch(`${API_URL.replace(/\/$/, '')}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(APP_TOKEN ? { 'x-app-token': APP_TOKEN } : {}) },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AnalyzeError('network', 'Nu am putut ajunge la server. Verifică internetul.');
  }
  if (res.status === 429) throw new AnalyzeError('rate_limited', 'Prea multe cereri într-un timp scurt. Încearcă din nou peste un minut.');
  if (!res.ok) throw new AnalyzeError('server', 'Serverul nu a putut răspunde. Încearcă din nou.');
  return res;
}

export interface ChatContext {
  goal: string; kcalTarget: number; protTarget: number; kcalLeft: number; protLeft: number; budget: number;
  lunch: string; avoid: string[]; liked: string[]; disliked: string[]; eatenToday: string[]; planToday: string[]; time: string;
}
export async function chatNutri(history: { role: 'user' | 'assistant'; text: string }[], ctx: ChatContext): Promise<string> {
  const res = await post('/chat', { messages: history.slice(-20), ctx });
  const r = (await res.json()) as { reply?: unknown };
  return String(r.reply ?? '').slice(0, 2000);
}

export async function analyzeFood(input: { imageBase64?: string; text?: string }, ctx: AnalyzeContext): Promise<AnalyzeResult> {
  if (!API_URL) throw new AnalyzeError('no_server', 'Serverul pentru analiză nu e configurat încă.');
  let res: Response;
  try {
    res = await fetch(`${API_URL.replace(/\/$/, '')}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(APP_TOKEN ? { 'x-app-token': APP_TOKEN } : {}) },
      body: JSON.stringify({ ...input, ctx }),
    });
  } catch {
    throw new AnalyzeError('network', 'Nu am putut ajunge la server. Verifică internetul.');
  }
  if (res.status === 429) throw new AnalyzeError('rate_limited', 'Prea multe poze într-un timp scurt. Încearcă din nou peste un minut.');
  if (!res.ok) throw new AnalyzeError('server', 'Nu am reușit să analizez mâncarea. Încearcă din nou.');
  const r = (await res.json()) as Partial<AnalyzeResult>;
  const num = (v: unknown) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0);
  return {
    items: (Array.isArray(r.items) ? r.items : []).map(i => ({
      name: String(i?.name ?? '').slice(0, 80), grams: num(i?.grams), kcal: num(i?.kcal), protein: num(i?.protein), carbs: num(i?.carbs), fat: num(i?.fat),
    })).filter(i => i.name),
    verdict: String(r.verdict ?? '').slice(0, 400),
    tips: (Array.isArray(r.tips) ? r.tips : []).map(t => String(t).slice(0, 300)).slice(0, 4),
  };
}
