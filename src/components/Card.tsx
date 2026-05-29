import { rankLabel, suitSymbol, cardColor } from '../game/rules';
import type { Card as CardType } from '../game/types';
import './Card.css';

interface CardProps {
  card: CardType;
  selected?: boolean;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDoubleClick?: () => void;
}

export function Card({
  card,
  selected,
  draggable,
  onDragStart,
  onDoubleClick,
}: CardProps) {
  if (!card.faceUp) {
    return <div className="card card--back" aria-hidden />;
  }

  const color = cardColor(card);
  const symbol = suitSymbol(card.suit);

  return (
    <div
      className={`card card--face card--${color}${selected ? ' card--selected' : ''}`}
      draggable={draggable}
      onDragStart={onDragStart}
      onDoubleClick={onDoubleClick}
      role="img"
      aria-label={`${rankLabel(card.rank)} of ${card.suit}`}
    >
      <span className="card__corner card__corner--tl">
        {rankLabel(card.rank)}
        <span className="card__suit">{symbol}</span>
      </span>
      <span className="card__center">{symbol}</span>
      <span className="card__corner card__corner--br">
        {rankLabel(card.rank)}
        <span className="card__suit">{symbol}</span>
      </span>
    </div>
  );
}
