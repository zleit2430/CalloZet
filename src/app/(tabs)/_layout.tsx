import { Tabs } from 'expo-router/js-tabs';
import { col, Icon } from '@/components/ui';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: col.band, tabBarInactiveTintColor: col.muted, tabBarLabelStyle: { fontSize: 12, fontWeight: '700' } }}>
      <Tabs.Screen name="index" options={{ title: 'Azi', tabBarIcon: ({ color }) => <Icon name="azi" color={String(color)} /> }} />
      <Tabs.Screen name="meniu" options={{ title: 'Meniu', tabBarIcon: ({ color }) => <Icon name="meniu" color={String(color)} /> }} />
      <Tabs.Screen name="cumparaturi" options={{ title: 'Cumpărături', tabBarIcon: ({ color }) => <Icon name="cos" color={String(color)} /> }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ color }) => <Icon name="profil" color={String(color)} /> }} />
    </Tabs>
  );
}
