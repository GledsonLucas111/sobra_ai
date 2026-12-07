import { DateTime } from 'luxon'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Usuario from '#models/usuario'
import Categoria, { type TipoLancamento } from '#models/categoria'
import Lancamento from '#models/lancamento'

/**
 * Seed de demonstração: cria o usuário demo@sobraai.com (senha 123456) com categorias
 * e lançamentos do mês atual.
 *
 * Executar com: node ace db:seed
 */
export default class extends BaseSeeder {
  async run() {
    const email = 'demo@sobraai.com'

    const usuario = await Usuario.firstOrCreate(
      { email },
      { nome: 'Usuário Demo', email, senhaHash: '123456' }
    )

    // Recria os dados do usuário demo para o seed poder ser executado várias vezes
    await Lancamento.query().where('usuarioId', usuario.id).delete()
    await Categoria.query().where('usuarioId', usuario.id).delete()

    const definicoes: Array<{ nome: string; tipo: TipoLancamento; essencial: boolean }> = [
      { nome: 'Renda', tipo: 'receita', essencial: false },
      { nome: 'Moradia', tipo: 'despesa', essencial: true },
      { nome: 'Alimentação', tipo: 'despesa', essencial: false },
      { nome: 'Cartão', tipo: 'despesa', essencial: false },
      { nome: 'Lazer', tipo: 'despesa', essencial: false },
      { nome: 'Transporte', tipo: 'despesa', essencial: true },
    ]

    const categorias: Record<string, number> = {}
    for (const def of definicoes) {
      const criada = await Categoria.create({ usuarioId: usuario.id, ...def })
      categorias[def.nome] = criada.id
    }

    const hoje = DateTime.now()
    const dia = (d: number) => DateTime.fromObject({ year: hoje.year, month: hoje.month, day: d })

    const lancamentos: Array<{
      descricao: string
      valor: number
      data: DateTime
      tipo: TipoLancamento
      categoria: string
      recorrente: boolean
    }> = [
      {
        descricao: 'Salário',
        valor: 4000,
        data: dia(5),
        tipo: 'receita',
        categoria: 'Renda',
        recorrente: true,
      },
      {
        descricao: 'Aluguel',
        valor: 1200,
        data: dia(6),
        tipo: 'despesa',
        categoria: 'Moradia',
        recorrente: true,
      },
      {
        descricao: 'Fatura cartão',
        valor: 900,
        data: dia(10),
        tipo: 'despesa',
        categoria: 'Cartão',
        recorrente: false,
      },
      {
        descricao: 'Mercado do mês',
        valor: 450,
        data: dia(12),
        tipo: 'despesa',
        categoria: 'Alimentação',
        recorrente: false,
      },
      {
        descricao: 'Delivery',
        valor: 670,
        data: dia(14),
        tipo: 'despesa',
        categoria: 'Alimentação',
        recorrente: false,
      },
      {
        descricao: 'Streaming',
        valor: 45,
        data: dia(15),
        tipo: 'despesa',
        categoria: 'Lazer',
        recorrente: true,
      },
      {
        descricao: 'Música',
        valor: 25,
        data: dia(15),
        tipo: 'despesa',
        categoria: 'Lazer',
        recorrente: true,
      },
      {
        descricao: 'Transporte por app',
        valor: 120,
        data: dia(18),
        tipo: 'despesa',
        categoria: 'Transporte',
        recorrente: false,
      },
    ]

    for (const { categoria, ...dados } of lancamentos) {
      await Lancamento.create({
        usuarioId: usuario.id,
        categoriaId: categorias[categoria],
        ...dados,
      })
    }

    console.log(`Seed concluído. Login: ${email} / 123456`)
  }
}
