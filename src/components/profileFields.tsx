import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Card, col, NumField, P, Plate, s, Seg } from '@/components/ui';
import { ACTIVITY, FOODS, GoalId, GOALS } from '@/lib/foods';
import { num, parseDislike } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

// Bucățile din profil, folosite și în configurarea de la început, și în Setări.

export function GoalPicker({ onPick }: { onPick: (g: GoalId) => void }) {
  const { profile } = useApp();
  return (
    <View style={{ gap: 12 }}>
      {(Object.keys(GOALS) as GoalId[]).map(g => (
        <Pressable key={g} accessibilityRole="button" onPress={() => onPick(g)}
          style={({ pressed }) => ({ backgroundColor: col.panel, borderRadius: 18, borderWidth: 2, borderColor: profile.goal === g ? col.acc : col.line, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.85 : 1 })}>
          <View style={{ width: 110 }}><Plate items={GOALS[g].plate} height={90} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: col.ink }}>{GOALS[g].t}</Text>
            <Text style={{ fontSize: 15, color: col.muted }}>{GOALS[g].d}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

export function AboutFields() {
  const { profile: p, setProfile } = useApp();
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.label}>Sex</Text>
      <Seg value={p.sex} onChange={v => setProfile({ sex: v })} options={[{ v: 'm', t: 'Bărbat' }, { v: 'f', t: 'Femeie' }]} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <NumField k="age" label="Vârstă" value={p.age} onChange={v => setProfile({ age: v })} />
        <NumField k="kg" label="Greutate" value={p.kg} onChange={v => setProfile({ kg: v })} />
        <NumField k="cm" label="Înălțime" value={p.cm} onChange={v => setProfile({ cm: v })} />
      </View>
    </View>
  );
}

export function ActivityFields() {
  const { profile: p, setProfile } = useApp();
  const act = ACTIVITY.find(a => a.v === p.act) ?? ACTIVITY[1];
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.label}>Cât te miști</Text>
      <Seg value={p.act} onChange={v => setProfile({ act: v })} options={ACTIVITY.map(a => ({ v: a.v, t: a.t }))} />
      <P small muted>{act.d}</P>
      {p.goal !== 'keep' && <>
        <Text style={s.label}>Ritm</Text>
        <Seg value={p.pace} onChange={v => setProfile({ pace: v })} options={[{ v: 'slow', t: 'Lent' }, { v: 'mod', t: 'Moderat' }]} />
        <P small muted>{p.pace === 'slow' ? 'Mai ușor de ținut, rezultate mai lente.' : 'Rezultate mai rapide, tot fără înfometare.'}</P>
      </>}
    </View>
  );
}

export function DayFields() {
  const { profile: p, setProfile } = useApp();
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row' }}><NumField k="budget" label="Buget de mâncare pe zi (lei)" value={p.budget} onChange={v => setProfile({ budget: v })} /></View>
      <Text style={s.label}>La prânz de obicei</Text>
      <Seg value={p.lunch} onChange={v => setProfile({ lunch: v })} options={[{ v: 'oras', t: 'Sunt la muncă' }, { v: 'acasa', t: 'Gătesc acasă' }]} />
      <P small muted>{p.lunch === 'oras' ? 'La prânz îți propun ce găsești de cumpărat: meniul zilei, shaorma mică, salată, caserolă, și ce să ceri ca să se potrivească.' : 'La prânz îți propun mâncare gătită acasă.'}</P>
    </View>
  );
}

export function DislikeField() {
  const { profile: p, setProfile } = useApp();
  const [dis, setDis] = useState(p.dislike);
  useEffect(() => { const t = setTimeout(() => { if (dis !== p.dislike) setProfile({ dislike: dis }); }, 600); return () => clearTimeout(t); }, [dis]);
  const parsed = parseDislike(dis);
  return (
    <View style={{ gap: 10 }}>
      <Text style={s.label}>Ce nu-ți place sau nu mănânci</Text>
      <TextInput value={dis} onChangeText={setDis} onBlur={() => dis !== p.dislike && setProfile({ dislike: dis })} placeholder="ex: ficat, pește, lapte" placeholderTextColor={col.muted} multiline style={[s.input, { minHeight: 64, paddingTop: 12 }]} />
      <P small muted>Scrie alimentele despărțite prin virgulă. Merg și grupe: carne, pește, lactate.</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {[...parsed.bad].map(id => <Text key={id} style={chip}>fără {FOODS[id].n.toLowerCase()}</Text>)}
        {parsed.unknown.map(u => <Text key={u} style={[chip, { borderColor: col.acc }]}>nu recunosc „{u}”</Text>)}
      </View>
    </View>
  );
}

export function TargetsCard() {
  const { tgt } = useApp();
  return (
    <View style={{ gap: 10 }}>
      <Card>
        <Text style={{ fontSize: 40, fontWeight: '800', color: col.ink }}>{num(tgt.kcal)}<Text style={{ fontSize: 18 }}> kcal pe zi</Text></Text>
        <P>Proteine {tgt.prot} g · Carbohidrați {tgt.carb} g · Grăsimi {tgt.fat} g</P>
        <P muted small>Consumi acum cam {num(tgt.tdee)} kcal pe zi. Estimat: {Math.abs(tgt.wk) < 0.05 ? 'greutate stabilă' : `${tgt.wk > 0 ? '+' : '−'}${Math.abs(tgt.wk).toFixed(2).replace('.', ',')} kg pe săptămână`}.</P>
      </Card>
      {tgt.warn ? <View style={{ backgroundColor: col.acc, borderRadius: 12, padding: 12 }}><Text style={{ color: '#fff' }}>{tgt.warn}</Text></View> : null}
    </View>
  );
}

export const DISCLAIMER = 'Calculul folosește formula Mifflin-St Jeor și valori nutriționale medii. E un punct de plecare, nu un sfat medical. Dacă ai sub 18 ani, ești însărcinată, alăptezi sau ai o boală cronică ori o tulburare de alimentație, vorbește întâi cu un medic.';
const chip = { fontSize: 13, borderWidth: 1, borderColor: col.line, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, color: col.ink } as const;
