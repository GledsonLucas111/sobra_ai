import type { HttpContext } from '@adonisjs/core/http'
import { mesAtual } from '#services/periodo'
import { buscarLancamentosDoMes } from '#services/lancamento_service'
import { montarResumo } from '#services/resumo_service'
import { mesValidator } from '#validators/lancamento'

export default class ResumoController {
  async show({ request, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const { mes = mesAtual() } = await mesValidator.validate(request.qs())
    const movimentos = await buscarLancamentosDoMes(usuarioId, mes)

    return montarResumo(mes, movimentos)
  }
}
