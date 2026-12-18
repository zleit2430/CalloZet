import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { col, Icon, s } from '@/components/ui';
import { GOALS } from '@/lib/foods';
import { AnalyzeError, chatNutri } from '@/lib/api';
import { addDays, ChatMsg, sumLines, today, useApp } from '@/lib/store';

const IDEAS = ['Am poftă de pizza, cum o încadrez?', 'Ce iau la prânz din oraș?', 'Mi-e foame seara, ce pot mânca?'];

// Conversația cu nutriționistul. Te întreabă cum ți-au plăcut mesele și ține minte răspunsul.
export default function Chat() {
  const { chat, pushChat, taste, rate, days, loadDay, profile, tgt, plan } = useApp();
  const [txt, setTxt] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const started = useRef(false);

  // La deschidere: întreabă de ultima masă notată care n-a primit încă o părere.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const [a, b] = await Promise.all([loadDay(today()), loadDay(addDays(today(), -1))]);
      const asked = new Set(chat.filter(m => m.ask).map(m => m.ask));
      const last = [...b, ...a].reverse().find(e => !taste[e.name] && !asked.has(e.name));
      const lastMsg = chat[chat.length - 1];
      if (lastMsg?.ask && lastMsg.role === 'assistant') return; // așteaptă încă răspunsul
      if (last) pushChat({ role: 'assistant', text: `Am văzut că ai mâncat „${last.name}”. Cum ți-a plăcut?`, t: Date.now(), ask: last.name });
      else if (!chat.length) pushChat({ role: 'assistant', text: `Salut! Sunt nutriționistul tău. Spune-mi ce ai poftă să mănânci azi și găsim împreună o variantă care se potrivește cu obiectivul tău (${GOALS[profile.goal ?? 'keep'].t.toLowerCase()}) și cu bugetul.`, t: Date.now() });
    })();
  }, []);

  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50); }, [chat.length, busy]);

  const ctx = () => {
    const eaten = days[today()] ?? [];
    const tot = sumLines(eaten);
    const d = new Date();
    return {
      goal: GOALS[profile.goal ?? 'keep'].t, kcalTarget: tgt.kcal, protTarget: tgt.prot,
      kcalLeft: Math.round(tgt.kcal - tot.k), protLeft: Math.round(tgt.prot - tot.p), budget: profile.budget,
      lunch: profile.lunch, avoid: profile.dislike.split(',').map(x => x.trim()).filter(Boolean),
      liked: Object.keys(taste).filter(k => taste[k] === 'da'), disliked: Object.keys(taste).filter(k => taste[k] === 'nu'),
      eatenToday: eaten.map(e => `${e.name} (${Math.round(e.k)} kcal)`), planToday: (plan[0] ?? []).map(m => m.name),
      time: `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`,
    };
  };

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setTxt(''); setErr('');
    const mine: ChatMsg = { role: 'user', text: t, t: Date.now() };
    pushChat(mine);
    setBusy(true);
    try {
      const reply = await chatNutri([...chat, mine].map(m => ({ role: m.role, text: m.text })), ctx());
      pushChat({ role: 'assistant', text: reply || 'Nu am înțeles, poți reformula?', t: Date.now() });
    } catch (e) {
      setErr(e instanceof AnalyzeError && e.code === 'no_server'
        ? 'Nutriționistul are nevoie de server ca să răspundă, iar serverul nu e pornit încă. Notez însă părerile tale despre mese.'
        : e instanceof Error ? e.message : 'Nu am putut trimite mesajul.');
    } finally { setBusy(false); }
  };

  const answer = (name: string, v: 'da' | 'nu') => {
    rate(name, v);
    pushChat({ role: 'user', text: v === 'da' ? 'Mi-a plăcut' : 'Nu prea', t: Date.now() });
    pushChat({ role: 'assistant', t: Date.now() + 1, text: v === 'da'
      ? 'Super, o mai pun în meniu din când în când. Ai poftă de ceva anume azi?'
      : 'Am notat. Nu ți-o mai pun în meniu când faci unul nou. Ce ți-ar fi plăcut în loc?' });
  };

  const lastMsg = chat[chat.length - 1];
  const pending = lastMsg?.role === 'assistant' && lastMsg.ask && !taste[lastMsg.ask] ? lastMsg.ask : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: col.bg }} edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: col.line }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Înapoi" hitSlop={8}
          style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: col.panel }}>
          <Icon name="back" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: col.ink }}>Nutriționistul</Text>
          <Text style={{ fontSize: 13, color: col.muted }}>Sfaturi pentru ținta și bugetul tău</Text>
        </View>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 12, gap: 8 }} keyboardShouldPersistTaps="handled">
          {chat.map((m, i) => (
            <View key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', backgroundColor: m.role === 'user' ? col.band : col.panel, borderRadius: 16, borderBottomRightRadius: m.role === 'user' ? 4 : 16, borderBottomLeftRadius: m.role === 'user' ? 16 : 4, paddingHorizontal: 14, paddingVertical: 10 }}>
              <Text style={{ fontSize: 16, lineHeight: 22, color: m.role === 'user' ? col.bandInk : col.ink }}>{m.text}</Text>
            </View>
          ))}
          {pending && (
            <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'flex-start' }}>
              <Pressable onPress={() => answer(pending, 'da')} style={chip}><Text style={chipT}>👍 Mi-a plăcut</Text></Pressable>
              <Pressable onPress={() => answer(pending, 'nu')} style={chip}><Text style={chipT}>👎 Nu prea</Text></Pressable>
            </View>
          )}
          {busy && <View style={{ alignSelf: 'flex-start', padding: 10 }}><ActivityIndicator color={col.band} /></View>}
          {err ? <Text style={{ fontSize: 14, color: col.acc, padding: 4 }}>{err}</Text> : null}
          {!pending && !busy && chat.filter(m => m.role === 'user').length === 0 && (
            <View style={{ gap: 6, marginTop: 4 }}>
              {IDEAS.map(q => <Pressable key={q} onPress={() => send(q)} style={[chip, { alignSelf: 'flex-start' }]}><Text style={chipT}>{q}</Text></Pressable>)}
            </View>
          )}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: col.line, alignItems: 'flex-end' }}>
          <TextInput value={txt} onChangeText={setTxt} placeholder="Scrie-i nutriționistului…" placeholderTextColor={col.muted} multiline maxLength={800}
            style={[s.input, { flex: 1, minWidth: 0, maxHeight: 120, paddingTop: 12, borderRadius: 24 }]} />
          <Pressable onPress={() => send(txt)} disabled={!txt.trim() || busy} accessibilityRole="button" accessibilityLabel="Trimite"
            style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: !txt.trim() || busy ? col.line : col.acc, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const chip = { minHeight: 40, paddingHorizontal: 14, borderRadius: 99, borderWidth: 1, borderColor: col.band, justifyContent: 'center' as const, backgroundColor: col.bg };
const chipT = { fontSize: 15, fontWeight: '700' as const, color: col.band };
