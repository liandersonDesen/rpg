import React, { useState, useEffect, useRef } from 'react';

interface Gatilho {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  tipo: 'luta' | 'historia' | 'proxima_fase' | 'fase_anterior';
  mensagem?: string;
}

const niveis: Record<number, {
  nome: string;
  imagemFundo: string;
  larguraCenario: number;
  alturaCenario: number;
  posicaoInicial: { x: number; y: number };
  caminhosPermitidos: Array<{ xMin: number; xMax: number; yMin: number; yMax: number }>;
  gatilhos: Gatilho[];
}> = {
  1: {
    nome: "Fase 1 - Floresta dos Sussurros",
    imagemFundo: "/mapas/fase1_floresta.png",
    larguraCenario: 1024,
    alturaCenario: 1024,
    posicaoInicial: { x: 100, y: 350 },
    caminhosPermitidos: [
      { xMin: 115, xMax: 129, yMin: 250, yMax: 781 },
      { xMin: 117, xMax: 974, yMin: 245, yMax: 260 },
      { xMin: 961, xMax: 974, yMin: 256, yMax: 500 },
    ],
    gatilhos: [
      { xMin: 500, xMax: 550, yMin: 120, yMax: 140, tipo: 'luta', mensagem: 'Um Lobo Selvagem apareceu!' },
      { xMin: 964, xMax: 1029, yMin: 431, yMax: 512 , tipo: 'proxima_fase' },
    ],
  },
  2: {
    nome: "Fase 2 - Reino do Inverno Sombrio",
    imagemFundo: "/mapas/fase2_inverno.png",
    larguraCenario: 1024,
    alturaCenario: 1024,
    posicaoInicial: { x: 100, y: 500 },
    caminhosPermitidos: [
      { xMin: 50, xMax: 950, yMin: 120, yMax: 140 },
    ],
    gatilhos: [
      { xMin: 50, xMax: 80, yMin: 120, yMax: 140, tipo: 'fase_anterior' },
      { xMin: 700, xMax: 750, yMin: 120, yMax: 140, tipo: 'historia', mensagem: 'Você encontrou uma antiga inscrição na neve...' },
      { xMin: 900, xMax: 950, yMin: 120, yMax: 140, tipo: 'proxima_fase' },
    ],
  },
  3: {
    nome: "Fase 3 - Terras Magmáticas",
    imagemFundo: "/mapas/fase3_magmaticas.png",
    larguraCenario: 1024,
    alturaCenario: 1024,
    posicaoInicial: { x: 80, y: 500 },
    caminhosPermitidos: [
      { xMin: 60, xMax: 950, yMin: 500, yMax: 520 },
    ],
    gatilhos: [
      { xMin: 50, xMax: 80, yMin: 500, yMax: 520, tipo: 'fase_anterior' },
      { xMin: 850, xMax: 900, yMin: 500, yMax: 520, tipo: 'luta', mensagem: 'O Dragão das Chamas bloqueia o fim da fase!' },
    ],
  },
};

function estaNoCaminho(
  x: number, 
  y: number, 
  largura: number, 
  altura: number, 
  caminhos: Array<{ xMin: number; xMax: number; yMin: number; yMax: number }>
): boolean {
  const peX = x + largura / 2;
  const peY = y + altura - 10;

  return caminhos.some(
    (c) => peX >= c.xMin && peX <= c.xMax && peY >= c.yMin && peY <= c.yMax
  );
}

export default function MapView() {
  const [nivelAtual, setNivelAtual] = useState<number>(1);
  const dadosNivel = niveis[nivelAtual];

  const [pos, setPos] = useState(dadosNivel.posicaoInicial);
  const [direcao, setDirecao] = useState(0);
  const [frame, setFrame] = useState(0);
  const [aAndar, setAAndar] = useState(false);
  
  const [mostrarDebug, setMostrarDebug] = useState(true);
  const [mostrarGrade, setMostrarGrade] = useState(false);

  const [primeiroClique, setPrimeiroClique] = useState<{ x: number; y: number } | null>(null);
  const [mouseAtual, setMouseAtual] = useState<{ x: number; y: number } | null>(null);

  const [escala, setEscala] = useState<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const telaCompletaRef = useRef<HTMLDivElement>(null);

  const larguraFrame = 32;
  const alturaFrame = 32;

  const alternarTelaCheia = () => {
    if (!document.fullscreenElement) {
      telaCompletaRef.current?.requestFullscreen().catch((err) => {
        alert(`Erro ao tentar entrar em tela cheia: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const atualizarEscala = () => {
      const larguraDisponivel = window.innerWidth * 0.95;
      const alturaDisponivel = (window.innerHeight - 70) * 0.95;

      const escalaX = larguraDisponivel / dadosNivel.larguraCenario;
      const escalaY = alturaDisponivel / dadosNivel.alturaCenario;

      setEscala(Math.min(escalaX, escalaY));
    };

    atualizarEscala();
    window.addEventListener('resize', atualizarEscala);
    return () => window.removeEventListener('resize', atualizarEscala);
  }, [nivelAtual, dadosNivel]);

  useEffect(() => {
    setPos(niveis[nivelAtual].posicaoInicial);
    setPrimeiroClique(null);
    setMouseAtual(null);
  }, [nivelAtual]);

  useEffect(() => {
    const teclasPressionadas: { [key: string]: boolean } = {};

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'd' || e.key === 'D') {
        setMostrarDebug(prev => !prev);
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        setMostrarGrade(prev => !prev);
        return;
      }
      // Pressionar ESC cancela a seleção do retângulo azul atual
      if (e.key === 'Escape') {
        setPrimeiroClique(null);
        setMouseAtual(null);
        return;
      }
      teclasPressionadas[e.key] = true;
      setAAndar(true);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      teclasPressionadas[e.key] = false;
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some(k => teclasPressionadas[k])) {
        setAAndar(false);
        setFrame(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const intervalo = setInterval(() => {
      setPos((prevPos) => {
        let novoX = prevPos.x;
        let novoY = prevPos.y;
        let novaDir = direcao;
        let movimentou = false;
        const velocidade = 4;

        if (teclasPressionadas['ArrowDown']) { novoY += velocidade; novaDir = 0; movimentou = true; }
        if (teclasPressionadas['ArrowLeft']) { novoX -= velocidade; novaDir = 1; movimentou = true; }
        if (teclasPressionadas['ArrowRight']) { novoX += velocidade; novaDir = 2; movimentou = true; }
        if (teclasPressionadas['ArrowUp']) { novoY -= velocidade; novaDir = 3; movimentou = true; }

        if (movimentou) {
          setDirecao(novaDir);
          
          let posTesteX = { x: novoX, y: prevPos.y };
          let posTesteY = { x: prevPos.x, y: novoY };

          const caminhosAtuais = niveis[nivelAtual].caminhosPermitidos;
          let xValido = estaNoCaminho(posTesteX.x, posTesteX.y, larguraFrame, alturaFrame, caminhosAtuais);
          let yValido = estaNoCaminho(posTesteY.x, posTesteY.y, larguraFrame, alturaFrame, caminhosAtuais);

          let finalX = xValido ? novoX : prevPos.x;
          let finalY = yValido ? novoY : prevPos.y;

          if (xValido || yValido) {
            const proximoX = finalX + larguraFrame / 2;
            const proximoY = finalY + alturaFrame - 10;

            const gatilhoAtivado = dadosNivel.gatilhos.find(
              (g) => proximoX >= g.xMin && proximoX <= g.xMax && proximoY >= g.yMin && proximoY <= g.yMax
            );

            if (gatilhoAtivado) {
              if (gatilhoAtivado.tipo === 'luta') {
                alert(`⚠️ ENCONTRO DE BATALHA!\n${gatilhoAtivado.mensagem || 'Inimigo à vista!'}`);
              } else if (gatilhoAtivado.tipo === 'historia') {
                alert(`📖 EVENTO DE HISTÓRIA:\n${gatilhoAtivado.mensagem || 'Algo importante aconteceu...'}`);
              } else if (gatilhoAtivado.tipo === 'proxima_fase') {
                if (niveis[nivelAtual + 1]) {
                  alert('🎉 Parabéns! Avançando para a próxima fase.');
                  setNivelAtual((prev) => prev + 1);
                } else {
                  alert('🏆 Você completou todas as fases do jogo!');
                }
                return prevPos;
              } else if (gatilhoAtivado.tipo === 'fase_anterior') {
                if (niveis[nivelAtual - 1]) {
                  alert('🔙 Retornando para a fase anterior.');
                  setNivelAtual((prev) => prev - 1);
                }
                return prevPos;
              }
            }

            setFrame((prev) => (prev + 1) % 8);
            return { x: finalX, y: finalY };
          }
        }

        return prevPos;
      });
    }, 50);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      clearInterval(intervalo);
    };
  }, [direcao, nivelAtual]);

  const obterCoordenadasReais = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / escala);
    const y = Math.round((e.clientY - rect.top) / escala);
    return { x, y };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!primeiroClique) return;
    setMouseAtual(obterCoordenadasReais(e));
  };

  const handleCenarioClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const { x, y } = obterCoordenadasReais(e);

    if (!primeiroClique) {
      setPrimeiroClique({ x, y });
      setMouseAtual({ x, y });
    } else {
      const xMin = Math.min(primeiroClique.x, x);
      const xMax = Math.max(primeiroClique.x, x);
      const yMin = Math.min(primeiroClique.y, y);
      const yMax = Math.max(primeiroClique.y, y);

      const codigoGerado = `{ xMin: ${xMin}, xMax: ${xMax}, yMin: ${yMin}, yMax: ${yMax} },`;
      console.log(`%c[COPIE ESTE CÓDIGO]:`, 'color: #0f0; font-weight: bold; font-size: 14px;');
      console.log(codigoGerado);

      alert(`Caminho gerado com sucesso!\nVerifique o F12 (Console) para copiar:\n\n${codigoGerado}`);
      setPrimeiroClique(null);
      setMouseAtual(null);
    }
  };

  const peX = pos.x + larguraFrame / 2;
  const peY = pos.y + alturaFrame - 10;

  return (
    <div 
      ref={telaCompletaRef}
      className="map-view" 
      style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center',
        width: '100vw', 
        height: '100vh', 
        overflow: 'hidden',
        backgroundColor: '#111',
        boxSizing: 'border-box'
      }}
    >
      
      {/* Barra superior com seletores e botão de cancelar marcação (quando ativo) */}
      <div style={{ marginBottom: '8px', display: 'flex', gap: '10px', alignItems: 'center', zIndex: 30, flexWrap: 'wrap', justifyContent: 'center' }}>
        <span style={{ color: '#fff', fontWeight: 'bold' }}>{dadosNivel.nome}</span>
        <button onClick={() => setNivelAtual(1)} disabled={nivelAtual === 1}>Fase 1</button>
        <button onClick={() => setNivelAtual(2)} disabled={nivelAtual === 2}>Fase 2</button>
        <button onClick={() => setNivelAtual(3)} disabled={nivelAtual === 3}>Fase 3</button>

        {primeiroClique && (
          <button 
            onClick={() => {
              setPrimeiroClique(null);
              setMouseAtual(null);
            }}
            style={{ backgroundColor: '#c53030', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ✖ Cancelar Marcação
          </button>
        )}
      </div>

      <div style={{
        width: `${dadosNivel.larguraCenario * escala}px`,
        height: `${dadosNivel.alturaCenario * escala}px`,
        position: 'relative'
      }}>
        <div 
          ref={containerRef}
          className="cenario" 
          onClick={handleCenarioClick}
          onMouseMove={handleMouseMove}
          style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            width: `${dadosNivel.larguraCenario}px`, 
            height: `${dadosNivel.alturaCenario}px`, 
            backgroundImage: `url(${dadosNivel.imagemFundo})`,
            backgroundSize: '100% 100%',
            backgroundColor: '#222',
            cursor: 'crosshair',
            transform: `scale(${escala})`,
            transformOrigin: 'top left'
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              alternarTelaCheia();
            }}
            title="Tela Cheia"
            style={{
              position: 'absolute',
              top: '15px',
              right: '15px',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              borderRadius: '6px',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 50,
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.8)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 3 21 3 21 9"></polyline>
              <polyline points="9 21 3 21 3 15"></polyline>
              <line x1="21" y1="3" x2="14" y2="10"></line>
              <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>
          </button>

          {mostrarDebug && dadosNivel.caminhosPermitidos.map((ret, index) => (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: `${ret.xMin}px`,
                top: `${ret.yMin}px`,
                width: `${ret.xMax - ret.xMin}px`,
                height: `${ret.yMax - ret.yMin}px`,
                backgroundColor: 'rgba(50, 255, 50, 0.3)',
                border: '2px solid lime',
                boxSizing: 'border-box',
                zIndex: 10,
                pointerEvents: 'none'
              }}
            />
          ))}

          {mostrarDebug && dadosNivel.gatilhos.map((gat, index) => {
            let corFundo = 'rgba(255, 165, 0, 0.4)';
            let corBorda = 'orange';

            if (gat.tipo === 'luta') {
              corFundo = 'rgba(255, 50, 50, 0.4)';
              corBorda = 'red';
            } else if (gat.tipo === 'historia') {
              corFundo = 'rgba(50, 150, 255, 0.4)';
              corBorda = '#0096ff';
            } else if (gat.tipo === 'proxima_fase' || gat.tipo === 'fase_anterior') {
              corFundo = 'rgba(255, 215, 0, 0.4)';
              corBorda = 'gold';
            }

            return (
              <div
                key={`gatilho-${index}`}
                style={{
                  position: 'absolute',
                  left: `${gat.xMin}px`,
                  top: `${gat.yMin}px`,
                  width: `${gat.xMax - gat.xMin}px`,
                  height: `${gat.yMax - gat.yMin}px`,
                  backgroundColor: corFundo,
                  border: `2px dashed ${corBorda}`,
                  boxSizing: 'border-box',
                  zIndex: 11,
                  pointerEvents: 'none'
                }}
              />
            );
          })}

          {primeiroClique && mouseAtual && (
            <div
              style={{
                position: 'absolute',
                left: `${Math.min(primeiroClique.x, mouseAtual.x)}px`,
                top: `${Math.min(primeiroClique.y, mouseAtual.y)}px`,
                width: `${Math.abs(mouseAtual.x - primeiroClique.x)}px`,
                height: `${Math.abs(mouseAtual.y - primeiroClique.y)}px`,
                backgroundColor: 'rgba(0, 150, 255, 0.35)',
                border: '2px dashed #0096ff',
                boxSizing: 'border-box',
                zIndex: 12,
                pointerEvents: 'none'
              }}
            />
          )}

          {mostrarDebug && (
            <div style={{
              position: 'absolute',
              left: `${peX - 3}px`,
              top: `${peY - 3}px`,
              width: '6px',
              height: '6px',
              backgroundColor: 'red',
              borderRadius: '50%',
              zIndex: 100,
              pointerEvents: 'none'
            }} />
          )}

          {mostrarGrade && (
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 15 }}>
              {Array.from({ length: dadosNivel.larguraCenario / 100 + 1 }).map((_, i) => (
                <div 
                  key={`v-${i}`} 
                  style={{ 
                    position: 'absolute', 
                    left: `${i * 100}px`, 
                    top: 0, 
                    bottom: 0, 
                    borderLeft: '2px solid rgba(255, 255, 0, 0.7)' 
                  }}
                >
                  <span style={{ 
                    color: '#fff', 
                    backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                    fontSize: '11px', 
                    padding: '1px 4px', 
                    borderRadius: '3px',
                    fontWeight: 'bold',
                    display: 'inline-block',
                    marginTop: '2px'
                  }}>
                    {i * 100}
                  </span>
                </div>
              ))}
              {Array.from({ length: dadosNivel.alturaCenario / 100 + 1 }).map((_, i) => (
                <div 
                  key={`h-${i}`} 
                  style={{ 
                    position: 'absolute', 
                    top: `${i * 100}px`, 
                    left: 0, 
                    right: 0, 
                    borderTop: '2px solid rgba(255, 255, 0, 0.7)' 
                  }}
                >
                  <span style={{ 
                    color: '#fff', 
                    backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                    fontSize: '11px', 
                    padding: '1px 4px', 
                    borderRadius: '3px',
                    fontWeight: 'bold',
                    display: 'inline-block',
                    marginLeft: '2px'
                  }}>
                    {i * 100}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div 
            className="personagem"
            style={{
              position: 'absolute',
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              width: `${larguraFrame}px`,
              height: `${alturaFrame}px`,
              backgroundImage: `url('/Knight.png')`,
              backgroundPosition: `-${aAndar ? frame * larguraFrame : 0}px -${direcao * alturaFrame}px`,
              backgroundSize: `${larguraFrame * 8}px ${alturaFrame * 4}px`,
              zIndex: 20,
              pointerEvents: 'none'
            }}
          />
        </div>
      </div>
      
      <p style={{color: '#aaa', fontSize: '12px', textAlign: 'center', margin: '5px 0', zIndex: 30}}>
        <b>'D'</b>: Debug | <b>'G'</b>: Grade X,Y | <b>ESC</b> ou botão <b>Cancelar</b> para limpar a seleção atual.
      </p>
    </div>
  );
}