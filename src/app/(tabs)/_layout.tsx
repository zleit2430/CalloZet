import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { col, Icon } from '@/components/ui';

// Butonul mare de poză, în mijlocul barei de jos.
function CameraButton() {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Pressable onPress={() => router.push('/camera')} accessibilityRole="button" accessibilityLabel="Fotografiază mâncarea"
        style={({ pressed }) => ({ marginTop: -20, width: 62, height: 62, borderRadius: 31, backgroundColor: col.acc, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: col.bg, opacity: pressed ? 0.85 : 1, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 6 })}>
        <Icon name="camera" color="#fff" size={30} />
      </Pressable>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: col.band, tabBarInactiveTintColor: col.muted, tabBarLabelStyle: { fontSize: 12, fontWeight: '700' } }}>
      <Tabs.Screen name="index" options={{ title: 'Azi', tabBarIcon: ({ color }) => <Icon name="azi" color={String(color)} /> }} />
      <Tabs.Screen name="meniu" options={{ title: 'Meniu', tabBarIcon: ({ color }) => <Icon name="meniu" color={String(color)} /> }} />
      <Tabs.Screen name="foto" options={{ title: 'Poză', tabBarButton: () => <CameraButton /> }} />
      <Tabs.Screen name="cumparaturi" options={{ title: 'Cumpărături', tabBarIcon: ({ color }) => <Icon name="cos" color={String(color)} /> }} />
    </Tabs>
  );
}
