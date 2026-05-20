import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../services/api";

const LISTA_EXERCICIOS = [
  "Supino Reto",
  "Supino Inclinado",
  "Crucifixo",
  "Peck Deck", // Peito
  "Puxada Frontal",
  "Remada Curvada",
  "Remada Baixa",
  "Pull Down", // Costas
  "Agachamento Livre",
  "Leg Press",
  "Cadeira Extensora",
  "Mesa Flexora",
  "Panturrilha", // Perna
  "Desenvolvimento",
  "Elevação Lateral",
  "Elevação Frontal", // Ombro
  "Rosca Direta",
  "Rosca Martelo",
  "Rosca Scott", // Bíceps
  "Tríceps Pulley",
  "Tríceps Corda",
  "Tríceps Testa", // Tríceps
  "Abdominal Supra",
  "Prancha", // Abdômen
];

export default function RegistroTreinoScreen() {
  const router = useRouter();

  const [nomeTreino, setNomeTreino] = useState("");
  const [exercicios, setExercicios] = useState<any[]>([]);
  const [salvando, setSalvando] = useState(false);

  // Estados para controlar a janelinha (Modal) de seleção
  const [modalVisivel, setModalVisivel] = useState(false);
  const [indexExercicioSelecionando, setIndexExercicioSelecionando] = useState<
    number | null
  >(null);

  const adicionarExercicio = () => {
    setExercicios([
      ...exercicios,
      { nome: "", series: [{ peso: "", reps: "" }] },
    ]);
  };

  const abrirListaDeExercicios = (index: number) => {
    setIndexExercicioSelecionando(index);
    setModalVisivel(true);
  };

  const confirmarExercicioEscolhido = (nomeEscolhido: string) => {
    if (indexExercicioSelecionando !== null) {
      const novos = [...exercicios];
      novos[indexExercicioSelecionando].nome = nomeEscolhido;
      setExercicios(novos);
    }
    setModalVisivel(false);
    setIndexExercicioSelecionando(null);
  };

  const adicionarSerie = (indexExercicio: number) => {
    const novosExercicios = [...exercicios];
    novosExercicios[indexExercicio].series.push({ peso: "", reps: "" });
    setExercicios(novosExercicios);
  };

  const removerSerie = (indexExercicio: number, indexSerie: number) => {
    const novosExercicios = [...exercicios];
    if (novosExercicios[indexExercicio].series.length > 1) {
      novosExercicios[indexExercicio].series.splice(indexSerie, 1);
      setExercicios(novosExercicios);
    }
  };

  const removerExercicio = (indexExercicio: number) => {
    const novosExercicios = [...exercicios];
    novosExercicios.splice(indexExercicio, 1);
    setExercicios(novosExercicios);
  };

  const salvarTreino = async () => {
    if (!nomeTreino) {
      alert("Por favor, dê um nome ao seu treino!");
      return;
    }
    if (exercicios.length === 0) {
      alert("Adicione pelo menos um exercício antes de salvar!");
      return;
    }

    const exercicioSemNome = exercicios.find((ex) => ex.nome === "");
    if (exercicioSemNome) {
      alert(
        "Você adicionou um bloco de exercício, mas esqueceu de selecionar qual é!",
      );
      return;
    }

    setSalvando(true);

    const hoje = new Date();
    const dia = String(hoje.getDate()).padStart(2, "0");
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const ano = hoje.getFullYear();
    const dataFormatada = `${dia}/${mes}/${ano}`;

    const dadosDoTreino = {
      nome: nomeTreino,
      data: dataFormatada,
      exercicios: exercicios,
    };

    try {
      await api.post("/treinos", dadosDoTreino);
      alert("Treino salvo com sucesso no servidor!");
      router.back();
    } catch (error) {
      console.error("Erro ao salvar treino no servidor:", error);
      alert("Não foi possível salvar o treino no banco.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={styles.containerRaiz}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <Text style={styles.label}>Nome do Treino (Ex: Treino A - Peito):</Text>
        <TextInput
          style={styles.inputPrincipal}
          placeholder="Digite o nome do treino..."
          placeholderTextColor="#888888"
          value={nomeTreino}
          onChangeText={setNomeTreino}
          editable={!salvando}
        />

        {exercicios.map((exercicio, indexExercicio) => (
          <View key={indexExercicio} style={styles.cardExercicio}>
            <View style={styles.cabecalhoExercicio}>
              <Text style={styles.tituloBloco}>
                Exercício {indexExercicio + 1}
              </Text>
              <TouchableOpacity
                onPress={() => removerExercicio(indexExercicio)}
              >
                <Text style={styles.textoRemoverExercicio}>X</Text>
              </TouchableOpacity>
            </View>

            {/* BOTÃO QUE ABRE A LISTA DE SELEÇÃO */}
            <TouchableOpacity
              style={styles.btnSelecionarExercicio}
              onPress={() => abrirListaDeExercicios(indexExercicio)}
            >
              <Text
                style={[
                  styles.textoBtnSelecionar,
                  !exercicio.nome && styles.textoPlaceholder,
                ]}
              >
                {exercicio.nome
                  ? exercicio.nome
                  : "🔍 Clique aqui para escolher..."}
              </Text>
            </TouchableOpacity>

            <View style={styles.linhaTabelaHeader}>
              <Text style={styles.textoTabelaHeader}>Série</Text>
              <Text style={styles.textoTabelaHeader}>Peso (kg)</Text>
              <Text style={styles.textoTabelaHeader}>Reps</Text>
              <Text style={styles.textoTabelaHeader}></Text>
            </View>

            {exercicio.series.map((serie: any, indexSerie: number) => (
              <View key={indexSerie} style={styles.linhaTabela}>
                <Text style={styles.numeroSerie}>{indexSerie + 1}ª</Text>

                <TextInput
                  style={styles.inputSerie}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#666"
                  editable={!salvando}
                  value={serie.peso}
                  onChangeText={(texto) => {
                    const novos = [...exercicios];
                    novos[indexExercicio].series[indexSerie].peso = texto;
                    setExercicios(novos);
                  }}
                />

                <TextInput
                  style={styles.inputSerie}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#666"
                  editable={!salvando}
                  value={serie.reps}
                  onChangeText={(texto) => {
                    const novos = [...exercicios];
                    novos[indexExercicio].series[indexSerie].reps = texto;
                    setExercicios(novos);
                  }}
                />

                <TouchableOpacity
                  onPress={() => removerSerie(indexExercicio, indexSerie)}
                  style={styles.btnRemoverSerie}
                >
                  <Text style={styles.textoRemoverSerie}>—</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => adicionarSerie(indexExercicio)}
              style={styles.btnSecundario}
              disabled={salvando}
            >
              <Text style={styles.textoBtnSecundario}>+ Adicionar Série</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          onPress={adicionarExercicio}
          style={styles.btnAdicionar}
          disabled={salvando}
        >
          <Text style={styles.textoBtnAdicionar}>
            + ADICIONAR NOVO EXERCÍCIO
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={salvarTreino}
          style={[styles.btnSalvar, salvando && styles.btnDesativado]}
          disabled={salvando}
        >
          {salvando ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.textoBtnSalvar}>FINALIZAR E SALVAR TREINO</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* JANELA FLUTUANTE (MODAL) DA LISTA DE EXERCÍCIOS */}
      <Modal visible={modalVisivel} animationType="slide" transparent={true}>
        <View style={styles.modalFundo}>
          <View style={styles.modalConteudo}>
            <Text style={styles.modalTitulo}>Selecione um Exercício</Text>

            <FlatList
              data={LISTA_EXERCICIOS}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => confirmarExercicioEscolhido(item)}
                >
                  <Text style={styles.modalTextoItem}>{item}</Text>
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity
              style={styles.modalBtnFechar}
              onPress={() => setModalVisivel(false)}
            >
              <Text style={styles.modalTextoBtnFechar}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  containerRaiz: { flex: 1, backgroundColor: "#000000" },
  container: { flex: 1, padding: 20 },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#ffffff",
  },
  inputPrincipal: {
    backgroundColor: "#0F1A2A",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    color: "#ffffff",
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 20,
  },
  cardExercicio: {
    backgroundColor: "#0F1A2A",
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 5,
  },
  cabecalhoExercicio: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  tituloBloco: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#888888",
  },
  textoRemoverExercicio: {
    color: "#ff3b30",
    fontSize: 18,
    fontWeight: "bold",
    paddingHorizontal: 10,
  },
  btnSelecionarExercicio: {
    backgroundColor: "#1A2639",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "rgba(0,122,255,0.3)",
    alignItems: "center",
  },
  textoBtnSelecionar: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  textoPlaceholder: {
    color: "#888888",
    fontWeight: "normal",
  },
  linhaTabelaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingRight: 30,
  },
  textoTabelaHeader: {
    flex: 1,
    textAlign: "center",
    fontWeight: "bold",
    color: "#888888",
    fontSize: 12,
  },
  linhaTabela: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  numeroSerie: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
  },
  inputSerie: {
    flex: 1.2,
    backgroundColor: "#1A2639",
    color: "#ffffff",
    borderRadius: 6,
    padding: 10,
    textAlign: "center",
    marginHorizontal: 5,
    fontSize: 16,
  },
  btnRemoverSerie: {
    width: 30,
    height: 30,
    backgroundColor: "#3a1c1e",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 5,
  },
  textoRemoverSerie: { color: "#ff3b30", fontWeight: "bold" },
  btnSecundario: { marginTop: 10, padding: 10, alignItems: "center" },
  textoBtnSecundario: { color: "#007AFF", fontWeight: "bold", fontSize: 16 },
  btnAdicionar: {
    backgroundColor: "#1A2639",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(0,122,255,0.3)",
  },
  textoBtnAdicionar: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
  btnSalvar: {
    backgroundColor: "#28a745",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10,
    justifyContent: "center",
    height: 58,
  },
  btnDesativado: { backgroundColor: "#1A2639" },
  textoBtnSalvar: { color: "#fff", fontWeight: "bold", fontSize: 16 },

  // ESTILOS DA JANELA MODAL
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)", // Fundo meio transparente
    justifyContent: "center",
    alignItems: "center",
  },
  modalConteudo: {
    backgroundColor: "#0F1A2A",
    width: "85%",
    maxHeight: "80%",
    borderRadius: 20,
    padding: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.5,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 20,
  },
  modalItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  modalTextoItem: {
    color: "#ffffff",
    fontSize: 16,
    textAlign: "center",
  },
  modalBtnFechar: {
    marginTop: 20,
    backgroundColor: "#ff3b30",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  modalTextoBtnFechar: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
