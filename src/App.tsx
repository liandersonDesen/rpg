// src/App.tsx
import React, { useState, useEffect } from 'react';
import TelaLogin from './components/TelaLogin';
import TelaCadastro from './components/TelaCadastro';
import TelaSelecaoPersonagem from './components/TelaSelecaoPersonagem';
import MapView from './components/MapView';
import type { avatar } from './types/avatar';
import type { ToastMessage } from './components/Toast';
import Toast from './components/Toast';

export default function App() {
  const codigo = sessionStorage.getItem('codigo_avatar') || 'guerreiro';
  if (!['guerreiro', 'mago', 'ladino'].includes(codigo)) {
    sessionStorage.setItem('codigo_avatar', 'guerreiro');
  }

  const [token, setToken] = useState<string | null>(localStorage.getItem('access_token'));
  const [personagemId, setPersonagemId] = useState<string | null>(sessionStorage.getItem('personagem_id'));
  const [codigoAvatar, setCodigoAvatar] = useState<avatar>(codigo as avatar);
  const [telaAuth, setTelaAuth] = useState<'login' | 'cadastro'>('login');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const adicionarToast = (tipo: 'sucesso' | 'erro' | 'info' | 'alerta', mensagem: string) => {
    const novoToast: ToastMessage = {
      id: Math.random().toString(36).substring(2, 9),
      tipo,
      mensagem,
    };
    setToasts((prev) => [...prev, novoToast]);
  };

  const removerToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    sessionStorage.removeItem('personagem_id');
    sessionStorage.removeItem('codigo_avatar');
    setToken(null);
    setPersonagemId(null);
    setTelaAuth('login');
  };

  // 🔔 Escuta quando o backend retorna 401 para exibir o Toast sem dar F5
  useEffect(() => {
    const handleSessaoExpirada = () => {
      handleLogout();
      adicionarToast('alerta', 'Sua sessão expirou. Faça login novamente.');
    };

    window.addEventListener('sessao_expirada', handleSessaoExpirada);
    return () => window.removeEventListener('sessao_expirada', handleSessaoExpirada);
  }, []);

  return (
    <>
      <Toast toasts={toasts} onRemove={removerToast} />

      {!token ? (
        telaAuth === 'cadastro' ? (
          <TelaCadastro
            onIrParaLogin={() => setTelaAuth('login')}
            onCadastroSucesso={() => {
              setTelaAuth('login');
              adicionarToast('sucesso', 'Conta criada com sucesso!');
            }}
          />
        ) : (
          <TelaLogin
            onIrParaCadastro={() => setTelaAuth('cadastro')}
            onLoginSucesso={() => {
              const novoToken = localStorage.getItem('access_token');
              setToken(novoToken);
              adicionarToast('sucesso', 'Bem-vindo a Eldrhaven!');
            }}
          />
        )
      ) : !personagemId ? (
        <TelaSelecaoPersonagem
          onSelecionarPersonagem={(id, avatarClasse) => {
            setPersonagemId(id);
            setCodigoAvatar(avatarClasse as avatar);
            sessionStorage.setItem('personagem_id', id);
            sessionStorage.setItem('codigo_avatar', avatarClasse);
            adicionarToast('sucesso', 'Herói selecionado!');
          }}
        />
      ) : (
        <MapView
          personagemId={personagemId}
          codigoAvatar={codigoAvatar}
          onLogout={() => {
            handleLogout();
            adicionarToast('info', 'Você deslogou com sucesso.');
          }}
        />
      )}
    </>
  );
}