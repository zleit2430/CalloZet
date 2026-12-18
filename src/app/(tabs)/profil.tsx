import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Btn, Card, col, H1, H2, NumField, P, s, Screen, Seg } from '@/components/ui';
import { ACTIVITY, FOODS, GOALS } from '@/lib/foods';
import { num, parseDislike } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

// Datele tale. Fără liste derulante: vârsta, greutatea și înălțimea se scriu, cu limite.
export default function Profil() {
  const { profile: p, setProfile, tgt } = useApp();
  const [dis, setDis] = useState(p.dislike);
  useEffect(() => { const t = setTimeout(() => { if (dis !== p.dislike) setProfile({ dislike: dis }); }, 600); return () => clearTimeout(t); }, [dis]);
  const parsed = parseDislike(dis);
  const act = ACTIVITY.find(a => a.v === p.act) ?? ACTIVITY[1];

  return (
    <Screen>
      <H1>Profilul tău</H1>
      <Card>
        <Text style={s.label}>Obiectiv</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: col.ink }}>{GOALS[p.goal ?? 'keep'].t}</Text>
          <Btn small title="Schimbă" onPress={() => router.push('/obiectiv')} />
        </View>
      </Card>

      <Text style={s.label}>Sex</Text>
      <Seg value={p.sex} onChange={v => setProfile({ sex: v })} options={[{ v: 'm', t: 'Bărbat' }, { v: 'f', t: 'Femeie' }]} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <NumField k="age" label="Vârstă" value={p.age} onChange={v => setProfile({ age: v })} />
        <NumField k="kg" label="Greutate" value={p.kg} onChange={v => setProfile({ kg: v })} />
        <NumField k="cm" label="Înălțime" value={p.cm} onChange={v => setProfile({ cm: v })} />
      </View>
      <Text style={s.label}>Cât te miști</Text>
      <Seg value={p.act} onChange={v => setProfile({ act: v })} options={ACTIVITY.map(a => ({ v: a.v, t: a.t }))} />
      <P small muted>{act.d}</P>
      <Text style={s.label}>Ritm</Text>
      <Seg value={p.pace} onChange={v => setProfile({ pace: v })} options={[{ v: 'slow', t: 'Lent' }, { v: 'mod', t: 'Moderat' }]} />
      <View style={{ flexDirection: 'row' }}><NumField k="budget" label="Buget de mâncare pe zi (lei)" value={p.budget} onChange={v => setProfile({ budget: v })} /></View>

      <Text style={s.label}>Ce nu-ți place sau nu mănânci</Text>
      <TextInput value={dis} onChangeText={setDis} placeholder="ex: ficat, pește, lapte" placeholderTextColor={col.muted} multiline style={[s.input, { minHeight: 64, paddingTop: 12 }]} />
      <P small muted>Scrie alimentele despărțite prin virgulă. Merg și grupe: carne, pește, lactate.</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {[...parsed.bad].map(id => <Text key={id} style={chip}>fără {FOODS[id].n.toLowerCase()}</Text>)}
        {parsed.unknown.map(u => <Text key={u} style={[chip, { borderColor: col.acc }]}>nu recunosc „{u}”</Text>)}
      </View>

      <H2>Țintele tale</H2>
      <Card>
        <Text style={{ fontSize: 40, fontWeight: '800', color: col.ink }}>{num(tgt.kcal)}<Text style={{ fontSize: 18 }}> kcal pe zi</Text></Text>
        <P>Proteine {tgt.prot} g · Carbohidrați {tgt.carb} g · Grăsimi {tgt.fat} g</P>
        <P muted small>Consumi acum cam {num(tgt.tdee)} kcal pe zi. Estimat: {Math.abs(tgt.wk) < 0.05 ? 'greutate stabilă' : `${tgt.wk > 0 ? '+' : '−'}${Math.abs(tgt.wk).toFixed(2).replace('.', ',')} kg pe săptămână`}.</P>
      </Card>
      {tgt.warn ? <View style={{ backgroundColor: col.acc, borderRadius: 12, padding: 12 }}><Text style={{ color: '#fff' }}>{tgt.warn}</Text></View> : null}
      <P small muted>Calculul folosește formula Mifflin-St Jeor și valori nutriționale medii. E un punct de plecare, nu un sfat medical. Dacă ai sub 18 ani, ești însărcinată, alăptezi sau ai o boală cronică ori o tulburare de alimentație, vorbește întâi cu un medic.</P>
    </Screen>
  );
}
const chip = { fontSize: 13, borderWidth: 1, borderColor: col.line, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, color: col.ink } as const;
