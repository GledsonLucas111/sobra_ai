import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api, Lancamento } from '../../../src/api';
import { useLoad } from '../../../src/hooks';
import { brl, dataBR, mesAtual } from '../../../src/format';
import { Button, Card, Chip, Estado, MonthPicker, Screen, t, c } from '../../../src/ui';

export default function Lista() {
  const [mes, setMes] = useState(mesAtual());
  const [cat, setCat] = useState<number | undefined>();

  // Ao salvar, o formulário manda o mês do lançamento para ele aparecer na lista.
  const { mes: mesParam } = useLocalSearchParams<{ mes?: string }>();
  useEffect(() => {
    if (mesParam && /^\d{4}-(0[1-9]|1[0-2])$/.test(mesParam)) {
      setMes(mesParam);
      setCat(undefined);
    }
  }, [mesParam]);
  const { data, erro, loading, reload } = useLoad(async () => {
    const [lancs, cats] = await Promise.all([api.lancamentos(mes, cat), api.categorias()]);
    return { lancs, cats };
  }, [mes, cat]);

  const catId = (l: Lancamento) => l.categoriaId;

  const nomeCategoria = (l: Lancamento) => {
    if (l.categoria && typeof l.categoria === 'object') {
      return l.categoria.nome;
    }
    if (typeof l.categoria === 'string') {
      return l.categoria;
    }
    return data?.cats.find((k) => k.id === catId(l))?.nome ?? 'Sem categoria';
  };

  const editar = (l: Lancamento) =>
    router.push({
      pathname: '/lancamentos/[id]',
      params: {
        id: String(l.id),
        descricao: l.descricao,
        valor: String(l.valor),
        data: l.data.slice(0, 10),
        tipo: l.tipo,
        categoriaId: String(catId(l) ?? ''),
        recorrente: String(!!l.recorrente),
      },
    });

  return (
    <Screen>
      <Button title="Novo lançamento" onPress={() => router.push('/lancamentos/novo')} />
      <MonthPicker mes={mes} onChange={setMes} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Todas" active={cat === undefined} onPress={() => setCat(undefined)} />
        {data?.cats.map((k) => <Chip key={k.id} label={k.nome} active={cat === k.id} onPress={() => setCat(k.id)} />)}
      </ScrollView>
      <Estado loading={loading} erro={erro} onRetry={reload} />
      {!loading && data && data.lancs.length === 0 && (
        <Card><Text style={t.muted}>Nenhum lançamento neste período. Toque em "Novo lançamento" para começar.</Text></Card>
      )}
      {!loading && data?.lancs.map((l) => {
        const receita = l.tipo === 'receita';
        return (
          <Pressable key={l.id} onPress={() => editar(l)}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={t.h2}>{l.descricao}</Text>
                  <Text style={t.muted}>{nomeCategoria(l)} · {dataBR(l.data)}</Text>
                </View>
                <Text style={[t.h2, { color: receita ? c.green : c.red }]}>{receita ? '+' : '−'} {brl(l.valor)}</Text>
              </View>
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}