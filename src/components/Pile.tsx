import { getCurrentDrag, setCurrentDrag } from '../dragStore';
import { canAcceptDrop } from '../game/state';
import type { Card as CardModel, GameState, PileId } from '../game/types';
import { Card } from './Card';
import './Pile.css';

export interface DragPayload {
  source: PileId;
  cardIndex: number;
}

interface PileProps {
  pileId: PileId;
  cards: CardModel[];
  state: GameState;
  variant: 'stock' | 'waste' | 'foundation' | 'tableau';
  onDraw?: () => void;
  onDrop: (payload: DragPayload, destination: PileId) => void;
  onAutoFoundation: (source: PileId, cardIndex: number) => void;
  emptyLabel?: string;
}

export function Pile({
  pileId,
  cards,
  state,
  variant,
  onDraw,
  onDrop,
  onAutoFoundation,
  emptyLabel,
}: PileProps) {
  const isStock = variant === 'stock';
  const isTableau = variant === 'tableau';
  const offsetStyle = isTableau
    ? (index: number) =>
        ({ top: `calc(${index} * var(--tableau-offset))` } as const)
    : () => ({ top: 0 } as const);

  const handleDragStart = (cardIndex: number) => (e: React.DragEvent) => {
    const card = cards[cardIndex];
    if (!card?.faceUp && pileId !== 'stock') {
      e.preventDefault();
      return;
    }
    if (pileId === 'waste' && cardIndex !== cards.length - 1) {
      e.preventDefault();
      return;
    }
    if (pileId.startsWith('foundation') && cardIndex !== cards.length - 1) {
      e.preventDefault();
      return;
    }
    if (isTableau && !card.faceUp) {
      e.preventDefault();
      return;
    }

    const payload: DragPayload = { source: pileId, cardIndex };
    setCurrentDrag(payload);
    e.dataTransfer.setData('application/json', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setCurrentDrag(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    const drag = getCurrentDrag();
    if (!drag) {
      e.dataTransfer.dropEffect = 'move';
      return;
    }
    const sourceCards = getCardsFromState(state, drag.source);
    const moving = sourceCards.slice(drag.cardIndex);
    if (canAcceptDrop(state, moving, pileId)) {
      e.dataTransfer.dropEffect = 'move';
    } else {
      e.dataTransfer.dropEffect = 'none';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const drag = getCurrentDrag();
    setCurrentDrag(null);
    if (!drag) return;
    onDrop(drag, pileId);
  };

  const handleClick = () => {
    if (isStock && onDraw) onDraw();
  };

  return (
    <div
      className={`pile pile--${variant}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      onClick={isStock ? handleClick : undefined}
      role={isStock ? 'button' : 'group'}
      aria-label={pileId}
    >
      {cards.length === 0 ? (
        <div className="pile__slot">
          {emptyLabel && <span className="pile__hint">{emptyLabel}</span>}
        </div>
      ) : (
        cards.map((card, index) => {
          const draggable =
            card.faceUp &&
            (isTableau ||
              (pileId === 'waste' && index === cards.length - 1) ||
              (pileId.startsWith('foundation') && index === cards.length - 1));

          return (
            <div
              key={card.id}
              className="pile__card-wrap"
              style={offsetStyle(index)}
            >
              <Card
                card={card}
                draggable={draggable}
                onDragStart={handleDragStart(index)}
                onDoubleClick={() => onAutoFoundation(pileId, index)}
              />
            </div>
          );
        })
      )}
      {isStock && cards.length > 0 && (
        <div className="pile__stock-count" aria-hidden>
          {cards.length}
        </div>
      )}
    </div>
  );
}

function getCardsFromState(state: GameState, pile: PileId): CardModel[] {
  const f = pile.match(/^foundation-(\d)$/);
  if (f) return state.foundations[Number(f[1])];
  const t = pile.match(/^tableau-(\d)$/);
  if (t) return state.tableau[Number(t[1])];
  if (pile === 'stock') return state.stock;
  if (pile === 'waste') return state.waste;
  return [];
}
