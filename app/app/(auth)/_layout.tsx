import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../src/auth';
import { c } from '../../src/ui';

export default function AuthLayout() {
  const { token } = useAuth();
  if (token) return <Redirect href="/" />;
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: c.bg }, headerShadowVisible: false, headerTintColor: c.ink }}>
      <Stack.Screen name="login" options={{ title: 'Entrar' }} />
      <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
    </Stack>
  );
}
