import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, SvgXml } from 'react-native-svg';
import { plateXml } from '@/lib/plate';
import { LIMITS, LimitKey } from '@/lib/nutrition';

export const col = {
  bg: '#ffffff', ink: '#15201a', band: '#1d4a2a', bandInk: '#f1f7f1', panel: '#f3f7f2', line: '#d6e2d6',
  muted: '#4a5d4f', acc: '#e8442e', sun: '#ffd23f',
};

export function Screen({ children, scroll = true, pad = true, footer, edges = ['top'] }: { children: React.ReactNode; scroll?: boolean; pad?: boolean; footer?: React.ReactNode; edges?: ('top' | 'bottom')[] }) {
  const inner = <View style={[pad && { padding: 16, gap: 14 }]}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: col.bg }} edges={edges}>
      {scroll ? <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{inner}</ScrollView> : inner}
      {footer}
    </SafeAreaView>
  );
}

// Titlu de ecran cu rotița de setări în dreapta.
export function TopBar({ title, sub, onGear }: { title: string; sub?: string; onGear: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <View style={{ flex: 1 }}>
        <Text style={s.h1}>{title}</Text>
        {sub ? <Text style={{ fontSize: 14, color: col.muted }}>{sub}</Text> : null}
      </View>
      <Pressable onPress={onGear} accessibilityRole="button" accessibilityLabel="Setări" hitSlop={8}
        style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? col.line : col.panel })}>
        <Icon name="setari" />
      </Pressable>
    </View>
  );
}

// Bara de jos care deschide conversația cu nutriționistul.
export function ChatBar({ onPress }: { onPress: () => void }) {
  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: col.line, backgroundColor: col.bg }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Scrie-i nutriționistului"
        style={({ pressed }) => ({ minHeight: 48, borderRadius: 24, borderWidth: 1, borderColor: col.line, backgroundColor: pressed ? col.line : col.panel, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 })}>
        <Icon name="chat" color={col.band} />
        <Text style={{ flex: 1, fontSize: 16, color: col.muted }}>Ce ai poftă să mănânci azi?</Text>
        <Text style={{ fontSize: 13, fontWeight: '700', color: col.band }}>Nutriționist</Text>
      </Pressable>
    </View>
  );
}

export const H1 = ({ children }: { children: React.ReactNode }) => <Text style={s.h1}>{children}</Text>;
export const H2 = ({ children }: { children: React.ReactNode }) => <Text style={s.h2}>{children}</Text>;
export const P = ({ children, muted, small, style }: { children: React.ReactNode; muted?: boolean; small?: boolean; style?: object }) =>
  <Text style={[s.p, muted && { color: col.muted }, small && { fontSize: 14 }, style]}>{children}</Text>;

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Btn({ title, onPress, kind = 'plain', disabled, style, small }: { title: string; onPress: () => void; kind?: 'plain' | 'pri' | 'dark'; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean }) {
  const bg = kind === 'pri' ? col.acc : kind === 'dark' ? col.band : col.bg;
  const fg = kind === 'plain' ? col.ink : '#fff';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.btn, small && { minHeight: 36, paddingHorizontal: 12 }, { backgroundColor: bg, borderColor: kind === 'plain' ? col.line : bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }, style]}>
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 14 : 16 }}>{title}</Text>
    </Pressable>
  );
}

export function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; t: string }[]; onChange: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map(o => {
        const on = o.v === value;
        return (
          <Pressable key={String(o.v)} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => onChange(o.v)}
            style={[s.seg, on && { backgroundColor: col.band, borderColor: col.band }]}>
            <Text style={{ fontWeight: '700', color: on ? col.bandInk : col.ink }}>{o.t}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Câmp numeric scris de mână: nu te lasă să scrii peste maxim, iar sub minim îl ridică la minim când ieși din câmp.
export function NumField({ k, label, value, onChange }: { k: LimitKey; label: string; value: number; onChange: (v: number) => void }) {
  const L = LIMITS[k];
  const [txt, setTxt] = useState(String(value).replace('.', ','));
  const [hint, setHint] = useState<{ t: string; bad: boolean }>({ t: `${L.min}-${L.max} ${L.unit}`, bad: false });
  useEffect(() => { setTxt(String(value).replace('.', ',')); }, [value]);
  const flash = (t: string) => { setHint({ t, bad: true }); setTimeout(() => setHint({ t: `${L.min}-${L.max} ${L.unit}`, bad: false }), 2200); };
  const ok = (v: string) => v === '' || ((L.dec ? /^\d{1,3}([.,]\d?)?$/ : /^\d{1,3}$/).test(v) && parseFloat(v.replace(',', '.')) <= L.max);
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={txt}
        keyboardType={L.dec ? 'decimal-pad' : 'number-pad'}
        accessibilityLabel={label}
        onChangeText={v => { if (ok(v)) setTxt(v); else flash(`Doar valori între ${L.min} și ${L.max}`); }}
        onEndEditing={() => {
          const v = parseFloat(txt.replace(',', '.'));
          if (isNaN(v) || v < L.min) { flash(`Minimul este ${L.min}`); setTxt(String(L.min)); onChange(L.min); }
          else onChange(Math.min(L.max, v));
        }}
        style={[s.input, hint.bad && { borderColor: col.acc }]}
      />
      <Text style={{ fontSize: 13, color: hint.bad ? col.acc : col.muted, fontWeight: hint.bad ? '700' : '400' }}>{hint.t}</Text>
    </View>
  );
}

export function Plate({ items, height = 140 }: { items: [string, number, ...unknown[]][]; height?: number }) {
  return <SvgXml xml={plateXml(items)} width="100%" height={height} />;
}

export function Ring({ value, max, size = 150 }: { value: number; max: number; size?: number }) {
  const r = 52, c = 2 * Math.PI * r, pct = max ? Math.min(1, value / max) : 0, over = value > max;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Circle cx="60" cy="60" r={r} stroke={col.line} strokeWidth="12" fill="none" />
      {pct > 0 && <Circle cx="60" cy="60" r={r} stroke={over ? col.acc : col.band} strokeWidth="12" fill="none"
        strokeDasharray={`${c * pct} ${c}`} strokeLinecap="round" transform="rotate(-90 60 60)" />}
    </Svg>
  );
}

export function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: col.ink }}>{label}</Text>
        <Text style={{ fontSize: 14, color: col.muted }}>{Math.round(value)} / {max} g</Text>
      </View>
      <View style={{ height: 10, borderRadius: 99, backgroundColor: col.line, overflow: 'hidden' }}>
        <View style={{ height: '100%', width: `${pct}%`, backgroundColor: value > max * 1.1 ? col.acc : color }} />
      </View>
    </View>
  );
}

const ICONS: Record<string, string> = {
  azi: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  meniu: 'M4 6h16M4 12h16M4 18h10',
  cos: 'M3 4h2l2.4 11h10.2L20 8H6.2M9 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01',
  profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  setari: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  back: 'M15 18l-6-6 6-6',
};
export function Icon({ name, color = col.ink, size = 24 }: { name: keyof typeof ICONS | string; color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d={ICONS[name]} />
    </Svg>
  );
}

export const s = StyleSheet.create({
  h1: { fontSize: 34, lineHeight: 38, fontWeight: '800', color: col.ink },
  h2: { fontSize: 22, lineHeight: 26, fontWeight: '800', color: col.ink },
  p: { fontSize: 16, lineHeight: 23, color: col.ink },
  label: { fontSize: 14, fontWeight: '700', color: col.ink },
  card: { backgroundColor: col.panel, borderWidth: 1, borderColor: col.line, borderRadius: 16, padding: 16, gap: 10 },
  btn: { minHeight: 48, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  seg: { flexGrow: 1, minHeight: 44, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: col.line, backgroundColor: col.bg, alignItems: 'center', justifyContent: 'center' },
  input: { fontSize: 17, minHeight: 48, paddingHorizontal: 12, borderWidth: 1, borderColor: col.line, borderRadius: 10, backgroundColor: col.bg, color: col.ink },
});
