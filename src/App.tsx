import { useState } from 'react';
import MapView from './components/MapView';
import CombatView from './components/CombatView';
import Inventory from './components/Inventory';
import './App.css';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'map' | 'combat' | 'inventory'>('map');

  return (
    <div className="game-container">
      <header className="game-header">
        <h2>Crônicas de Aethelgard</h2>
        <nav>
          <button onClick={() => setCurrentScreen('map')}>Explorar Mapa</button>
          <button onClick={() => setCurrentScreen('inventory')}>Inventário</button>
          <button onClick={() => setCurrentScreen('combat')}>Simular Combate</button>
        </nav>
      </header>
      <main className="game-main">
        {currentScreen === 'map' && <MapView />}
        {currentScreen === 'inventory' && <Inventory />}
        {currentScreen === 'combat' && <CombatView />}
      </main>
    </div>
  );
}
