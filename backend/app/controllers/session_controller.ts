import type { HttpContext } from '@adonisjs/core/http'
import Usuario from '#models/usuario'
import { createSessionValidator } from '#validators/session'

export default class SessionController {
  async store({ request, response }: HttpContext) {
    const { email, senha } = await request.validateUsing(createSessionValidator)

    let usuario: Usuario
    try {
      usuario = await Usuario.verifyCredentials(email, senha)
    } catch {
      return response.unauthorized({ erro: 'E-mail ou senha inválidos' })
    }

    const token = await Usuario.accessTokens.create(usuario)

    return {
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      token: token.value!.release(),
    }
  }

  async show({ auth }: HttpContext) {
    const usuario = auth.getUserOrFail()

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      criadoEm: usuario.criadoEm.toISO(),
    }
  }
}
