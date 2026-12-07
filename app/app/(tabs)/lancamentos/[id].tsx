import { useLocalSearchParams } from 'expo-router';
import { LancamentoForm } from '../../../src/LancamentoForm';
import { Screen } from '../../../src/ui';

export default function Editar() {
  const p = useLocalSearchParams() as Record<string, string>;
  return (
    <Screen>
      <LancamentoForm inicial={{
        id: Number(p.id), descricao: p.descricao, valor: String(Number(p.valor)).replace('.', ','),
        data: p.data, tipo: p.tipo as 'receita' | 'despesa', categoriaId: Number(p.categoria_id),
      }} />
    </Screen>
  );
}
