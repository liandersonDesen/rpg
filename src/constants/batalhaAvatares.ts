// Mapeamento temporário de assets de batalha
export const AVATARES_COMBATE: Record<string, string> = {
  // Personagens/Classes do jogador
  guerreiro: '/avatar/batalha/personagens/guerreiro.png',
  mago: '/avatar/batalha/personagens/mago.png',
  ladino: '/avatar/batalha/personagens/ladino.png',

  // Inimigos do catálogo
  lobo: '/avatar/batalha/inimigo/lobo.png',
  goblin: '/avatar/batalha/inimigo/goblin.png',
  esqueleto: '/avatar/batalha/inimigo/esqueleto.png',

  // Imagem padrão de fallback caso não encontre o código
  default: 'https://placehold.co/200x200/7f8c8d/ffffff?text=Inimigo',
};