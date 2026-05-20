// Arquivo: src/app/(tabs)/evolucao.tsx
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import api from "../../services/api";

export default function EvolucaoScreen() {
  const [treinos, setTreinos] = useState<any[]>([]);
  const [exerciciosUnicos, setExerciciosUnicos] = useState<string[]>([]);
  const [exercicioSelecionado, setExercicioSelecionado] = useState("");
  const [carregando, setCarregando] = useState(true);

  const [dadosGrafico, setDadosGrafico] = useState({
    labels: ["..."],
    datasets: [{ data: [0] }],
  });

  const carregarDados = async () => {
    try {
      setCarregando(true);
      const resposta = await api.get("/treinos");
      const historico = resposta.data;

      setTreinos(historico);
      extrairExerciciosUnicos(historico);
    } catch (error) {
      console.error("Erro ao carregar dados pro gráfico:", error);
    } finally {
      setCarregando(false);
    }
  };

  const extrairExerciciosUnicos = (historico: any[]) => {
    const listaExercicios = new Set<string>();

    historico.forEach((treino) => {
      if (treino.exercicios) {
        treino.exercicios.forEach((ex: any) => {
          if (ex.nome) {
            listaExercicios.add(ex.nome.trim().toUpperCase());
          }
        });
      }
    });

    const arrayExercicios = Array.from(listaExercicios);
    setExerciciosUnicos(arrayExercicios);

    if (arrayExercicios.length > 0 && exercicioSelecionado === "") {
      selecionarExercicio(arrayExercicios[0], historico);
    } else if (exercicioSelecionado !== "") {
      selecionarExercicio(exercicioSelecionado, historico);
    }
  };

  const selecionarExercicio = (
    nomeExercicio: string,
    baseDeDados: any[] = treinos,
  ) => {
    setExercicioSelecionado(nomeExercicio);

    let labels: string[] = [];
    let pesosMaximos: number[] = [];

    const treinosCronologicos = [...baseDeDados].reverse();

    treinosCronologicos.forEach((treino: any) => {
      if (!treino.exercicios) return;

      const exercicioEncontrado = treino.exercicios.find(
        (ex: any) => ex.nome.trim().toUpperCase() === nomeExercicio,
      );

      if (exercicioEncontrado) {
        let labelData = "??";
        if (treino.data_realizacao) {
          const partes = treino.data_realizacao.split("-");
          if (partes.length === 3) {
            labelData = `${partes[2]}/${partes[1]}`;
          }
        } else if (treino.data) {
          labelData = String(treino.data).substring(0, 5);
        }
        labels.push(labelData);

        let pesoMaximoDoDia = 0;
        if (exercicioEncontrado.series) {
          exercicioEncontrado.series.forEach((serie: any) => {
            const peso = parseFloat(serie.peso) || 0;
            if (peso > pesoMaximoDoDia) {
              pesoMaximoDoDia = peso;
            }
          });
        }
        pesosMaximos.push(pesoMaximoDoDia);
      }
    });

    if (pesosMaximos.length === 1) {
      labels.unshift("Início");
      pesosMaximos.unshift(0);
    }

    if (pesosMaximos.length > 0) {
      setDadosGrafico({
        labels: labels,
        datasets: [{ data: pesosMaximos }],
      });
    }
  };

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      if (isMounted) carregarDados();
      return () => {
        isMounted = false;
      };
    }, []),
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
          Montando seus gráficos...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Minha Evolução</Text>

      {exerciciosUnicos.length > 0 ? (
        <View style={styles.containerFiltros}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {exerciciosUnicos.map((ex, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.botaoFiltro,
                  exercicioSelecionado === ex && styles.botaoFiltroAtivo,
                ]}
                onPress={() => selecionarExercicio(ex)}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    exercicioSelecionado === ex && styles.textoFiltroAtivo,
                  ]}
                >
                  {ex}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : (
        <Text style={styles.textoVazio}>
          Registre alguns treinos para ver seus gráficos!
        </Text>
      )}

      {exerciciosUnicos.length > 0 && (
        <View style={styles.cardGrafico}>
          <Text style={styles.subtituloGrafico}>
            Carga Máxima: {exercicioSelecionado}
          </Text>
          <LineChart
            data={dadosGrafico}
            width={Dimensions.get("window").width - 40}
            height={220}
            yAxisSuffix="kg"
            chartConfig={{
              backgroundColor: "#0F1A2A", // Cor de fundo combinando com o card
              backgroundGradientFrom: "#0F1A2A",
              backgroundGradientTo: "#0F1A2A",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`, // Linha azul
              labelColor: (opacity = 1) => `rgba(200, 200, 200, ${opacity})`, // Texto cinza claro
              propsForDots: { r: "5", strokeWidth: "2", stroke: "#ffffff" }, // Pontinhos brancos
            }}
            bezier
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#161616" }, // Fundo Preto
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#ffffff",
  }, // Texto Branco
  textoVazio: {
    textAlign: "center",
    color: "#888888",
    marginTop: 30,
    fontSize: 16,
  },
  containerFiltros: { height: 50, marginBottom: 15 },
  botaoFiltro: {
    backgroundColor: "#1A2639", // Azul bem escuro para botões inativos
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    justifyContent: "center",
  },
  botaoFiltroAtivo: { backgroundColor: "#007AFF" }, // Azul padrão para o botão ativo
  textoFiltro: { color: "#888888", fontWeight: "bold" },
  textoFiltroAtivo: { color: "#ffffff" },
  cardGrafico: {
    backgroundColor: "#0F1A2A", // Azul Escuro idêntico aos cards da Home
    borderRadius: 16,
    padding: 10,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.5, // Sombra um pouco mais forte para fundos escuros
    shadowRadius: 5,
    alignItems: "center",
  },
  subtituloGrafico: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff", // Texto Branco
    marginBottom: 10,
  },
});
