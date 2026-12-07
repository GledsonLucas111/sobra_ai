import {
  arredondar1,
  formatarBRL,
  formatarPercentual,
  paraCentavos,
  paraReais,
} from '#services/dinheiro'
import { calcularTotais, gastosPorCategoria, type MovimentoMes } from '#services/resumo_service'

/** Percentual de redução sugerido para categorias acima do limite. */
export const REDUCAO_SUGERIDA_PERCENTUAL = 20
/** Quantidade de maiores despesas listadas quando as despesas superam as receitas. */
export const QTD_MAIORES_DESPESAS = 5
export const LIMITE_PERCENTUAL_PADRAO = 20

export interface ItemSugestao {
  id: number
  descricao: string
  categoria: string
  valor: number
}

export interface Sugestao {
  tipo: 'deficit' | 'categoria_acima_limite' | 'recorrentes'
  severidade: 'alta' | 'media'
  titulo: string
  mensagem: string
  /** Quanto o usuário poderia economizar seguindo a sugestão (em reais) */
  economiaPotencial: number
  categoriaId?: number
  percentualDaRenda?: number
  itens?: ItemSugestao[]
}

function paraItem(mov: MovimentoMes): ItemSugestao {
  return {
    id: mov.id,
    descricao: mov.descricao,
    categoria: mov.categoria.nome,
    valor: mov.valor,
  }
}

/**
 * RF06 - Sugestões de economia. Regras:
 *  1. Categoria não essencial acima de X% da renda do mês -> alerta.
 *  2. Despesas > receitas -> lista as maiores despesas de categorias não essenciais.
 *  3. Despesas recorrentes não essenciais (ex.: assinaturas) somadas como possível economia.
 */
export function gerarSugestoes(
  movimentos: MovimentoMes[],
  limitePercentual: number = LIMITE_PERCENTUAL_PADRAO
): Sugestao[] {
  const sugestoes: Sugestao[] = []
  const { receitasCentavos, despesasCentavos } = calcularTotais(movimentos)

  const despesasNaoEssenciais = movimentos.filter(
    (m) => m.tipo === 'despesa' && !m.categoria.essencial
  )

  // Regra 2: despesas superam as receitas
  if (despesasCentavos > receitasCentavos) {
    const maiores = [...despesasNaoEssenciais]
      .sort((a, b) => b.valor - a.valor)
      .slice(0, QTD_MAIORES_DESPESAS)
    const economia = maiores.reduce((acc, m) => acc + paraCentavos(m.valor), 0)
    const excesso = paraReais(despesasCentavos - receitasCentavos)

    sugestoes.push({
      tipo: 'deficit',
      severidade: 'alta',
      titulo: 'Despesas acima das receitas',
      mensagem:
        maiores.length > 0
          ? `Você gastou ${formatarBRL(excesso)} a mais do que ganhou neste mês. Estas são as maiores despesas não essenciais.`
          : `Você gastou ${formatarBRL(excesso)} a mais do que ganhou neste mês e todas as suas despesas estão em categorias essenciais.`,
      economiaPotencial: paraReais(economia),
      itens: maiores.map(paraItem),
    })
  }

  // Regra 1: categoria não essencial pesando muito na renda
  if (receitasCentavos > 0) {
    for (const gasto of gastosPorCategoria(movimentos)) {
      if (gasto.essencial || gasto.percentualDaRenda === null) continue
      const percentual = (paraCentavos(gasto.total) / receitasCentavos) * 100
      if (percentual <= limitePercentual) continue

      const economia = paraReais(
        Math.round(paraCentavos(gasto.total) * (REDUCAO_SUGERIDA_PERCENTUAL / 100))
      )
      sugestoes.push({
        tipo: 'categoria_acima_limite',
        severidade: percentual >= limitePercentual * 1.5 ? 'alta' : 'media',
        titulo: gasto.nome,
        mensagem: `${gasto.nome} representa ${formatarPercentual(percentual)} da sua renda (limite de ${formatarPercentual(limitePercentual)}). Reduzir ${REDUCAO_SUGERIDA_PERCENTUAL}% economizaria ${formatarBRL(economia)}.`,
        economiaPotencial: economia,
        categoriaId: gasto.categoriaId,
        percentualDaRenda: arredondar1(percentual),
      })
    }
  }

  // Regra 3: despesas recorrentes não essenciais
  const recorrentes = despesasNaoEssenciais.filter((m) => m.recorrente)
  if (recorrentes.length > 0) {
    const total = recorrentes.reduce((acc, m) => acc + paraCentavos(m.valor), 0)
    sugestoes.push({
      tipo: 'recorrentes',
      severidade: 'media',
      titulo: 'Despesas recorrentes não essenciais',
      mensagem: `Suas despesas recorrentes não essenciais somam ${formatarBRL(paraReais(total))}/mês. Cancele as que você não usa.`,
      economiaPotencial: paraReais(total),
      itens: [...recorrentes].sort((a, b) => b.valor - a.valor).map(paraItem),
    })
  }

  const peso = { alta: 0, media: 1 }
  return sugestoes.sort(
    (a, b) => peso[a.severidade] - peso[b.severidade] || b.economiaPotencial - a.economiaPotencial
  )
}
