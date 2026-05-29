import type { Card, PileId } from './types';

export function cardColor(card: Card): 'red' | 'black' {
  return card.suit === 'hearts' || card.suit === 'diamonds' ? 'red' : 'black';
}

export function rankLabel(rank: number): string {
  const labels: Record<number, string> = {
    1: 'A',
    11: 'J',
    12: 'Q',
    13: 'K',
  };
  return labels[rank] ?? String(rank);
}

export function suitSymbol(suit: Card['suit']): string {
  const symbols: Record<Card['suit'], string> = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠',
  };
  return symbols[suit];
}

export function canPlaceOnFoundation(card: Card, foundation: Card[]): boolean {
  if (!card.faceUp) return false;
  if (foundation.length === 0) return card.rank === 1;
  const top = foundation[foundation.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function canPlaceOnTableau(card: Card, tableau: Card[]): boolean {
  if (!card.faceUp) return false;
  if (tableau.length === 0) return card.rank === 13;
  const top = tableau[tableau.length - 1];
  if (!top.faceUp) return false;
  return (
    cardColor(card) !== cardColor(top) && card.rank === top.rank - 1
  );
}

export function canStackOnTableau(cards: Card[], tableau: Card[]): boolean {
  if (cards.length === 0) return false;
  if (!cards.every((c) => c.faceUp)) return false;
  for (let i = 1; i < cards.length; i++) {
    const prev = cards[i - 1];
    const curr = cards[i];
    if (
      cardColor(prev) === cardColor(curr) ||
      curr.rank !== prev.rank - 1
    ) {
      return false;
    }
  }
  return canPlaceOnTableau(cards[0], tableau);
}

export function parseFoundationIndex(pile: PileId): number | null {
  const match = pile.match(/^foundation-(\d)$/);
  return match ? Number(match[1]) : null;
}

export function parseTableauIndex(pile: PileId): number | null {
  const match = pile.match(/^tableau-(\d)$/);
  return match ? Number(match[1]) : null;
}

export function isWon(foundations: Card[][]): boolean {
  return foundations.every((pile) => pile.length === 13);
}
