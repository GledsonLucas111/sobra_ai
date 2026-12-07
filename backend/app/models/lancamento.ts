import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Usuario from '#models/usuario'
import Categoria, { type TipoLancamento } from '#models/categoria'

export default class Lancamento extends BaseModel {
  static table = 'lancamentos'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'usuario_id' })
  declare usuarioId: number

  @column({ columnName: 'categoria_id' })
  declare categoriaId: number

  @column()
  declare descricao: string

  @column({
    consume: (value: string | number) => Number(value),
  })
  declare valor: number

  @column.date()
  declare data: DateTime

  @column()
  declare tipo: TipoLancamento

  @column()
  declare recorrente: boolean

  @column.dateTime({ columnName: 'criado_em', autoCreate: true })
  declare criadoEm: DateTime

  @belongsTo(() => Usuario, { foreignKey: 'usuarioId' })
  declare usuario: BelongsTo<typeof Usuario>

  @belongsTo(() => Categoria, { foreignKey: 'categoriaId' })
  declare categoria: BelongsTo<typeof Categoria>
}
