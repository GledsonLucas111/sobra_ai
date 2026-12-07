import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

// Carrega dados sempre que a tela ganha foco ou as dependências mudam.
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setErro("");
    try {
      setData(await fn());
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );
  return { data, erro, loading, reload };
}
