export interface TokenResposta {
  access_token: string;
  token_type: string;
  expira_em_segundos: number;
}

export interface JogadorResposta {
  id: string;
  email: string;
}

export interface AvatarResposta {
  codigo: string;
  nome: string;
  vida: number;
  mana: number;
  ataque: number;
  defesa: number;
}

export interface PersonagemResposta {
  id: string;
  nome: string;
  avatar: string;
  nivel: number;
  vida_atual: number;
  vida_maxima: number;
  mana_atual: number;
  mana_maxima: number;
}

export interface InimigoResposta {
  codigo: string;
  nome: string;
  vida: number;
  ataque: number;
  defesa: number;
}
