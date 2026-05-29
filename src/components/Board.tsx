import type { GameState, PileId } from '../game/types';
import { Pile, type DragPayload } from './Pile';
import './Board.css';

interface BoardProps {
  state: GameState;
  won: boolean;
  onNewGame: () => void;
  onDraw: () => void;
  onMove: (drag: DragPayload, destination: PileId) => void;
  onAutoFoundation: (source: PileId, cardIndex: number) => void;
}

export function Board({
  state,
  won,
  onNewGame,
  onDraw,
  onMove,
  onAutoFoundation,
}: BoardProps) {
  const handleDrop = (drag: DragPayload, destination: PileId) => {
    onMove(drag, destination);
  };

  return (
    <div className="board">
      <header className="board__header">
        <h1 className="board__title">Solitaire</h1>
        <button type="button" className="board__btn" onClick={onNewGame}>
          New game
        </button>
      </header>

      {won && (
        <div className="board__win" role="status">
          You win! All cards are on the foundations.
        </div>
      )}

      <section className="board__top">
        <div className="board__stock-waste">
          <Pile
            pileId="stock"
            cards={state.stock}
            state={state}
            variant="stock"
            onDraw={onDraw}
            onDrop={handleDrop}
            onAutoFoundation={onAutoFoundation}
          />
          <Pile
            pileId="waste"
            cards={state.waste}
            state={state}
            variant="waste"
            onDrop={handleDrop}
            onAutoFoundation={onAutoFoundation}
          />
        </div>
        <div className="board__foundations">
          {state.foundations.map((pile, i) => (
            <Pile
              key={i}
              pileId={`foundation-${i}` as PileId}
              cards={pile}
              state={state}
              variant="foundation"
              onDrop={handleDrop}
              onAutoFoundation={onAutoFoundation}
              emptyLabel="A"
            />
          ))}
        </div>
      </section>

      <section className="board__tableau">
        {state.tableau.map((pile, i) => (
          <Pile
            key={i}
            pileId={`tableau-${i}` as PileId}
            cards={pile}
            state={state}
            variant="tableau"
            onDrop={handleDrop}
            onAutoFoundation={onAutoFoundation}
          />
        ))}
      </section>

      <p className="board__help">
        Click the stock to draw. Drag cards between piles. Double-click a card to
        send it to a foundation when possible.
      </p>
    </div>
  );
}
