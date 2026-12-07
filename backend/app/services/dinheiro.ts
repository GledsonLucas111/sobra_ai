/** Converte valores (number ou string) para centavos inteiros. */
export function paraCentavos(valor: number | string): number {
  return Math.round(Number(valor) * 100)
}

/** Centavos -> reais (number com 2 casas). */
export function paraReais(centavos: number): number {
  return Math.round(centavos) / 100
}

/** Formata em reais para mensagens. Ex.: 1234.5 -> 'R$ 1.234,50' */
export function formatarBRL(reais: number): string {
  return reais
    .toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    .replaceAll(String.fromCharCode(160), ' ')
}

/** Arredonda para 1 casa decimal. */
export function arredondar1(valor: number): number {
  return Math.round(valor * 10) / 10
}

/** Formata percentual para mensagens. Ex.: 25.5 -> '25,5%' */
export function formatarPercentual(valor: number): string {
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}
