import { api } from "./api.service";
import type {
  JogadorResposta,
  TokenResposta,
} from "../types/api";

export const authService = {
  cadastrar(email: string, senha: string) {
    return api.post<JogadorResposta>("/jogadores", {
      email,
      senha,
    });
  },

  async login(email: string, senha: string) {
    const resposta = await api.post<TokenResposta>(
      "/login",
      {
        email,
        senha,
      }
    );

    localStorage.setItem(
      "access_token",
      resposta.access_token
    );

    return resposta;
  },

  logout() {
    localStorage.removeItem("access_token");
  },
};
