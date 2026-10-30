import { api } from "./api.service";
import type { InimigoResposta } from "../types/api";

export const inimigoService = {
  listar() {
    return api.get<InimigoResposta[]>(
      "/inimigos"
    );
  },
};
