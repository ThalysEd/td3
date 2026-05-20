import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { authService } from "../services/authService";

export default function LoginScreen() {
  const router = useRouter();

  const [carregandoAuth, setCarregandoAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  useEffect(() => {
    const limparSujeiraAntiga = async () => {
      await AsyncStorage.removeItem("@token_api");
      await AsyncStorage.removeItem("@usuario_logado");
      setNome("");
      setEmail("");
      setSenha("");
      setConfirmarSenha("");
    };
    limparSujeiraAntiga();
  }, []);

  const mostrarAlerta = (titulo: string, mensagem: string) => {
    if (Platform.OS === "web") {
      window.alert(`${titulo}: ${mensagem}`);
    } else {
      Alert.alert(titulo, mensagem);
    }
  };

  const handleCadastro = async () => {
    if (!nome || !email || !senha || !confirmarSenha) {
      mostrarAlerta("Aviso", "Preencha todos os campos!");
      return;
    }
    if (senha !== confirmarSenha) {
      mostrarAlerta("Aviso", "As senhas não coincidem!");
      return;
    }

    setCarregandoAuth(true);
    try {
      const resposta = await authService.register(nome, email, senha);

      await AsyncStorage.setItem("@token_api", resposta.token);
      await AsyncStorage.setItem(
        "@usuario_logado",
        JSON.stringify(resposta.user),
      );

      mostrarAlerta("Sucesso", "Conta criada no Servidor!");
      router.replace("/(tabs)");
    } catch (error: any) {
      console.error(error);
      mostrarAlerta("Erro", "Falha ao criar conta. O servidor está ligado?");
      setCarregandoAuth(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !senha) {
      mostrarAlerta("Aviso", "Preencha e-mail e senha!");
      return;
    }

    setCarregandoAuth(true);
    try {
      const resposta = await authService.login(email.toLowerCase(), senha);

      await AsyncStorage.setItem("@token_api", resposta.token);
      await AsyncStorage.setItem(
        "@usuario_logado",
        JSON.stringify(resposta.user),
      );

      router.replace("/(tabs)");
    } catch (error: any) {
      console.error(error);
      mostrarAlerta("Acesso Negado", "E-mail ou senha incorretos.");
      setCarregandoAuth(false);
    }
  };

  if (carregandoAuth) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ color: "#cccccc", marginTop: 10 }}>
          Processando no servidor...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.card}>
        <Text style={styles.titulo}>
          {isLogin ? "GymProgress" : "Crie sua conta"}
        </Text>
        <Text style={styles.subtitulo}>
          {isLogin
            ? "Faça login com suas credenciais"
            : "Registre-se para usar o aplicativo"}
        </Text>

        {!isLogin && (
          <TextInput
            style={styles.input}
            placeholder="Nome Completo"
            placeholderTextColor="#888888"
            value={nome}
            onChangeText={setNome}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor="#888888"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#888888"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
        />

        {!isLogin && (
          <TextInput
            style={styles.input}
            placeholder="Confirme a Senha"
            placeholderTextColor="#888888"
            secureTextEntry
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />
        )}

        <TouchableOpacity
          style={styles.botaoPrincipal}
          onPress={isLogin ? handleLogin : handleCadastro}
        >
          <Text style={styles.textoBotaoPrincipal}>
            {isLogin ? "ENTRAR" : "CADASTRAR"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoAlternar}
          onPress={() => setIsLogin(!isLogin)}
        >
          <Text style={styles.textoAlternar}>
            {isLogin
              ? "Não tem conta? Cadastre-se"
              : "Já tem conta? Faça login"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#0F1A2A",
    padding: 30,
    borderRadius: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 5,
  },
  subtitulo: {
    fontSize: 14,
    color: "#aaaaaaaa",
    textAlign: "center",
    marginBottom: 25,
  },
  input: {
    backgroundColor: "#1A2639",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    color: "#ffffff",
    marginBottom: 15,
  },
  botaoPrincipal: {
    backgroundColor: "#007AFF",
    padding: 18,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  textoBotaoPrincipal: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  botaoAlternar: { marginTop: 20, alignItems: "center" },
  textoAlternar: { color: "#007AFF", fontSize: 14, fontWeight: "bold" },
});
