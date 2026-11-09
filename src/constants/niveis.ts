export interface Gatilho {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    tipo: 'luta' | 'historia' | 'proxima_fase' | 'fase_anterior';
    mensagem?: string;
    idDialogo?: string;
    inimigo?: string;
}



export const niveis: Record<number, {
    nome: string;
    imagemFundo: string;
    larguraCenario: number;
    alturaCenario: number;
    posicaoInicial: { x: number; y: number };
    caminhosPermitidos: Array<{ xMin: number; xMax: number; yMin: number; yMax: number }>;
    gatilhos: Gatilho[];
}> = {
    1: {
        nome: "Fase 1 - Floresta dos Sussurros",
        imagemFundo: "/mapas/fase1_floresta.png",
        larguraCenario: 1024,
        alturaCenario: 1024,
        posicaoInicial: { x: 50, y: 380 },
        caminhosPermitidos: [
            { xMin: 45, xMax: 320, yMin: 394, yMax: 404 },
            { xMin: 115, xMax: 125, yMin: 250, yMax: 775 },
            { xMin: 312, xMax: 320, yMin: 402, yMax: 557 },
            { xMin: 115, xMax: 970, yMin: 240, yMax: 250 },
            { xMin: 118, xMax: 839, yMin: 545, yMax: 557 },
            { xMin: 588, xMax: 596, yMin: 246, yMax: 775 },
            { xMin: 121, xMax: 950, yMin: 766, yMax: 779 },
            { xMin: 964, xMax: 977, yMin: 246, yMax: 495 },
            { xMin: 978, xMax: 995, yMin: 493, yMax: 636 },
            { xMin: 834, xMax: 1002, yMin: 634, yMax: 644 },
            { xMin: 827, xMax: 844, yMin: 547, yMax: 651 },
        ],
        gatilhos: [
            { xMin: 286, xMax: 371, yMin: 236, yMax: 248, tipo: 'luta' },
            { xMin: 292, xMax: 295, yMin: 398, yMax: 399, tipo: 'historia', idDialogo: 'conversa_elfa' },
            { xMin: 700, xMax: 750, yMin: 540, yMax: 560, tipo: 'historia', idDialogo: 'conversa_anao' },
            { xMin: 969, xMax: 1020, yMin: 434, yMax: 506, tipo: 'proxima_fase' },
        ],
    },
    2: {
        nome: "Fase 2 - Reino do Inverno Sombrio",
        imagemFundo: "/mapas/fase2_inverno.png",
        larguraCenario: 1024,
        alturaCenario: 1024,
        posicaoInicial: { x: 160, y: 500 },
        caminhosPermitidos: [
            // ===== PARTE SUPERIOR =====

  // Linha superior
  { xMin: 147, xMax: 514, yMin: 119, yMax: 137 },

  // Coluna esquerda superior
  { xMin: 138, xMax: 156, yMin: 128, yMax: 410 },

  // Caminhos horizontais superiores
  { xMin: 147, xMax: 229, yMin: 181, yMax: 199 },
  { xMin: 229, xMax: 514, yMin: 181, yMax: 199 },
  { xMin: 514, xMax: 890, yMin: 181, yMax: 199 },

  // Colunas superiores
  { xMin: 220, xMax: 238, yMin: 128, yMax: 300 },
  { xMin: 341, xMax: 359, yMin: 128, yMax: 300 },
  { xMin: 505, xMax: 523, yMin: 128, yMax: 300 },
  { xMin: 811, xMax: 829, yMin: 190, yMax: 520 },
  { xMin: 881, xMax: 899, yMin: 190, yMax: 420 },

  // Linha intermediária superior
  { xMin: 200, xMax: 820, yMin: 291, yMax: 309 },

  // Conexões superiores centrais
  { xMin: 505, xMax: 523, yMin: 190, yMax: 300 },

  // ===== PARTE CENTRAL ESQUERDA =====

  { xMin: 191, xMax: 209, yMin: 300, yMax: 520 },

  { xMin: 200, xMax: 288, yMin: 351, yMax: 369 },
  { xMin: 200, xMax: 288, yMin: 401, yMax: 419 },

  { xMin: 279, xMax: 297, yMin: 360, yMax: 437 },

  // Conexão esquerda com início
  { xMin: 147, xMax: 200, yMin: 511, yMax: 529 },

  // ===== PARTE CENTRAL =====

  // Coluna central esquerda
  { xMin: 341, xMax: 359, yMin: 410, yMax: 780 },

  // Conexões centrais
  { xMin: 288, xMax: 350, yMin: 428, yMax: 446 },
  { xMin: 250, xMax: 350, yMin: 536, yMax: 554 },

  // Caminho central inferior
  { xMin: 350, xMax: 420, yMin: 666, yMax: 684 },
  { xMin: 420, xMax: 720, yMin: 666, yMax: 684 },

  // Coluna central
  { xMin: 411, xMax: 429, yMin: 675, yMax: 780 },

  // ===== PARTE CENTRAL DIREITA =====

  // Coluna direita central
  { xMin: 711, xMax: 729, yMin: 300, yMax: 660 },

  // Conexões horizontais direitas
  { xMin: 720, xMax: 890, yMin: 511, yMax: 529 },
  { xMin: 820, xMax: 890, yMin: 571, yMax: 589 },
  { xMin: 720, xMax: 890, yMin: 651, yMax: 669 },
  { xMin: 820, xMax: 890, yMin: 711, yMax: 729 },

  // Colunas da direita
  { xMin: 881, xMax: 899, yMin: 520, yMax: 845 },

  // ===== PARTE INFERIOR ESQUERDA =====

  // Coluna esquerda inferior
  { xMin: 138, xMax: 156, yMin: 660, yMax: 845 },

  // Caminhos horizontais inferiores
  { xMin: 147, xMax: 250, yMin: 651, yMax: 669 },
  { xMin: 250, xMax: 350, yMin: 651, yMax: 669 },

  // Coluna esquerda interna
  { xMin: 241, xMax: 259, yMin: 520, yMax: 845 },

  // Conexões inferiores
  { xMin: 250, xMax: 350, yMin: 771, yMax: 789 },
  { xMin: 350, xMax: 512, yMin: 771, yMax: 789 },

  // ===== PARTE INFERIOR CENTRAL =====

  // Coluna central inferior
  { xMin: 503, xMax: 521, yMin: 780, yMax: 845 },

  // Caminhos horizontais inferiores
  { xMin: 512, xMax: 820, yMin: 771, yMax: 789 },
  { xMin: 350, xMax: 420, yMin: 836, yMax: 854 },
  { xMin: 420, xMax: 512, yMin: 836, yMax: 854 },
  { xMin: 512, xMax: 820, yMin: 836, yMax: 854 },

  // ===== PARTE INFERIOR DIREITA =====

  { xMin: 811, xMax: 829, yMin: 520, yMax: 845 },

  // Linha inferior direita
  { xMin: 820, xMax: 890, yMin: 836, yMax: 854 },

  // ===== LIGAÇÕES ADICIONAIS =====

  // Ligação vertical entre caminhos centrais
  { xMin: 341, xMax: 359, yMin: 675, yMax: 780 },

  // Ligação horizontal entre a região central e direita
  { xMin: 350, xMax: 820, yMin: 666, yMax: 684 },


        ],
        gatilhos: [
            { xMin: 52, xMax: 174, yMin: 511, yMax: 546, tipo: 'fase_anterior' },
            { xMin: 700, xMax: 750, yMin: 120, yMax: 140, tipo: 'historia', mensagem: 'Você encontrou uma antiga inscrição na neve...' },
            { xMin: 900, xMax: 950, yMin: 120, yMax: 140, tipo: 'proxima_fase' },
        ],
    },
    3: {
        nome: "Fase 3 - Terras Magmáticas",
        imagemFundo: "/mapas/fase3_magmaticas.png",
        larguraCenario: 1024,
        alturaCenario: 1024,
        posicaoInicial: { x: 80, y: 500 },
        caminhosPermitidos: [
            { xMin: 60, xMax: 950, yMin: 500, yMax: 520 },
        ],
        gatilhos: [
            { xMin: 50, xMax: 80, yMin: 500, yMax: 520, tipo: 'fase_anterior' },
            { xMin: 850, xMax: 900, yMin: 500, yMax: 520, tipo: 'luta', inimigo: 'esqueleto', mensagem: 'O Esqueleto bloqueia o fim da fase!' },
        ],
    },
};
