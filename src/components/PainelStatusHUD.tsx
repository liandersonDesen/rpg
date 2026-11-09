// src/components/PainelStatusHUD.tsx
import { useState, useEffect } from 'react';
import { api } from '../services/api.service';
import type { avatar } from '../types/avatar';
import { SPRITES_AVATARES } from '../constants/spritesAvatares';

interface PersonagemDados {
  id: string;
  nome: string;
  avatar: string;
  nivel: number;
  vida_atual: number;
  vida_maxima: number;
  mana_atual: number;
  mana_maxima: number;
  pocoes?: number;
}

interface PainelStatusHUDProps {
  personagemId: string;
  codigoAvatar?: avatar;
  emDialogo?: boolean;
}

export default function PainelStatusHUD({ personagemId, codigoAvatar = 'guerreiro', emDialogo = false }: PainelStatusHUDProps) {
  const [personagem, setPersonagem] = useState<PersonagemDados | null>(null);
  const [expandido, setExpandido] = useState<boolean>(false);

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const dados = await api.get<PersonagemDados>(`/personagens/${personagemId}`);
        setPersonagem(dados);
      } catch (err) {
        console.error('Erro ao atualizar status do HUD:', err);
      }
    };

    carregarDados();
    const interval = setInterval(carregarDados, 3000);
    return () => clearInterval(interval);
  }, [personagemId]);

  // 🛡️ Se estiver em diálogo ou sem dados, o painel não aparece
  if (emDialogo || !personagem) return null;

  const classeAtiva = (personagem.avatar || codigoAvatar).toLowerCase() as avatar;
  const classeNormalizada = (classeAtiva in SPRITES_AVATARES ? classeAtiva : 'guerreiro') as avatar;
  const spriteSrc = SPRITES_AVATARES[classeNormalizada];

  const pctHP = Math.max(0, Math.min(100, (personagem.vida_atual / personagem.vida_maxima) * 100));
  const pctMP = Math.max(0, Math.min(100, (personagem.mana_atual / personagem.mana_maxima) * 100));

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '20px',
        zIndex: 150,
        backgroundColor: 'rgba(28, 24, 20, 0.92)',
        border: '3px solid #8b6b43',
        borderRadius: '8px',
        padding: '12px',
        width: '280px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.8), inset 0 0 10px rgba(0,0,0,0.5)',
        color: '#e6dfd5',
        fontFamily: '"Courier New", Courier, monospace',
        userSelect: 'none',
        backdropFilter: 'blur(4px)',
      }}
    >
      {/* CABEÇALHO DO HERÓI */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
        <div
          style={{
            width: '42px',
            height: '42px',
            backgroundColor: '#110e0b',
            border: '2px solid #e6951b',
            borderRadius: '6px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              backgroundImage: `url('${spriteSrc}')`,
              backgroundPosition: '0px -64px',
              backgroundSize: '256px 128px',
              transform: 'scale(1.8)',
              imageRendering: 'pixelated',
            }}
          />
        </div>

        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#f8b259', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {personagem.nome}
          </div>
          <div style={{ fontSize: '10px', color: '#aaa', textTransform: 'uppercase' }}>
            {personagem.avatar} • Nvl {personagem.nivel}
          </div>
        </div>

        <button
          onClick={() => setExpandido(!expandido)}
          title="Abrir Inventário"
          style={{
            backgroundColor: '#2c241b',
            border: '1px solid #8b6b43',
            color: '#e6951b',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: '4px 8px',
            fontSize: '12px',
            fontWeight: 'bold',
          }}
        >
          {expandido ? '▼' : '🎒'}
        </button>
      </div>

      {/* BARRA DE HP */}
      <div style={{ marginBottom: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 'bold', marginBottom: '2px' }}>
          <span style={{ color: '#ff6666' }}>❤️ HP</span>
          <span>{personagem.vida_atual} / {personagem.vida_maxima}</span>
        </div>
        <div style={{ backgroundColor: '#110e0b', height: '10px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #54402a' }}>
          <div
            style={{
              width: `${pctHP}%`,
              backgroundColor: pctHP <= 25 ? '#e53e3e' : '#48bb78',
              height: '100%',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* BARRA DE MP */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 'bold', marginBottom: '2px' }}>
          <span style={{ color: '#63b3ed' }}>💙 MP</span>
          <span>{personagem.mana_atual} / {personagem.mana_maxima}</span>
        </div>
        <div style={{ backgroundColor: '#110e0b', height: '10px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #54402a' }}>
          <div
            style={{
              width: `${pctMP}%`,
              backgroundColor: '#3182ce',
              height: '100%',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* INVENTÁRIO EXPANSÍVEL */}
      {expandido && (
        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #54402a' }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#e6951b', marginBottom: '8px' }}>
            INVENTÁRIO RÁPIDO
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
            <div title="Poção HP" style={{ backgroundColor: '#110e0b', border: '1px solid #8b6b43', borderRadius: '4px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', cursor: 'pointer' }}>🧪</div>
            <div title="Espada" style={{ backgroundColor: '#110e0b', border: '1px solid #8b6b43', borderRadius: '4px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', cursor: 'pointer' }}>⚔️</div>
            <div title="Escudo" style={{ backgroundColor: '#110e0b', border: '1px solid #8b6b43', borderRadius: '4px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', cursor: 'pointer' }}>🛡️</div>
            <div title="Grimório" style={{ backgroundColor: '#110e0b', border: '1px solid #8b6b43', borderRadius: '4px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', cursor: 'pointer' }}>📖</div>
          </div>
        </div>
      )}
    </div>
  );
}