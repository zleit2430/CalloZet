import { analyzeFood, AnalyzeError } from './api';
import { FOODS, GOALS } from './foods';
import { parseDislike, Profile, Targets } from './nutrition';
import { Analysis, Entry, slotNow, sumLines } from './store';

// Pornește analiza (din poză sau din text) și ține rezultatul în ecranul de verificare.
export async function runAnalysis(
  input: { imageBase64?: string; text?: string; photoUri?: string },
  profile: Profile, tgt: Targets, todayEntries: Entry[],
  set: (a: Analysis | null | ((p: Analysis | null) => Analysis | null)) => void,
) {
  set({ loading: true, photoUri: input.photoUri, text: input.text, items: [], slot: slotNow() });
  const eaten = sumLines(todayEntries);
  try {
    const r = await analyzeFood({ imageBase64: input.imageBase64, text: input.text }, {
      goal: GOALS[profile.goal ?? 'keep'].t,
      kcalTarget: tgt.kcal, protTarget: tgt.prot,
      kcalLeft: Math.round(tgt.kcal - eaten.k), protLeft: Math.round(tgt.prot - eaten.p),
      budget: profile.budget,
      avoid: [...parseDislike(profile.dislike).bad].map(id => FOODS[id].n),
    });
    set(prev => prev && ({
      ...prev, loading: false,
      items: r.items.map(i => ({ n: i.name, g: Math.round(i.grams), g0: Math.max(1, i.grams), k: i.kcal, p: i.protein, cb: i.carbs, gr: i.fat })),
      verdict: r.verdict, tips: r.tips,
      error: r.items.length ? undefined : (r.verdict || 'Nu am găsit mâncare în poză. Încearcă din nou, cu farfuria văzută de sus.'),
    }));
  } catch (e) {
    set(prev => prev && ({ ...prev, loading: false, error: e instanceof AnalyzeError ? e.message : 'Nu am reușit să analizez mâncarea. Încearcă din nou.' }));
  }
}
