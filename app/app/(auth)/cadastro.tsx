import { useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../../src/auth';
import { cadastroSchema, errosDe } from '../../src/schemas';
import { Button, Field, Screen } from '../../src/ui';

export default function Cadastro() {
  const { signUp } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function criar() {
    const r = cadastroSchema.safeParse({ nome: nome.trim(), email: email.trim(), senha });
    if (!r.success) return setErros(errosDe(r));
    setErros({}); setBusy(true);
    try { await signUp(r.data.nome, r.data.email, r.data.senha); }
    catch (e: any) { Alert.alert('Não foi possível criar a conta', e.message); setBusy(false); }
  }

  return (
    <Screen>
      <Field label="Nome" value={nome} onChangeText={setNome} autoCapitalize="words" erro={erros.nome} />
      <Field label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" erro={erros.email} />
      <Field label="Senha" value={senha} onChangeText={setSenha} secureTextEntry erro={erros.senha} />
      <Button title="Criar conta" onPress={criar} loading={busy} />
    </Screen>
  );
}
