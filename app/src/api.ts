import { Platform } from 'react-native';

declare const process: {
  env: {
    EXPO_PUBLIC_API_URL?: string;
  };
};

const urlPadrao =
  Platform.OS === 'android' ? 'http://10.0.2.2:3333' : 'http://localhost:3333';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? urlPadrao;

export type TipoLancamento = 'receita' | 'despesa';

export type Categoria = {
  id: number;
  nome: string;
  tipo: TipoLancamento;
  essencial: boolean;
};

export type Lancamento = {
  id: number;
  descricao: string;
  valor: number | string;
  data: string;
  tipo: TipoLancamento;
  recorrente?: boolean;
  categoriaId: number;
  categoria?: Categoria | string;
};

export type Resumo = {
  mes?: string;
  receitas: number;
  despesas: number;
  saldo: number;
  porCategoria: {
    categoriaId: number;
    nome: string;
    essencial: boolean;
    total: number;
    percentualDasDespesas?: number;
    percentualDaRenda?: number | null;
  }[];
};

export type Sugestao = {
  tipo?: string;
  severidade?: string;
  titulo: string;
  mensagem: string;
  economiaPotencial?: number;
};

let token: string | null = null;
let aoExpirar: (() => void) | null = null;

export const definirToken = (t: string | null) => {
  token = t;
};

export const definirAoExpirar = (fn: () => void) => {
  aoExpirar = fn;
};

async function req<T = any>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Sem conexão com o servidor (${API_URL}). Verifique se a API está rodando e o endereço configurado.`
    );
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (res.status === 401 && token) aoExpirar?.();
  if (!res.ok) {
    const erroValidacao =
      Array.isArray(data?.errors) && data.errors.length > 0
        ? `${data.errors[0].field}: ${data.errors[0].message}`
        : null;

    throw new Error(
      erroValidacao ?? data?.erro ?? data?.message ?? "Algo deu errado. Tente novamente."
    );
  }
  return data as T;
}

export const api = {
  login: (b: { email: string; senha: string }) =>
    req<{ token: string }>('/auth/login', 'POST', b),
  register: (b: { nome: string; email: string; senha: string }) =>
    req('/auth/register', 'POST', b),

  categorias: (tipo?: TipoLancamento) =>
    req<Categoria[]>(tipo ? `/categorias?tipo=${tipo}` : '/categorias'),
  salvarCategoria: (b: Omit<Categoria, 'id'>, id?: number) =>
    id ? req(`/categorias/${id}`, 'PUT', b) : req('/categorias', 'POST', b),
  excluirCategoria: (id: number) => req(`/categorias/${id}`, 'DELETE'),

  lancamentos: (mes: string, categoria?: number) => {
    const params = new URLSearchParams({ mes });
    if (categoria !== undefined) params.set('categoria', String(categoria));
    return req<Lancamento[]>(`/lancamentos?${params.toString()}`);
  },
  salvarLancamento: (
    b: {
      descricao: string;
      valor: number;
      data: string;
      tipo: TipoLancamento;
      categoriaId: number;
      recorrente?: boolean;
    },
    id?: number
  ) => (id ? req(`/lancamentos/${id}`, 'PUT', b) : req('/lancamentos', 'POST', b)),
  excluirLancamento: (id: number) => req(`/lancamentos/${id}`, 'DELETE'),

  resumo: (mes: string) => req<Resumo>(`/resumo?mes=${encodeURIComponent(mes)}`),
  sugestoes: async (mes: string) => {
    const res = await req<{ sugestoes?: Sugestao[] } | Sugestao[]>(
      `/sugestoes?mes=${encodeURIComponent(mes)}`
    );
    return Array.isArray(res) ? res : (res?.sugestoes ?? []);
  },
};