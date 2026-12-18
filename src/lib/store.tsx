import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Slot } from './foods';
import { DEFAULT_PROFILE, makePlan, Meal, Profile, targets, Targets } from './nutrition';

export interface FoodLine { n: string; g: number; k: number; p: number; cb: number; gr: number }
export interface Entry {
  id: string; t: number; slot: Slot; name: string; src: 'poza' | 'text' | 'meniu';
  items: FoodLine[]; k: number; p: number; cb: number; gr: number;
}
export interface Analysis {
  loading: boolean; error?: string; photoUri?: string; text?: string;
  items: (FoodLine & { g0: number })[]; verdict?: string; tips?: string[]; slot: Slot;
}

const PK = 'profil-v1', PLK = 'plan-v1', TK = 'gusturi-v1', CK = 'chat-v1', JK = (d: string) => 'jurnal-' + d;

export interface ChatMsg { role: 'user' | 'assistant'; text: string; t: number; ask?: string }
export type Taste = Record<string, 'da' | 'nu'>;

export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const addDays = (s: string, n: number) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(y, m - 1, d + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
export const slotNow = (): Slot => { const h = new Date().getHours(); return h < 11 ? 'mic' : h < 16 ? 'pranz' : h < 21 ? 'cina' : 'gust'; };
export const sumLines = (xs: { k: number; p: number; cb: number; gr: number }[]) => xs.reduce((a, x) => ({ k: a.k + x.k, p: a.p + x.p, cb: a.cb + x.cb, gr: a.gr + x.gr }), { k: 0, p: 0, cb: 0, gr: 0 });

interface Ctx {
  ready: boolean;
  profile: Profile; tgt: Targets;
  setProfile: (p: Partial<Profile>) => void;
  plan: Meal[][]; regen: () => void; setMeal: (d: number, i: number, m: Meal) => void;
  days: Record<string, Entry[]>; loadDay: (d: string) => Promise<Entry[]>;
  addEntry: (d: string, e: Omit<Entry, 'id' | 't'>) => Promise<void>;
  removeEntry: (d: string, id: string) => Promise<Entry | undefined>;
  restoreEntry: (d: string, e: Entry) => Promise<void>;
  analysis: Analysis | null; setAnalysis: React.Dispatch<React.SetStateAction<Analysis | null>>;
  taste: Taste; rate: (name: string, v: 'da' | 'nu') => void;
  chat: ChatMsg[]; pushChat: (m: ChatMsg) => void; clearChat: () => void;
}
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error('useApp în afara AppProvider'); return c; };

const PLAN_KEYS: (keyof Profile)[] = ['goal', 'sex', 'age', 'kg', 'cm', 'act', 'pace', 'budget', 'dislike', 'lunch'];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setP] = useState<Profile>(DEFAULT_PROFILE);
  const [plan, setPlan] = useState<Meal[][]>([]);
  const [seed, setSeed] = useState(() => Date.now() % 100000 || 1);
  const [days, setDays] = useState<Record<string, Entry[]>>({});
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [taste, setTaste] = useState<Taste>({});
  const [chat, setChat] = useState<ChatMsg[]>([]);
  const daysRef = useRef(days); daysRef.current = days;
  const tasteRef = useRef(taste); tasteRef.current = taste;
  const nope = () => new Set(Object.keys(tasteRef.current).filter(k => tasteRef.current[k] === 'nu'));

  useEffect(() => {
    (async () => {
      try {
        const [p, pl, ta, ch] = await Promise.all([AsyncStorage.getItem(PK), AsyncStorage.getItem(PLK), AsyncStorage.getItem(TK), AsyncStorage.getItem(CK)]);
        if (ta) { setTaste(JSON.parse(ta)); tasteRef.current = JSON.parse(ta); }
        if (ch) setChat(JSON.parse(ch));
        const prof = p ? { ...DEFAULT_PROFILE, ...JSON.parse(p) } : DEFAULT_PROFILE;
        setP(prof);
        const saved = pl ? JSON.parse(pl) : null;
        if (saved?.plan?.length) { setPlan(saved.plan); setSeed(saved.seed); }
        else if (prof.goal) setPlan(makePlan(prof, seed, nope()));
      } catch { /* pornește cu valorile implicite */ }
      setReady(true);
    })();
  }, []);

  const savePlan = (pl: Meal[][], s: number) => { AsyncStorage.setItem(PLK, JSON.stringify({ plan: pl, seed: s })).catch(() => {}); };

  const setProfile = useCallback((part: Partial<Profile>) => {
    setP(prev => {
      const next = { ...prev, ...part };
      AsyncStorage.setItem(PK, JSON.stringify(next)).catch(() => {});
      if (next.goal && PLAN_KEYS.some(k => part[k] !== undefined && part[k] !== prev[k])) {
        const pl = makePlan(next, seed, nope()); setPlan(pl); savePlan(pl, seed);
      }
      return next;
    });
  }, [seed]);

  const regen = useCallback(() => {
    const s = (seed + 7919) % 2147483647 || 1;
    setSeed(s);
    const pl = makePlan(profile, s, nope()); setPlan(pl); savePlan(pl, s);
  }, [seed, profile]);

  const setMeal = useCallback((d: number, i: number, m: Meal) => {
    setPlan(prev => { const pl = prev.map(x => x.slice()); pl[d][i] = m; savePlan(pl, seed); return pl; });
  }, [seed]);

  const loadDay = useCallback(async (d: string) => {
    if (daysRef.current[d]) return daysRef.current[d];
    let list: Entry[] = [];
    try { const raw = await AsyncStorage.getItem(JK(d)); list = raw ? JSON.parse(raw) : []; } catch { /* zi goală */ }
    setDays(x => ({ ...x, [d]: list }));
    return list;
  }, []);

  const writeDay = async (d: string, list: Entry[]) => {
    setDays(x => ({ ...x, [d]: list }));
    await AsyncStorage.setItem(JK(d), JSON.stringify(list));
  };

  const addEntry = useCallback(async (d: string, e: Omit<Entry, 'id' | 't'>) => {
    const cur = await loadDay(d);
    const full: Entry = { ...e, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now() };
    await writeDay(d, [...cur, full]);
  }, [loadDay]);

  const removeEntry = useCallback(async (d: string, id: string) => {
    const cur = await loadDay(d);
    const gone = cur.find(e => e.id === id);
    await writeDay(d, cur.filter(e => e.id !== id));
    return gone;
  }, [loadDay]);

  const restoreEntry = useCallback(async (d: string, e: Entry) => {
    const cur = await loadDay(d);
    await writeDay(d, [...cur, e].sort((a, b) => a.t - b.t));
  }, [loadDay]);

  const rate = useCallback((name: string, v: 'da' | 'nu') => {
    setTaste(prev => { const n = { ...prev, [name]: v }; AsyncStorage.setItem(TK, JSON.stringify(n)).catch(() => {}); return n; });
  }, []);
  const pushChat = useCallback((m: ChatMsg) => {
    setChat(prev => { const n = [...prev, m].slice(-60); AsyncStorage.setItem(CK, JSON.stringify(n)).catch(() => {}); return n; });
  }, []);
  const clearChat = useCallback(() => { setChat([]); AsyncStorage.removeItem(CK).catch(() => {}); }, []);

  const tgt = useMemo(() => targets(profile), [profile]);

  const value: Ctx = { ready, profile, tgt, setProfile, plan, regen, setMeal, days, loadDay, addEntry, removeEntry, restoreEntry, analysis, setAnalysis, taste, rate, chat, pushChat, clearChat };
  return <C.Provider value={value}>{children}</C.Provider>;
}
