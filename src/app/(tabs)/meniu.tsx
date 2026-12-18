import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card, col, H1, P, Plate, Screen } from '@/components/ui';
import { FOODS, SLOT_NAME } from '@/lib/foods';
import { eqQty, fmtQ, lei, num, options, otherMeal, parseDislike, roundQ, swapItem } from '@/lib/nutrition';
import { today, useApp } from '@/lib/store';

// Meniul pe 7 zile. Apeși pe un aliment ca să-l schimbi, sau pe „Am mâncat” ca să intre în jurnal.
export default function Meniu() {
  const { plan, profile, tgt, regen, setMeal, addEntry } = useApp();
  const [day, setDay] = useState(0);
  const [pick, setPick] = useState<{ i: number; j: number } | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const bad = parseDislike(profile.dislike).bad;

  if (!plan.length) return <Screen><P>Alege întâi un obiectiv din profil.</P></Screen>;
  const ms = plan[day];
  const tot = ms.reduce((a, m) => ({ k: a.k + m.k, p: a.p + m.p, c: a.c + m.c }), { k: 0, p: 0, c: 0 });
  const over = tot.c > profile.budget;

  const ate = async (i: number) => {
    const m = ms[i];
    await addEntry(today(), {
      slot: m.slot, name: m.name, src: 'meniu', k: m.k, p: m.p, cb: m.cb, gr: m.gr,
      items: m.items.map(([id, q]) => { const f = FOODS[id]; return { n: f.n, g: q, k: f.k * q / 100, p: f.p * q / 100, cb: f.cb * q / 100, gr: f.gr * q / 100 }; }),
    });
    setDone(m.name);
    setTimeout(() => setDone(null), 2500);
  };

  const cur = pick ? ms[pick.i].items[pick.j] : null;

  return (
    <Screen>
      <H1>Meniul tău</H1>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {plan.map((_, d) => (
          <Pressable key={d} onPress={() => setDay(d)} accessibilityRole="tab" accessibilityState={{ selected: d === day }}
            style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: d === day ? col.band : col.line, backgroundColor: d === day ? col.band : col.bg, justifyContent: 'center' }}>
            <Text style={{ fontWeight: '700', color: d === day ? col.bandInk : col.ink }}>Ziua {d + 1}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Card style={{ gap: 6 }}>
        <Text style={{ fontSize: 16, color: col.ink }}><Text style={{ fontWeight: '800', fontSize: 20 }}>{num(tot.k)}</Text> kcal din {num(tgt.kcal)} · <Text style={{ fontWeight: '800' }}>{Math.round(tot.p)} g</Text> proteine din {tgt.prot} g</Text>
        <Text style={{ fontSize: 15, color: over ? col.acc : col.muted, fontWeight: over ? '700' : '400' }}>
          {over ? `${lei(tot.c)} pe zi, cu ${lei(tot.c - profile.budget)} peste buget. Încearcă „Altă masă” la cea mai scumpă.` : `${lei(tot.c)} pe zi, în bugetul de ${lei(profile.budget)}.`}
        </Text>
      </Card>
      {done && <View style={{ backgroundColor: col.band, borderRadius: 12, padding: 12 }}><Text style={{ color: '#fff' }}>Am adăugat „{done}” în jurnalul de azi.</Text></View>}

      {ms.map((m, i) => {
        const chg = m.items.filter(([id, , o]) => id !== o).map(([id, , o]) => `${FOODS[id].n.toLowerCase()} în loc de ${FOODS[o].n.toLowerCase()}`);
        return (
          <Card key={i} style={{ backgroundColor: col.bg }}>
            <Plate items={m.items} height={130} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: col.muted }}>{SLOT_NAME[m.slot]}</Text>
              <Text style={{ fontSize: 13, color: col.muted }}>{num(m.k)} kcal · {lei(m.c)}</Text>
            </View>
            <Text style={{ fontSize: 18, fontWeight: '800', color: col.ink }}>{m.name}</Text>
            {chg.length > 0 && <Text style={{ fontSize: 13, color: col.acc, fontWeight: '700' }}>Cu {chg.join(', ')}</Text>}
            {m.items.map(([id, q], j) => {
              const can = options(id).length > 0;
              return (
                <Pressable key={j} disabled={!can} onPress={() => setPick({ i, j })} accessibilityRole="button" accessibilityHint="Alege alt aliment"
                  style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: col.line, borderStyle: can ? 'dashed' : 'solid' }}>
                  <Text style={{ fontSize: 16, color: col.ink }}>{fmtQ(id, q)}</Text>
                  {can && <Text style={{ color: col.muted }}>schimbă ▾</Text>}
                </Pressable>
              );
            })}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn small title="Altă masă" onPress={() => setMeal(day, i, otherMeal(profile, m, Date.now()))} style={{ flex: 1 }} />
              <Btn small kind="dark" title="Am mâncat" onPress={() => ate(i)} style={{ flex: 1 }} />
            </View>
          </Card>
        );
      })}
      <Btn kind="pri" title="Fă alt meniu" onPress={regen} />

      <Modal visible={!!pick} animationType="slide" transparent onRequestClose={() => setPick(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.35)' }} onPress={() => setPick(null)} />
        {pick && cur && (
          <SafeAreaView edges={['bottom']} style={{ backgroundColor: col.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%' }}>
            <View style={{ padding: 16, gap: 4 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: col.ink }}>Înlocuiește {FOODS[cur[0]].n.toLowerCase()}</Text>
              <P small muted>Cantitatea se ajustează ca să rămână aceleași calorii{FOODS[cur[0]].g === 'car' ? ', la carne aceleași proteine' : ''}.</P>
            </View>
            <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
              {options(cur[0]).map(k => {
                const q = k === cur[0] ? cur[1] : roundQ(k, eqQty(cur[0], cur[1], k));
                const off = bad.has(k) && k !== cur[0];
                return (
                  <Pressable key={k} disabled={off} onPress={() => { setMeal(day, pick.i, swapItem(ms[pick.i], pick.j, k)); setPick(null); }}
                    style={{ minHeight: 48, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: col.line, opacity: off ? 0.4 : 1 }}>
                    <Text style={{ fontSize: 16, color: k === cur[0] ? col.acc : col.ink, fontWeight: k === cur[0] ? '800' : '400' }}>
                      {fmtQ(k, q)}{off ? ' (nu-ți place)' : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </Screen>
  );
}
