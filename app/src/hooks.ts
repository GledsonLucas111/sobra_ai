import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);

  const executar = useCallback(async (silencioso: boolean) => {
    if (!silencioso) setLoading(true);
    setErro("");
    try {
      setData(await fn());
    } catch (e: any) {
      setErro(e.message);
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, deps);

  const reload = useCallback(() => executar(false), [executar]);
  const refresh = useCallback(() => executar(true), [executar]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { data, setData, erro, loading, reload, refresh };
}