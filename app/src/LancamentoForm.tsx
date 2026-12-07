import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { router } from "expo-router";
import { api } from "./api";
import { useLoad } from "./hooks";
import { hoje, parseValor } from "./format";
import { errosDe, lancamentoSchema } from "./schemas";
import { Button, Chip, Estado, Field, t } from "./ui";

export type Inicial = {
  id?: number;
  descricao: string;
  valor: string;
  data: string;
  tipo: "receita" | "despesa";
  categoria_id?: number;
};

export function LancamentoForm({ inicial }: { inicial?: Inicial }) {
  const [tipo, setTipo] = useState<"receita" | "despesa">(
    inicial?.tipo ?? "despesa",
  );
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [valor, setValor] = useState(inicial?.valor ?? "");
  const [dataLanc, setDataLanc] = useState(inicial?.data ?? hoje());
  const [categoriaId, setCategoriaId] = useState<number | undefined>(
    inicial?.categoria_id,
  );
  const [erros, setErros] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const {
    data: cats,
    erro,
    loading,
    reload,
  } = useLoad(() => api.categorias(), []);

  const voltar = (msg: string) =>
    Alert.alert(msg, "", [{ text: "OK", onPress: () => router.back() }]);

  async function salvar() {
    const r = lancamentoSchema.safeParse({
      descricao: descricao.trim(),
      valor: parseValor(valor),
      data: dataLanc,
      tipo,
      categoria_id: categoriaId ?? 0,
    });
    if (!r.success) return setErros(errosDe(r));
    setErros({});
    setBusy(true);
    try {
      await api.salvarLancamento(r.data, inicial?.id);
      voltar("Lançamento salvo");
    } catch (e: any) {
      Alert.alert("Não foi possível salvar", e.message);
    } finally {
      setBusy(false);
    }
  }

  function excluir() {
    Alert.alert("Excluir lançamento", "Essa ação não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await api.excluirLancamento(inicial!.id!);
            voltar("Lançamento excluído");
          } catch (e: any) {
            Alert.alert("Não foi possível excluir", e.message);
          }
        },
      },
    ]);
  }

  return (
    <>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Chip
          label="Despesa"
          active={tipo === "despesa"}
          onPress={() => setTipo("despesa")}
        />
        <Chip
          label="Receita"
          active={tipo === "receita"}
          onPress={() => setTipo("receita")}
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
        onChangeText={setValor}
        keyboardType="decimal-pad"
        placeholder="0,00"
        erro={erros.valor}
      />
      <Field
        label="Data (AAAA-MM-DD)"
        value={dataLanc}
        onChangeText={setDataLanc}
        erro={erros.data}
      />
      <Text style={t.muted}>Categoria</Text>
      <Estado loading={loading} erro={erro} onRetry={reload} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {cats?.map((k) => (
          <Chip
            key={k.id}
            label={k.nome}
            active={categoriaId === k.id}
            onPress={() => setCategoriaId(k.id)}
          />
        ))}
      </View>
      {!loading && cats?.length === 0 && (
        <Text style={t.muted}>
          Cadastre uma categoria na aba Categorias antes de lançar.
        </Text>
      )}
      {erros.categoria_id ? (
        <Text style={{ color: "#B3412E", fontSize: 13 }}>
          {erros.categoria_id}
        </Text>
      ) : null}
      <Button title="Salvar lançamento" onPress={salvar} loading={busy} />
      {inicial?.id ? (
        <Button title="Excluir lançamento" kind="danger" onPress={excluir} />
      ) : null}
    </>
  );
}
