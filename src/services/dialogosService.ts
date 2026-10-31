export interface Fala {
  personagem: 'esquerda' | 'direita';
  nome: string;
  texto: string;
  avatar: string;
}

// Banco de dados mapeando por: Nível -> ID do Diálogo -> Lista de Falas
const bancoDeDadosDialogos: Record<number, Record<string, Fala[]>> = {
  1: {
    // 🧝‍♀️ Diálogo com a Elfa
    'conversa_elfa': [
      {
        personagem: 'esquerda',
        nome: 'Cavaleiro',
        texto: 'Saudações, senhora da floresta. Você viu por onde o monstro fugiu?',
        // Imagem temporária do Cavaleiro (Azul)
        avatar: '/avatar/dialogo/personagens/cavaleiro.png',
      },
      {
        personagem: 'direita',
        nome: 'Elfa Sylph',
        texto: 'Cuidado, humano. A criatura se escondeu nas cavernas ao norte...',
        // Imagem temporária da Elfa (Verde)
        avatar: '/avatar/dialogo/npc/elfa.png',
      },
    ],

    // 🧔‍♂️ Diálogo com o Anão
    'conversa_anao': [
      {
        personagem: 'esquerda',
        nome: 'Cavaleiro',
        texto: 'Com licença, mestre ferreiro! Preciso de ajuda para consertar minha espada.',
        avatar: '/avatar/dialogo/personagens/cavaleiro.png',
      },
      {
        personagem: 'direita',
        nome: 'Anão Brokk',
        texto: 'Bah! Essa lâmina está cega. Vai me custar 50 moedas de ouro para amolar!',
        // Imagem temporária do Anão (Laranja)
        avatar: '/avatar/dialogo/npc/anao.png',
      },
    ],
  },
};

// Função para buscar o diálogo na API
export async function buscarDialogoDaApi(nivel: number, idDialogo: string): Promise<Fala[]> {
  await new Promise((resolve) => setTimeout(resolve, 200)); // Simula delay de rede

  // Retorna a conversa correspondente ou um aviso padrão
  return bancoDeDadosDialogos[nivel]?.[idDialogo] || [
    {
      personagem: 'esquerda',
      nome: 'Sistema',
      texto: 'Não há nada para conversar aqui.',
      avatar: '/avatares/sistema.png',
    },
  ];
}