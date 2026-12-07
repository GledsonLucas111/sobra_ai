import Lancamento from '#models/lancamento'
import { intervaloDoMes } from '#services/periodo'
import { serializarLancamento } from '#services/serializadores'

/** Busca todos os lançamentos do usuário em um mês (AAAA-MM), já serializados. */
export async function buscarLancamentosDoMes(usuarioId: number, mes: string) {
  const { inicio, fim } = intervaloDoMes(mes)

  const lancamentos = await Lancamento.query()
    .where('usuarioId', usuarioId)
    .where('data', '>=', inicio)
    .where('data', '<', fim)
    .preload('categoria')
    .orderBy('data', 'desc')
    .orderBy('id', 'desc')

  return lancamentos.map(serializarLancamento)
}
