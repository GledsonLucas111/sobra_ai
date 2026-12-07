import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import Categoria from '#models/categoria'
import Lancamento from '#models/lancamento'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'senhaHash',
})

export default class Usuario extends compose(BaseModel, AuthFinder) {
  static table = 'usuarios'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare nome: string

  @column()
  declare email: string

  @column({ columnName: 'senha_hash', serializeAs: null })
  declare senhaHash: string

  @column.dateTime({ columnName: 'criado_em', autoCreate: true })
  declare criadoEm: DateTime

  @hasMany(() => Categoria, { foreignKey: 'usuarioId' })
  declare categorias: HasMany<typeof Categoria>

  @hasMany(() => Lancamento, { foreignKey: 'usuarioId' })
  declare lancamentos: HasMany<typeof Lancamento>

  static accessTokens = DbAccessTokensProvider.forModel(Usuario, {
    expiresIn: '7 days',
  })
}
