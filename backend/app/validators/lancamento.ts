import vine from '@vinejs/vine'
import { MES_REGEX } from '#services/periodo'

const TIPOS = ['receita', 'despesa'] as const
const VALOR_MAXIMO = 9999999999.99 // numeric(12,2)

export const createLancamentoValidator = vine.compile(
  vine.object({
    descricao: vine.string().trim().minLength(2).maxLength(120),
    valor: vine.number().positive().decimal([0, 2]).max(VALOR_MAXIMO),
    data: vine.date({ formats: ['YYYY-MM-DD'] }),
    tipo: vine.enum(TIPOS),
    categoriaId: vine.number().positive().withoutDecimals(),
    recorrente: vine.boolean().optional(),
  })
)

export const updateLancamentoValidator = vine.compile(
  vine.object({
    descricao: vine.string().trim().minLength(2).maxLength(120).optional(),
    valor: vine.number().positive().decimal([0, 2]).max(VALOR_MAXIMO).optional(),
    data: vine.date({ formats: ['YYYY-MM-DD'] }).optional(),
    tipo: vine.enum(TIPOS).optional(),
    categoriaId: vine.number().positive().withoutDecimals().optional(),
    recorrente: vine.boolean().optional(),
  })
)

/** Query string de GET /lancamentos?mes=AAAA-MM&categoria=ID */
export const listLancamentosValidator = vine.compile(
  vine.object({
    mes: vine.string().trim().regex(MES_REGEX).optional(),
    categoria: vine.number().positive().withoutDecimals().optional(),
  })
)

/** Query string de GET /resumo?mes=AAAA-MM */
export const mesValidator = vine.compile(
  vine.object({
    mes: vine.string().trim().regex(MES_REGEX).optional(),
  })
)

/** Query string de GET /sugestoes?mes=AAAA-MM&limite=20 */
export const sugestoesValidator = vine.compile(
  vine.object({
    mes: vine.string().trim().regex(MES_REGEX).optional(),
    limite: vine.number().positive().max(100).optional(),
  })
)
