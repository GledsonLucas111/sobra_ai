import vine from '@vinejs/vine'
import { emailUnicoRule } from '#validators/rules/email_unico'

export const createUserValidator = vine.compile(
  vine.object({
    nome: vine.string().trim().minLength(3).maxLength(100),
    email: vine.string().trim().email().toLowerCase().maxLength(150).use(emailUnicoRule()),
    // bcrypt considera apenas os 72 primeiros caracteres
    senha: vine.string().minLength(6).maxLength(72),
  })
)
