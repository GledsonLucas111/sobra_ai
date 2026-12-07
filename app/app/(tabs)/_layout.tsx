import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/auth';
import { c } from '../../src/ui';

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={size} color={color} />;

export default function TabsLayout() {
  const { token } = useAuth();
  if (!token) return <Redirect href="/login" />;
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: c.green, headerStyle: { backgroundColor: c.bg },
      headerShadowVisible: false, headerTitleStyle: { color: c.ink },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Resumo', tabBarIcon: icon('wallet-outline') }} />
      <Tabs.Screen name="lancamentos" options={{ title: 'Lançamentos', headerShown: false, popToTopOnBlur: true, tabBarIcon: icon('swap-vertical-outline') }} />
      <Tabs.Screen name="categorias" options={{ title: 'Categorias', tabBarIcon: icon('pricetags-outline') }} />
      <Tabs.Screen name="sugestoes" options={{ title: 'Sugestões', tabBarIcon: icon('bulb-outline') }} />
    </Tabs>
  );
}
