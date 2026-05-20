import api from "./api";

export const authService = {
  // Envia os dados de login para a API e retorna o Token
  async login(email: string, senha: string) {
    const response = await api.post("/login", { email, senha });
    return response.data;
  },

  // Envia os dados de um novo usuário para cadastro
  async register(nome: string, email: string, senha: string) {
    const response = await api.post("/register", {
      nome,
      email,
      senha,
      password_confirmation: senha, // Padrão comum exigido por APIs
    });
    return response.data;
  },
};
