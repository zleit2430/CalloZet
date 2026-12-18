import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { col } from '@/components/ui';
import { useApp } from '@/lib/store';

// La pornire: dacă obiectivul e deja ales, mergi direct la ziua de azi.
export default function Start() {
  const { ready, profile } = useApp();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: col.bg }}><ActivityIndicator color={col.band} /></View>;
  return <Redirect href={profile.goal ? '/(tabs)' : '/obiectiv'} />;
}
