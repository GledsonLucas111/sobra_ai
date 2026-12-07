/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  users: {
    store: typeof routes['users.store']
  }
  session: {
    store: typeof routes['session.store']
    show: typeof routes['session.show']
  }
  categorias: {
    index: typeof routes['categorias.index']
    store: typeof routes['categorias.store']
    update: typeof routes['categorias.update']
    destroy: typeof routes['categorias.destroy']
  }
  lancamentos: {
    index: typeof routes['lancamentos.index']
    show: typeof routes['lancamentos.show']
    store: typeof routes['lancamentos.store']
    update: typeof routes['lancamentos.update']
    destroy: typeof routes['lancamentos.destroy']
  }
  resumo: {
    show: typeof routes['resumo.show']
  }
  sugestoes: {
    show: typeof routes['sugestoes.show']
  }
}
