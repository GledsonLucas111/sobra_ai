import { useState } from "react";
import { Alert, Platform, Text, View } from "react-native";
import { router } from "expo-router";
import { api, TipoLancamento } from "./api";
import { useLoad } from "./hooks";
import { hoje, parseValor } from "./format";
import { errosDe, lancamentoSchema } from "./schemas";
import { Button, Card, Chip, Estado, Field, c, t } from "./ui";

export type Inicial = {
  id?: number;
  descricao: string;
  valor: string;
  data: string;
  tipo: TipoLancamento;
  categoriaId?: number;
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
  const [dataLanc, setDataLanc] = useState(inicial?.data ?? hoje());
  const [categoriaId, setCategoriaId] = useState<number | undefined>(
    inicial?.categoriaId ?? (inicial as any)?.categoria_id,
  );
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

  function concluirComFeedback(msg: string) {
    setSucesso(msg);
    setTimeout(() => {
      router.back();
    }, 800);
  }

  async function salvar() {
    setErroApi("");
    const r = lancamentoSchema.safeParse({
      descricao: descricao.trim(),
      valor: parseValor(valor),
      data: dataLanc,
      tipo,
      categoriaId: categoriaId ?? 0,
    });
    if (!r.success) return setErros(errosDe(r));

    setErros({});
    setBusy(true);
    try {
      await api.salvarLancamento(r.data, inicial?.id);
      concluirComFeedback("Lançamento salvo com sucesso!");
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
        onChangeText={setDataLanc}
        erro={erros.data}
      />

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
        <Text style={t.muted}>
          Nenhuma categoria de {tipo === "despesa" ? "despesa" : "receita"} cadastrada. Crie uma na aba Categorias antes de lançar.
        </Text>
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
        <Button title="Excluir lançamento" kind="danger" onPress={excluir} />
      ) : null}
    </>
  );
}