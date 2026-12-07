import vine from '@vinejs/vine'

const TIPOS = ['receita', 'despesa'] as const

export const createCategoriaValidator = vine.compile(
  vine.object({
    nome: vine.string().trim().minLength(2).maxLength(60),
    tipo: vine.enum(TIPOS),
    essencial: vine.boolean().optional(),
  })
)

export const updateCategoriaValidator = vine.compile(
  vine.object({
    nome: vine.string().trim().minLength(2).maxLength(60).optional(),
    tipo: vine.enum(TIPOS).optional(),
    essencial: vine.boolean().optional(),
  })
)

export const listCategoriasValidator = vine.compile(
  vine.object({
    tipo: vine.enum(TIPOS).optional(),
  })
)
