import { Stack } from 'expo-router';
import { c } from '../../../src/ui';

// Garante que a lista sempre fique por baixo de "novo"/"[id]". Sem isso, abrir
// uma dessas telas direto deixava a pilha só com ela, e o "voltar" caía no Resumo.
export const unstable_settings = { initialRouteName: 'index' };

export default function LancamentosLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: c.bg }, headerShadowVisible: false, headerTintColor: c.ink }}>
      <Stack.Screen name="index" options={{ title: 'Lançamentos' }} />
      <Stack.Screen name="novo" options={{ title: 'Novo lançamento' }} />
      <Stack.Screen name="[id]" options={{ title: 'Editar lançamento' }} />
    </Stack>
  );
}
