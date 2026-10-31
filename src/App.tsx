import React, { useState } from 'react';
import TelaLogin from './components/TelaLogin';
import TelaCadastro from './components/TelaCadastro';
import MapView from './components/MapView';

export default function App() {
  const [autenticado, setAutenticado] = useState<boolean>(
    Boolean(localStorage.getItem('access_token'))
  );
  const [tela, setTela] = useState<'login' | 'cadastro'>('login');

  if (!autenticado) {
    if (tela === 'cadastro') {
      return (
        <TelaCadastro
          onIrParaLogin={() => setTela('login')}
          onCadastroSucesso={() => setTela('login')}
        />
      );
    }

    return (
      <TelaLogin
        onIrParaCadastro={() => setTela('cadastro')}
        onLoginSucesso={() => setAutenticado(true)}
      />
    );
  }

  return <MapView />;
}