// src/components/TelaSelecaoPersonagem.tsx
import { useState, useEffect } from 'react';
import { api } from '../services/api.service';
import { SPRITES_AVATARES } from '../constants/spritesAvatares';
import type { avatar } from '../types/avatar';

interface Avatar {
    codigo: string;
    nome: string;
    vida: number;
    mana: number;
    ataque: number;
    defesa: number;
}

interface Personagem {
    id: string;
    nome: string;
    avatar: string;
    nivel: number;
    vida_atual: number;
    vida_maxima: number;
    mana_atual: number;
    mana_maxima: number;
}

interface TelaSelecaoPersonagemProps {
    onSelecionarPersonagem: (personagemId: string, codigoAvatar: avatar) => void;
}

// Componente auxiliar para animar a sprite do personagem
function SpritePreview({ codigo }: { codigo: avatar }) {
    const [frame, setFrame] = useState(0);
    const larguraFrame = 32;
    const alturaFrame = 32;
    const direcao = 2; // Virado para a direita

    const classeNormalizada = (codigo.toLowerCase() in SPRITES_AVATARES
        ? codigo.toLowerCase()
        : 'guerreiro') as avatar;

    const spriteSrc = SPRITES_AVATARES[classeNormalizada];

    useEffect(() => {
        const interval = setInterval(() => {
            setFrame((prev) => (prev + 1) % 8);
        }, 120);

        return () => clearInterval(interval);
    }, []);

    return (
        <div
            style={{
                width: `${larguraFrame}px`,
                height: `${alturaFrame}px`,
                backgroundImage: `url('${spriteSrc}')`,
                backgroundPosition: `-${frame * larguraFrame}px -${direcao * alturaFrame}px`,
                backgroundSize: `${larguraFrame * 8}px ${alturaFrame * 4}px`,
                transform: 'scale(2.4)',
                imageRendering: 'pixelated',
            }}
        />
    );
}

export default function TelaSelecaoPersonagem({ onSelecionarPersonagem }: TelaSelecaoPersonagemProps) {
    const [personagens, setPersonagens] = useState<Personagem[]>([]);
    const [avatares, setAvatares] = useState<Avatar[]>([]);
    const [modo, setModo] = useState<'lista' | 'criar'>('lista');
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    const [nomePersonagem, setNomePersonagem] = useState('');
    const [avatarEscolhido, setAvatarEscolhido] = useState('guerreiro');
    const [criando, setCriando] = useState(false);

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        setCarregando(true);
        try {
            const [resPersonagens, resAvatares] = await Promise.all([
                api.get<Personagem[]>('/personagens'),
                api.get<Avatar[]>('/avatares')
            ]);

            // 🔽 Ordena os personagens: Vivos primeiro (vida_atual > 0), Derrotados por último
            const personagensOrdenados = resPersonagens.sort((a, b) => {
                const aVivo = a.vida_atual > 0 ? 1 : 0;
                const bVivo = b.vida_atual > 0 ? 1 : 0;
                return bVivo - aVivo; // Se 'b' estiver vivo e 'a' morto, 'b' vem antes.
            });

            setPersonagens(personagensOrdenados);
            setAvatares(resAvatares);
            if (resAvatares.length > 0) {
                setAvatarEscolhido(resAvatares[0].codigo);
            }
        } catch (err: unknown) {
            const error = err as { message?: string };
            setErro(error.message || 'Erro ao carregar dados do servidor.');
        } finally {
            setCarregando(false);
        }
    };

    const handleCriarPersonagem = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');
        setCriando(true);

        try {
            await api.post<Personagem>('/personagens', {
                nome: nomePersonagem,
                avatar: avatarEscolhido
            });
            await carregarDados();
            setModo('lista');
            setNomePersonagem('');
        } catch (err: unknown) {
            const error = err as { message?: string };
            setErro(error.message || 'Erro ao criar personagem.');
        } finally {
            setCriando(false);
        }
    };

    if (carregando) {
        return (
            <div style={{ position: 'fixed', inset: 0, background: '#0d1b2a', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'monospace', fontSize: '18px' }}>
                A carregar heróis e reinos...
            </div>
        );
    }

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.7)), url("/background/fundo_cinzas.jpg")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                fontFamily: '"Courier New", Courier, monospace',
                zIndex: 300,
                userSelect: 'none',
                padding: '20px',
                boxSizing: 'border-box',
            }}
        >
            <h1
                style={{
                    color: '#f8b259',
                    fontSize: '32px',
                    letterSpacing: '3px',
                    textAlign: 'center',
                    marginBottom: '20px',
                    textShadow: '3px 3px 0px #000, 0 0 15px rgba(230, 149, 27, 0.6)',
                    fontWeight: 'bold',
                }}
            >
                ESCOLHA SEU HERÓI
            </h1>

            <div
                style={{
                    backgroundColor: 'rgba(28, 24, 20, 0.92)',
                    border: '4px solid #8b6b43',
                    borderTop: '4px solid #a88455',
                    borderRadius: '6px',
                    padding: '24px 32px',
                    width: '100%',
                    maxWidth: '540px',
                    maxHeight: '85vh',
                    overflowY: 'auto',
                    boxShadow: '0 12px 36px rgba(0,0,0,0.9), inset 0 0 20px rgba(0,0,0,0.6)',
                    color: '#e6dfd5',
                }}
            >
                {erro && (
                    <div style={{ backgroundColor: 'rgba(197, 48, 48, 0.2)', border: '1px solid #c53030', padding: '10px', borderRadius: '4px', fontSize: '12px', color: '#ff8888', marginBottom: '16px', fontWeight: 'bold' }}>
                        ⚠️ {erro}
                    </div>
                )}

                {modo === 'lista' ? (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #54402a', paddingBottom: '12px', marginBottom: '16px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#e6951b', letterSpacing: '1px' }}>SEUS PERSONAGENS</span>
                            <button
                                onClick={() => setModo('criar')}
                                style={{
                                    padding: '8px 14px',
                                    backgroundColor: '#58d888',
                                    color: '#110e0b',
                                    border: 'none',
                                    borderRadius: '4px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontFamily: 'monospace',
                                    boxShadow: '0 2px 0 #185828'
                                }}
                            >
                                + NOVO HERÓI
                            </button>
                        </div>

                        {personagens.length === 0 ? (
                            <p style={{ textAlign: 'center', color: '#999', fontSize: '13px', margin: '30px 0' }}>
                                Nenhum aventureiro registado ainda. Crie o seu primeiro herói para começar!
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
                                {personagens.map((p) => {
                                    const estaMorto = p.vida_atual <= 0;

                                    return (
                                        <div
                                            key={p.id}
                                            onClick={() => {
                                                if (estaMorto) {
                                                    setErro(`O herói ${p.nome} tombou em combate e não pode entrar em jogo!`);
                                                    return;
                                                }
                                                setErro('');
                                                onSelecionarPersonagem(p.id, p.avatar as avatar);
                                            }}
                                            style={{
                                                backgroundColor: estaMorto ? '#1a1111' : '#110e0b',
                                                border: `2px solid ${estaMorto ? '#882222' : '#54402a'}`,
                                                padding: '12px 16px',
                                                borderRadius: '4px',
                                                cursor: estaMorto ? 'not-allowed' : 'pointer',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                opacity: estaMorto ? 0.65 : 1,
                                                transition: 'border-color 0.2s',
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!estaMorto) e.currentTarget.style.borderColor = '#e6951b';
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!estaMorto) e.currentTarget.style.borderColor = '#54402a';
                                            }}
                                        >
                                            <div>
                                                <div style={{ fontWeight: 'bold', fontSize: '15px', color: estaMorto ? '#ff6666' : '#f8b259' }}>
                                                    {p.nome} {estaMorto && '💀 (DERROTADO)'}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#aaa', textTransform: 'uppercase' }}>
                                                    Classe: {p.avatar} | Nível {p.nivel}
                                                </div>
                                                <div style={{ fontSize: '12px', marginTop: '4px' }}>
                                                    <span style={{ color: estaMorto ? '#ff4444' : '#58d888', marginRight: '10px' }}>
                                                        VIDA: {p.vida_atual}/{p.vida_maxima}
                                                    </span>
                                                    <span style={{ color: '#3868c8' }}>
                                                        MANA: {p.mana_atual}/{p.mana_maxima}
                                                    </span>
                                                </div>
                                            </div>
                                            {/* Quadrado maior à direita */}
                                            <div style={{ width: '64px', height: '64px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#1c1814', borderRadius: '6px', border: '2px solid #8b6b43', overflow: 'hidden' }}>
                                                <SpritePreview codigo={p.avatar as avatar} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        <div style={{ borderBottom: '2px solid #54402a', paddingBottom: '12px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#e6951b', letterSpacing: '1px' }}>CRIAR NOVO HERÓI</span>
                            <button
                                onClick={() => setModo('lista')}
                                style={{ background: 'none', border: 'none', color: '#a88455', cursor: 'pointer', fontSize: '12px', fontFamily: 'monospace', textDecoration: 'underline' }}
                            >
                                ◀ Voltar
                            </button>
                        </div>

                        <form onSubmit={handleCriarPersonagem} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '6px', color: '#c2b29c', letterSpacing: '1px' }}>
                                    NOME DO PERSONAGEM (3 a 24 caracteres)
                                </label>
                                <input
                                    type="text"
                                    required
                                    minLength={3}
                                    maxLength={24}
                                    placeholder="Ex: Lyra"
                                    value={nomePersonagem}
                                    onChange={(e) => setNomePersonagem(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        boxSizing: 'border-box',
                                        backgroundColor: '#110e0b',
                                        border: '2px solid #54402a',
                                        borderRadius: '4px',
                                        fontSize: '13px',
                                        color: '#fff',
                                        fontFamily: 'monospace',
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '6px', color: '#c2b29c', letterSpacing: '1px' }}>
                                    ESCOLHA A CLASSE (AVATAR)
                                </label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {avatares.map((av) => {
                                        const selecionado = avatarEscolhido === av.codigo;
                                        return (
                                            <div
                                                key={av.codigo}
                                                onClick={() => setAvatarEscolhido(av.codigo)}
                                                style={{
                                                    padding: '12px',
                                                    backgroundColor: selecionado ? '#2c241b' : '#110e0b',
                                                    border: `2px solid ${selecionado ? '#e6951b' : '#54402a'}`,
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 'bold', color: '#f8b259', fontSize: '13px' }}>{av.nome}</div>
                                                    <div style={{ fontSize: '11px', color: '#aaa', display: 'flex', gap: '10px', marginTop: '4px' }}>
                                                        <span>❤️ {av.vida}</span>
                                                        <span>💙 {av.mana}</span>
                                                        <span>⚔️ {av.ataque}</span>
                                                        <span>🛡️ {av.defesa}</span>
                                                    </div>
                                                </div>
                                                {/* Quadrado maior à direita na criação */}
                                                <div style={{ width: '64px', height: '64px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#1c1814', borderRadius: '6px', border: '2px solid #8b6b43', overflow: 'hidden' }}>
                                                    <SpritePreview codigo={av.codigo as avatar} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={criando}
                                style={{
                                    marginTop: '10px',
                                    padding: '14px',
                                    background: 'linear-gradient(to bottom, #e6951b 0%, #b8650a 100%)',
                                    color: '#fff',
                                    border: '2px solid #f8d838',
                                    borderRadius: '4px',
                                    fontWeight: 'bold',
                                    fontSize: '14px',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 0 #783804',
                                    fontFamily: 'monospace',
                                    letterSpacing: '1.5px',
                                }}
                            >
                                {criando ? 'A FORJAR HERÓI...' : 'CONFIRMAR E CRIAR'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}