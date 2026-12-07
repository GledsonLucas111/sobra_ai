import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../src/auth';
import { loginSchema, errosDe } from '../../src/schemas';
import { Button, Field, Screen, t, c } from '../../src/ui';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function entrar() {
    const r = loginSchema.safeParse({ email: email.trim(), senha });
    if (!r.success) return setErros(errosDe(r));
    setErros({}); setBusy(true);
    try { await signIn(r.data.email, r.data.senha); }
    catch (e: any) { Alert.alert('Não foi possível entrar', e.message); setBusy(false); }
  }

  return (
    <Screen>
      <Text style={t.h1}>SobraAí</Text>
      <Text style={t.muted}>Registre o que entra e o que sai e veja quanto sobra no mês.</Text>
      <Field label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" erro={erros.email} />
      <Field label="Senha" value={senha} onChangeText={setSenha} secureTextEntry erro={erros.senha} />
      <Button title="Entrar" onPress={entrar} loading={busy} />
      <Link href="/cadastro" style={{ color: c.green, textAlign: 'center', padding: 8 }}>Ainda não tenho conta</Link>
    </Screen>
  );
}
