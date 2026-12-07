import vine from '@vinejs/vine'
import type { FieldContext } from '@vinejs/vine/types'
import Usuario from '#models/usuario'

/** Regra do VineJS: falha se já existir um usuário com o e-mail informado. */
export const emailUnicoRule = vine.createRule(
  async (value: unknown, _options: undefined, field: FieldContext) => {
    if (typeof value !== 'string') return

    const existente = await Usuario.query().where('email', value).select('id').first()
    if (existente) {
      field.report('Este e-mail já está cadastrado', 'unique', field)
    }
  }
)
