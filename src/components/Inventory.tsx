export default function Inventory() {
  return (
    <div className="combat-container" style={{ justifyContent: 'flex-start', gap: '20px' }}>
      <h3>Inventário do Herói</h3>
      <p>Gerencie suas armas, armaduras e poções mágicas aqui.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
        <div style={{ background: '#222', border: '1px solid #444', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Poção HP</div>
        <div style={{ background: '#222', border: '1px solid #444', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Espada</div>
        <div style={{ background: '#222', border: '1px solid #444', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Escudo</div>
        <div style={{ background: '#222', border: '1px solid #444', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Grimório</div>
      </div>
    </div>
  );
}
