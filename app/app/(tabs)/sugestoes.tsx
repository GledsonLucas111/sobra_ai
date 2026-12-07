import { useState } from 'react';
import { Text } from 'react-native';
import { api } from '../../src/api';
import { useLoad } from '../../src/hooks';
import { mesAtual } from '../../src/format';
import { Card, Estado, MonthPicker, Screen, t } from '../../src/ui';

export default function Sugestoes() {
  const [mes, setMes] = useState(mesAtual());
  const { data, erro, loading, reload } = useLoad(() => api.sugestoes(mes), [mes]);
  return (
    <Screen>
      <MonthPicker mes={mes} onChange={setMes} />
      <Estado loading={loading} erro={erro} onRetry={reload} />
      {!loading && data?.length === 0 && (
        <Card><Text style={t.muted}>Nenhuma sugestão neste mês: seus gastos não essenciais estão dentro do esperado.</Text></Card>
      )}
      {!loading && data?.map((s, i) => (
        <Card key={i}>
          <Text style={t.h2}>{s.titulo}</Text>
          <Text style={t.body}>{s.descricao}</Text>
        </Card>
      ))}
    </Screen>
  );
}
