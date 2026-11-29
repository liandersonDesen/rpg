// src/App.tsx
import { useState, useEffect } from 'react';
import TelaLogin from './components/TelaLogin';
import TelaCadastro from './components/TelaCadastro';
import TelaSelecaoPersonagem from './components/TelaSelecaoPersonagem';
import MapView from './components/MapView';
import type { avatar } from './types/avatar';
import type { ToastMessage } from './components/Toast';
import Toast from './components/Toast';
import { api } from './services/api.service';
import { TelaMobileDownload, BotaoFlutuanteAndroid } from './components/AndroidDownload';

const FRASES_CARREGAMENTO = [
  "Limpando a ferrugem das armaduras...",
  "Afiando espadas e polindo escudos...",
  "Acendendo as tochas nas masmorras escuras...",
  "Subornando o estalajadeiro por um quarto limpo...",
  "Consultando pergaminhos antigos na biblioteca de Eldrhaven...",
  "Evitando dragões adormecidos nas montanhas...",
  "Verificando se há monstros debaixo da cama do mago...",
  "Misturando poções de mana com um toque de cautela...",
  "Contando as moedas de ouro na bolsa...",
  "Ajustando o brilho das pedras mágicas..."
];

export default function App() {
  // 📱 Intercepta celular logo no início (antes de chamar a API ou iniciar Hooks)
  const isMobile = /Android|iPad|iPhone|iPod/i.test(navigator.userAgent);
  if (isMobile) {
    return <TelaMobileDownload isAndroid={/Android/i.test(navigator.userAgent)} />;
  }

  const codigo = sessionStorage.getItem('codigo_avatar') || 'guerreiro';
  if (!['guerreiro', 'mago', 'ladino'].includes(codigo)) {
    sessionStorage.setItem('codigo_avatar', 'guerreiro');
  }

  const [token, setToken] = useState<string | null>(localStorage.getItem('access_token'));
  const [personagemId, setPersonagemId] = useState<string | null>(sessionStorage.getItem('personagem_id'));
  const [codigoAvatar, setCodigoAvatar] = useState<avatar>(codigo as avatar);
  const [telaAuth, setTelaAuth] = useState<'login' | 'cadastro'>('login');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // 🌐 Estados de controle de conexão e tentativas
  const [checandoApi, setChecandoApi] = useState<boolean>(true);
  const [apiOnline, setApiOnline] = useState<boolean>(false);
  const [fraseIndex, setFraseIndex] = useState<number>(0);

  const MAX_TENTATIVAS = 15;

  // Troca as frases temáticas enquanto tenta conectar
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (checandoApi) {
      interval = setInterval(() => {
        setFraseIndex((prev) => (prev + 1) % FRASES_CARREGAMENTO.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [checandoApi]);

  // Função inteligente que tenta conectar várias vezes em loop
  const verificarServidorComRetentativa = async () => {
    setChecandoApi(true);

    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
      const estaNoAr = await api.checkStatus();

      if (estaNoAr) {
        setApiOnline(true);
        setChecandoApi(false);
        return;
      }

      if (tentativa < MAX_TENTATIVAS) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }

    setApiOnline(false);
    setChecandoApi(false);
  };

  useEffect(() => {
    verificarServidorComRetentativa();
  }, []);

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
    sessionStorage.removeItem('dev_autorizado');
    setToken(null);
    setPersonagemId(null);
    setTelaAuth('login');
  };

  useEffect(() => {
    const handleSessaoExpirada = () => {
      handleLogout();
      adicionarToast('alerta', 'Sua sessão expirou. Faça login novamente.');
    };

    window.addEventListener('sessao_expirada', handleSessaoExpirada);
    return () => window.removeEventListener('sessao_expirada', handleSessaoExpirada);
  }, []);

  // 1️⃣ TELA DE TENTATIVA DE CONEXÃO
  if (checandoApi) {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#0c0a09',
        backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.9)), url("/background/fundo_cinzas.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#f8b259',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: '"Courier New", Courier, monospace',
        zIndex: 9999,
        padding: '20px',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '24px', letterSpacing: '3px', marginBottom: '20px', textShadow: '2px 2px #000' }}>
          ⚔️ CINZAS DE ELDRHAVEN
        </h2>

        <div style={{
          width: '50px',
          height: '50px',
          border: '5px solid #3a2e26',
          borderTop: '5px solid #e6951b',
          borderRadius: '50%',
          animation: 'girarSpinner 1s linear infinite',
          marginBottom: '15px',
          boxShadow: '0 0 15px rgba(230, 149, 27, 0.4)'
        }} />

        <p style={{
          color: '#e6dfd5',
          fontSize: '14px',
          fontStyle: 'italic',
          maxWidth: '400px',
          minHeight: '40px',
          letterSpacing: '1px',
          textShadow: '1px 1px #000'
        }}>
          "{FRASES_CARREGAMENTO[fraseIndex]}"
        </p>

        <style>{`
          @keyframes girarSpinner {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // 2️⃣ TELA DE FALHA APÓS ESGOTAR AS TENTATIVAS
  if (!apiOnline) {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#120c0c',
        backgroundImage: 'linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.9))',
        color: '#e6dfd5',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: '"Courier New", Courier, monospace',
        padding: '20px',
        textAlign: 'center',
        zIndex: 9999
      }}>
        <div style={{
          backgroundColor: 'rgba(28, 24, 20, 0.95)',
          border: '4px solid #c53030',
          borderRadius: '6px',
          padding: '30px 40px',
          maxWidth: '450px',
          boxShadow: '0 12px 36px rgba(0,0,0,0.9)'
        }}>
          <h2 style={{ color: '#ff6b6b', fontSize: '20px', marginBottom: '15px', letterSpacing: '2px' }}>
            💀 SERVIDOR NÃO RESPONDE
          </h2>
          <p style={{ fontSize: '13px', color: '#ccc', lineHeight: '1.6', marginBottom: '20px' }}>
            O servidor não responde, tente novamente mais tarde. As portas de Eldrhaven permanecem fechadas por enquanto.
          </p>
          <button
            onClick={verificarServidorComRetentativa}
            style={{
              padding: '12px 20px',
              backgroundColor: '#e6951b',
              color: '#fff',
              border: '2px solid #f8d838',
              borderRadius: '4px',
              fontWeight: 'bold',
              fontSize: '13px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              letterSpacing: '1px',
              boxShadow: '0 4px 0 #783804'
            }}
          >
            TENTAR NOVAMENTE
          </button>
        </div>
      </div>
    );
  }

  // 3️⃣ FLUXO NORMAL DO JOGO
  return (
    <>
      <Toast toasts={toasts} onRemove={removerToast} />

      {!token && <BotaoFlutuanteAndroid />}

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
            adicionarToast('info', 'Você saiu do jogo.');
          }}
          onHeroMorto={() => {
            sessionStorage.removeItem('personagem_id');
            sessionStorage.removeItem('codigo_avatar');
            setPersonagemId(null);
            adicionarToast('alerta', 'Seu herói tombou em batalha. Escolha outro para continuar.');
          }}
        />
      )}
    </>
  );
}
