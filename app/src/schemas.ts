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
  essencial: z.boolean(),
});
export const lancamentoSchema = z.object({
  descricao: z.string().min(2, "Informe uma descrição"),
  valor: z.number().positive("Informe um valor maior que zero"),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato AAAA-MM-DD"),
  tipo: z.enum(["receita", "despesa"]),
  categoria_id: z.number().int().positive("Escolha uma categoria"),
});

// transforma os erros do Zod em { campo: mensagem }
export function errosDe(r: { error: { issues: any[] } }) {
  const out: Record<string, string> = {};
  for (const i of r.error.issues) out[String(i.path[0])] ??= i.message;
  return out;
}
