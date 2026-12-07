import app from '@adonisjs/core/services/app'
import { ExceptionHandler, type HttpContext } from '@adonisjs/core/http'
import { errors as vineErrors } from '@vinejs/vine'

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = !app.inProduction

  async handle(error: unknown, ctx: HttpContext) {
    if (error instanceof vineErrors.E_VALIDATION_ERROR) {
      return ctx.response.status(422).send({
        erro: error.messages[0]?.message ?? 'Dados inválidos',
        errors: error.messages,
      })
    }

    const pgError = error as { code?: string; status?: number; message?: string }

    if (pgError?.code === '23505') {
      return ctx.response.status(409).send({ erro: 'Já existe um registro com esses dados' })
    }
    if (pgError?.code === '23503') {
      return ctx.response
        .status(409)
        .send({ erro: 'Operação não permitida: existem registros relacionados' })
    }
    if (pgError?.code === 'E_ROW_NOT_FOUND') {
      return ctx.response.status(404).send({ erro: 'Registro não encontrado' })
    }
    if (pgError?.code === 'E_UNAUTHORIZED_ACCESS') {
      return ctx.response.status(401).send({ erro: 'Não autorizado' })
    }

    const status = pgError?.status
    if (status && status >= 400 && status < 500) {
      const mensagem =
        status === 404 ? 'Rota não encontrada' : (pgError.message ?? 'Requisição inválida')
      return ctx.response.status(status).send({ erro: mensagem })
    }

    return super.handle(error, ctx)
  }

  async report(error: unknown, ctx: HttpContext) {
    return super.report(error, ctx)
  }
}
