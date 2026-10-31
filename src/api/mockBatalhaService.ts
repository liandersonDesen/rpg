import type { BatalhaResposta, TurnoResposta, EventoResposta, AcaoEscolhida } from '../types/batalha';

// Estado simulado em memória
let batalhaAtual: BatalhaResposta | null = null;

// Função simulando POST /batalhas
export async function mockComecarBatalha(
    personagemId: string,
    codigoInimigo: string
): Promise<BatalhaResposta> {
    // Simula o tempo de rede (300ms)
    await new Promise((resolve) => setTimeout(resolve, 300));

    batalhaAtual = {
        id: 'batalha-simulada-uuid',
        situacao: 'em_andamento',
        personagem: {
            id: personagemId,
            nome: 'Guerreiro',
            vida_atual: 75,
            vida_maxima: 75,
            mana_atual: 50,    // 👈 Novo
            mana_maxima: 50,   // 👈 Novo
            pocoes: 3,
        },
        inimigo: {
            codigo: codigoInimigo,
            nome: codigoInimigo === 'lobo' ? 'Lobo Quimera' : 'Anão Selvagem',
            vida_atual: 60,
            vida_maxima: 60,
        },
        prazo_do_turno: new Date(Date.now() + 15000).toISOString(),
        segundos_restantes: 15,
        registro: [],
    };

    return batalhaAtual;
}

// Função simulando POST /batalhas/{batalha_id}/acoes
export async function mockJogarTurno(acao: AcaoEscolhida): Promise<TurnoResposta> {
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (!batalhaAtual) {
        throw new Error('Nenhuma batalha em andamento.');
    }

    const p = batalhaAtual.personagem;
    const i = batalhaAtual.inimigo;
    const eventosTurno: EventoResposta[] = [];

    // --- 1. AÇÃO DO JOGADOR ---
    if (acao === 'atacar') {
        const danoJogador = Math.floor(Math.random() * 10) + 12; // Dano entre 12 e 21
        i.vida_atual = Math.max(0, i.vida_atual - danoJogador);

        eventosTurno.push({
            tipo: 'ataque',
            ator: p.nome,
            alvo: i.nome,
            valor: danoJogador,
            vida_restante: i.vida_atual,
        });
    } else if (acao === 'beber_pocao') {
        if (p.pocoes > 0) {
            const cura = 25;
            p.pocoes -= 1;
            p.vida_atual = Math.min(p.vida_maxima, p.vida_atual + cura);

            eventosTurno.push({
                tipo: 'cura',
                ator: p.nome,
                alvo: p.nome,
                valor: cura,
                vida_restante: p.vida_atual,
            });
        }
    } else if (acao === 'fugir') {
        const conseguiuFugir = Math.random() > 0.3; // 70% de chance de sucesso

        if (conseguiuFugir) {
            batalhaAtual.situacao = 'fuga';
            eventosTurno.push({
                tipo: 'fuga',
                ator: p.nome,
                alvo: i.nome,
                valor: 0,
                vida_restante: p.vida_atual,
            });

            return { eventos: eventosTurno, batalha: batalhaAtual };
        } else {
            eventosTurno.push({
                tipo: 'fuga_falhou',
                ator: p.nome,
                alvo: i.nome,
                valor: 0,
                vida_restante: p.vida_atual,
            });
        }
    }

    // Checa se o inimigo foi derrotado após o ataque do jogador
    if (i.vida_atual === 0) {
        batalhaAtual.situacao = 'vitoria';
        return { eventos: eventosTurno, batalha: batalhaAtual };
    }

    // --- 2. CONTRA-ATAQUE DO INIMIGO ---
    const danoInimigo = Math.floor(Math.random() * 8) + 8; // Dano entre 8 e 15
    p.vida_atual = Math.max(0, p.vida_atual - danoInimigo);

    eventosTurno.push({
        tipo: 'ataque',
        ator: i.nome,
        alvo: p.nome,
        valor: danoInimigo,
        vida_restante: p.vida_atual,
    });

    // Checa se o jogador caiu
    if (p.vida_atual === 0) {
        batalhaAtual.situacao = 'derrota';
    } else {
        // Reseta o timer de 15 segundos para o próximo turno
        batalhaAtual.segundos_restantes = 15;
    }

    batalhaAtual.registro = [...batalhaAtual.registro, ...eventosTurno];

    return {
        eventos: eventosTurno,
        batalha: batalhaAtual,
    };
}