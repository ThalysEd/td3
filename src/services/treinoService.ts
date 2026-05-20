import api from "./api";

export const treinoService = {
  // Busca todo o histórico de treinos do usuário logado
  async getHistorico(token: string) {
    const response = await api.get("/treinos", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Busca os detalhes completos de um treino específico
  async getDetalhes(id: string, token: string) {
    const response = await api.get(`/treinos/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Salva um novo treino com seus exercícios e séries
  async createTreino(dadosTreino: any, token: string) {
    const response = await api.post("/treinos", dadosTreino, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Exclui um treino do banco de dados
  async deleteTreino(id: string, token: string) {
    const response = await api.delete(`/treinos/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
};
