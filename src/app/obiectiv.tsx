import { router } from 'expo-router';
import { H1, P, Screen } from '@/components/ui';
import { GoalPicker } from '@/components/profileFields';
import { useApp } from '@/lib/store';

// Schimbarea obiectivului, deschisă din Setări.
export default function Obiectiv() {
  const { setProfile } = useApp();
  return (
    <Screen edges={['top', 'bottom']}>
      <H1>Ce vrei să obții?</H1>
      <P muted>Meniul se reface după noul obiectiv.</P>
      <GoalPicker onPick={g => { setProfile({ goal: g }); router.canGoBack() ? router.back() : router.replace('/(tabs)'); }} />
    </Screen>
  );
}
