import { Stack } from 'expo-router';
import { c } from '../../../src/ui';

export default function LancamentosLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: c.bg }, headerShadowVisible: false, headerTintColor: c.ink }}>
      <Stack.Screen name="index" options={{ title: 'Lançamentos' }} />
      <Stack.Screen name="novo" options={{ title: 'Novo lançamento' }} />
      <Stack.Screen name="[id]" options={{ title: 'Editar lançamento' }} />
    </Stack>
  );
}
