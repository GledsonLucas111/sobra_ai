import type { HttpContext } from '@adonisjs/core/http'
import Usuario from '#models/usuario'
import { createUserValidator } from '#validators/user'

export default class UsersController {
  async store({ request, response }: HttpContext) {
    const { nome, email, senha } = await request.validateUsing(createUserValidator)

    const usuario = await Usuario.create({
      nome,
      email,
      senhaHash: senha,
    })

    const token = await Usuario.accessTokens.create(usuario)

    return response.created({
      mensagem: 'Conta criada com sucesso',
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        criadoEm: usuario.criadoEm.toISO(),
      },
      token: token.value!.release(),
    })
  }
}
