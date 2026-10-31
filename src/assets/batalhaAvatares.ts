// Mapeamento temporário de assets de batalha
export const AVATARES_COMBATE: Record<string, string> = {
  // Personagens/Classes do jogador
  guerreiro: '/avatar/batalha/personagens/guerreiro.png',
  mago: 'https://placehold.co/200x200/8e44ad/ffffff?text=Mago',
  ladino: 'https://placehold.co/200x200/27ae60/ffffff?text=Ladino',

  // Inimigos do catálogo
  lobo: '/avatar/batalha/inimigo/lobo.png',
  anao: 'https://placehold.co/200x200/d35400/ffffff?text=Anão+Selvagem',
  
  // Imagem padrão de fallback caso não encontre o código
  default: 'https://placehold.co/200x200/7f8c8d/ffffff?text=Inimigo',
};