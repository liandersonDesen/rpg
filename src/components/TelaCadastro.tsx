// src/components/TelaCadastro.tsx
import React, { useState } from 'react';
import { authService } from '../services/auth.service';
import type { ApiError } from '../services/api.service';

interface TelaCadastroProps {
    onIrParaLogin: () => void;
    onCadastroSucesso: () => void;
}

export default function TelaCadastro({ onIrParaLogin, onCadastroSucesso }: TelaCadastroProps) {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleCadastro = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');
        setSucesso('');
        setCarregando(true);

        try {
            await authService.cadastrar(email, senha);
            setSucesso('🎉 Conta criada com sucesso! A redirecionar...');
            setTimeout(() => {
                onCadastroSucesso();
            }, 1500);
        } catch (err: unknown) {
            const apiErr = err as ApiError;
            setErro(apiErr.message || 'Erro ao criar conta.');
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
                // Fundo com a mesma imagem e um véu escuro idêntico ao Login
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
                {/* Cabeçalho da Janela de Registo */}
                <div 
                    style={{ 
                        borderBottom: '2px solid #54402a', 
                        paddingBottom: '12px', 
                        marginBottom: '20px', 
                        textAlign: 'center',
                    }}
                >
                    <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#e6951b', letterSpacing: '2px' }}>
                        CRIAR CONTA
                    </span>
                </div>

                {erro && (
                    <div style={{ backgroundColor: 'rgba(197, 48, 48, 0.2)', border: '1px solid #c53030', padding: '10px', borderRadius: '4px', fontSize: '12px', color: '#ff8888', marginBottom: '16px', fontWeight: 'bold' }}>
                        ⚠️ {erro}
                    </div>
                )}

                {sucesso && (
                    <div style={{ backgroundColor: 'rgba(40, 136, 72, 0.2)', border: '1px solid #288848', padding: '10px', borderRadius: '4px', fontSize: '12px', color: '#58d888', marginBottom: '16px', fontWeight: 'bold' }}>
                        {sucesso}
                    </div>
                )}

                <form onSubmit={handleCadastro} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '6px', color: '#c2b29c', letterSpacing: '1px' }}>
                            E-MAIL DO AVENTUREIRO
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
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '6px', color: '#c2b29c', letterSpacing: '1px' }}>
                            SENHA (10 A 128 CARACTERES)
                        </label>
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

                    {/* Botão de Registo */}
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
                        {carregando ? 'FORJANDO REGISTO...' : 'CADASTRAR CONTA'}
                    </button>
                </form>

                {/* Rodapé / Link para Voltar ao Login */}
                <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', borderTop: '2px solid #54402a', paddingTop: '16px' }}>
                    <span style={{ color: '#999', display: 'block', marginBottom: '6px' }}>JÁ POSSUI UMA CONTA?</span>
                    <button
                        onClick={onIrParaLogin}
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
                        VOLTAR AO LOGIN
                    </button>
                </div>
            </div>
        </div>
    );
}