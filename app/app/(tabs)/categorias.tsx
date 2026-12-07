import { useRef, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { api, Categoria, TipoLancamento } from '../../src/api';
import { useLoad } from '../../src/hooks';
import { categoriaSchema, errosDe } from '../../src/schemas';
import { Button, Card, Chip, Estado, Field, Screen, t, c } from '../../src/ui';

function notificar(titulo: string, mensagem?: string) {
  if (Platform.OS === 'web') {
    window.alert(mensagem ? `${titulo}\n\n${mensagem}` : titulo);
    return;
  }
  Alert.alert(titulo, mensagem);
}

function confirmarExclusao(categoria: Categoria, onConfirm: () => Promise<void>) {
  const mensagem = `Excluir "${categoria.nome}"?`;

  if (Platform.OS === 'web') {
    if (window.confirm(mensagem)) {
      void onConfirm();
    }
    return;
  }

  Alert.alert('Excluir categoria', mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    {
      text: 'Excluir',
      style: 'destructive',
      onPress: () => {
        void onConfirm();
      },
    },
  ]);
}

function ordenarPorNome(lista: Categoria[]): Categoria[] {
  return [...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export default function Categorias() {
  const { data, setData, erro, loading, reload, refresh } = useLoad(() => api.categorias(), []);
  const [editId, setEditId] = useState<number | undefined>();
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<TipoLancamento>('despesa');
  const [essencial, setEssencial] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const limpar = () => {
    setEditId(undefined);
    setNome('');
    setTipo('despesa');
    setEssencial(false);
    setErros({});
  };

  async function salvar() {
    const r = categoriaSchema.safeParse({
      nome: nome.trim(),
      tipo,
      essencial,
    });
    if (!r.success) return setErros(errosDe(r));

    setBusy(true);
    setFeedback('');
    try {
      const salva = (await api.salvarCategoria(r.data, editId)) as Categoria;

      setData((atual) => {
        const base = atual ?? [];
        if (editId !== undefined) {
          return ordenarPorNome(
            base.map((item) => (item.id === editId ? { ...item, ...salva, ...r.data } : item))
          );
        }
        return ordenarPorNome([...base, { ...r.data, ...salva }]);
      });

      limpar();
      setFeedback('Categoria salva.');
      void refresh();
    } catch (e: any) {
      notificar('Não foi possível salvar', e.message);
    } finally {
      setBusy(false);
    }
  }

  function excluir(k: Categoria) {
    confirmarExclusao(k, async () => {
      setFeedback('');
      try {
        await api.excluirCategoria(k.id);
        if (editId === k.id) limpar();

        setData((atual) => (atual ?? []).filter((item) => item.id !== k.id));
        setFeedback('Categoria excluída.');
        void refresh();
      } catch (e: any) {
        notificar('Não foi possível excluir', e.message);
      }
    });
  }

  return (
    <Screen scrollRef={scrollRef}>
      <Card>
        <Text style={t.h2}>{editId ? 'Editar categoria' : 'Nova categoria'}</Text>
        <Field
          label="Nome"
          value={nome}
          onChangeText={setNome}
          autoCapitalize="sentences"
          erro={erros.nome}
        />

        <Text style={t.muted}>Tipo</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip
            label="Despesa"
            active={tipo === 'despesa'}
            onPress={() => setTipo('despesa')}
          />
          <Chip
            label="Receita"
            active={tipo === 'receita'}
            onPress={() => setTipo('receita')}
          />
        </View>
        {erros.tipo ? <Text style={{ color: c.red, fontSize: 13 }}>{erros.tipo}</Text> : null}

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={t.body}>Gasto essencial (ex.: moradia)</Text>
          <Switch value={essencial} onValueChange={setEssencial} trackColor={{ true: c.green }} />
        </View>

        <Button title="Salvar categoria" onPress={salvar} loading={busy} />
        {editId ? <Button title="Cancelar edição" kind="ghost" onPress={limpar} /> : null}
        {feedback ? <Text style={{ color: c.green, fontWeight: '600' }}>{feedback}</Text> : null}
      </Card>

      <Estado loading={loading && !data} erro={erro} onRetry={reload} />

      {!loading && data?.length === 0 && (
        <Text style={t.muted}>Nenhuma categoria ainda. Crie a primeira acima.</Text>
      )}

      {data?.map((k) => (
        <Pressable
          key={k.id}
          onPress={() => {
            setEditId(k.id);
            setNome(k.nome);
            setTipo(k.tipo ?? 'despesa');
            setEssencial(k.essencial);
            setErros({});
            setFeedback('');
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
        >
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={t.h2}>{k.nome}</Text>
                <Text style={t.muted}>
                  {(k.tipo ?? 'despesa') === 'receita' ? 'Receita' : 'Despesa'} ·{' '}
                  {k.essencial ? 'Essencial' : 'Não essencial'}
                </Text>
              </View>
              <Pressable onPress={() => excluir(k)} hitSlop={10}>
                <Text style={{ color: c.red, fontWeight: '700' }}>Excluir</Text>
              </Pressable>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}