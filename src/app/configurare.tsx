import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, col, H1, P, Screen } from '@/components/ui';
import { AboutFields, ActivityFields, DayFields, DISCLAIMER, DislikeField, GoalPicker, TargetsCard } from '@/components/profileFields';
import { useApp } from '@/lib/store';

// Configurarea de la prima pornire, pas cu pas. După ea, datele se schimbă doar din Setări.
const STEPS = [
  { t: 'Ce vrei să obții?', d: 'Poți schimba oricând din setări.' },
  { t: 'Despre tine', d: 'Din astea calculez de câte calorii ai nevoie.' },
  { t: 'Cât te miști', d: 'Gândește-te la o săptămână obișnuită.' },
  { t: 'Ziua ta', d: 'Ca meniul să se potrivească cu programul și buzunarul tău.' },
  { t: 'Ce nu-ți place?', d: 'Le înlocuiesc automat. Poți lăsa gol.' },
  { t: 'Gata, asta e ținta ta', d: 'Am făcut și primul meniu pe 7 zile.' },
];

export default function Configurare() {
  const { profile, setProfile } = useApp();
  const [step, setStep] = useState(profile.goal ? 1 : 0);
  const last = step === STEPS.length - 1;
  const finish = () => { setProfile({ onboarded: true }); router.replace('/(tabs)'); };

  return (
    <Screen edges={['top', 'bottom']} footer={step > 0 ? (
      <View style={{ flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1, borderTopColor: col.line }}>
        <Btn title="Înapoi" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />
        <Btn kind="pri" title={last ? 'Începe' : 'Continuă'} onPress={last ? finish : () => setStep(step + 1)} style={{ flex: 2 }} />
      </View>
    ) : null}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {STEPS.map((_, i) => <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= step ? col.band : col.line }} />)}
      </View>
      <Text style={{ fontSize: 13, color: col.muted }}>Pasul {step + 1} din {STEPS.length}</Text>
      <H1>{STEPS[step].t}</H1>
      <P muted>{STEPS[step].d}</P>
      {step === 0 && <GoalPicker onPick={g => { setProfile({ goal: g }); setStep(1); }} />}
      {step === 1 && <AboutFields />}
      {step === 2 && <ActivityFields />}
      {step === 3 && <DayFields />}
      {step === 4 && <DislikeField />}
      {step === 5 && <><TargetsCard /><P small muted>{DISCLAIMER}</P></>}
    </Screen>
  );
}
