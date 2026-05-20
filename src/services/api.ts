import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const api = axios.create({
  // Use localhost para testar no navegador do próprio PC!
  baseURL: "http://127.0.0.1:8000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// INTERCEPTOR: A "alfândega" que anexa o Token do usuário antes de chamar o Laravel
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("@token_api");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Mostra o crachá pro Laravel
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
