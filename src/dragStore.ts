import type { DragPayload } from './components/Pile';

let currentDrag: DragPayload | null = null;

export function setCurrentDrag(drag: DragPayload | null): void {
  currentDrag = drag;
}

export function getCurrentDrag(): DragPayload | null {
  return currentDrag;
}
