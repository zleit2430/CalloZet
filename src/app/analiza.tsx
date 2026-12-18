import { router } from 'expo-router';
import { ActivityIndicator, Image, Text, TextInput, View } from 'react-native';
import { Btn, Card, col, H2, P, s, Screen, Seg } from '@/components/ui';
import { Slot, SLOT_NAME } from '@/lib/foods';
import { num } from '@/lib/nutrition';
import { sumLines, today, useApp } from '@/lib/store';

// Verifici ce a găsit analiza, corectezi gramajele și adaugi în jurnal.
export default function Analiza() {
  const { analysis: a, setAnalysis, addEntry } = useApp();
  const close = () => { setAnalysis(null); router.back(); };
  if (!a) return <Screen><P>Nu e nimic de analizat.</P><Btn title="Înapoi" onPress={() => router.back()} /></Screen>;

  // Gramajul schimbat recalculează caloriile și macronutrienții proporțional.
  const lines = a.items.map(i => { const f = i.g / i.g0; return { ...i, k: i.k * f, p: i.p * f, cb: i.cb * f, gr: i.gr * f }; });
  const tot = sumLines(lines);
  const setG = (j: number, v: string) => {
    const g = Math.min(3000, Math.max(0, parseInt(v.replace(/\D/g, '') || '0', 10)));
    setAnalysis(p => p && { ...p, items: p.items.map((x, i) => (i === j ? { ...x, g } : x)) });
  };
  const drop = (j: number) => setAnalysis(p => p && { ...p, items: p.items.filter((_, i) => i !== j) });
  const save = async () => {
    const kept = a.items.filter(i => i.g > 0);
    const ls = kept.map(i => { const f = i.g / i.g0; return { n: i.n, g: i.g, k: i.k * f, p: i.p * f, cb: i.cb * f, gr: i.gr * f }; });
    const t = sumLines(ls);
    const name = ls.length <= 2 ? ls.map(l => l.n).join(' și ') : `${ls[0].n} și încă ${ls.length - 1}`;
    await addEntry(today(), { slot: a.slot, name, src: a.photoUri ? 'poza' : 'text', items: ls, ...t });
    setAnalysis(null);
    router.back();
  };

  return (
    <Screen>
      {a.photoUri ? <Image source={{ uri: a.photoUri }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 14 }} accessibilityLabel="Poza ta" /> : null}
      {a.text ? <P muted>„{a.text}”</P> : null}
      {a.loading && (
        <View style={{ alignItems: 'center', gap: 10, padding: 30 }}>
          <ActivityIndicator size="large" color={col.band} />
          <P>Mă uit la mâncare…</P>
        </View>
      )}
      {!a.loading && a.error && (
        <Card><P>{a.error}</P><Btn title="Închide" onPress={close} /></Card>
      )}
      {!a.loading && !a.error && (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 18, flexWrap: 'wrap' }}>
            <Text style={{ fontSize: 44, fontWeight: '800', color: col.ink }}>{num(tot.k)}<Text style={{ fontSize: 18 }}> kcal</Text></Text>
            <Text style={{ fontSize: 15, color: col.muted, paddingBottom: 8 }}>P {Math.round(tot.p)} g · C {Math.round(tot.cb)} g · G {Math.round(tot.gr)} g</Text>
          </View>
          <H2>Ce am găsit</H2>
          <P small muted>Corectează gramajul dacă porția e mai mare sau mai mică. Uleiul și sosurile nu se văd în poză, deci cifrele sunt orientative.</P>
          {lines.map((l, j) => (
            <View key={j} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: col.line }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, color: col.ink }}>{l.n}</Text>
                <Text style={{ fontSize: 13, color: col.muted }}>{num(l.k)} kcal · P {Math.round(l.p)} · C {Math.round(l.cb)} · G {Math.round(l.gr)}</Text>
              </View>
              <TextInput value={String(a.items[j].g)} onChangeText={v => setG(j, v)} keyboardType="number-pad" accessibilityLabel={`Grame ${l.n}`}
                style={[s.input, { width: 76, textAlign: 'right', minHeight: 40 }]} />
              <Text style={{ color: col.muted }}>g</Text>
              <Btn small title="×" onPress={() => drop(j)} />
            </View>
          ))}
          {a.verdict ? <Card><Text style={{ fontWeight: '700', fontSize: 16, color: col.ink }}>{a.verdict}</Text>{a.tips?.map((t, i) => <P key={i}>• {t}</P>)}</Card> : null}
          <Text style={s.label}>La ce masă?</Text>
          <Seg<Slot> value={a.slot} onChange={v => setAnalysis(p => p && { ...p, slot: v })} options={(['mic', 'pranz', 'cina', 'gust'] as Slot[]).map(v => ({ v, t: SLOT_NAME[v] }))} />
          <Btn kind="pri" title="Adaugă în jurnal" onPress={save} disabled={!lines.length} />
          <Btn title="Renunță" onPress={close} />
        </>
      )}
    </Screen>
  );
}
