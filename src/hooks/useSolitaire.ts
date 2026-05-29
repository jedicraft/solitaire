import { useCallback, useState } from 'react';
import type { GameState, MoveCardsPayload, PileId } from '../game/types';
import {
  checkWin,
  createInitialState,
  drawFromStock,
  moveCards,
  tryAutoMoveToFoundation,
} from '../game/state';

export function useSolitaire() {
  const [state, setState] = useState<GameState>(createInitialState);
  const won = checkWin(state);

  const newGame = useCallback(() => {
    setState(createInitialState());
  }, []);

  const draw = useCallback(() => {
    setState((s) => drawFromStock(s));
  }, []);

  const applyMove = useCallback((payload: MoveCardsPayload) => {
    setState((s) => {
      const next = moveCards(s, payload);
      return next ?? s;
    });
  }, []);

  const autoToFoundation = useCallback((source: PileId, cardIndex: number) => {
    setState((s) => {
      const next = tryAutoMoveToFoundation(s, source, cardIndex);
      return next ?? s;
    });
  }, []);

  return {
    state,
    won,
    newGame,
    draw,
    applyMove,
    autoToFoundation,
  };
}
