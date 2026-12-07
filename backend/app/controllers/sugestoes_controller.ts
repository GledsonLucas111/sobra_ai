import type { HttpContext } from '@adonisjs/core/http'
import env from '#start/env'
import { mesAtual } from '#services/periodo'
import { paraReais } from '#services/dinheiro'
import { buscarLancamentosDoMes } from '#services/lancamento_service'
import { calcularTotais } from '#services/resumo_service'
import { gerarSugestoes, LIMITE_PERCENTUAL_PADRAO } from '#services/sugestoes_service'
import { sugestoesValidator } from '#validators/lancamento'

export default class SugestoesController {
  async show({ request, auth }: HttpContext) {
    const usuarioId = auth.getUserOrFail().id
    const { mes = mesAtual(), limite } = await sugestoesValidator.validate(request.qs())
    const limitePercentual = Number(
      limite ?? env.get('SUGESTOES_LIMITE_PERCENTUAL') ?? LIMITE_PERCENTUAL_PADRAO
    )

    const movimentos = await buscarLancamentosDoMes(usuarioId, mes)
    const totais = calcularTotais(movimentos)

    return {
      mes,
      receitas: paraReais(totais.receitasCentavos),
      despesas: paraReais(totais.despesasCentavos),
      saldo: paraReais(totais.saldoCentavos),
      limitePercentual,
      sugestoes: gerarSugestoes(movimentos, limitePercentual),
    }
  }
}
