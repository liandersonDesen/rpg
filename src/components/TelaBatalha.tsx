// src/components/TelaBatalha.tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import type { BatalhaResposta, AcaoEscolhida } from '../types/batalha';
import { api } from '../services/api.service';
import { AVATARES_COMBATE } from '../constants/batalhaAvatares';
import type { avatar } from '../types/avatar';

interface TelaBatalhaProps {
    personagemId: string;
    codigoInimigo: string;
    codigoAvatar: avatar;
    onFimBatalha: (desfecho: 'vitoria' | 'derrota' | 'fuga') => void;
}

export default function TelaBatalha({
    personagemId,
    codigoInimigo,
    codigoAvatar,     // 👈 Recebido via props
    onFimBatalha,
}: TelaBatalhaProps) {
    const [batalha, setBatalha] = useState<BatalhaResposta | null>(null);
    const [batalhaId, setBatalhaId] = useState<string | null>(null);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [mensagemStatus, setMensagemStatus] = useState<string>('Iniciando combate...');
    const [processandoAcao, setProcessandoAcao] = useState<boolean>(false);
    const [modoMenu, setModoMenu] = useState<'texto' | 'acoes'>('texto');
    const [indiceSelecionado, setIndiceSelecionado] = useState<number>(0);
    const [segundosRestantes, setSegundosRestantes] = useState<number>(15);

    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // 1️⃣ Iniciar a batalha ao montar o componente
    useEffect(() => {
        const iniciarBatalhaReal = async () => {
            try {
                setCarregando(true);
                // POST /batalhas -> Começar uma batalha
                const res = await api.post<BatalhaResposta>('/batalhas', {
                    personagem_id: personagemId,
                    inimigo: codigoInimigo,
                });

                setBatalha(res);
                setBatalhaId(res.id);
                setSegundosRestantes(res.segundos_restantes ?? 15);
                setMensagemStatus(`Um ${res.inimigo.nome} selvagem apareceu!`);
            } catch (err: unknown) {
                const error = err as { message?: string };
                setMensagemStatus(error.message || 'Erro ao iniciar a batalha.');
            } finally {
                setCarregando(false);
            }
        };

        iniciarBatalhaReal();
    }, [personagemId, codigoInimigo]);

    // 2️⃣ Sincronizar o estado da batalha (polling/verificação de segundos)
    const sincronizarBatalha = useCallback(async (idBatalha: string) => {
        try {
            const res = await api.get<BatalhaResposta>(`/batalhas/${idBatalha}`);
            setBatalha(res);
            setSegundosRestantes(res.segundos_restantes);

            if (res.situacao !== 'em_andamento') {
                if (timerRef.current) clearInterval(timerRef.current);
            }
        } catch (err) {
            console.error('Erro ao sincronizar batalha:', err);
        }
    }, []);

    // 3️⃣ Cronômetro regressivo de 15 segundos do turno
    useEffect(() => {
        if (!batalha || batalha.situacao !== 'em_andamento') return;

        timerRef.current = setInterval(() => {
            setSegundosRestantes((prev) => {
                if (prev <= 1) {
                    // O tempo acabou, forçamos um check no servidor para atualizar a vez perdida
                    if (batalhaId) sincronizarBatalha(batalhaId);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [batalha?.id, batalha?.situacao, batalhaId, sincronizarBatalha]);

    // 4️⃣ Executar Ação (Atacar, Beber Poção ou Fugir)
    const executarAcao = async (acao: AcaoEscolhida) => {
        if (processandoAcao || !batalhaId || !batalha || batalha.situacao !== 'em_andamento') return;

        setProcessandoAcao(true);
        setModoMenu('texto');
        setMensagemStatus('Processando turno...');

        if (timerRef.current) clearInterval(timerRef.current);

        try {
            // POST /batalhas/{batalha_id}/acoes -> Jogar um turno
            const res = await api.post<{ eventos: Array<{ tipo: string; ator: string; valor: number }>; batalha: BatalhaResposta }>(
                `/batalhas/${batalhaId}/acoes`,
                { acao }
            );

            setBatalha(res.batalha);
            setSegundosRestantes(res.batalha.segundos_restantes);

            const textoEventos = res.eventos
                .map((e) => {
                    if (e.tipo === 'ataque') return `${e.ator} desferiu um golpe causando ${e.valor} de dano!`;
                    if (e.tipo === 'cura') return `${e.ator} bebeu uma poção recuperando ${e.valor} de HP!`;
                    if (e.tipo === 'fuga') return `${e.ator} conseguiu escapar com sucesso!`;
                    if (e.tipo === 'fuga_falhou') return `${e.ator} tentou fugir, mas falhou!`;
                    if (e.tipo === 'vez_perdida') return `${e.ator} demorou muito e perdeu a vez!`;
                    return '';
                })
                .filter(Boolean)
                .join(' ');

            setMensagemStatus(textoEventos || 'Turno concluído.');

            // Checar término de combate
            if (res.batalha.situacao === 'vitoria') {
                setTimeout(() => {
                    alert('🎉 Vitória! Inimigo derrotado.');
                    onFimBatalha("vitoria");
                }, 1800);
            } else if (res.batalha.situacao === 'derrota') {
                setTimeout(() => {
                    alert('💀 Você desmaiou em combate...');
                    onFimBatalha("derrota");
                }, 1800);
            } else if (res.batalha.situacao === 'fuga') {
                setTimeout(() => {
                    onFimBatalha("fuga");
                }, 1200);
            }
        } catch (err: unknown) {
            const error = err as { message?: string };
            setMensagemStatus(error.message || 'Erro ao processar ação no servidor.');
        } finally {
            setProcessandoAcao(false);
        }
    };

    // ⌨️ Controles por Teclado
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!batalha || batalha.situacao !== 'em_andamento' || processandoAcao) return;

            if (modoMenu === 'texto') {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    setModoMenu('acoes');
                    setIndiceSelecionado(0);
                }
            } else if (modoMenu === 'acoes') {
                if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setIndiceSelecionado((prev) => (prev > 0 ? prev - 1 : 2));
                } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    setIndiceSelecionado((prev) => (prev < 2 ? prev + 1 : 0));
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (indiceSelecionado === 0) executarAcao('atacar');
                    else if (indiceSelecionado === 1) executarAcao('beber_pocao');
                    else if (indiceSelecionado === 2) executarAcao('fugir');
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [modoMenu, processandoAcao, batalha, indiceSelecionado]);

    if (carregando || !batalha) {
        return (
            <div style={{ padding: '40px', color: '#fff', textAlign: 'center', backgroundColor: '#3a2e26', height: '100vh', fontFamily: 'monospace', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <h2>Invocando arena de batalha...</h2>
            </div>
        );
    }
    
    const p = batalha.personagem;
    const i = batalha.inimigo;
    const imagemInimigo = AVATARES_COMBATE[i.codigo] || AVATARES_COMBATE.default;
    
    // 🔍 Normaliza e busca a imagem correta do herói com base na escolha do jogador
    const classeNormalizada = (codigoAvatar || 'guerreiro').toLowerCase() as avatar;
    const imagemJogador = AVATARES_COMBATE[classeNormalizada] || AVATARES_COMBATE.guerreiro;
 
    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'linear-gradient(to bottom, #d8f8e0 0%, #a8e8b0 50%, #78c870 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '24px',
                boxSizing: 'border-box',
                zIndex: 200,
                fontFamily: '"Courier New", Courier, monospace',
                userSelect: 'none',
            }}
        >
            {/* ================= TOPO: PLACA DO INIMIGO & SPRITE ================= */}
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start', width: '100%', paddingLeft: '40px', gap: '80px' }}>
                <div style={{ position: 'relative', marginTop: '10px' }}>
                    <div
                        style={{
                            backgroundColor: '#f8f8f0',
                            border: '3px solid #506850',
                            borderBottomWidth: '5px',
                            borderRadius: '6px 6px 6px 14px',
                            padding: '10px 16px',
                            width: '310px',
                            boxShadow: '4px 4px 0px rgba(0,0,0,0.25)',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '16px', color: '#383838' }}>
                            <span>{i.nome.toUpperCase()}</span>
                            <span style={{ color: segundosRestantes <= 5 ? '#c53030' : '#383838' }}>
                                ⏱️ {segundosRestantes}s
                            </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#b8860b', fontStyle: 'italic' }}>VIDA</span>
                            <div style={{ flex: 1, backgroundColor: '#707070', height: '9px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #303030' }}>
                                <div
                                    style={{
                                        width: `${Math.max(0, Math.min(100, (i.vida_atual / i.vida_maxima) * 100))}%`,
                                        backgroundColor: '#f8e030',
                                        height: '100%',
                                        transition: 'width 0.4s ease',
                                    }}
                                />
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: '12px', fontWeight: 'bold', color: '#383838', marginTop: '3px' }}>
                            {i.vida_atual} / {i.vida_maxima}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                    <div style={{ position: 'absolute', bottom: '-8px', width: '200px', height: '24px', backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: '50%' }} />
                    <img
                        src={imagemInimigo}
                        alt={i.nome}
                        style={{ width: '280px', height: '280px', objectFit: 'contain', filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.3))' }}
                    />
                </div>
            </div>

            {/* ================= CENTRO/BAIXO: SPRITE DO JOGADOR & PLACA DE STATUS ================= */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', width: '100%', paddingBottom: '10px', paddingRight: '40px', gap: '80px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                    <div style={{ position: 'absolute', bottom: '-6px', width: '220px', height: '26px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '50%' }} />
                    <img
                        src={imagemJogador}
                        alt={p.nome}
                        style={{
                            width: '300px',
                            height: '300px',
                            objectFit: 'contain',
                            filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.3))',
                        }}
                    />
                </div>

                <div style={{ position: 'relative', marginBottom: '10px' }}>
                    <div
                        style={{
                            backgroundColor: '#f8f8f0',
                            border: '3px solid #506850',
                            borderBottomWidth: '5px',
                            borderRadius: '14px 6px 6px 6px',
                            padding: '10px 16px',
                            width: '320px',
                            boxShadow: '4px 4px 0px rgba(0,0,0,0.25)',
                            position: 'relative',
                            zIndex: 1,
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '16px', color: '#383838' }}>
                            <span>{p.nome.toUpperCase()}</span>
                            <span>Poções: {p.pocoes}</span>
                        </div>

                        {/* Barra de Vida */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#b8860b', fontStyle: 'italic', width: '38px' }}>VIDA</span>
                            <div style={{ flex: 1, backgroundColor: '#707070', height: '9px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #303030' }}>
                                <div
                                    style={{
                                        width: `${Math.max(0, Math.min(100, (p.vida_atual / p.vida_maxima) * 100))}%`,
                                        backgroundColor: '#58d888',
                                        height: '100%',
                                        transition: 'width 0.4s ease',
                                    }}
                                />
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: '12px', fontWeight: 'bold', color: '#383838', marginTop: '2px' }}>
                            {p.vida_atual} / {p.vida_maxima}
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= CAIXA DE DIÁLOGO / COMANDOS INFERIOR ================= */}
            <div
                style={{
                    backgroundColor: '#305888',
                    border: '4px solid #f8f8f8',
                    borderRadius: '8px',
                    height: '125px',
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#fff',
                    boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
                    position: 'relative',
                }}
            >
                {modoMenu === 'texto' ? (
                    <div style={{ fontSize: '18px', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', lineHeight: '1.4' }}>
                        <p style={{ margin: 0, textShadow: '1px 1px 0px #102030' }}>{mensagemStatus}</p>

                        {batalha.situacao === 'em_andamento' && !processandoAcao && (
                            <div
                                onClick={() => {
                                    setModoMenu('acoes');
                                    setIndiceSelecionado(0);
                                }}
                                style={{
                                    position: 'absolute',
                                    right: '20px',
                                    bottom: '15px',
                                    backgroundColor: '#e6951b',
                                    border: '2px solid #a8650a',
                                    borderRadius: '4px',
                                    width: '36px',
                                    height: '36px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                                }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff" stroke="#ffffff" strokeWidth="2">
                                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                                </svg>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '17px', textShadow: '1px 1px 0px #102030' }}>
                            O que {p.nome} deve fazer?
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', width: '280px' }}>
                            <div
                                onClick={() => executarAcao('atacar')}
                                style={{
                                    padding: '10px',
                                    backgroundColor: '#f8a038',
                                    color: '#fff',
                                    border: '2px solid #b86810',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '14px',
                                    boxShadow: '0 2px 0 #984808',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                }}
                            >
                                <span>{indiceSelecionado === 0 ? '▶' : ' '}</span> ATACAR
                            </div>
                            <div
                                onClick={() => executarAcao('beber_pocao')}
                                style={{
                                    padding: '10px',
                                    backgroundColor: '#58d888',
                                    color: '#fff',
                                    border: '2px solid #288848',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '13px',
                                    boxShadow: '0 2px 0 #185828',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                }}
                            >
                                <span>{indiceSelecionado === 1 ? '▶' : ' '}</span> POÇÃO ({p.pocoes})
                            </div>
                            <div
                                onClick={() => executarAcao('fugir')}
                                style={{
                                    padding: '10px',
                                    backgroundColor: '#f85858',
                                    color: '#fff',
                                    border: '2px solid #b82828',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '14px',
                                    boxShadow: '0 2px 0 #981010',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                }}
                            >
                                <span>{indiceSelecionado === 2 ? '▶' : ' '}</span> FUGIR
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}