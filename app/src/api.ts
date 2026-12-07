declare const process: {
  env: {
    EXPO_PUBLIC_API_URL?: string;
  };
};

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:3333";

export type Categoria = { id: number; nome: string; essencial: boolean };
export type Lancamento = {
  id: number;
  descricao: string;
  valor: number | string;
  data: string;
  tipo: "receita" | "despesa";
  categoria_id: number;
  categoria?: string;
};
export type Resumo = {
  receitas: number;
  despesas: number;
  saldo: number;
  por_categoria: { categoria: string; total: number }[];
};
export type Sugestao = { titulo: string; descricao: string };

let token: string | null = null;
let aoExpirar: (() => void) | null = null;
export const definirToken = (t: string | null) => {
  token = t;
};
export const definirAoExpirar = (fn: () => void) => {
  aoExpirar = fn;
};

async function req<T = any>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Sem conexão com o servidor. Verifique a internet e o endereço da API.",
    );
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (res.status === 401 && token) aoExpirar?.();
  if (!res.ok)
    throw new Error(data?.message ?? "Algo deu errado. Tente novamente.");
  return data as T;
}

export const api = {
  login: (b: { email: string; senha: string }) =>
    req<{ token: string }>("/auth/login", "POST", b),
  register: (b: { nome: string; email: string; senha: string }) =>
    req("/auth/register", "POST", b),

  categorias: () => req<Categoria[]>("/categorias"),
  salvarCategoria: (b: Omit<Categoria, "id">, id?: number) =>
    id ? req(`/categorias/${id}`, "PUT", b) : req("/categorias", "POST", b),
  excluirCategoria: (id: number) => req(`/categorias/${id}`, "DELETE"),

  lancamentos: (mes: string, categoria?: number) =>
    req<Lancamento[]>(`/lancamentos?mes=${mes}&categoria=${categoria ?? ""}`),
  salvarLancamento: (b: Omit<Lancamento, "id" | "categoria">, id?: number) =>
    id ? req(`/lancamentos/${id}`, "PUT", b) : req("/lancamentos", "POST", b),
  excluirLancamento: (id: number) => req(`/lancamentos/${id}`, "DELETE"),

  resumo: (mes: string) => req<Resumo>(`/resumo?mes=${mes}`),
  sugestoes: (mes: string) => req<Sugestao[]>(`/sugestoes?mes=${mes}`),
};
