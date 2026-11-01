// src/App.tsx
import React, { useState, useEffect } from 'react';
import TelaLogin from './components/TelaLogin';
import TelaCadastro from './components/TelaCadastro';
import TelaSelecaoPersonagem from './components/TelaSelecaoPersonagem';
import MapView from './components/MapView';
import type { avatar } from './types/avatar';

export default function App() {
  const codigo = sessionStorage.getItem('codigo_avatar') || 'guerreiro'
  if(!['guerreiro', 'mago', 'ladino'].includes(codigo)) {
    sessionStorage.setItem('codigo_avatar', 'guerreiro');
  }
  const [token, setToken] = useState<string | null>(localStorage.getItem('access_token'));
  const [personagemId, setPersonagemId] = useState<string | null>(sessionStorage.getItem('personagem_id'));
  const [codigoAvatar, setCodigoAvatar] = useState<avatar>(codigo as avatar);
  const [telaAuth, setTelaAuth] = useState<'login' | 'cadastro'>('login');

  // Função para limpar a sessão por completo em caso de 401 ou Logout
  const handleLogout = () => {
    localStorage.removeItem('access_token');
    sessionStorage.removeItem('personagem_id');
    sessionStorage.removeItem('codigo_avatar');
    setToken(null);
    setPersonagemId(null);
    setTelaAuth('login');
  };

  // Se não houver token, mostra Login ou Cadastro
  if (!token) {
    if (telaAuth === 'cadastro') {
      return (
        <TelaCadastro
          onIrParaLogin={() => setTelaAuth('login')}
          onCadastroSucesso={() => setTelaAuth('login')}
        />
      );
    }

    return (
      <TelaLogin
        onIrParaCadastro={() => setTelaAuth('cadastro')}
        onLoginSucesso={() => {
          // Pega o novo token gerado no login
          const novoToken = localStorage.getItem('access_token');
          setToken(novoToken);
        }}
      />
    );
  }

  // Se tem token mas ainda não escolheu o personagem
  if (!personagemId) {
    return (
      <TelaSelecaoPersonagem
        onSelecionarPersonagem={(id, avatarClasse) => {
          setPersonagemId(id);
          setCodigoAvatar(avatarClasse);
          sessionStorage.setItem('personagem_id', id);
          sessionStorage.setItem('codigo_avatar', avatarClasse);
        }}
      />
    );
  }

  // Jogo rolando no mapa com o personagem selecionado
  return (
    <MapView
      personagemId={personagemId}
      codigoAvatar={codigoAvatar}
      onLogout={handleLogout}
    />
  );
}