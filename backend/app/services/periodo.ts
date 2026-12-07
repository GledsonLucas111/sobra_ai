import { DateTime } from 'luxon'

export const MES_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/

export function mesAtual(agora: Date = new Date()): string {
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}`
}

export function intervaloDoMes(mes: string): { inicio: string; fim: string } {
  const [ano, m] = mes.split('-').map(Number)
  const inicio = DateTime.fromObject({ year: ano, month: m, day: 1 })
  const fim = inicio.plus({ months: 1 })
  return {
    inicio: inicio.toISODate()!,
    fim: fim.toISODate()!,
  }
}

export function dataLocalParaDateTime(data: DateTime | Date): DateTime {
  if (DateTime.isDateTime(data)) {
    return data.startOf('day')
  }
  return DateTime.fromObject({
    year: data.getFullYear(),
    month: data.getMonth() + 1,
    day: data.getDate(),
  })
}

export function paraDataISO(data: DateTime | Date | string): string {
  if (DateTime.isDateTime(data)) {
    return data.toISODate()!
  }
  if (data instanceof Date) {
    return data.toISOString().slice(0, 10)
  }
  return String(data).slice(0, 10)
}
