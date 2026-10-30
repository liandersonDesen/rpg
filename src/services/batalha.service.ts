import { api } from "./api.service";

export type AcaoEscolhida =
  | "atacar"
  | "beber_pocao"
  | "fugir";

export const batalhaService = {
  iniciar(
    personagem_id: string,
    inimigo: string
  ) {
    return api.post("/batalhas", {
      personagem_id,
      inimigo,
    });
  },

  buscar(id: string) {
    return api.get(`/batalhas/${id}`);
  },

  jogarTurno(
    batalhaId: string,
    acao: AcaoEscolhida
  ) {
    return api.post(
      `/batalhas/${batalhaId}/acoes`,
      {
        acao,
      }
    );
  },
};
