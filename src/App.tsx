import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [pos, setPos] = useState({ x: 100, y: 100 });
  const [direcao, setDirecao] = useState(0);
  const [frame, setFrame] = useState(0);
  const [aAndar, setAAndar] = useState(false);

  // Defina o tamanho da área do cenário
  const larguraCenario = 800;
  const alturaCenario = 500;
  const larguraFrame = 64;
  const alturaFrame = 64;

  useEffect(() => {
    const teclasPressionadas: { [key: string]: boolean } = {};

    const handleKeyDown = (e: KeyboardEvent) => {
      teclasPressionadas[e.key] = true;
      setAAndar(true);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      teclasPressionadas[e.key] = false;
      if (!teclasPressionadas['ArrowUp'] && !teclasPressionadas['ArrowDown'] && 
          !teclasPressionadas['ArrowLeft'] && !teclasPressionadas['ArrowRight']) {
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

        const velocidade = 6;

        if (teclasPressionadas['ArrowDown']) {
          novoY += velocidade;
          novaDir = 0; // Baixo
          movimentou = true;
        }
        if (teclasPressionadas['ArrowLeft']) {
          novoX -= velocidade;
          novaDir = 1; // Esquerda
          movimentou = true;
        }
        if (teclasPressionadas['ArrowRight']) {
          novoX += velocidade;
          novaDir = 2; // Direita
          movimentou = true;
        }
        if (teclasPressionadas['ArrowUp']) {
          novoY -= velocidade;
          novaDir = 3; // Cima
          movimentou = true;
        }

        // DELIMITAÇÕES (Colisão com as bordas do cenário)
        // Impede que ultrapasse a esquerda e a direita
        if (novoX < 0) novoX = 0;
        if (novoX > larguraCenario - larguraFrame) novoX = larguraCenario - larguraFrame;

        // Impede que ultrapasse o topo e o fundo
        if (novoY < 0) novoY = 0;
        if (novoY > alturaCenario - alturaFrame) novoY = alturaCenario - alturaFrame;

        if (movimentou) {
          setDirecao(novaDir);
          setFrame((prevFrame) => (prevFrame + 1) % 8);
        }

        return { x: novoX, y: novoY };
      });
    }, 50);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      clearInterval(intervalo);
    };
  }, [direcao]);

  return (
    <div className="pagina-container">
      <h1>Aventura do Cavaleiro</h1>
      <p>Use as setas do teclado para mover o personagem dentro do cenário.</p>

      {/* Cenário delimitado */}
      <div 
        className="cenario"
        style={{
          width: `${larguraCenario}px`,
          height: `${alturaCenario}px`,
        }}
      >
        <div 
          className="personagem"
          style={{
            left: `${pos.x}px`,
            top: `${pos.y}px`,
            width: `${larguraFrame}px`,
            height: `${alturaFrame}px`,
            backgroundImage: `url('/Knight.png')`,
            backgroundPosition: `-${aAndar ? frame * larguraFrame : 0}px -${direcao * alturaFrame}px`,
            backgroundSize: `${larguraFrame * 8}px ${alturaFrame * 4}px`,
          }}
        />
      </div>
    </div>
  );
}

export default App;