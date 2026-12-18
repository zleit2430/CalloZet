import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Btn, Card, ChatBar, col, H2, Icon, MacroBar, P, Ring, s, Screen, TopBar } from '@/components/ui';
import { GOALS, Slot, SLOT_NAME } from '@/lib/foods';
import { num } from '@/lib/nutrition';
import { runAnalysis } from '@/lib/runAnalysis';
import { addDays, Entry, sumLines, today, useApp } from '@/lib/store';

const MONTHS = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
const label = (d: string) => {
  const t = today();
  if (d === t) return 'Azi';
  if (d === addDays(t, -1)) return 'Ieri';
  const [, m, dd] = d.split('-').map(Number);
  return `${dd} ${MONTHS[m - 1]}`;
};

// Ecranul principal: jurnalul zilei, comparat cu ținta pentru obiectivul ales.
export default function Azi() {
  const app = useApp();
  const { profile, tgt, days, loadDay, removeEntry, restoreEntry } = app;
  const [date, setDate] = useState(today());
  const [txt, setTxt] = useState('');
  const [undo, setUndo] = useState<Entry | null>(null);
  useEffect(() => { loadDay(date); }, [date, loadDay]);
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 5000); return () => clearTimeout(t); }, [undo]);

  const list = days[date] ?? [];
  const tot = sumLines(list);
  const left = tgt.kcal - tot.k;
  const isToday = date === today();

  const sendText = () => {
    if (!txt.trim()) return;
    runAnalysis({ text: txt.trim() }, profile, tgt, days[today()] ?? [], app.setAnalysis);
    setTxt('');
    router.push('/analiza');
  };

  const bySlot = (['mic', 'pranz', 'cina', 'gust'] as Slot[]).map(sl => ({ sl, es: list.filter(e => e.slot === sl) })).filter(x => x.es.length);

  return (
    <Screen footer={<ChatBar onPress={() => router.push('/chat')} />}>
      <TopBar title="Jurnal" sub={GOALS[profile.goal ?? 'keep'].t} onGear={() => router.push('/setari')} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Btn small title="‹" onPress={() => setDate(addDays(date, -1))} />
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: col.ink }}>{label(date)}</Text>
        </View>
        <Btn small title="›" disabled={isToday} onPress={() => setDate(addDays(date, 1))} />
      </View>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 140, height: 140, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute' }}><Ring value={tot.k} max={tgt.kcal} size={140} /></View>
          <Text style={{ fontSize: 28, fontWeight: '800', color: left < 0 ? col.acc : col.ink }}>{num(Math.abs(left))}</Text>
          <Text style={{ fontSize: 13, color: col.muted, textAlign: 'center' }}>{left < 0 ? 'kcal peste țintă' : 'kcal rămase'}</Text>
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={{ fontSize: 14, color: col.muted }}>{num(tot.k)} din {num(tgt.kcal)} kcal</Text>
          <MacroBar label="Proteine" value={tot.p} max={tgt.prot} color={col.band} />
          <MacroBar label="Carbohidrați" value={tot.cb} max={tgt.carb} color="#c9952b" />
          <MacroBar label="Grăsimi" value={tot.gr} max={tgt.fat} color="#7a6a9a" />
        </View>
      </Card>

      {isToday && (
        <>
          <Pressable accessibilityRole="button" onPress={() => router.push('/camera')}
            style={({ pressed }) => ({ backgroundColor: col.acc, borderRadius: 18, minHeight: 96, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: pressed ? 0.85 : 1 })}>
            <Icon name="camera" color="#fff" size={34} />
            <Text style={{ color: '#fff', fontSize: 21, fontWeight: '800' }}>Fotografiază mâncarea</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput value={txt} onChangeText={setTxt} placeholder="Sau scrie: 2 ouă și o felie de pâine" placeholderTextColor={col.muted}
              style={[s.input, { flex: 1, minWidth: 0 }]} returnKeyType="send" onSubmitEditing={sendText} />
            <Btn title="Adaugă" kind="dark" onPress={sendText} disabled={!txt.trim()} style={{ flexShrink: 0, paddingHorizontal: 14 }} />
          </View>
        </>
      )}

      <H2>Ce ai mâncat</H2>
      {bySlot.length === 0 && <P muted>Nimic încă pentru ziua asta. Fotografiază ce mănânci sau adaugă o masă din meniu.</P>}
      {bySlot.map(({ sl, es }) => (
        <Card key={sl} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '800', fontSize: 16, color: col.ink }}>{SLOT_NAME[sl]}</Text>
            <Text style={{ color: col.muted }}>{num(sumLines(es).k)} kcal</Text>
          </View>
          {es.map(e => (
            <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderTopWidth: 1, borderTopColor: col.line }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, color: col.ink }}>{e.name}</Text>
                <Text style={{ fontSize: 13, color: col.muted }}>{num(e.k)} kcal · {Math.round(e.p)} g proteine · {e.src === 'poza' ? 'din poză' : e.src === 'meniu' ? 'din meniu' : 'scris'}</Text>
              </View>
              <Btn small title="Șterge" onPress={async () => { const g = await removeEntry(date, e.id); if (g) setUndo(g); }} />
            </View>
          ))}
        </Card>
      ))}

      {undo && (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: col.ink, borderRadius: 12, padding: 12 }}>
          <Text style={{ color: '#fff', flex: 1 }}>Ai șters „{undo.name}”.</Text>
          <Btn small title="Anulează" onPress={() => { restoreEntry(date, undo); setUndo(null); }} />
        </View>
      )}
      {tgt.warn ? <View style={{ backgroundColor: col.acc, borderRadius: 12, padding: 12 }}><Text style={{ color: '#fff' }}>{tgt.warn}</Text></View> : null}
    </Screen>
  );
}
