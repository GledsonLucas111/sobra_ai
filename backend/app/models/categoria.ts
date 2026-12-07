import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Usuario from '#models/usuario'
import Lancamento from '#models/lancamento'

export type TipoLancamento = 'receita' | 'despesa'

export default class Categoria extends BaseModel {
  static table = 'categorias'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'usuario_id' })
  declare usuarioId: number

  @column()
  declare nome: string

  @column()
  declare tipo: TipoLancamento

  @column()
  declare essencial: boolean

  @belongsTo(() => Usuario, { foreignKey: 'usuarioId' })
  declare usuario: BelongsTo<typeof Usuario>

  @hasMany(() => Lancamento, { foreignKey: 'categoriaId' })
  declare lancamentos: HasMany<typeof Lancamento>
}
