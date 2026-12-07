import { useEffect, useRef, useState } from "react";
import { Alert, Platform, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { api, TipoLancamento } from "./api";
import { useLoad } from "./hooks";
import { dataBR, hojeBR, mascaraData, parseValor } from "./format";
import { errosDe, lancamentoSchema } from "./schemas";
import { Button, Card, Chip, Estado, Field, c, t } from "./ui";

export type Inicial = {
  id?: number;
  descricao: string;
  valor: string; // já no formato do campo, ex.: "12,50"
  data: string; // ISO (AAAA-MM-DD), como vem da API
  tipo: TipoLancamento;
  categoriaId?: number;
  recorrente?: boolean;
};

function filtrarValor(texto: string): string {
  const limpo = texto.replace(/\./g, ",").replace(/[^0-9,]/g, "");
  const partes = limpo.split(",");
  if (partes.length === 1) return partes[0];
  return `${partes[0]},${partes.slice(1).join("").slice(0, 2)}`;
}

export function LancamentoForm({ inicial }: { inicial?: Inicial }) {
  const [tipo, setTipo] = useState<TipoLancamento>(inicial?.tipo ?? "despesa");
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [valor, setValor] = useState(inicial?.valor ?? "");
  // O campo trabalha em DD/MM/AAAA; o schema converte para AAAA-MM-DD ao salvar.
  const [dataLanc, setDataLanc] = useState(inicial?.data ? dataBR(inicial.data) : hojeBR());
  const [categoriaId, setCategoriaId] = useState<number | undefined>(
    inicial?.categoriaId && inicial.categoriaId > 0 ? inicial.categoriaId : undefined,
  );
  const [recorrente, setRecorrente] = useState(inicial?.recorrente ?? false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroApi, setErroApi] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [busy, setBusy] = useState(false);

  const {
    data: cats,
    erro,
    loading,
    reload,
  } = useLoad(() => api.categorias(), []);

  const categoriasDoTipo =
    cats?.filter((k) => (k.tipo ?? "despesa") === tipo) ?? [];

  function trocarTipo(novoTipo: TipoLancamento) {
    setTipo(novoTipo);
    setErroApi("");
    const continuaValida = cats?.some(
      (k) => k.id === categoriaId && (k.tipo ?? "despesa") === novoTipo,
    );
    if (!continuaValida) {
      setCategoriaId(undefined);
    }
  }

  // Se o usuário sair da tela antes do tempo, o redirecionamento atrasado
  // não pode disparar (antes ele dava um "voltar" extra e caía no Resumo).
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function concluirComFeedback(msg: string, mes?: string) {
    setSucesso(msg);
    timer.current = setTimeout(() => {
      // dismissTo volta para a lista de forma determinística (em vez de
      // router.back(), que pode cair em outra aba quando a pilha só tem esta tela).
      router.dismissTo(
        mes ? { pathname: "/lancamentos", params: { mes } } : "/lancamentos",
      );
    }, 700);
  }

  async function salvar() {
    setErroApi("");
    const r = lancamentoSchema.safeParse({
      descricao: descricao.trim(),
      valor: parseValor(valor),
      data: dataLanc,
      tipo,
      categoriaId: categoriaId ?? 0,
      recorrente,
    });
    if (!r.success) return setErros(errosDe(r));

    setErros({});
    setBusy(true);
    try {
      await api.salvarLancamento(r.data, inicial?.id);
      // abre a lista no mês do lançamento, para ele aparecer lá mesmo se a data não for do mês atual
      concluirComFeedback("Lançamento salvo com sucesso!", r.data.data.slice(0, 7));
    } catch (e: any) {
      setErroApi(e.message);
      setBusy(false);
    }
  }

  function excluir() {
    const executarExclusao = async () => {
      setErroApi("");
      setBusy(true);
      try {
        await api.excluirLancamento(inicial!.id!);
        concluirComFeedback("Lançamento excluído.");
      } catch (e: any) {
        setErroApi(e.message);
        setBusy(false);
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm("Excluir lançamento? Essa ação não pode ser desfeita.")) {
        void executarExclusao();
      }
      return;
    }

    Alert.alert("Excluir lançamento", "Essa ação não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => void executarExclusao() },
    ]);
  }

  return (
    <>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Chip
          label="Despesa"
          active={tipo === "despesa"}
          onPress={() => trocarTipo("despesa")}
        />
        <Chip
          label="Receita"
          active={tipo === "receita"}
          onPress={() => trocarTipo("receita")}
        />
      </View>

      <Field
        label="Descrição"
        value={descricao}
        onChangeText={setDescricao}
        autoCapitalize="sentences"
        erro={erros.descricao}
      />

      <Field
        label="Valor (R$)"
        value={valor}
        onChangeText={(txt) => setValor(filtrarValor(txt))}
        keyboardType="decimal-pad"
        inputMode="decimal"
        placeholder="0,00"
        erro={erros.valor}
      />

      <Field
        label="Data (DD/MM/AAAA)"
        value={dataLanc}
        onChangeText={(txt) => setDataLanc((anterior) => mascaraData(txt, anterior))}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={10}
        placeholder="DD/MM/AAAA"
        erro={erros.data}
      />

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={t.body}>Se repete todo mês (recorrente)</Text>
        <Switch value={recorrente} onValueChange={setRecorrente} trackColor={{ true: c.green }} />
      </View>

      <Text style={t.muted}>
        Categoria ({tipo === "despesa" ? "Despesa" : "Receita"})
      </Text>
      <Estado loading={loading} erro={erro} onRetry={reload} />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {categoriasDoTipo.map((k) => (
          <Chip
            key={k.id}
            label={k.nome}
            active={categoriaId === k.id}
            onPress={() => setCategoriaId(k.id)}
          />
        ))}
      </View>

      {!loading && categoriasDoTipo.length === 0 && (
        <Card>
          <Text style={t.muted}>
            Nenhuma categoria de {tipo === "despesa" ? "despesa" : "receita"} cadastrada. Crie uma antes de lançar.
          </Text>
          <Button title="Criar categoria" kind="ghost" onPress={() => router.push("/categorias")} />
        </Card>
      )}

      {erros.categoriaId ? (
        <Text style={{ color: c.red, fontSize: 13 }}>{erros.categoriaId}</Text>
      ) : null}

      {erroApi ? (
        <Card>
          <Text style={{ color: c.red, fontWeight: "600" }}>{erroApi}</Text>
        </Card>
      ) : null}

      {sucesso ? (
        <Card>
          <Text style={{ color: c.green, fontWeight: "700" }}>{sucesso}</Text>
        </Card>
      ) : null}

      <Button title="Salvar lançamento" onPress={salvar} loading={busy} />
      {inicial?.id ? (
        <Button title="Excluir lançamento" kind="danger" onPress={excluir} loading={busy} />
      ) : null}
    </>
  );
}