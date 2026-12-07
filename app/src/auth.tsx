import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { api, definirAoExpirar, definirToken } from "./api";
import { getToken, saveToken, deleteToken } from './storage';

type Ctx = {
  token: string | null;
  signIn: (email: string, senha: string) => Promise<void>;
  signUp: (nome: string, email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
};
const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTok] = useState<string | null>(null);
  const [pronto, setPronto] = useState(false);

  const guardar = async (t: string) => {
    definirToken(t);
    setTok(t);
    await saveToken("token", t);
  };
  const sair = async () => {
    definirToken(null);
    setTok(null);
    await deleteToken("token");
  };

  useEffect(() => {
    definirAoExpirar(sair);
    getToken("token")
      .then((t) => {
        if (t) {
          definirToken(t);
          setTok(t);
        }
      })
      .finally(() => setPronto(true));
  }, []);

  const signIn = async (email: string, senha: string) => {
    const { token: t } = await api.login({ email, senha });
    await guardar(t);
  };
  const signUp = async (nome: string, email: string, senha: string) => {
    await api.register({ nome, email, senha });
    await signIn(email, senha);
  };

  if (!pronto) return null;
  return (
    <AuthCtx.Provider value={{ token, signIn, signUp, sair }}>
      {children}
    </AuthCtx.Provider>
  );
}
