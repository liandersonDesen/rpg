import React, { useState, useEffect, useRef } from 'react';
import { buscarDialogoDaApi, type Fala } from '../services/dialogosService';
import CaixaDiario from './CaixaDiario';
import TelaBatalha from './TelaBatalha';
import MenuLateral from './MenuLateral';

interface Gatilho {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  tipo: 'luta' | 'historia' | 'proxima_fase' | 'fase_anterior';
  mensagem?: string;
  idDialogo?: string;
  inimigo?: string;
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
    posicaoInicial: { x: 50, y: 380 },
    caminhosPermitidos: [
      // Caminho do inicio
      { xMin: 45, xMax: 320, yMin: 394, yMax: 404 },
      // caminho vertical do inicio
      { xMin: 115, xMax: 125, yMin: 250, yMax: 775 },
      // caminho vertical que começa no fim do caminho do inicio
      { xMin: 312, xMax: 320, yMin: 402, yMax: 557 },
      // caminho de cima horizontal
      { xMin: 115, xMax: 970, yMin: 240, yMax: 250 },
      // caminho do meio horizontal
      { xMin: 118, xMax: 839, yMin: 545, yMax: 557 },
      // caminho do meio vertical
      { xMin: 588, xMax: 596, yMin: 246, yMax: 775 },
      // caminho do fim horizontal 
      { xMin: 121, xMax: 950, yMin: 766, yMax: 779 },
      // caminho do fim vertical de cima
      { xMin: 964, xMax: 977, yMin: 246, yMax: 495 },

      { xMin: 978, xMax: 995, yMin: 493, yMax: 636 },
      { xMin: 834, xMax: 1002, yMin: 634, yMax: 644 },
      { xMin: 827, xMax: 844, yMin: 547, yMax: 651 },

    ],
    gatilhos: [
      {  xMin: 286, xMax: 371, yMin: 236, yMax: 248, tipo: 'luta', inimigo: 'lobo' },
      { xMin: 292, xMax: 295, yMin: 398, yMax: 399, tipo: 'historia', idDialogo: 'conversa_elfa' },
     { 
        xMin: 700, xMax: 750, 
        yMin: 540, yMax: 560, 
        tipo: 'historia', 
        idDialogo: 'conversa_anao' // 👈 ID único do Anão
      },
      { xMin: 969, xMax: 1020, yMin: 434, yMax: 506, tipo: 'proxima_fase' },
    ],
  },
  2: {
    nome: "Fase 2 - Reino do Inverno Sombrio",
    imagemFundo: "/mapas/fase2_inverno.png",
    larguraCenario: 1024,
    alturaCenario: 1024,
    posicaoInicial: { x: 160, y: 500 },
    caminhosPermitidos: [
      { xMin: 164, xMax: 210, yMin: 514, yMax: 532 },
    ],
    gatilhos: [
      { xMin: 52, xMax: 174, yMin: 511, yMax: 546 , tipo: 'fase_anterior' },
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

export default function MapView({ onLogout }: { onLogout?: () => void }) {
  const [nivelAtual, setNivelAtual] = useState<number>(1);
  const dadosNivel = niveis[nivelAtual];

  const [historicoPosicoes, setHistoricoPosicoes] = useState<Record<number, { x: number; y: number }>>({});
  
  // Guarda os índices dos gatilhos concluídos por fase (ex: { 1: [0, 2] })
  const [gatilhosConcluidosPorFase, setGatilhosConcluidosPorFase] = useState<Record<number, number[]>>({});
  
  const [sequenciaFalas, setSequenciaFalas] = useState<Fala[]>([]);
  const [indiceFala, setIndiceFala] = useState(0);
  const [carregandoDialogo, setCarregandoDialogo] = useState(false);

  // Controla se a tela de batalha está visível
  const [emBatalha, setEmBatalha] = useState<boolean>(false);
  // Guarda qual inimigo vai enfrentar (ex: 'lobo')
  const [inimigoAtual, setInimigoAtual] = useState<string>('lobo');
  // Guarda o índice do gatilho de luta atual para podermos removê-lo após a vitória
  const [indiceGatilhoAtual, setIndiceGatilhoAtual] = useState<number | null>(null);

  const [ultimoGatilhoAtivado, setUltimoGatilhoAtivado] = useState<Gatilho | null>(null);

  const [pos, setPos] = useState(dadosNivel.posicaoInicial);
  const [direcao, setDirecao] = useState(0);
  const [frame, setFrame] = useState(0);
  const [aAndar, setAAndar] = useState(false);
  
  const [mostrarDebug, setMostrarDebug] = useState(false);
  const [mostrarGrade, setMostrarGrade] = useState(false);

  const [primeiroClique, setPrimeiroClique] = useState<{ x: number; y: number } | null>(null);
  const [mouseAtual, setMouseAtual] = useState<{ x: number; y: number } | null>(null);

  const [tamanhoJanela, setTamanhoJanela] = useState({ largura: window.innerWidth, altura: window.innerHeight });
  const containerRef = useRef<HTMLDivElement>(null);
  const telaCompletaRef = useRef<HTMLDivElement>(null);

  const larguraFrame = 32;
  const alturaFrame = 32;
  
  const fatorZoom = 3.5;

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
    const atualizarTamanho = () => {
      setTamanhoJanela({ largura: window.innerWidth, altura: window.innerHeight });
    };

    window.addEventListener('resize', atualizarTamanho);
    return () => window.removeEventListener('resize', atualizarTamanho);
  }, []);

  useEffect(() => {
    if (historicoPosicoes[nivelAtual]) {
      setPos(historicoPosicoes[nivelAtual]);
    } else {
      setPos(niveis[nivelAtual].posicaoInicial);
    }
    setPrimeiroClique(null);
    setMouseAtual(null);
  }, [nivelAtual]);

  useEffect(() => {
    const teclasPressionadas: { [key: string]: boolean } = {};

    const handleKeyDown = (e: KeyboardEvent) => {
      if (sequenciaFalas.length > 0) return;
      if (e.key === 'd' || e.key === 'D') {
        setMostrarDebug(prev => !prev);
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        setMostrarGrade(prev => !prev);
        return;
      }
      if (e.key === 'Escape') {
        setPrimeiroClique(null);
        setMouseAtual(null);
        return;
      }
      teclasPressionadas[e.key] = true;
      setAAndar(true);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (sequenciaFalas.length > 0) return;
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

            const concluidosNaFase = gatilhosConcluidosPorFase[nivelAtual] || [];

            // Encontra o gatilho, ignorando os que já foram concluídos
            const indiceGatilhoAtivado = dadosNivel.gatilhos.findIndex(
              (g, idx) => !concluidosNaFase.includes(idx) && proximoX >= g.xMin && proximoX <= g.xMax && proximoY >= g.yMin && proximoY <= g.yMax
            );

            const gatilhoAtivado = indiceGatilhoAtivado !== -1 ? dadosNivel.gatilhos[indiceGatilhoAtivado] : undefined;

            if (gatilhoAtivado) {
              if (ultimoGatilhoAtivado === gatilhoAtivado) {
                setFrame((prev) => (prev + 1) % 8);
                return { x: finalX, y: finalY };
              }
              if (gatilhoAtivado.tipo === 'luta') {
                setUltimoGatilhoAtivado(gatilhoAtivado);
                setInimigoAtual(gatilhoAtivado.inimigo || 'lobo');
                setIndiceGatilhoAtual(indiceGatilhoAtivado);
                setEmBatalha(true);
                
                return prevPos;
              } else if (gatilhoAtivado.tipo === 'historia') {
                if (gatilhoAtivado.idDialogo) {
                  if (carregandoDialogo) return prevPos;

                  setCarregandoDialogo(true);
                  setUltimoGatilhoAtivado(gatilhoAtivado);

                  buscarDialogoDaApi(nivelAtual, gatilhoAtivado.idDialogo).then((falas) => {
                    setSequenciaFalas(falas);
                    setIndiceFala(0);
                    setCarregandoDialogo(false);
                  });

                  return prevPos;
                }
              } else if (gatilhoAtivado.tipo === 'proxima_fase') {
                if (niveis[nivelAtual + 1]) {
                  alert('🎉 Parabéns! Avançando para a próxima fase.');
                  setHistoricoPosicoes(prev => ({ ...prev, [nivelAtual]: { x: finalX, y: finalY } }));
                  setNivelAtual((prev) => prev + 1);
                } else {
                  alert('🏆 Você completou todas as fases do jogo!');
                }
                return prevPos;
              } else if (gatilhoAtivado.tipo === 'fase_anterior') {
                if (niveis[nivelAtual - 1]) {
                  alert('🔙 Retornando para a fase anterior.');
                  setHistoricoPosicoes(prev => ({ ...prev, [nivelAtual]: { x: finalX, y: finalY } }));
                  setNivelAtual((prev) => prev - 1);
                }
                return prevPos;
              }
            } else {
              setUltimoGatilhoAtivado(null);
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
  }, [direcao, nivelAtual, sequenciaFalas, gatilhosConcluidosPorFase])

  const escalaDebug = Math.min(
    (tamanhoJanela.largura * 0.95) / dadosNivel.larguraCenario,
    (tamanhoJanela.altura * 0.85) / dadosNivel.alturaCenario
  );

  const obterCoordenadasReais = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    
    if (mostrarDebug) {
      const x = Math.round((e.clientX - rect.left) / escalaDebug);
      const y = Math.round((e.clientY - rect.top) / escalaDebug);
      return { x, y };
    } else {
      const centroTelaX = tamanhoJanela.largura / 2;
      const centroTelaY = tamanhoJanela.altura / 2;
      const x = Math.round((e.clientX - centroTelaX) / fatorZoom + (pos.x + larguraFrame / 2));
      const y = Math.round((e.clientY - centroTelaY) / fatorZoom + (pos.y + alturaFrame / 2));
      return { x, y };
    }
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

  let estiloCenario: React.CSSProperties = {};

  if (mostrarDebug) {
    estiloCenario = {
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: `${dadosNivel.larguraCenario}px`,
      height: `${dadosNivel.alturaCenario}px`,
      backgroundImage: `url(${dadosNivel.imagemFundo})`,
      backgroundSize: '100% 100%',
      backgroundColor: '#222',
      cursor: 'crosshair',
      transform: `translate(-50%, -50%) scale(${escalaDebug})`,
      transformOrigin: 'center center',
      transition: 'transform 0.05s linear, filter 0.3s ease',

      filter: sequenciaFalas.length > 0 ? 'blur(6px) brightness(0.6)' : 'none',
    };
  } else {
    const centroX = tamanhoJanela.largura / 2;
    const centroY = tamanhoJanela.altura / 2;

    let transX = centroX - (pos.x + larguraFrame / 2) * fatorZoom;
    let transY = centroY - (pos.y + alturaFrame / 2) * fatorZoom;

    const minTransX = tamanhoJanela.largura - dadosNivel.larguraCenario * fatorZoom;
    const minTransY = tamanhoJanela.altura - dadosNivel.alturaCenario * fatorZoom;

    transX = Math.min(0, Math.max(minTransX, transX));
    transY = Math.min(0, Math.max(minTransY, transY));

    estiloCenario = {
      position: 'absolute',
      top: 0,
      left: 0,
      width: `${dadosNivel.larguraCenario}px`,
      height: `${dadosNivel.alturaCenario}px`,
      backgroundImage: `url(${dadosNivel.imagemFundo})`,
      backgroundSize: '100% 100%',
      backgroundColor: '#222',
      cursor: 'crosshair',
      transform: `translate(${transX}px, ${transY}px) scale(${fatorZoom})`,
      transformOrigin: 'top left',
      transition: 'transform 0.05s linear'
    };
  }

  return (
    <div 
      ref={telaCompletaRef}
      className="map-view" 
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw', 
        height: '100vh', 
        overflow: 'hidden',
        backgroundColor: '#000',
        margin: 0,
        padding: 0,
        boxSizing: 'border-box'
      }}
    >
      {/* 🍔 MENU LATERAL HAMBÚRGUER */}
      <MenuLateral onLogout={() => {
        if (onLogout) {
          onLogout();
        } else {
          window.location.reload();
        }
      }} />

      {/* Botão de Tela Cheia */}
      <button
        onClick={alternarTelaCheia}
        title="Tela Cheia"
        style={{
          position: 'absolute',
          top: '15px',
          right: '15px',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          borderRadius: '6px',
          width: '38px',
          height: '38px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 100,
          transition: 'background 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.9)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.6)'}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 3 21 3 21 9"></polyline>
          <polyline points="9 21 3 21 3 15"></polyline>
          <line x1="21" y1="3" x2="14" y2="10"></line>
          <line x1="3" y1="21" x2="10" y2="14"></line>
        </svg>
      </button>

      <div style={{ 
        position: 'absolute', 
        top: '15px', 
        left: '50%', 
        transform: 'translateX(-50%)', 
        display: 'flex', 
        gap: '8px', 
        alignItems: 'center', 
        zIndex: 90, 
        backgroundColor: 'rgba(0,0,0,0.6)', 
        padding: '6px 12px', 
        borderRadius: '8px',
        backdropFilter: 'blur(4px)'
      }}>
        <span style={{ color: '#fff', fontSize: '13px', fontWeight: 'bold' }}>{dadosNivel.nome}</span>
      
        {primeiroClique && (
          <button 
            onClick={() => {
              setPrimeiroClique(null);
              setMouseAtual(null);
            }}
            style={{ backgroundColor: '#c53030', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
          >
            ✖ Cancelar
          </button>
        )}
      </div>
        {sequenciaFalas.length > 0 && (
          <CaixaDiario
            falas={sequenciaFalas}
            indiceAtual={indiceFala}
            onAvancar={() => {
              if (indiceFala + 1 < sequenciaFalas.length) {
                setIndiceFala((prev) => prev + 1);
              } else {
                setSequenciaFalas([]); 
              }
            }}
          />
        )}
      <div style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, overflow: 'hidden' }}>
        <div 
          ref={containerRef}
          className="cenario" 
          onClick={handleCenarioClick}
          onMouseMove={handleMouseMove}
          style={estiloCenario}
        >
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
            const concluidosNaFase = gatilhosConcluidosPorFase[nivelAtual] || [];
            // Se já foi concluído, não renderiza no modo debug para sumir da tela
            if (concluidosNaFase.includes(index)) return null;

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
              backgroundImage: `url('avatar/mapa/Knight.png')`,
              backgroundPosition: `-${aAndar ? frame * larguraFrame : 0}px -${direcao * alturaFrame}px`,
              backgroundSize: `${larguraFrame * 8}px ${alturaFrame * 4}px`,
              zIndex: 20,
              pointerEvents: 'none'
            }}
          />
        </div>
      </div>

      {/* ⚔️ TELA DE BATALHA */}
      {emBatalha && (
        <TelaBatalha
          personagemId="uuid-do-personagem-logado"
          codigoInimigo={inimigoAtual}
          onFimBatalha={(vitoria) => {
            setEmBatalha(false);
            if (vitoria) {
              // Se venceu, adiciona o índice do gatilho atual à lista de concluídos desta fase
              if (indiceGatilhoAtual !== null) {
                setGatilhosConcluidosPorFase((prev) => {
                  const concluidosAtuais = prev[nivelAtual] || [];
                  return {
                    ...prev,
                    [nivelAtual]: [...concluidosAtuais, indiceGatilhoAtual]
                  };
                });
              }
              console.log('Jogador venceu e o gatilho foi removido!');
            } else {
              console.log('O jogador fugiu ou foi derrotado.');
            }
            setIndiceGatilhoAtual(null);
          }}
        />
      )}
    </div>
  );
}