import type Categoria from '#models/categoria'
import type Lancamento from '#models/lancamento'
import { paraDataISO } from '#services/periodo'

export function serializarCategoria(categoria: Categoria) {
  return {
    id: categoria.id,
    nome: categoria.nome,
    tipo: categoria.tipo,
    essencial: categoria.essencial,
  }
}

/** Formato enviado ao app: valor como number e data como 'AAAA-MM-DD'. */
export function serializarLancamento(lancamento: Lancamento) {
  return {
    id: lancamento.id,
    descricao: lancamento.descricao,
    valor: Number(lancamento.valor),
    data: paraDataISO(lancamento.data),
    tipo: lancamento.tipo,
    recorrente: lancamento.recorrente,
    categoriaId: lancamento.categoriaId,
    categoria: serializarCategoria(lancamento.categoria),
    criadoEm: lancamento.criadoEm.toISO(),
  }
}

export type LancamentoSerializado = ReturnType<typeof serializarLancamento>
