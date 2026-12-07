import { DateTime } from 'luxon'

/**
 * Utilitários de data. As datas dos lançamentos são "datas puras" (coluna DATE),
 * por isso evitamos conversões que desloquem o dia por causa de fuso horário.
 */
export const MES_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/

/** Mês atual no formato AAAA-MM. */
export function mesAtual(agora: Date = new Date()): string {
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}`
}

/** Intervalo [inicio, fim) de um mês AAAA-MM no formato 'AAAA-MM-DD'. */
export function intervaloDoMes(mes: string): { inicio: string; fim: string } {
  const [ano, m] = mes.split('-').map(Number)
  const inicio = DateTime.fromObject({ year: ano, month: m, day: 1 })
  const fim = inicio.plus({ months: 1 })
  return {
    inicio: inicio.toISODate()!,
    fim: fim.toISODate()!,
  }
}

/** Converte a Date lida pelo validador (meia-noite local) para Luxon DateTime da mesma data. */
export function dataLocalParaDateTime(data: Date): DateTime {
  return DateTime.fromObject({
    year: data.getFullYear(),
    month: data.getMonth() + 1,
    day: data.getDate(),
  })
}

/** DateTime / Date / string -> 'AAAA-MM-DD'. */
export function paraDataISO(data: DateTime | Date | string): string {
  if (DateTime.isDateTime(data)) {
    return data.toISODate()!
  }
  if (data instanceof Date) {
    return data.toISOString().slice(0, 10)
  }
  return String(data).slice(0, 10)
}
