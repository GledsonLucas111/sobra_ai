import { useLocalSearchParams } from 'expo-router';
import { LancamentoForm } from '../../../src/LancamentoForm';
import { valorParaInput } from '../../../src/format';
import { Screen } from '../../../src/ui';

export default function Editar() {
  const p = useLocalSearchParams() as Record<string, string>;
  return (
    <Screen>
      <LancamentoForm inicial={{
        id: Number(p.id),
        descricao: p.descricao ?? '',
        valor: valorParaInput(p.valor),
        data: p.data,
        tipo: p.tipo === 'receita' ? 'receita' : 'despesa',
        categoriaId: Number(p.categoriaId),
        recorrente: p.recorrente === 'true',
      }} />
    </Screen>
  );
}
