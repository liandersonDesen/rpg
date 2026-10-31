// src/components/MenuLateral.tsx
import React, { useState } from 'react';
import { authService } from '../services/auth.service'; // Ajuste o caminho se necessário

interface MenuLateralProps {
    onLogout: () => void;
}

export default function MenuLateral({ onLogout }: MenuLateralProps) {
    const [aberto, setAberto] = useState<boolean>(false);
    const [somAtivo, setSomAtivo] = useState<boolean>(true);
    const [volume, setVolume] = useState<number>(80);

    const handleLogout = () => {
        authService.logout();
        onLogout();
    };

    return (
        <>
            {/* ================= BOTÃO HAMBÚRGUER (Fixo no topo esquerdo) ================= */}
            <button
                onClick={() => setAberto(true)}
                title="Abrir Menu"
                style={{
                    position: 'fixed',
                    top: '15px',
                    left: '15px',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    border: '2px solid #506850',
                    borderRadius: '6px',
                    width: '42px',
                    height: '42px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer',
                    zIndex: 250,
                    boxShadow: '0 4px 8px rgba(0,0,0,0.4)',
                    transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.9)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)')}
            >
                <div style={{ width: '22px', height: '3px', backgroundColor: '#fff', borderRadius: '2px' }} />
                <div style={{ width: '22px', height: '3px', backgroundColor: '#fff', borderRadius: '2px' }} />
                <div style={{ width: '22px', height: '3px', backgroundColor: '#fff', borderRadius: '2px' }} />
            </button>

            {/* ================= OVERLAY ESCURO (Fundo) ================= */}
            {aberto && (
                <div
                    onClick={() => setAberto(false)}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(3px)',
                        zIndex: 290,
                    }}
                />
            )}

            {/* ================= PAINEL LATERAL (DRAWER) ================= */}
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: aberto ? '0' : '-320px',
                    width: '300px',
                    height: '100vh',
                    backgroundColor: '#f8f8f0',
                    borderRight: '4px solid #506850',
                    boxShadow: '6px 0 16px rgba(0,0,0,0.5)',
                    transition: 'left 0.3s ease-in-out',
                    zIndex: 300,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '24px 20px',
                    boxSizing: 'border-box',
                    fontFamily: '"Courier New", Courier, monospace',
                    color: '#383838',
                    userSelect: 'none',
                }}
            >
                <div>
                    {/* CABEÇALHO DO MENU */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '2px solid #d0d8d0', paddingBottom: '12px' }}>
                        <h3 style={{ margin: 0, fontSize: '18px', color: '#150b2e' }}>📜 MENU</h3>
                        <button
                            onClick={() => setAberto(false)}
                            style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '20px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                color: '#c53030',
                            }}
                        >
                            ✖
                        </button>
                    </div>

                    {/* OPÇÕES DO MENU */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        
                        {/* CONFIGURAÇÃO DE SOM */}
                        <div style={{ backgroundColor: '#e8efe8', padding: '12px', borderRadius: '6px', border: '1px solid #b0c0b0' }}>
                            <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>🔊 ÁUDIO & SOM</span>
                                <span style={{ fontSize: '10px', color: '#888' }}>(Em breve)</span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <span style={{ fontSize: '13px' }}>Efeitos Sonoros:</span>
                                <button
                                    onClick={() => setSomAtivo(!somAtivo)}
                                    style={{
                                        padding: '4px 10px',
                                        backgroundColor: somAtivo ? '#58d888' : '#f85858',
                                        color: '#fff',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                    }}
                                >
                                    {somAtivo ? 'LIGADO' : 'DESLIGADO'}
                                </button>
                            </div>

                            <div>
                                <label style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                    Volume: {volume}%
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={volume}
                                    onChange={(e) => setVolume(Number(e.target.value))}
                                    disabled={!somAtivo}
                                    style={{ width: '100%', cursor: somAtivo ? 'pointer' : 'not-allowed' }}
                                />
                            </div>
                        </div>

                    </div>
                </div>

                {/* BOTÃO DE LOGOUT NO RODAPÉ DO MENU */}
                <div>
                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            padding: '12px',
                            backgroundColor: '#f85858',
                            color: '#fff',
                            border: '2px solid #b82828',
                            borderRadius: '4px',
                            fontWeight: 'bold',
                            fontSize: '14px',
                            cursor: 'pointer',
                            boxShadow: '0 3px 0 #981010',
                            fontFamily: 'monospace',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                        }}
                    >
                        🚪 SAIR DA CONTA (LOGOUT)
                    </button>
                </div>
            </div>
        </>
    );
}