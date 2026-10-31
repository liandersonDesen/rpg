export type Situacao = 'em_andamento' | 'vitoria' | 'derrota' | 'fuga';
export type TipoDeEvento = 'ataque' | 'cura' | 'fuga' | 'fuga_falhou' | 'vez_perdida';
export type AcaoEscolhida = 'atacar' | 'beber_pocao' | 'fugir';

export interface EventoResposta {
    tipo: TipoDeEvento;
    ator: string;
    alvo: string;
    valor: number; // Dano causado ou cura
    vida_restante: number;
}

export interface PersonagemNaBatalha {
    id: string;
    nome: string;
    vida_atual: number;
    vida_maxima: number;
    mana_atual: number;    
    mana_maxima: number;   
    pocoes: number;
}

export interface InimigoNaBatalha {
    codigo: string;
    nome: string;
    vida_atual: number;
    vida_maxima: number;
}

export interface BatalhaResposta {
    id: string;
    situacao: Situacao;
    personagem: PersonagemNaBatalha;
    inimigo: InimigoNaBatalha;
    prazo_do_turno: string;
    segundos_restantes: number;
    registro: EventoResposta[];
}

export interface TurnoResposta {
    eventos: EventoResposta[];
    batalha: BatalhaResposta;
}