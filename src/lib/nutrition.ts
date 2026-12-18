import { CROSS, FOODS, GoalId, OUT, Slot, TEMPLATES, Template } from './foods';

export interface Profile {
  goal: GoalId | null;
  sex: 'm' | 'f';
  age: number;
  kg: number;
  cm: number;
  act: number;
  pace: 'slow' | 'mod';
  budget: number;
  dislike: string;
  lunch: 'oras' | 'acasa';
  onboarded: boolean;
}

export const DEFAULT_PROFILE: Profile = { goal: null, sex: 'm', age: 32, kg: 92, cm: 178, act: 1.375, pace: 'mod', budget: 45, dislike: '', lunch: 'oras', onboarded: false };

// Limitele cerute pentru câmpurile scrise de mână
export const LIMITS = {
  age: { min: 14, max: 99, dec: false, unit: 'ani' },
  kg: { min: 1, max: 300, dec: true, unit: 'kg' },
  cm: { min: 100, max: 240, dec: false, unit: 'cm' },
  budget: { min: 10, max: 300, dec: true, unit: 'lei' },
} as const;
export type LimitKey = keyof typeof LIMITS;

export interface Targets {
  kcal: number; prot: number; carb: number; fat: number; tdee: number; bmi: number; wk: number; warn: string;
}

export function targets(p: Profile): Targets {
  const g = p.goal ?? 'keep';
  const bmr = 10 * p.kg + 6.25 * p.cm - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = Math.max(bmr * p.act, 800);
  const h = p.cm / 100;
  const bmi = p.kg / (h * h);
  const refKg = bmi > 27 ? 27 * h * h : Math.max(p.kg, 18.5 * h * h);
  const floor = p.sex === 'm' ? 1500 : 1200;
  let kcal = tdee, pk = 1.4, warn = '';
  if (g === 'cut') {
    kcal = tdee * (p.age < 18 ? 0.9 : p.pace === 'slow' ? 0.85 : 0.8);
    pk = 1.8;
    if (kcal < floor) { kcal = Math.min(floor, tdee); warn = `Ținta a fost ridicată la ${Math.round(kcal)} kcal, ca să nu mănânci prea puțin.`; }
    if (bmi < 20) warn = 'Indicele tău de masă corporală e sub 20. Slăbirea în continuare nu e recomandată fără un medic.';
  }
  if (g === 'gain') { kcal = tdee * (p.pace === 'slow' ? 1.1 : 1.15); pk = 1.6; }
  if (g === 'musc') { kcal = tdee * (p.pace === 'slow' ? 1.07 : 1.12); pk = 2.0; }
  if (bmi < 15 || bmi > 60) warn = 'Combinația de greutate și înălțime iese din valorile obișnuite. Verifică cifrele, iar dacă sunt corecte, cere sfatul unui medic.';
  else if (p.age < 18 && !warn) warn = 'Sub 18 ani corpul încă crește. Folosește meniul ca idee și vorbește cu un medic sau nutriționist înainte de o dietă.';
  kcal = Math.round(kcal / 10) * 10;
  const prot = Math.round(refKg * pk);
  const fat = Math.round((kcal * 0.28) / 9);
  const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
  return { kcal, prot, carb, fat, tdee, bmi, wk: ((kcal - tdee) * 7) / 7700, warn };
}

/* ---------- alimente nedorite și înlocuiri ---------- */
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

export function parseDislike(text: string): { bad: Set<string>; unknown: string[] } {
  const bad = new Set<string>(), unknown: string[] = [];
  const parts = text.split(/[,;\n]+/).map(norm).filter(Boolean);
  for (const p of parts) {
    let hit = false;
    for (const id in FOODS) {
      const kws = FOODS[id].kw.split(' ');
      const nm = norm(FOODS[id].n);
      if (kws.includes(p) || nm === p || (p.length >= 4 && (nm.startsWith(p) || kws.some(k => k.length >= 4 && (k.startsWith(p) || p.startsWith(k)))))) { bad.add(id); hit = true; }
    }
    if (!hit) unknown.push(p);
  }
  if (parts.some(p => p.includes('unt')) && !parts.includes('arahide')) bad.delete('arahide');
  return { bad, unknown };
}

export function eqQty(from: string, q: number, to: string) {
  const a = FOODS[from], b = FOODS[to];
  if (a.g === 'veg' && b.g === 'veg') return q;
  if (a.g === 'car' && b.g === 'car') return (q * a.p) / b.p;
  return (q * a.k) / b.k;
}
export function options(id: string): string[] {
  const g = FOODS[id].g;
  if (g === 'oil') return [];
  const gs = [g, ...(CROSS[g] ?? [])];
  return Object.keys(FOODS).filter(k => gs.includes(FOODS[k].g));
}
export const roundQ = (id: string, q: number) => {
  const u = FOODS[id].u;
  return u ? Math.max(1, Math.round(q / u)) * u : Math.max(5, Math.round(q / 5) * 5);
};
function substitute(id: string, q: number, bad: Set<string>): [string, number] | null {
  if (!bad.has(id)) return [id, q];
  const opts = options(id).filter(k => !bad.has(k)).map(k => [k, eqQty(id, q, k)] as [string, number])
    .sort((a, b) => FOODS[a[0]].pr * a[1] - FOODS[b[0]].pr * b[1]);
  return opts[0] ?? null;
}

/* ---------- mese și meniu ---------- */
export type Item = [id: string, grams: number, orig: string];
export interface Meal { name: string; slot: Slot; f: number; items: Item[]; k: number; p: number; cb: number; gr: number; c: number; out?: string }

export function mealOf(name: string, slot: Slot, f: number, items: Item[]): Meal {
  let k = 0, p = 0, cb = 0, gr = 0, c = 0;
  for (const [id, q] of items) { const x = FOODS[id]; k += (x.k * q) / 100; p += (x.p * q) / 100; cb += (x.cb * q) / 100; gr += (x.gr * q) / 100; c += (x.pr * q) / 1000; }
  return { name, slot, f, items, k, p, cb, gr, c };
}

export function outMeal(id: string, slot: Slot, f: number): Meal {
  const o = OUT.find(x => x.id === id)!;
  return { name: o.n, slot, f, items: [], k: o.k, p: o.p, cb: o.cb, gr: o.gr, c: o.pr, out: o.id };
}
function pickOut(target: number, bad: Set<string>, avoid: Set<string>, r: () => number, slot: Slot, f: number): Meal {
  const ok = OUT.filter(o => !o.plate.some(([id]) => bad.has(id)) && !avoid.has(o.id) && !avoid.has(o.n));
  // aproape de caloriile mesei, cu cât mai multă proteină (pizza rămâne o variantă, dar mai rar)
  const sc = (o: (typeof OUT)[number]) => Math.abs(o.k - target) / target - (o.p * 4) / o.k;
  const list = (ok.length ? ok : OUT).slice().sort((a, b) => sc(a) - sc(b)).slice(0, 3);
  return outMeal(list[Math.floor(r() * list.length)].id, slot, f);
}

function build(t: Template, target: number, slot: Slot, f: number, bad: Set<string>): Meal {
  let items = t[1].map(([id, q]) => { const s = substitute(id, q, bad); return s ? ([s[0], s[1], id] as Item) : null; }).filter((x): x is Item => !!x);
  let fixK = 0, varK = 0;
  for (const [id, q] of items) { const k = (FOODS[id].k * q) / 100; if (FOODS[id].g === 'veg') fixK += k; else varK += k; }
  const sc = varK ? Math.min(2.2, Math.max(0.55, (target - fixK) / varK)) : 1;
  items = items.map(([id, q, o]) => [id, roundQ(id, FOODS[id].g === 'veg' ? q : q * sc), o] as Item);
  return mealOf(t[0], slot, f, items);
}

export function slots(g: GoalId): [Slot, number][] {
  if (g === 'cut') return [['mic', 0.27], ['pranz', 0.35], ['cina', 0.28], ['gust', 0.1]];
  if (g === 'keep') return [['mic', 0.25], ['pranz', 0.33], ['cina', 0.27], ['gust', 0.15]];
  return [['mic', 0.24], ['gust', 0.12], ['pranz', 0.3], ['gust', 0.1], ['cina', 0.24]];
}

export function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

export function makePlan(p: Profile, seed: number, nope: Set<string> = new Set()): Meal[][] {
  const t = targets(p), r = rng(seed), { bad } = parseDislike(p.dislike), g = p.goal ?? 'keep';
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const plan: Meal[][] = [];
  let prev = new Set<string>();
  const outs: string[] = []; // prânzurile din oraș din ultimele zile, ca să nu se repete prea des
  for (let d = 0; d < 7; d++) {
    let best: { ms: Meal[]; score: number } | null = null;
    for (let n = 0; n < 40; n++) {
      const used = new Set<string>();
      const ms = slots(g).map(([s, f]) => {
        if (s === 'pranz' && p.lunch === 'oras') return pickOut(t.kcal * f, bad, new Set([...prev, ...nope, ...outs.slice(-3)]), r, s, f);
        let tp: Template, i = 0;
        do { tp = pick(TEMPLATES[s]); i++; } while ((used.has(tp[0]) || nope.has(tp[0]) || (prev.has(tp[0]) && s !== 'gust')) && i < 12);
        used.add(tp[0]);
        return build(tp, t.kcal * f, s, f, bad);
      });
      const c = ms.reduce((a, m) => a + m.c, 0), pr = ms.reduce((a, m) => a + m.p, 0);
      const score = Math.max(0, c - p.budget) * 10 + Math.max(0, t.prot - pr) * 0.3 + c * 0.05;
      if (!best || score < best.score) best = { ms, score };
    }
    plan.push(best!.ms);
    prev = new Set(best!.ms.map(m => m.name));
    best!.ms.forEach(m => m.out && outs.push(m.out));
  }
  return plan;
}

export function otherMeal(p: Profile, m: Meal, seed: number): Meal {
  const t = targets(p), { bad } = parseDislike(p.dislike), r = rng(seed);
  if (m.out) return pickOut(t.kcal * m.f, bad, new Set([m.out]), r, m.slot, m.f);
  const opts = TEMPLATES[m.slot].filter(x => x[0] !== m.name).map(x => build(x, t.kcal * m.f, m.slot, m.f, bad)).sort((a, b) => a.c - b.c);
  return opts[Math.floor(r() * Math.min(3, opts.length))];
}

export function swapItem(m: Meal, j: number, to: string): Meal {
  const [id, q, o] = m.items[j];
  const items = m.items.slice();
  items[j] = [to, roundQ(to, eqQty(id, q, to)), o];
  return mealOf(m.name, m.slot, m.f, items);
}

/* ---------- afișare ---------- */
export const fmtQ = (id: string, q: number) => {
  const f = FOODS[id];
  if (f.u) { const n = Math.round(q / f.u); return n === 1 ? '1 ou' : `${n} ouă`; }
  return (q >= 1000 ? (q / 1000).toFixed(1).replace('.', ',') + ' kg' : Math.round(q) + ' g') + ' ' + f.n.toLowerCase();
};
export const fmtAmt = (id: string, q: number) => FOODS[id].u ? `${Math.round(q / FOODS[id].u!)} buc.` : q >= 1000 ? (q / 1000).toFixed(1).replace('.', ',') + ' kg' : Math.round(q) + ' g';
export const lei = (x: number) => x.toFixed(2).replace('.', ',') + ' lei';
export const num = (x: number) => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
