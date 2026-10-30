export type LoginRequest = {
  email: string;
  senha: string;
};

export type CadastroRequest = {
  email: string;
  senha: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  expira_em_segundos: number;
};

export type JogadorResponse = {
  id: string;
  email: string;
};
