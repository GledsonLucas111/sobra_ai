import { useLocalSearchParams } from 'expo-router';
import { LancamentoForm } from '../../../src/LancamentoForm';
import { Screen } from '../../../src/ui';

// O app recebe o lançamento pelos parâmetros da rota (a API não tem GET /lancamentos/:id).
export default function Editar() {
  const p = useLocalSearchParams() as Record<string, string>;
  return (
    <Screen>
      <LancamentoForm inicial={{
        id: Number(p.id), descricao: p.descricao, valor: String(Number(p.valor)).replace('.', ','),
        data: p.data, tipo: p.tipo as 'receita' | 'despesa', categoria_id: Number(p.categoria_id),
      }} />
    </Screen>
  );
}
