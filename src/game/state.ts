import { dealNewGame } from './deck';
import {
  canPlaceOnFoundation,
  canStackOnTableau,
  isWon,
  parseFoundationIndex,
  parseTableauIndex,
} from './rules';
import type { Card, GameState, MoveCardsPayload, PileId } from './types';

export function createInitialState(): GameState {
  return dealNewGame();
}

function getPile(state: GameState, pile: PileId): Card[] {
  const foundationIndex = parseFoundationIndex(pile);
  if (foundationIndex !== null) return state.foundations[foundationIndex];

  const tableauIndex = parseTableauIndex(pile);
  if (tableauIndex !== null) return state.tableau[tableauIndex];

  if (pile === 'stock') return state.stock;
  if (pile === 'waste') return state.waste;
  return [];
}

function setPile(state: GameState, pile: PileId, cards: Card[]): GameState {
  const foundationIndex = parseFoundationIndex(pile);
  if (foundationIndex !== null) {
    const foundations = state.foundations.map((p, i) =>
      i === foundationIndex ? cards : p,
    );
    return { ...state, foundations };
  }

  const tableauIndex = parseTableauIndex(pile);
  if (tableauIndex !== null) {
    const tableau = state.tableau.map((p, i) =>
      i === tableauIndex ? cards : p,
    );
    return { ...state, tableau };
  }

  if (pile === 'stock') return { ...state, stock: cards };
  if (pile === 'waste') return { ...state, waste: cards };
  return state;
}

function flipTopTableauCard(pile: Card[]): Card[] {
  if (pile.length === 0) return pile;
  const top = pile[pile.length - 1];
  if (top.faceUp) return pile;
  return [...pile.slice(0, -1), { ...top, faceUp: true }];
}

export function drawFromStock(state: GameState): GameState {
  if (state.stock.length > 0) {
    const card = { ...state.stock[state.stock.length - 1], faceUp: true };
    return {
      ...state,
      stock: state.stock.slice(0, -1),
      waste: [...state.waste, card],
    };
  }

  if (state.waste.length === 0) return state;

  const recycled = [...state.waste].reverse().map((c) => ({
    ...c,
    faceUp: false,
  }));
  return { ...state, stock: recycled, waste: [] };
}

export function moveCards(
  state: GameState,
  payload: MoveCardsPayload,
): GameState | null {
  const { source, cardIndex, destination } = payload;
  if (source === destination) return null;

  const sourcePile = getPile(state, source);
  if (cardIndex < 0 || cardIndex >= sourcePile.length) return null;

  const moving = sourcePile.slice(cardIndex);
  if (moving.length === 0) return null;
  if (!moving.every((c) => c.faceUp)) return null;

  const destPile = getPile(state, destination);
  const destFoundation = parseFoundationIndex(destination);
  const destTableau = parseTableauIndex(destination);

  if (destFoundation !== null) {
    if (moving.length !== 1) return null;
    if (!canPlaceOnFoundation(moving[0], destPile)) return null;
  } else if (destTableau !== null) {
    if (!canStackOnTableau(moving, destPile)) return null;
  } else {
    return null;
  }

  const newSource = sourcePile.slice(0, cardIndex);
  const updatedSource =
    parseTableauIndex(source) !== null
      ? flipTopTableauCard(newSource)
      : newSource;

  let next = setPile(state, source, updatedSource);
  next = setPile(next, destination, [...destPile, ...moving]);
  return next;
}

export function tryAutoMoveToFoundation(
  state: GameState,
  source: PileId,
  cardIndex: number,
): GameState | null {
  const sourcePile = getPile(state, source);
  const card = sourcePile[cardIndex];
  if (!card?.faceUp) return null;
  if (cardIndex !== sourcePile.length - 1) return null;

  for (let i = 0; i < 4; i++) {
    const foundation = state.foundations[i];
    if (!canPlaceOnFoundation(card, foundation)) continue;
    return moveCards(state, {
      source,
      cardIndex,
      destination: `foundation-${i}` as PileId,
    });
  }
  return null;
}

export function getMovableCardIndex(
  pile: PileId,
  cards: Card[],
  index: number,
): number | null {
  if (cards.length === 0) return null;
  if (pile === 'waste') {
    return index === cards.length - 1 ? index : null;
  }
  const foundationIndex = parseFoundationIndex(pile);
  if (foundationIndex !== null) {
    return index === cards.length - 1 ? index : null;
  }
  const tableauIndex = parseTableauIndex(pile);
  if (tableauIndex !== null) {
    if (!cards[index]?.faceUp) return null;
    return index;
  }
  return null;
}

export function checkWin(state: GameState): boolean {
  return isWon(state.foundations);
}

export function canAcceptDrop(
  state: GameState,
  moving: Card[],
  destination: PileId,
): boolean {
  const destPile = getPile(state, destination);
  const destFoundation = parseFoundationIndex(destination);
  const destTableau = parseTableauIndex(destination);

  if (destFoundation !== null) {
    return moving.length === 1 && canPlaceOnFoundation(moving[0], destPile);
  }
  if (destTableau !== null) {
    return canStackOnTableau(moving, destPile);
  }
  return false;
}
