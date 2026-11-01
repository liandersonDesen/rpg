import type { avatar } from "../types/avatar";

// Mapeamento dinâmico das sprites dos avatares conforme o backend (/avatares)
export const SPRITES_AVATARES: Record<avatar, string> = {
  guerreiro: 'avatar/mapa/Knight.png',
  mago: 'avatar/mapa/Mage.png',
  ladino: 'avatar/mapa/Thief.png',
};