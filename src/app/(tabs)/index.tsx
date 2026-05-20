import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../../services/api";

// DADOS MOCKADOS: Planilhas prontas enriquecidas com os exercícios
const PLANILHAS_PRONTAS = [
  {
    id: "plan3",
    nome: "Push / Pull / Legs",
    descricao: "Divisão avançada (Empurrar, Puxar, Pernas) para máximo volume.",
    exercicios: [
      "Supino Reto (4x 8-10)",
      "Desenvolvimento (3x 10-12)",
      "Tríceps Pulley (3x 12)",
      "Agachamento Livre (4x 8-10)",
      "Leg Press (3x 10)",
    ],
  },
  {
    id: "plan4",
    nome: "Treino Upper / Lower",
    descricao:
      "Foco em Superiores num dia, e Inferiores no outro. 4x na semana.",
    exercicios: [
      "Puxada Frontal (4x 10)",
      "Supino Inclinado (4x 10)",
      "Rosca Direta (3x 12)",
      "Mesa Flexora (4x 12)",
      "Panturrilha (4x 15)",
    ],
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [ultimoTreino, setUltimoTreino] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);

  // Estado para controlar qual planilha está "aberta" na tela
  const [planilhaExpandida, setPlanilhaExpandida] = useState<string | null>(
    null,
  );

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const buscarTreinos = async () => {
        try {
          setCarregando(true);
          const resposta = await api.get("/treinos");
          if (isMounted) {
            if (resposta.data && resposta.data.length > 0) {
              setUltimoTreino(resposta.data[0]);
            } else {
              setUltimoTreino(null);
            }
          }
        } catch (error) {
          console.error("Erro ao buscar treinos do servidor:", error);
        } finally {
          if (isMounted) setCarregando(false);
        }
      };

      buscarTreinos();
      return () => {
        isMounted = false;
      };
    }, []),
  );

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("@token_api");
      await AsyncStorage.removeItem("@usuario_logado");

      if (Platform.OS === "web") {
        window.location.href = "/";
      } else {
        router.replace("/");
      }
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  };

  if (carregando) {
    return (
      <View style={styles.containerCentrado}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.textoCarregando}>Carregando seu painel...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* CABEÇALHO */}
      <View style={styles.header}>
        <Text style={styles.boasVindas}>Olá, User!</Text>
        <TouchableOpacity style={styles.botaoSair} onPress={handleLogout}>
          <Text style={styles.textoBotaoSair}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* SEÇÃO: ÚLTIMO TREINO */}
      <Text style={styles.tituloSecao}>Seu Último Treino</Text>
      {ultimoTreino ? (
        <TouchableOpacity
          style={styles.cardUltimoTreino}
          onPress={() =>
            router.push({
              pathname: "/detalhes-treino",
              params: { id: ultimoTreino.id },
            })
          }
        >
          <View style={styles.linhaCabecalhoCard}>
            <Text style={styles.nomeUltimoTreino}>{ultimoTreino.nome}</Text>
            <Text style={styles.verDetalhes}>Ver ➔</Text>
          </View>
          <Text style={styles.dataUltimoTreino}>
            Data:{" "}
            {ultimoTreino.data_realizacao
              ? new Date(ultimoTreino.data_realizacao).toLocaleDateString(
                  "pt-BR",
                )
              : ultimoTreino.data}
          </Text>
          <Text style={styles.infoUltimoTreino}>
            Exercícios realizados:{" "}
            {ultimoTreino.exercicios ? ultimoTreino.exercicios.length : 0}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.cardVazio}>
          <Text style={styles.textoVazio}>
            Você ainda não registrou nenhum treino.
          </Text>
        </View>
      )}

      {/* BOTÃO DE INICIAR TREINO */}
      <TouchableOpacity
        style={styles.botaoFlutuante}
        onPress={() => router.push("/registro-treino")}
      >
        <Text style={styles.textoBotaoFlutuante}>+ INICIAR NOVO TREINO</Text>
      </TouchableOpacity>

      {/* DIVISÓRIA */}
      <View style={styles.linhaDivisoria}></View>

      {/* SEÇÃO: PLANILHAS PRONTAS */}
      <Text style={styles.tituloSecao}>Planilhas Recomendadas</Text>
      <Text style={styles.subtituloSecao}>
        Sem ideias? Siga um destes treinos padrão:
      </Text>

      {PLANILHAS_PRONTAS.map((planilha) => {
        const isExpandida = planilhaExpandida === planilha.id;

        return (
          <TouchableOpacity
            key={planilha.id}
            style={styles.cardPlanilha}
            onPress={() =>
              setPlanilhaExpandida(isExpandida ? null : planilha.id)
            }
            activeOpacity={0.8}
          >
            <View style={styles.linhaCabecalhoCard}>
              <Text style={styles.nomePlanilha}>{planilha.nome}</Text>
              <Text style={styles.verDetalhesPlanilha}>
                {isExpandida ? "Ocultar ⬆" : "Ver ➔"}
              </Text>
            </View>

            <Text style={styles.descricaoPlanilha}>{planilha.descricao}</Text>

            {/* SEÇÃO EXPANSÍVEL: Mostra os exercícios se clicado */}
            {isExpandida && (
              <View style={styles.areaDetalhesPlanilha}>
                <Text style={styles.tituloExerciciosPlanilha}>
                  Exercícios sugeridos:
                </Text>

                {planilha.exercicios.map((ex, idx) => (
                  <Text key={idx} style={styles.textoExercicioPlanilha}>
                    • {ex}
                  </Text>
                ))}

                <TouchableOpacity
                  style={styles.btnUsarPlanilha}
                  onPress={() => router.push("/registro-treino")}
                >
                  <Text style={styles.textoBtnUsarPlanilha}>
                    + Começar este treino
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000", padding: 20 },
  containerCentrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  textoCarregando: { marginTop: 10, color: "#cccccc" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
    marginBottom: 30,
  },
  boasVindas: { fontSize: 26, fontWeight: "bold", color: "#ffffff" },
  botaoSair: {
    backgroundColor: "#ff3b30",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  textoBotaoSair: { color: "#fff", fontWeight: "bold", fontSize: 14 },

  tituloSecao: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 10,
  },
  subtituloSecao: {
    fontSize: 14,
    color: "#888888",
    marginBottom: 15,
  },

  cardUltimoTreino: {
    backgroundColor: "#0F1A2A",
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.4)",
    elevation: 5,
    shadowColor: "#007AFF",
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  linhaCabecalhoCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nomeUltimoTreino: { fontSize: 20, fontWeight: "bold", color: "#ffffff" },
  verDetalhes: { color: "#007AFF", fontWeight: "bold", fontSize: 14 },
  dataUltimoTreino: { fontSize: 14, color: "#cccccc", marginTop: 8 },
  infoUltimoTreino: {
    fontSize: 14,
    color: "#888888",
    marginTop: 4,
    fontStyle: "italic",
  },

  cardVazio: {
    backgroundColor: "#1A2639",
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: "center",
  },
  textoVazio: { color: "#888888", fontSize: 14 },

  botaoFlutuante: {
    backgroundColor: "#007AFF",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 30,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  textoBotaoFlutuante: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  linhaDivisoria: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginBottom: 25,
  },

  cardPlanilha: {
    backgroundColor: "#1A2639",
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "transparent",
  },
  nomePlanilha: { fontSize: 18, fontWeight: "bold", color: "#ffffff", flex: 1 },
  verDetalhesPlanilha: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "bold",
    paddingLeft: 10,
  },
  descricaoPlanilha: {
    fontSize: 14,
    color: "#cccccc",
    marginTop: 10,
    lineHeight: 20,
  },

  // ESTILOS DA ÁREA EXPANDIDA DA PLANILHA
  areaDetalhesPlanilha: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  tituloExerciciosPlanilha: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 10,
  },
  textoExercicioPlanilha: {
    fontSize: 14,
    color: "#aaaaaa",
    marginBottom: 6,
    paddingLeft: 5,
  },
  btnUsarPlanilha: {
    marginTop: 15,
    backgroundColor: "rgba(0, 122, 255, 0.15)", // Azul translúcido
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.3)",
  },
  textoBtnUsarPlanilha: {
    color: "#007AFF",
    fontWeight: "bold",
    fontSize: 14,
  },
});
