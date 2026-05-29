import { Board } from './components/Board';
import { useSolitaire } from './hooks/useSolitaire';
import type { PileId } from './game/types';
import type { DragPayload } from './components/Pile';
import './App.css';

function App() {
  const { state, won, newGame, draw, applyMove, autoToFoundation } =
    useSolitaire();

  const handleMove = (drag: DragPayload, destination: PileId) => {
    applyMove({
      source: drag.source,
      cardIndex: drag.cardIndex,
      destination,
    });
  };

  return (
    <main className="app">
      <Board
        state={state}
        won={won}
        onNewGame={newGame}
        onDraw={draw}
        onMove={handleMove}
        onAutoFoundation={autoToFoundation}
      />
    </main>
  );
}

export default App;
