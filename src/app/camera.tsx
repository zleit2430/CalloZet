import { CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, col, H2, P } from '@/components/ui';
import { runAnalysis } from '@/lib/runAnalysis';
import { today, useApp } from '@/lib/store';

// Camera din aplicație: faci poza, o micșorăm și o trimitem la analiză.
export default function Camera() {
  const app = useApp();
  const [perm, requestPerm] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!perm) return <View style={{ flex: 1, backgroundColor: '#000' }} />;
  if (!perm.granted) {
    return (
      <SafeAreaView style={{ flex: 1, padding: 20, gap: 14, justifyContent: 'center', backgroundColor: col.bg }}>
        <H2>Avem nevoie de cameră</H2>
        <P muted>Ca să-ți calculăm caloriile, fotografiezi farfuria. Poza se folosește doar pentru analiză și nu se păstrează pe server.</P>
        {perm.canAskAgain
          ? <Btn kind="pri" title="Permite camera" onPress={requestPerm} />
          : <P>Ai refuzat accesul la cameră. Îl poți porni din setările telefonului, la aplicația Meniu pe buget.</P>}
        <Btn title="Înapoi" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const shoot = async () => {
    if (!cam.current || busy) return;
    setBusy(true);
    try {
      const pic = await cam.current.takePictureAsync({ quality: 0.8, shutterSound: false });
      const ref = await ImageManipulator.manipulate(pic.uri).resize({ width: 1024 }).renderAsync();
      const out = await ref.saveAsync({ base64: true, compress: 0.75, format: SaveFormat.JPEG });
      runAnalysis({ imageBase64: out.base64, photoUri: out.uri }, app.profile, app.tgt, app.days[today()] ?? [], app.setAnalysis);
      router.replace('/analiza');
    } catch {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView ref={cam} style={{ flex: 1 }} facing="back" onCameraReady={() => setReady(true)} />
      <SafeAreaView edges={['top', 'bottom']} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'space-between' }} pointerEvents="box-none">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 }}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ padding: 10, backgroundColor: 'rgba(0,0,0,.5)', borderRadius: 99 }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Închide</Text>
          </Pressable>
          <Text style={{ color: '#fff', backgroundColor: 'rgba(0,0,0,.5)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, overflow: 'hidden' }}>Farfuria văzută de sus</Text>
        </View>
        <View style={{ alignItems: 'center', paddingBottom: 30 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Fă poza" onPress={shoot} disabled={!ready || busy}
            style={{ width: 84, height: 84, borderRadius: 42, borderWidth: 5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', backgroundColor: busy ? 'rgba(255,255,255,.3)' : col.acc }}>
            {busy && <ActivityIndicator color="#fff" />}
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
