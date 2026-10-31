import React, { useEffect, useRef } from "react";

export interface Fala {
  personagem: 'esquerda' | 'direita';
  nome: string;
  texto: string;
  avatar: string;
}

interface CaixaDiarioProps {
  falas: Fala[];
  indiceAtual: number;
  onAvancar: () => void;
}

export default function CaixaDiario({
  falas,
  indiceAtual,
  onAvancar,
}: CaixaDiarioProps) {
  const falaAtual = falas[indiceAtual];
  const botaoRef = useRef<HTMLButtonElement>(null);

  // Foca no botão automaticamente para o Enter funcionar logo no primeiro clique/abertura
  useEffect(() => {
    botaoRef.current?.focus();
  }, [indiceAtual]);

  // Listener para avançar com a tecla Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onAvancar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onAvancar]);

  if (!falaAtual) return null;

  const isEsquerda = falaAtual.personagem === 'esquerda';

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 100,
      }}
    >
      {/* RETRATO DO PERSONAGEM DA ESQUERDA */}
      {isEsquerda && (
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '40px',
            width: '280px',
            height: '380px',
            backgroundImage: `url(${falaAtual.avatar})`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'bottom center',
            filter: 'drop-shadow(4px 4px 8px rgba(0,0,0,0.9))',
            zIndex: 101,
          }}
        />
      )}

      {/* RETRATO DO PERSONAGEM DA DIREITA (Com o mesmo layout da esquerda, mas alinhado à direita) */}
      {!isEsquerda && (
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '40px',
            width: '280px',
            height: '380px',
            backgroundImage: `url(${falaAtual.avatar})`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'bottom center',
            // Se quiser que a elfa da direita olhe para o centro, descomente a linha abaixo:
            // transform: 'scaleX(-1)', 
            filter: 'drop-shadow(4px 4px 8px rgba(0,0,0,0.9))',
            zIndex: 101,
          }}
        />
      )}

      {/* CAIXA DE TEXTO PRINCIPAL */}
      <div
        style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
          maxWidth: '900px',
          pointerEvents: 'auto',
          backgroundColor: '#2b4c7e',
          border: '3px solid #182a4a',
          borderRadius: '8px',
          padding: '25px 30px',
          boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
          minHeight: '110px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          zIndex: 102,
        }}
      >
        {/* Etiqueta com o Nome (Flutuando no canto superior esquerdo da caixa) */}
        <div
          style={{
            position: 'absolute',
            top: '-18px',
            left: '30px',
            backgroundColor: '#d97724',
            color: '#fff',
            padding: '4px 18px',
            borderRadius: '4px',
            fontWeight: 'bold',
            fontSize: '14px',
            border: '2px solid #8d4811',
            letterSpacing: '0.5px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
          }}
        >
          {falaAtual.nome}
        </div>

        {/* Texto da fala */}
        <p
          style={{
            color: '#ffffff',
            fontSize: '16px',
            lineHeight: '1.5',
            margin: 0,
            fontFamily: 'sans-serif',
            textShadow: '1px 1px 2px rgba(0,0,0,0.6)',
          }}
        >
          {falaAtual.texto}
        </p>

        {/* Botão de Avançar (Setinha) */}
        <button
          ref={botaoRef}
          onClick={onAvancar}
          style={{
            position: 'absolute',
            right: '15px',
            bottom: '12px',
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
            transition: 'transform 0.1s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1.0)')}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="2"
          >
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
        </button>
      </div>
    </div>
  );
}