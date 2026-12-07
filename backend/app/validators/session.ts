import vine from '@vinejs/vine'

export const createSessionValidator = vine.compile(
  vine.object({
    email: vine.string().trim().email().toLowerCase(),
    senha: vine.string().minLength(1),
  })
)
