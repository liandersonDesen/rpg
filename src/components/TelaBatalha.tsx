import React, { useState, useEffect } from 'react';
import type { BatalhaResposta, AcaoEscolhida } from '../types/batalha';
import { mockComecarBatalha, mockJogarTurno } from '../api/mockBatalhaService';
import { AVATARES_COMBATE } from '../constants/batalhaAvatares';

interface TelaBatalhaProps {
    personagemId: string;
    codigoInimigo: string;
    avatarJogador?: string;
    onFimBatalha: (vitoria: boolean) => void;
}

export default function TelaBatalha({
    personagemId,
    codigoInimigo,
    avatarJogador = 'guerreiro',
    onFimBatalha,
}: TelaBatalhaProps) {
    const [batalha, setBatalha] = useState<BatalhaResposta | null>(null);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [mensagemStatus, setMensagemStatus] = useState<string>('Iniciando combate...');
    const [processandoAcao, setProcessandoAcao] = useState<boolean>(false);
    const [modoMenu, setModoMenu] = useState<'texto' | 'acoes'>('texto');

    const [indiceSelecionado, setIndiceSelecionado] = useState<number>(0);

    useEffect(() => {
        mockComecarBatalha(personagemId, codigoInimigo).then((res) => {
            setBatalha(res);
            setMensagemStatus(`Um ${res.inimigo.nome} selvagem apareceu!`);
            setCarregando(false);
        });
    }, [personagemId, codigoInimigo]);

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
                    setIndiceSelecionado((prev) => (prev > 0 ? prev - 1 : 3));
                } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    setIndiceSelecionado((prev) => (prev < 3 ? prev + 1 : 0));
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (indiceSelecionado === 0) executarAcao('atacar');
                    else if (indiceSelecionado === 1) executarAcao('beber_pocao');
                    else if (indiceSelecionado === 2) setModoMenu('texto'); // Bolsa / Voltar
                    else if (indiceSelecionado === 3) executarAcao('fugir');
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [modoMenu, processandoAcao, batalha, indiceSelecionado]);

    const executarAcao = async (acao: AcaoEscolhida) => {
        if (processandoAcao || !batalha) return;

        setProcessandoAcao(true);
        setModoMenu('texto');
        setMensagemStatus('Processando turno...');

        try {
            const res = await mockJogarTurno(acao);
            setBatalha(res.batalha);

            const textoEventos = res.eventos
                .map((e) => {
                    if (e.tipo === 'ataque') return `${e.ator} usou um golpe e causou ${e.valor} de dano!`;
                    if (e.tipo === 'cura') return `${e.ator} usou um item e recuperou ${e.valor} de HP!`;
                    if (e.tipo === 'fuga') return `${e.ator} conseguiu escapar com segurança!`;
                    if (e.tipo === 'fuga_falhou') return `${e.ator} tentou fugir, mas o caminho estava bloqueado!`;
                    return '';
                })
                .join(' ');

            setMensagemStatus(textoEventos);

            if (res.batalha.situacao === 'vitoria') {
                setTimeout(() => {
                    alert('🎉 Vitória! Inimigo derrotado.');
                    onFimBatalha(true);
                }, 1800);
            } else if (res.batalha.situacao === 'derrota') {
                setTimeout(() => {
                    alert('💀 Você desmaiou em combate...');
                    onFimBatalha(false);
                }, 1800);
            } else if (res.batalha.situacao === 'fuga') {
                setTimeout(() => {
                    onFimBatalha(false);
                }, 1200);
            }
        } catch (err) {
            setMensagemStatus('Erro ao processar turno.');
        } finally {
            setProcessandoAcao(false);
        }
    };

    if (carregando || !batalha) {
        return (
            <div style={{ padding: '40px', color: '#fff', textAlign: 'center', backgroundColor: '#8acc62', height: '100vh', fontFamily: 'monospace' }}>
                <h2>Carregando dados da batalha...</h2>
            </div>
        );
    }

    const p = batalha.personagem;
    const i = batalha.inimigo;
    const imagemInimigo = AVATARES_COMBATE[i.codigo] || AVATARES_COMBATE.default;
    const imagemJogador = AVATARES_COMBATE[avatarJogador] || AVATARES_COMBATE.guerreiro;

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

                {/* Placa de Status do Inimigo */}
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
                            <span>Nv17</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#b8860b', fontStyle: 'italic' }}>VIDA</span>
                            <div style={{ flex: 1, backgroundColor: '#707070', height: '9px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #303030' }}>
                                <div
                                    style={{
                                        width: `${(i.vida_atual / i.vida_maxima) * 100}%`,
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
                    {/* Sombra/Aba no canto direito da placa do inimigo */}
                    <div
                        style={{
                            position: 'absolute',
                            bottom: '-14px',
                            right: '-3px',
                            width: '330px',
                            height: '9px',
                            backgroundColor: '#d0d8d0',
                            border: '2px solid #506850',
                            borderTop: 'none',
                            borderRadius: '0 0 8px 8px',
                            transform: 'skewX(30deg)',
                        }}
                    />
                </div>

                {/* Sprite do Inimigo */}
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

                {/* Sprite do Jogador */}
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

                {/* Placa de Status do Jogador */}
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
                            <span>Nv37</span>
                        </div>

                        {/* Barra de Vida */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#b8860b', fontStyle: 'italic', width: '38px' }}>VIDA</span>
                            <div style={{ flex: 1, backgroundColor: '#707070', height: '9px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #303030' }}>
                                <div
                                    style={{
                                        width: `${(p.vida_atual / p.vida_maxima) * 100}%`,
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

                        {/* Barra de Mana */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#3868c8', fontStyle: 'italic', width: '38px' }}>MANA</span>
                            <div style={{ flex: 1, backgroundColor: '#707070', height: '9px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #303030' }}>
                                <div
                                    style={{
                                        width: `${(p.mana_atual ?? 50 / (p.mana_maxima ?? 50)) * 100}%`,
                                        backgroundColor: '#3868c8',
                                        height: '100%',
                                        transition: 'width 0.4s ease',
                                    }}
                                />
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: '12px', fontWeight: 'bold', color: '#383838', marginTop: '2px' }}>
                            {p.mana_atual ?? 50} / {p.mana_maxima ?? 50}
                        </div>
                    </div>

                    {/* Sombra/Aba no canto esquerdo da placa do jogador */}
                    <div
                        style={{
                            position: 'absolute',
                            bottom: '-14px',
                            left: '-3px',
                            width: '350px',
                            height: '9px',
                            backgroundColor: '#d0d8d0',
                            border: '2px solid #506850',
                            borderTop: 'none',
                            borderRadius: '0 0 8px 8px',
                            transform: 'skewX(-30deg)',
                            zIndex: 2,
                        }}
                    />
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
                                onClick={() => setModoMenu('texto')}
                                style={{
                                    padding: '10px',
                                    backgroundColor: '#f8d838',
                                    color: '#383838',
                                    border: '2px solid #b89810',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '14px',
                                    boxShadow: '0 2px 0 #987808',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                }}
                            >
                                <span>{indiceSelecionado === 2 ? '▶' : ' '}</span> BOLSA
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
                                <span>{indiceSelecionado === 3 ? '▶' : ' '}</span> FUGIR
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}