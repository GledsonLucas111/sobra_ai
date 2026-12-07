import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Authenticators } from '@adonisjs/auth/types'

export default class AuthMiddleware {
  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: { guards?: (keyof Authenticators)[] } = {}
  ) {
    const header = ctx.request.header('authorization')
    if (!header || !header.startsWith('Bearer ')) {
      return ctx.response.unauthorized({ erro: 'Token de autenticação não informado' })
    }

    try {
      await ctx.auth.authenticateUsing(options.guards ?? ['api'])
    } catch {
      return ctx.response.unauthorized({ erro: 'Token inválido ou expirado' })
    }

    return next()
  }
}
