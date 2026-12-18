import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { col, H1, P, Plate, Screen } from '@/components/ui';
import { GoalId, GOALS } from '@/lib/foods';
import { useApp } from '@/lib/store';

// Pagina de start: patru butoane mari, câte unul pentru fiecare obiectiv.
export default function Obiectiv() {
  const { profile, setProfile } = useApp();
  const choose = (g: GoalId) => {
    setProfile({ goal: g });
    router.replace(profile.goal ? '/(tabs)' : '/(tabs)/profil');
  };
  return (
    <Screen>
      <H1>Ce vrei să obții?</H1>
      <P muted>Alegi o dată, poți schimba oricând din profil.</P>
      <View style={{ gap: 12 }}>
        {(Object.keys(GOALS) as GoalId[]).map(g => (
          <Pressable key={g} accessibilityRole="button" onPress={() => choose(g)}
            style={({ pressed }) => ({ backgroundColor: col.panel, borderRadius: 18, borderWidth: 2, borderColor: profile.goal === g ? col.acc : col.line, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.85 : 1 })}>
            <View style={{ width: 110 }}><Plate items={GOALS[g].plate} height={90} /></View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: col.ink }}>{GOALS[g].t}</Text>
              <Text style={{ fontSize: 15, color: col.muted }}>{GOALS[g].d}</Text>
              <Text style={{ fontSize: 15, color: col.acc, fontWeight: '700', marginTop: 4 }}>Începe →</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
