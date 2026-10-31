// src/components/TelaLogin.tsx
import React, { useState } from 'react';
import { authService } from '../services/auth.service';
import type { ApiError } from '../services/api.service';

interface TelaLoginProps {
    onIrParaCadastro: () => void;
    onLoginSucesso: () => void;
}

export default function TelaLogin({ onIrParaCadastro, onLoginSucesso }: TelaLoginProps) {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);

        try {
            await authService.login(email, senha);
            onLoginSucesso();
        } catch (err: unknown) {
            const apiErr = err as ApiError;
            setErro(apiErr.message || 'E-mail ou senha incorretos.');
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                // Fundo com a nova imagem e um véu escuro para destacar o painel central
                background: 'linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.7)), url("/background/fundo_cinzas.jpg")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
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
            {/* Título Estilizado no Topo */}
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
                CINZAS DE ELDRHAVEN
            </h1>

            {/* Painel Central com Estilo de Pergaminho/Pedra de RPG */}
            <div
                style={{
                    backgroundColor: 'rgba(28, 24, 20, 0.92)',
                    border: '4px solid #8b6b43',
                    borderTop: '4px solid #a88455',
                    borderRadius: '6px',
                    padding: '28px 36px',
                    width: '100%',
                    maxWidth: '380px',
                    boxShadow: '0 12px 36px rgba(0,0,0,0.9), inset 0 0 20px rgba(0,0,0,0.6)',
                    color: '#e6dfd5',
                    position: 'relative',
                }}
            >
                {/* Cabeçalho da Janela (Apenas "ENTRAR" sem o "✕") */}
                <div 
                    style={{ 
                        borderBottom: '2px solid #54402a', 
                        paddingBottom: '12px', 
                        marginBottom: '20px', 
                        textAlign: 'center',
                    }}
                >
                    <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#e6951b', letterSpacing: '2px' }}>
                        ENTRAR
                    </span>
                </div>

                {erro && (
                    <div style={{ backgroundColor: 'rgba(197, 48, 48, 0.2)', border: '1px solid #c53030', padding: '10px', borderRadius: '4px', fontSize: '12px', color: '#ff8888', marginBottom: '16px', fontWeight: 'bold' }}>
                        ⚠️ {erro}
                    </div>
                )}

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '6px', color: '#c2b29c', letterSpacing: '1px' }}>
                            E-MAIL OU USUÁRIO
                        </label>
                        <input
                            type="email"
                            required
                            placeholder="aventureiro@eldrhaven.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#c2b29c', letterSpacing: '1px' }}>
                                SENHA
                            </label>
                            <span style={{ fontSize: '11px', color: '#a88455', cursor: 'pointer', textDecoration: 'underline' }}>
                                Esqueceu a senha?
                            </span>
                        </div>
                        <input
                            type="password"
                            required
                            placeholder="••••••••••••"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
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

                    {/* Botão Estilo RPG (Laranja/Dourado) */}
                    <button
                        type="submit"
                        disabled={carregando}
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
                        {carregando ? 'ABRINDO PORTAIS...' : 'LOGIN'}
                    </button>
                </form>

                {/* Rodapé / Link para Cadastro */}
                <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', borderTop: '2px solid #54402a', paddingTop: '16px' }}>
                    <span style={{ color: '#999', display: 'block', marginBottom: '6px' }}>AINDA NÃO TEM CONTA?</span>
                    <button
                        onClick={onIrParaCadastro}
                        style={{
                            width: '100%',
                            padding: '10px',
                            backgroundColor: '#2c241b',
                            border: '2px solid #8b6b43',
                            borderRadius: '4px',
                            color: '#e6951b',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            fontFamily: 'monospace',
                            fontSize: '12px',
                            letterSpacing: '1px',
                        }}
                    >
                        REGISTRAR NOVO PERSONAGEM
                    </button>
                </div>
            </div>
        </div>
    );
}