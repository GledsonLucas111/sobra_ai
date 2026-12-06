import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.raw(`CREATE TYPE "tipo_lancamento" AS ENUM ('receita', 'despesa')`)
  }

  async down() {
    this.schema.raw(`DROP TYPE IF EXISTS "tipo_lancamento"`)
  }
}
