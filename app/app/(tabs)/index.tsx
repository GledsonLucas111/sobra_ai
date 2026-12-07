import { useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../../src/auth';
import { api } from '../../src/api';
import { useLoad } from '../../src/hooks';
import { brl, mesAtual } from '../../src/format';
import { Button, Card, Estado, MonthPicker, Screen, t, c } from '../../src/ui';

export default function Resumo() {
  const { sair } = useAuth();
  const [mes, setMes] = useState(mesAtual());
  const { data, erro, loading, reload } = useLoad(() => api.resumo(mes), [mes]);
  const cats = data?.por_categoria ?? [];
  const max = Math.max(1, ...cats.map((x) => Number(x.total)));
  const saldo = Number(data?.saldo ?? 0);

  return (
    <Screen>
      <MonthPicker mes={mes} onChange={setMes} />
      <Estado loading={loading} erro={erro} onRetry={reload} />
      {!loading && data && (
        <>
          <Card>
            <Text style={t.muted}>Saldo do mês</Text>
            <Text style={{ fontSize: 34, fontWeight: '800', color: saldo >= 0 ? c.green : c.red }}>{brl(saldo)}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View><Text style={t.muted}>Receitas</Text><Text style={[t.h2, { color: c.green }]}>{brl(data.receitas)}</Text></View>
              <View><Text style={t.muted}>Despesas</Text><Text style={[t.h2, { color: c.red }]}>{brl(data.despesas)}</Text></View>
            </View>
          </Card>
          <Card>
            <Text style={t.h2}>Gastos por categoria</Text>
            {cats.length === 0 && <Text style={t.muted}>Nenhum gasto neste mês.</Text>}
            {cats.map((x) => (
              <View key={x.categoria} style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={t.body}>{x.categoria}</Text><Text style={t.body}>{brl(x.total)}</Text>
                </View>
                <View style={{ height: 6, backgroundColor: c.line, borderRadius: 3 }}>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: c.red, width: `${(Number(x.total) / max) * 100}%` }} />
                </View>
              </View>
            ))}
          </Card>
        </>
      )}
      <Button title="Sair da conta" kind="ghost" onPress={sair} />
    </Screen>
  );
}
