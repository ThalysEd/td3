import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../../services/api";

export default function HistoricoScreen() {
  const [historico, setHistorico] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const router = useRouter();

  const carregarTreinos = async () => {
    try {
      setCarregando(true);
      const resposta = await api.get("/treinos");
      setHistorico(resposta.data);
    } catch (error) {
      console.error("Erro ao carregar treinos da API:", error);
    } finally {
      setCarregando(false);
    }
  };

  const confirmarExclusao = (idTreino: string, nomeTreino: string) => {
    if (Platform.OS === "web") {
      const confirmado = window.confirm(
        `Tem certeza que deseja apagar o treino "${nomeTreino}"?`,
      );
      if (confirmado) {
        deletarTreino(idTreino);
      }
    } else {
      Alert.alert(
        "Excluir Treino",
        `Tem certeza que deseja apagar o treino "${nomeTreino}"?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Excluir",
            style: "destructive",
            onPress: () => deletarTreino(idTreino),
          },
        ],
      );
    }
  };

  const deletarTreino = async (idTreino: string) => {
    try {
      await api.delete(`/treinos/${idTreino}`);

      const novaLista = historico.filter((treino) => treino.id !== idTreino);
      setHistorico(novaLista);

      if (Platform.OS === "web") {
        window.alert("Treino excluído com sucesso.");
      } else {
        Alert.alert("Sucesso", "Treino excluído com sucesso.");
      }
    } catch (error) {
      console.error("Erro ao deletar treino:", error);
      alert("Não foi possível excluir o treino no servidor.");
    }
  };

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      if (isMounted) carregarTreinos();
      return () => {
        isMounted = false;
      };
    }, []),
  );

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.cardTreino}>
      <TouchableOpacity
        style={styles.conteudoCard}
        onPress={() =>
          router.push({ pathname: "/detalhes-treino", params: { id: item.id } })
        }
      >
        <Text style={styles.nomeTreino}>{item.nome}</Text>
        <Text style={styles.dataTreino}>
          Realizado em:{" "}
          {item.data_realizacao
            ? new Date(item.data_realizacao).toLocaleDateString("pt-BR")
            : item.data}
        </Text>
        <Text style={styles.infoExercicios}>
          Total de exercícios: {item.exercicios ? item.exercicios.length : 0}
        </Text>
        <Text style={styles.textoClique}>Ver detalhes ➔</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoDeletar}
        onPress={() => confirmarExclusao(item.id, item.nome)}
      >
        <Text style={styles.textoBotaoDeletar}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  if (carregando) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10, color: "#cccccc" }}>
          Carregando histórico...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Meu Histórico</Text>

      {historico.length === 0 ? (
        <Text style={styles.textoVazio}>Nenhum treino registrado ainda.</Text>
      ) : (
        <FlatList
          data={historico}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#161616" }, // Fundo Preto
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#ffffff",
  }, // Texto Branco
  textoVazio: {
    textAlign: "center",
    color: "#888888",
    marginTop: 50,
    fontSize: 16,
  },
  cardTreino: {
    backgroundColor: "#0F1A2A", // Azul escuro combinando com a Home
    borderRadius: 10,
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.5, // Sombra um pouco mais forte para o dark mode
    shadowRadius: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  conteudoCard: { padding: 15, flex: 1 },
  nomeTreino: { fontSize: 18, fontWeight: "bold", color: "#ffffff" }, // Título do treino branco
  dataTreino: { fontSize: 14, color: "#cccccc", marginTop: 5 }, // Texto da data cinza claro
  infoExercicios: {
    fontSize: 14,
    color: "#007AFF", // Mantive o azul brilhante aqui para dar contraste
    marginTop: 5,
    fontWeight: "bold",
  },
  textoClique: {
    fontSize: 12,
    color: "#888888",
    marginTop: 8,
    fontStyle: "italic",
  },
  botaoDeletar: { padding: 20, justifyContent: "center", alignItems: "center" },
  textoBotaoDeletar: { color: "#ff4d4f", fontSize: 18, fontWeight: "bold" }, // Um tom de vermelho levemente mais brilhante pra destacar no fundo escuro
});
