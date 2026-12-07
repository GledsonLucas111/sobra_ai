import type { HttpContext } from '@adonisjs/core/http'
import Categoria from '#models/categoria'
import Lancamento from '#models/lancamento'
import { serializarCategoria } from '#services/serializadores'
import {
  createCategoriaValidator,
  listCategoriasValidator,
  updateCategoriaValidator,
} from '#validators/categoria'

export default class CategoriasController {
  async index({ request, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const { tipo } = await listCategoriasValidator.validate(request.qs())

    const query = Categoria.query().where('usuarioId', usuarioId).orderBy('nome', 'asc')
    if (tipo) {
      query.where('tipo', tipo)
    }

    const categorias = await query
    return categorias.map(serializarCategoria)
  }

  async store({ request, response, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const { nome, tipo, essencial } = await request.validateUsing(createCategoriaValidator)

    const duplicada = await Categoria.query()
      .where('usuarioId', usuarioId)
      .where('nome', nome)
      .first()

    if (duplicada) {
      return response.status(409).send({ erro: `Você já possui uma categoria chamada "${nome}"` })
    }

    const categoria = await Categoria.create({
      usuarioId,
      nome,
      tipo,
      essencial: essencial ?? false,
    })

    return response.created(serializarCategoria(categoria))
  }

  async update({ params, request, response, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const dados = await request.validateUsing(updateCategoriaValidator)

    const categoria = await Categoria.query()
      .where('id', Number(params.id))
      .where('usuarioId', usuarioId)
      .first()

    if (!categoria) return response.notFound({ erro: 'Categoria não encontrada' })

    if (dados.nome && dados.nome !== categoria.nome) {
      const duplicada = await Categoria.query()
        .where('usuarioId', usuarioId)
        .where('nome', dados.nome)
        .whereNot('id', categoria.id)
        .first()

      if (duplicada) {
        return response
          .status(409)
          .send({ erro: `Você já possui uma categoria chamada "${dados.nome}"` })
      }
    }

    if (dados.tipo && dados.tipo !== categoria.tipo) {
      const contagem = await Lancamento.query()
        .where('categoriaId', categoria.id)
        .count('* as total')
      const total = Number(contagem[0].$extras.total)

      if (total > 0) {
        return response.status(409).send({
          erro: 'Não é possível alterar o tipo de uma categoria que já possui lançamentos',
        })
      }
    }

    categoria.merge(dados)
    await categoria.save()

    return serializarCategoria(categoria)
  }

  async destroy({ params, response, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id

    const categoria = await Categoria.query()
      .where('id', Number(params.id))
      .where('usuarioId', usuarioId)
      .first()

    if (!categoria) return response.notFound({ erro: 'Categoria não encontrada' })

    const contagem = await Lancamento.query().where('categoriaId', categoria.id).count('* as total')
    const total = Number(contagem[0].$extras.total)

    if (total > 0) {
      return response.status(409).send({
        erro: `Não é possível excluir: a categoria possui ${total} lançamento(s). Exclua ou mude os lançamentos antes.`,
      })
    }

    await categoria.delete()
    return { mensagem: 'Categoria excluída com sucesso' }
  }
}
