import { ReactNode, Ref } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mesLabel, shiftMes } from './format';

export const c = {
  bg: '#F1F4EF', card: '#FFFFFF', ink: '#17272B', mute: '#64767A', line: '#DCE3DD',
  green: '#1D7A59', greenBg: '#E0F0E8', red: '#B3412E', redBg: '#F6E3DE',
};

export const t = StyleSheet.create({
  h1: { fontSize: 30, fontWeight: '800', color: c.ink },
  h2: { fontSize: 16, fontWeight: '700', color: c.ink },
  muted: { fontSize: 14, color: c.mute },
  body: { fontSize: 15, color: c.ink },
});

export function Screen({ children, scrollRef }: { children: ReactNode; scrollRef?: Ref<ScrollView> }) {
  return (
    <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}
      keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      {children}
    </ScrollView>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={{ backgroundColor: c.card, borderRadius: 14, padding: 16, gap: 8, borderWidth: 1, borderColor: c.line }}>{children}</View>;
}

export function Button({ title, onPress, kind = 'primary', loading }: {
  title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; loading?: boolean;
}) {
  const bg = kind === 'primary' ? c.green : 'transparent';
  const color = kind === 'primary' ? '#fff' : kind === 'danger' ? c.red : c.ink;
  const border = kind === 'primary' ? c.green : kind === 'danger' ? c.red : c.line;
  return (
    <Pressable onPress={onPress} disabled={loading}
      style={{ backgroundColor: bg, borderColor: border, borderWidth: 1, borderRadius: 12, paddingVertical: 13, alignItems: 'center', opacity: loading ? 0.6 : 1 }}>
      {loading ? <ActivityIndicator color={color} /> : <Text style={{ color, fontWeight: '700', fontSize: 15 }}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, erro, ...props }: { label: string; erro?: string } & TextInputProps) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={t.muted}>{label}</Text>
      <TextInput placeholderTextColor={c.mute} autoCapitalize="none" {...props}
        style={{ backgroundColor: c.card, borderWidth: 1, borderColor: erro ? c.red : c.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16, color: c.ink }} />
      {erro ? <Text style={{ color: c.red, fontSize: 13 }}>{erro}</Text> : null}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}
      style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: active ? c.green : c.line, backgroundColor: active ? c.greenBg : c.card }}>
      <Text style={{ color: active ? c.green : c.ink, fontWeight: active ? '700' : '400' }}>{label}</Text>
    </Pressable>
  );
}

export function MonthPicker({ mes, onChange }: { mes: string; onChange: (m: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Pressable onPress={() => onChange(shiftMes(mes, -1))} hitSlop={12}><Ionicons name="chevron-back" size={24} color={c.ink} /></Pressable>
      <Text style={t.h2}>{mesLabel(mes)}</Text>
      <Pressable onPress={() => onChange(shiftMes(mes, 1))} hitSlop={12}><Ionicons name="chevron-forward" size={24} color={c.ink} /></Pressable>
    </View>
  );
}

// Mostra spinner ou erro com botão de nova tentativa.
export function Estado({ loading, erro, onRetry }: { loading: boolean; erro: string; onRetry: () => void }) {
  if (loading) return <ActivityIndicator color={c.green} style={{ margin: 24 }} />;
  if (erro) return (
    <Card>
      <Text style={{ color: c.red }}>{erro}</Text>
      <Button title="Tentar de novo" kind="ghost" onPress={onRetry} />
    </Card>
  );
  return null;
}
