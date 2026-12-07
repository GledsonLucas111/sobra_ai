export function paraCentavos(valor: number | string): number {
  return Math.round(Number(valor) * 100)
}

export function paraReais(centavos: number): number {
  return Math.round(centavos) / 100
}

export function formatarBRL(reais: number): string {
  return reais
    .toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    .replaceAll(String.fromCharCode(160), ' ')
}

export function arredondar1(valor: number): number {
  return Math.round(valor * 10) / 10
}

export function formatarPercentual(valor: number): string {
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}
