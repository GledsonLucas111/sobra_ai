import { useState } from 'react';
import { Alert, Pressable, Switch, Text, View } from 'react-native';
import { api, Categoria } from '../../src/api';
import { useLoad } from '../../src/hooks';
import { categoriaSchema, errosDe } from '../../src/schemas';
import { Button, Card, Estado, Field, Screen, t, c } from '../../src/ui';

export default function Categorias() {
  const { data, erro, loading, reload } = useLoad(() => api.categorias(), []);
  const [editId, setEditId] = useState<number | undefined>();
  const [nome, setNome] = useState('');
  const [essencial, setEssencial] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const limpar = () => { setEditId(undefined); setNome(''); setEssencial(false); setErros({}); };

  async function salvar() {
    const r = categoriaSchema.safeParse({ nome: nome.trim(), essencial });
    if (!r.success) return setErros(errosDe(r));
    setBusy(true);
    try { await api.salvarCategoria(r.data, editId); limpar(); reload(); Alert.alert('Categoria salva'); }
    catch (e: any) { Alert.alert('Não foi possível salvar', e.message); }
    finally { setBusy(false); }
  }

  function excluir(k: Categoria) {
    Alert.alert('Excluir categoria', `Excluir "${k.nome}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        try { await api.excluirCategoria(k.id); if (editId === k.id) limpar(); reload(); }
        catch (e: any) { Alert.alert('Não foi possível excluir', e.message); }
      } },
    ]);
  }

  return (
    <Screen>
      <Card>
        <Text style={t.h2}>{editId ? 'Editar categoria' : 'Nova categoria'}</Text>
        <Field label="Nome" value={nome} onChangeText={setNome} autoCapitalize="sentences" erro={erros.nome} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={t.body}>Gasto essencial (ex.: moradia)</Text>
          <Switch value={essencial} onValueChange={setEssencial} trackColor={{ true: c.green }} />
        </View>
        <Button title="Salvar categoria" onPress={salvar} loading={busy} />
        {editId ? <Button title="Cancelar edição" kind="ghost" onPress={limpar} /> : null}
      </Card>
      <Estado loading={loading} erro={erro} onRetry={reload} />
      {!loading && data?.length === 0 && <Text style={t.muted}>Nenhuma categoria ainda. Crie a primeira acima.</Text>}
      {!loading && data?.map((k) => (
        <Pressable key={k.id} onPress={() => { setEditId(k.id); setNome(k.nome); setEssencial(k.essencial); setErros({}); }}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={t.h2}>{k.nome}</Text>
                <Text style={t.muted}>{k.essencial ? 'Essencial' : 'Não essencial'}</Text>
              </View>
              <Pressable onPress={() => excluir(k)} hitSlop={10}><Text style={{ color: c.red, fontWeight: '700' }}>Excluir</Text></Pressable>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
