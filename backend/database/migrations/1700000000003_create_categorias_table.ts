import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'categorias'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table
        .integer('usuario_id')
        .notNullable()
        .references('id')
        .inTable('usuarios')
        .onDelete('CASCADE')
      table.string('nome', 60).notNullable()
      table
        .enum('tipo', ['receita', 'despesa'], {
          useNative: true,
          enumName: 'tipo_lancamento',
          existingType: true,
        })
        .notNullable()
      table
        .boolean('essencial')
        .notNullable()
        .defaultTo(false)
        .comment('Gasto indispensável (ex.: Moradia). Usado nas sugestões de economia (RF06).')

      table.unique(['usuario_id', 'nome'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
