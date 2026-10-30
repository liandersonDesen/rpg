import { api } from "./api.service";
import type { AvatarResposta } from "../types/api";

export const avatarService = {
  listar() {
    return api.get<AvatarResposta[]>("/avatares");
  },

  buscar(codigo: string) {
    return api.get<AvatarResposta>(
      `/avatares/${codigo}`
    );
  },
};
