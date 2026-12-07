import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(6, "Use pelo menos 6 caracteres"),
});

export const cadastroSchema = loginSchema.extend({
  nome: z.string().min(2, "Informe seu nome"),
});

export const categoriaSchema = z.object({
  nome: z.string().min(2, "Informe o nome da categoria"),
  tipo: z.enum(["receita", "despesa"]),
  essencial: z.boolean(),
});

function dataBrParaIso(valor: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor.trim());
  if (!m) return null;
  const dia = Number(m[1]);
  const mes = Number(m[2]);
  const ano = Number(m[3]);
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  if (d.getUTCFullYear() !== ano || d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) {
    return null;
  }
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export const lancamentoSchema = z.object({
  descricao: z.string().min(2, "Informe uma descrição"),
  valor: z.number().positive("Informe um valor maior que zero"),
  data: z
    .string()
    .transform((v) => dataBrParaIso(v))
    .refine((v): v is string => v !== null, "Use uma data válida (DD/MM/AAAA)"),
  tipo: z.enum(["receita", "despesa"]),
  categoriaId: z.number().int().positive("Escolha uma categoria"),
});

export function errosDe(r: { error: { issues: any[] } }) {
  const out: Record<string, string> = {};
  for (const i of r.error.issues) out[String(i.path[0])] ??= i.message;
  return out;
}