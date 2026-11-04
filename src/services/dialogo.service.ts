// src/services/dialogo.service.ts
import { AVATARES_DIALOGO_MAP } from '../constants/avataresDialogo';
import type { avatar } from '../types/avatar';

export interface Fala {
  personagem: 'esquerda' | 'direita';
  nome: string;
  texto: string;
  avatar: string;
}

const bancoDeDadosDialogos: Record<number, Record<string, Fala[]>> = {
  1: {
    'conversa_elfa': [
      {
        personagem: 'esquerda',
        // O nome e o avatar serão injetados dinamicamente na função de busca
        nome: '', 
        texto: 'Saudações, senhora da floresta. Você viu por onde o monstro fugiu?',
        avatar: '',
      },
      {
        personagem: 'direita',
        nome: 'Elfa Sylph',
        texto: 'Cuidado, humano. A criatura se escondeu nas cavernas ao norte...',
        avatar: '/avatar/dialogo/npc/elfa.png',
      },
    ],
    'conversa_anao': [
      {
        personagem: 'esquerda',
        nome: '',
        texto: 'Com licença, mestre ferreiro! Preciso de ajuda para consertar minha espada.',
        avatar: '',
      },
      {
        personagem: 'direita',
        nome: 'Anão Brokk',
        texto: 'Bah! Essa lâmina está cega. Vai me custar 50 moedas de ouro para amolar!',
        avatar: '/avatar/dialogo/npc/anao.png',
      },
    ],
  },
};

// Função atualizada que recebe os dados do personagem logado
export async function buscarDialogoDaApi(
  nivel: number, 
  idDialogo: string, 
  nomePersonagem: string, 
  codigoAvatar: avatar
): Promise<Fala[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const falasOriginais = bancoDeDadosDialogos[nivel]?.[idDialogo] || [
    {
      personagem: 'esquerda',
      nome: 'Sistema',
      texto: 'Não há nada para conversar aqui.',
      avatar: '/avatares/sistema.png',
    },
  ];

  // Injetar o nome real e o avatar correto do jogador nas falas da esquerda
  const avatarUrl = AVATARES_DIALOGO_MAP[codigoAvatar.toLowerCase() as avatar] || AVATARES_DIALOGO_MAP['guerreiro'];

  return falasOriginais.map((fala: Fala) => {
    if (fala.personagem === 'esquerda') {
      return {
        ...fala,
        nome: nomePersonagem || 'Aventureiro',
        avatar: avatarUrl,
      };
    }
    return fala;
  });
}