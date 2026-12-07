import type { HttpContext } from '@adonisjs/core/http'
import Categoria, { type TipoLancamento } from '#models/categoria'
import Lancamento from '#models/lancamento'
import { dataLocalParaDateTime, intervaloDoMes, mesAtual } from '#services/periodo'
import { serializarLancamento } from '#services/serializadores'
import {
  createLancamentoValidator,
  listLancamentosValidator,
  updateLancamentoValidator,
} from '#validators/lancamento'


async function validarCategoria(usuarioId: number, categoriaId: number, tipo: TipoLancamento) {
  const categoria = await Categoria.query()
    .where('id', categoriaId)
    .where('usuarioId', usuarioId)
    .first()

  if (!categoria) return 'Categoria não encontrada'
  if (categoria.tipo !== tipo) {
    return `A categoria "${categoria.nome}" é de ${categoria.tipo} e o lançamento é de ${tipo}`
  }
  return null
}

export default class LancamentosController {
  async index({ request, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const { mes, categoria } = await listLancamentosValidator.validate(request.qs())
    const { inicio, fim } = intervaloDoMes(mes ?? mesAtual())

    const query = Lancamento.query()
      .where('usuarioId', usuarioId)
      .where('data', '>=', inicio)
      .where('data', '<', fim)
      .preload('categoria')
      .orderBy('data', 'desc')
      .orderBy('id', 'desc')

    if (categoria) {
      query.where('categoriaId', categoria)
    }

    const lancamentos = await query
    return lancamentos.map(serializarLancamento)
  }

  async show({ params, response, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id

    const lancamento = await Lancamento.query()
      .where('id', Number(params.id))
      .where('usuarioId', usuarioId)
      .preload('categoria')
      .first()

    if (!lancamento) return response.notFound({ erro: 'Lançamento não encontrado' })

    return serializarLancamento(lancamento)
  }

  async store({ request, response, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const dados = await request.validateUsing(createLancamentoValidator)

    const erro = await validarCategoria(usuarioId, dados.categoriaId, dados.tipo)
    if (erro) return response.status(422).send({ erro })

    const lancamento = await Lancamento.create({
      usuarioId,
      categoriaId: dados.categoriaId,
      descricao: dados.descricao,
      valor: Number(dados.valor.toFixed(2)),
      data: dataLocalParaDateTime(dados.data),
      tipo: dados.tipo,
      recorrente: dados.recorrente ?? false,
    })

    await lancamento.load('categoria')
    return response.created(serializarLancamento(lancamento))
  }

  async update({ params, request, response, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const dados = await request.validateUsing(updateLancamentoValidator)

    const atual = await Lancamento.query()
      .where('id', Number(params.id))
      .where('usuarioId', usuarioId)
      .first()

    if (!atual) return response.notFound({ erro: 'Lançamento não encontrado' })

    if (dados.tipo !== undefined || dados.categoriaId !== undefined) {
      const erro = await validarCategoria(
        usuarioId,
        dados.categoriaId ?? atual.categoriaId,
        dados.tipo ?? atual.tipo
      )
      if (erro) return response.status(422).send({ erro })
    }

    atual.merge({
      ...(dados.descricao !== undefined && { descricao: dados.descricao }),
      ...(dados.valor !== undefined && { valor: Number(dados.valor.toFixed(2)) }),
      ...(dados.data !== undefined && { data: dataLocalParaDateTime(dados.data) }),
      ...(dados.tipo !== undefined && { tipo: dados.tipo }),
      ...(dados.categoriaId !== undefined && { categoriaId: dados.categoriaId }),
      ...(dados.recorrente !== undefined && { recorrente: dados.recorrente }),
    })

    await atual.save()
    await atual.load('categoria')

    return serializarLancamento(atual)
  }

  async destroy({ params, response, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id

    const lancamento = await Lancamento.query()
      .where('id', Number(params.id))
      .where('usuarioId', usuarioId)
      .first()

    if (!lancamento) return response.notFound({ erro: 'Lançamento não encontrado' })

    await lancamento.delete()
    return { mensagem: 'Lançamento excluído com sucesso' }
  }
}
