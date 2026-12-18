import { Share, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, col, H2, P, Screen, TopBar } from '@/components/ui';
import { FOODS, SWAPS } from '@/lib/foods';
import { fmtAmt, lei } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

// Lista de cumpărături pentru tot meniul de 7 zile, plus idei de înlocuiri mai ieftine.
export default function Cumparaturi() {
  const { plan } = useApp();
  const tot: Record<string, number> = {};
  plan.flat().forEach(m => m.items.forEach(([id, q]) => { tot[id] = (tot[id] || 0) + q; }));
  const rows = Object.entries(tot).map(([id, q]) => ({ id, q, c: FOODS[id].pr * q / 1000 })).sort((a, b) => b.c - a.c);
  const sum = rows.reduce((a, r) => a + r.c, 0);
  const outs = plan.flat().filter(m => m.out);
  const outSum = outs.reduce((a, m) => a + m.c, 0);
  const share = () => Share.share({ message: 'Lista de cumpărături (7 zile)\n' + rows.map(r => `- ${FOODS[r.id].n}: ${fmtAmt(r.id, r.q)} (~${lei(r.c)})`).join('\n') + `\nTotal: ~${lei(sum)}` }).catch(() => {});

  return (
    <Screen>
      <TopBar title="Cumpărături" onGear={() => router.push('/setari')} />
      <P muted>Pentru mesele gătite acasă, 7 zile: {lei(sum)}. Uleiul și cerealele țin mai mult, deci săptămâna următoare costă mai puțin.</P>
      {outs.length > 0 && <P muted>Plus {outs.length} prânzuri cumpărate din oraș, cam {lei(outSum)} în total.</P>}
      <Card style={{ gap: 0 }}>
        {rows.map(r => (
          <View key={r.id} style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: col.line, gap: 8 }}>
            <Text style={{ flex: 1, fontSize: 16, color: col.ink }}>{FOODS[r.id].n}</Text>
            <Text style={{ width: 70, textAlign: 'right', color: col.muted }}>{fmtAmt(r.id, r.q)}</Text>
            <Text style={{ width: 80, textAlign: 'right', color: col.ink }}>{lei(r.c)}</Text>
          </View>
        ))}
        <View style={{ flexDirection: 'row', paddingTop: 10 }}>
          <Text style={{ flex: 1, fontWeight: '800', fontSize: 16, color: col.ink }}>Total săptămână</Text>
          <Text style={{ fontWeight: '800', fontSize: 16, color: col.ink }}>{lei(sum)}</Text>
        </View>
      </Card>
      <Btn kind="dark" title="Trimite lista" onPress={share} />
      <P small muted>Prețurile sunt estimări pentru supermarketurile din România, la final de 2026.</P>
      <H2>Același efect, mai ieftin</H2>
      {SWAPS.map(([a, b, w]) => (
        <View key={a} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: col.line, gap: 2 }}>
          <Text style={{ fontSize: 16, color: col.ink }}><Text style={{ textDecorationLine: 'line-through', color: col.muted }}>{a}</Text>  →  <Text style={{ fontWeight: '800' }}>{b}</Text></Text>
          <Text style={{ fontSize: 14, color: col.muted }}>{w}</Text>
        </View>
      ))}
    </Screen>
  );
}
