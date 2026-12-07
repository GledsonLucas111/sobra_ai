const pad = (n: number) => String(n).padStart(2, "0");
const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export const brl = (n: number | string) =>
  Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const mesAtual = () => hoje().slice(0, 7);

export function shiftMes(mes: string, delta: number) {
  const [y, m] = mes.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
export function mesLabel(mes: string) {
  const [y, m] = mes.split("-").map(Number);
  return `${MESES[m - 1]} ${y}`;
}
export function dataBR(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}
export const hojeBR = () => dataBR(hoje());

// Máscara de digitação DD/MM/AAAA: insere as barras sozinha enquanto digita.
// `anterior` é o texto antes da edição; serve para não "travar" o backspace
// (a barra automática só entra ao digitar, nunca ao apagar).
export function mascaraData(texto: string, anterior = "") {
  if (/^\d{4}-\d{2}-\d{2}/.test(texto)) return dataBR(texto); // colou AAAA-MM-DD
  const d = texto.replace(/\D/g, "").slice(0, 8);
  const digitando = texto.length > anterior.length;
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length === 4) return `${d.slice(0, 2)}/${d.slice(2)}${digitando ? "/" : ""}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  if (d.length === 2) return digitando ? `${d}/` : d;
  return d;
}

// 1234.5 -> "1234,50" (formato do campo de valor)
export const valorParaInput = (n: number | string) =>
  (Number.isFinite(Number(n)) ? Number(n) : 0).toFixed(2).replace(".", ",");
// "1.234,56" -> 1234.56 (0 se inválido)
export function parseValor(s: string) {
  const n = Number(s.trim().replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}
