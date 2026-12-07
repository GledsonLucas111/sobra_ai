/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'users.store': {
    methods: ["POST"],
    pattern: '/auth/register',
    tokens: [[0,"auth"],[0,"register"]],
    types: placeholder as Registry['users.store']['types'],
  },
  'session.store': {
    methods: ["POST"],
    pattern: '/auth/login',
    tokens: [[0,"auth"],[0,"login"]],
    types: placeholder as Registry['session.store']['types'],
  },
  'session.show': {
    methods: ["GET","HEAD"],
    pattern: '/auth/me',
    tokens: [[0,"auth"],[0,"me"]],
    types: placeholder as Registry['session.show']['types'],
  },
  'categorias.index': {
    methods: ["GET","HEAD"],
    pattern: '/categorias',
    tokens: [[0,"categorias"]],
    types: placeholder as Registry['categorias.index']['types'],
  },
  'categorias.store': {
    methods: ["POST"],
    pattern: '/categorias',
    tokens: [[0,"categorias"]],
    types: placeholder as Registry['categorias.store']['types'],
  },
  'categorias.update': {
    methods: ["PUT"],
    pattern: '/categorias/:id',
    tokens: [[0,"categorias"],[1,"id"]],
    types: placeholder as Registry['categorias.update']['types'],
  },
  'categorias.destroy': {
    methods: ["DELETE"],
    pattern: '/categorias/:id',
    tokens: [[0,"categorias"],[1,"id"]],
    types: placeholder as Registry['categorias.destroy']['types'],
  },
  'lancamentos.index': {
    methods: ["GET","HEAD"],
    pattern: '/lancamentos',
    tokens: [[0,"lancamentos"]],
    types: placeholder as Registry['lancamentos.index']['types'],
  },
  'lancamentos.show': {
    methods: ["GET","HEAD"],
    pattern: '/lancamentos/:id',
    tokens: [[0,"lancamentos"],[1,"id"]],
    types: placeholder as Registry['lancamentos.show']['types'],
  },
  'lancamentos.store': {
    methods: ["POST"],
    pattern: '/lancamentos',
    tokens: [[0,"lancamentos"]],
    types: placeholder as Registry['lancamentos.store']['types'],
  },
  'lancamentos.update': {
    methods: ["PUT"],
    pattern: '/lancamentos/:id',
    tokens: [[0,"lancamentos"],[1,"id"]],
    types: placeholder as Registry['lancamentos.update']['types'],
  },
  'lancamentos.destroy': {
    methods: ["DELETE"],
    pattern: '/lancamentos/:id',
    tokens: [[0,"lancamentos"],[1,"id"]],
    types: placeholder as Registry['lancamentos.destroy']['types'],
  },
  'resumo.show': {
    methods: ["GET","HEAD"],
    pattern: '/resumo',
    tokens: [[0,"resumo"]],
    types: placeholder as Registry['resumo.show']['types'],
  },
  'sugestoes.show': {
    methods: ["GET","HEAD"],
    pattern: '/sugestoes',
    tokens: [[0,"sugestoes"]],
    types: placeholder as Registry['sugestoes.show']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
