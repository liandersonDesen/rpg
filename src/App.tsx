import { useState } from "react";

import MapView from "./components/MapView";
import CombatView from "./components/CombatView";
import Inventory from "./components/Inventory";

import { LoginPage } from "./pages/LoginPage";
import "./App.css";

export default function App() {
  const token = localStorage.getItem("access_token");

  const [currentScreen, setCurrentScreen] = useState<
    "map" | "combat" | "inventory"
  >("map");

  const [isLogged, setIsLogged] = useState(
    !!token,
  );

  if (!isLogged) {
    return (
      <LoginPage
        onLoginSuccess={() => {
          setIsLogged(true);
        }}
      />
    );
  }

  return (
    <div className="game-container">
      <header className="game-header">
        <h2>Crônicas de Aethelgard</h2>

        <nav>
          <button
            onClick={() =>
              setCurrentScreen("map")
            }
          >
            Explorar Mapa
          </button>

          <button
            onClick={() =>
              setCurrentScreen(
                "inventory",
              )
            }
          >
            Inventário
          </button>

          <button
            onClick={() =>
              setCurrentScreen("combat")
            }
          >
            Simular Combate
          </button>

          <button
            onClick={() => {
              localStorage.removeItem(
                "access_token",
              );

              setIsLogged(false);
            }}
          >
            Sair
          </button>
        </nav>
      </header>

      <main className="game-main">
        {currentScreen === "map" && (
          <MapView />
        )}

        {currentScreen === "inventory" && (
          <Inventory />
        )}

        {currentScreen === "combat" && (
          <CombatView />
        )}
      </main>
    </div>
  );
}