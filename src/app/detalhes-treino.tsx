import { useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import api from "../services/api"; // <-- Agora busca direto do servidor!

export default function DetalhesTreinoScreen() {
  const { id } = useLocalSearchParams();
  const [treino, setTreino] = useState<any>(null);
  const [erro, setErro] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const carregarDetalhes = async () => {
        try {
          const resposta = await api.get("/treinos");
          const treinos = resposta.data;

          // Usamos "==" em vez de "===" para ele aceitar comparar Número com Texto
          const treinoEncontrado = treinos.find((t: any) => t.id == id);

          if (treinoEncontrado) {
            setTreino(treinoEncontrado);
          } else {
            setErro(true);
          }
        } catch (error) {
          console.error("Erro ao carregar detalhes:", error);
          setErro(true);
        }
      };
      carregarDetalhes();
    }, [id]),
  );

  if (erro) {
    return (
      <View style={styles.containerCentro}>
        <Text style={{ color: "#dc3545", fontSize: 16, fontWeight: "bold" }}>
          Treino não encontrado!
        </Text>
      </View>
    );
  }

  if (!treino) {
    return (
      <View style={styles.containerCentro}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10, color: "#666" }}>
          Carregando treino...
        </Text>
      </View>
    );
  }

  // Ajusta a data que vem do banco (YYYY-MM-DD) para o formato BR
  let dataExibicao = treino.data;
  if (treino.data_realizacao) {
    const partes = treino.data_realizacao.split("-");
    if (partes.length === 3) {
      dataExibicao = `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>{treino.nome}</Text>
        <Text style={styles.data}>Realizado em: {dataExibicao}</Text>
      </View>

      <Text style={styles.subtitulo}>Exercícios Realizados:</Text>

      {treino.exercicios.map((exercicio: any, indexExercicio: number) => (
        <View key={indexExercicio} style={styles.cardExercicio}>
          <Text style={styles.nomeExercicio}>
            {exercicio.nome || "Exercício Sem Nome"}
          </Text>

          <View style={styles.tabelaHeader}>
            <Text style={styles.tabelaTexto}>Série</Text>
            <Text style={styles.tabelaTexto}>Peso</Text>
            <Text style={styles.tabelaTexto}>Repetições</Text>
          </View>

          {exercicio.series.map((serie: any, indexSerie: number) => (
            <View key={indexSerie} style={styles.tabelaLinha}>
              <Text style={styles.tabelaTextoItem}>{indexSerie + 1}ª</Text>

              <Text style={styles.tabelaTextoItem}>
                {serie.peso ? `${serie.peso} kg` : "-"}
              </Text>

              {/* O Laravel retorna "repeticoes", então precisamos checar esse nome */}
              <Text style={styles.tabelaTextoItem}>
                {serie.repeticoes || serie.reps
                  ? `${serie.repeticoes || serie.reps}x`
                  : "-"}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  containerCentro: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, padding: 20, backgroundColor: "#161616" },
  cabecalho: {
    backgroundColor: "#0F1A2A",
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  titulo: { fontSize: 24, fontWeight: "bold", color: "#fff", marginBottom: 5 },
  data: { fontSize: 16, color: "#e0e0e0" },
  subtitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 15,
  },
  cardExercicio: {
    backgroundColor: "#0F1A2A",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
  },
  nomeExercicio: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#161616",
    paddingBottom: 10,
    marginBottom: 10,
  },
  tabelaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  tabelaTexto: {
    flex: 1,
    textAlign: "center",
    fontWeight: "bold",
    color: "#666",
  },
  tabelaLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    backgroundColor: "#0F1A2A",
    padding: 8,
    borderRadius: 5,
  },
  tabelaTextoItem: {
    flex: 1,
    textAlign: "center",
    color: "#ffffff",
    fontWeight: "500",
  },
});
