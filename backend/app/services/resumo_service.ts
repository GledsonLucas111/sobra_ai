import { paraCentavos, paraReais, arredondar1 } from '#services/dinheiro'
import type { LancamentoSerializado } from '#services/serializadores'

/** Subconjunto de campos necessários para os cálculos (facilita testes unitários). */
export type MovimentoMes = Pick<
  LancamentoSerializado,
  'id' | 'descricao' | 'valor' | 'tipo' | 'recorrente'
> & {
  categoria: { id: number; nome: string; essencial: boolean }
}

export interface TotaisDoMes {
  receitasCentavos: number
  despesasCentavos: number
  saldoCentavos: number
}

export function calcularTotais(movimentos: MovimentoMes[]): TotaisDoMes {
  let receitasCentavos = 0
  let despesasCentavos = 0

  for (const mov of movimentos) {
    const centavos = paraCentavos(mov.valor)
    if (mov.tipo === 'receita') receitasCentavos += centavos
    else despesasCentavos += centavos
  }

  return { receitasCentavos, despesasCentavos, saldoCentavos: receitasCentavos - despesasCentavos }
}

export interface GastoPorCategoria {
  categoriaId: number
  nome: string
  essencial: boolean
  total: number
  /** % em relação ao total de despesas do mês */
  percentualDasDespesas: number
  /** % em relação à renda do mês (null se não houve receita) */
  percentualDaRenda: number | null
}

/** Total de despesas por categoria, da maior para a menor (RF05). */
export function gastosPorCategoria(movimentos: MovimentoMes[]): GastoPorCategoria[] {
  const { receitasCentavos, despesasCentavos } = calcularTotais(movimentos)
  const mapa = new Map<number, { nome: string; essencial: boolean; centavos: number }>()

  for (const mov of movimentos) {
    if (mov.tipo !== 'despesa') continue
    const atual = mapa.get(mov.categoria.id) ?? {
      nome: mov.categoria.nome,
      essencial: mov.categoria.essencial,
      centavos: 0,
    }
    atual.centavos += paraCentavos(mov.valor)
    mapa.set(mov.categoria.id, atual)
  }

  return [...mapa.entries()]
    .map(([categoriaId, item]) => ({
      categoriaId,
      nome: item.nome,
      essencial: item.essencial,
      total: paraReais(item.centavos),
      percentualDasDespesas: arredondar1((item.centavos / despesasCentavos) * 100),
      percentualDaRenda:
        receitasCentavos > 0 ? arredondar1((item.centavos / receitasCentavos) * 100) : null,
    }))
    .sort((a, b) => b.total - a.total)
}

/** Resposta completa de GET /resumo (RF03 + RF05). */
export function montarResumo(mes: string, movimentos: MovimentoMes[]) {
  const totais = calcularTotais(movimentos)
  return {
    mes,
    receitas: paraReais(totais.receitasCentavos),
    despesas: paraReais(totais.despesasCentavos),
    saldo: paraReais(totais.saldoCentavos),
    porCategoria: gastosPorCategoria(movimentos),
  }
}
