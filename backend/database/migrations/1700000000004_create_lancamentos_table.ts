import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'lancamentos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table
        .integer('usuario_id')
        .notNullable()
        .references('id')
        .inTable('usuarios')
        .onDelete('CASCADE')
      table
        .integer('categoria_id')
        .notNullable()
        .references('id')
        .inTable('categorias')
        .onDelete('RESTRICT')
      table.string('descricao', 120).notNullable()
      table.decimal('valor', 12, 2).notNullable()
      table.date('data').notNullable()
      table
        .enum('tipo', ['receita', 'despesa'], {
          useNative: true,
          enumName: 'tipo_lancamento',
          existingType: true,
        })
        .notNullable()
      table.boolean('recorrente').notNullable().defaultTo(false)
      table.timestamp('criado_em', { useTz: false }).notNullable().defaultTo(this.now())

      table.index(['usuario_id', 'data'])
      table.index(['categoria_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
