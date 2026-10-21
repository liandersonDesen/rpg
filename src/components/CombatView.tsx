export default function CombatView() {
  return (
    <div className="combat-container">
      <div className="battlefield">
        <div className="enemy-side">
          <h3>Criatura da Bruma</h3>
          <div className="hp-bar"><div className="fill" style={{ width: '80%' }}></div></div>
        </div>
        <div className="player-side">
          <h3>Paladino (Nível 1)</h3>
          <div className="hp-bar"><div className="fill" style={{ width: '100%' }}></div></div>
        </div>
      </div>
      <div className="combat-menu">
        <button className="btn-action">Atacar</button>
        <button className="btn-action">Magias</button>
        <button className="btn-action">Itens</button>
        <button className="btn-action">Fugir</button>
      </div>
    </div>
  );
}
