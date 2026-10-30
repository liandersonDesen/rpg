import { api } from "./api.service";
import type { PersonagemResposta } from "../types/api";

export const personagemService = {
  listar() {
    return api.get<PersonagemResposta[]>(
      "/personagens"
    );
  },

  buscar(id: string) {
    return api.get<PersonagemResposta>(
      `/personagens/${id}`
    );
  },

  criar(nome: string, avatar: string) {
    return api.post<PersonagemResposta>(
      "/personagens",
      {
        nome,
        avatar,
      }
    );
  },
};
