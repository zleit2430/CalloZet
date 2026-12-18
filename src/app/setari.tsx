import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Btn, Card, col, H2, Icon, P, Screen } from '@/components/ui';
import { AboutFields, ActivityFields, DayFields, DISCLAIMER, DislikeField, TargetsCard } from '@/components/profileFields';
import { GOALS } from '@/lib/foods';
import { useApp } from '@/lib/store';

// Setări: datele tale, ascunse după prima configurare. Se deschid din rotița de sus.
export default function Setari() {
  const { profile: p, taste, rate, clearChat } = useApp();
  const nope = Object.keys(taste).filter(k => taste[k] === 'nu');
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Înapoi" hitSlop={8}
          style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: col.panel }}>
          <Icon name="back" />
        </Pressable>
        <Text style={{ fontSize: 28, fontWeight: '800', color: col.ink }}>Setări</Text>
      </View>

      <Card>
        <Text style={{ fontSize: 14, fontWeight: '700', color: col.ink }}>Obiectiv</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: col.ink }}>{GOALS[p.goal ?? 'keep'].t}</Text>
          <Btn small title="Schimbă" onPress={() => router.push('/obiectiv')} />
        </View>
      </Card>
      <H2>Despre tine</H2>
      <AboutFields />
      <ActivityFields />
      <H2>Ziua ta</H2>
      <DayFields />
      <DislikeField />

      {nope.length > 0 && <>
        <H2>Mese care nu ți-au plăcut</H2>
        <P small muted>Nu ți le mai pun în meniu. Apasă pe una ca s-o primești din nou.</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {nope.map(n => (
            <Pressable key={n} onPress={() => rate(n, 'da')} style={{ borderWidth: 1, borderColor: col.line, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 8 }}>
              <Text style={{ color: col.ink }}>{n} ✕</Text>
            </Pressable>
          ))}
        </View>
      </>}

      <H2>Țintele tale</H2>
      <TargetsCard />
      <Btn title="Șterge conversația cu nutriționistul" onPress={clearChat} />
      <P small muted>{DISCLAIMER}</P>
    </Screen>
  );
}
