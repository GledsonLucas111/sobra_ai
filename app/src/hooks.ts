import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);
  const chamada = useRef(0); // descarta respostas antigas (ex.: troca rápida de mês)
  const temDados = useRef(false);

  const executar = useCallback(async (silencioso: boolean) => {
    const id = ++chamada.current;
    if (!silencioso) setLoading(true);
    setErro("");
    try {
      const r = await fn();
      if (id !== chamada.current) return;
      temDados.current = true;
      setData(r);
    } catch (e: any) {
      if (id === chamada.current) setErro(e.message);
    } finally {
      if (id === chamada.current) setLoading(false);
    }
  }, deps);

  const reload = useCallback(() => executar(false), [executar]);
  const refresh = useCallback(() => executar(true), [executar]);

  // Ao voltar para a tela, recarrega sem piscar o spinner (a lista continua
  // visível enquanto atualiza). Se os parâmetros mudaram (ex.: outro mês),
  // aí sim mostra o carregando.
  const ultimo = useRef(executar);
  useFocusEffect(
    useCallback(() => {
      const mudou = ultimo.current !== executar;
      ultimo.current = executar;
      void executar(!mudou && temDados.current);
    }, [executar]),
  );

  return { data, setData, erro, loading, reload, refresh };
}
