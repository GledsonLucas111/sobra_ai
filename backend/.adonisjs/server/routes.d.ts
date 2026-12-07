import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'users.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'session.show': { paramsTuple?: []; params?: {} }
    'categorias.index': { paramsTuple?: []; params?: {} }
    'categorias.store': { paramsTuple?: []; params?: {} }
    'categorias.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'categorias.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lancamentos.index': { paramsTuple?: []; params?: {} }
    'lancamentos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lancamentos.store': { paramsTuple?: []; params?: {} }
    'lancamentos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lancamentos.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'resumo.show': { paramsTuple?: []; params?: {} }
    'sugestoes.show': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'session.show': { paramsTuple?: []; params?: {} }
    'categorias.index': { paramsTuple?: []; params?: {} }
    'lancamentos.index': { paramsTuple?: []; params?: {} }
    'lancamentos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'resumo.show': { paramsTuple?: []; params?: {} }
    'sugestoes.show': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'session.show': { paramsTuple?: []; params?: {} }
    'categorias.index': { paramsTuple?: []; params?: {} }
    'lancamentos.index': { paramsTuple?: []; params?: {} }
    'lancamentos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'resumo.show': { paramsTuple?: []; params?: {} }
    'sugestoes.show': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'users.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'categorias.store': { paramsTuple?: []; params?: {} }
    'lancamentos.store': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'categorias.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lancamentos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'categorias.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lancamentos.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}