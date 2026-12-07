import vine from '@vinejs/vine'
import type { FieldContext } from '@vinejs/vine/types'
import Usuario from '#models/usuario'

export const emailUnicoRule = vine.createRule(
  async (value: unknown, _options: undefined, field: FieldContext) => {
    if (typeof value !== 'string') return

    const existente = await Usuario.query().where('email', value).select('id').first()
    if (existente) {
      field.report('Este e-mail já está cadastrado', 'unique', field)
    }
  }
)
