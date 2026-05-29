# Solitaire

Klondike solitaire in the browser — phase 1: a fully playable game with a modern UI.

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

## How to play

- **Stock** — click to draw one card onto the waste pile. When the stock is empty, click again to recycle the waste (face down).
- **Tableau** — build descending sequences with alternating colors (red on black). Only Kings may fill empty columns.
- **Foundations** — build up by suit from Ace to King.
- **Drag** — move one card or a valid face-up stack between tableau piles, or onto foundations.
- **Double-click** — when allowed, moves the top card to a foundation.
- **New game** — reshuffles and redeals.

## Planned later phases

- Draw-1 / draw-3 modes and difficulty presets
- Undo, timer, score, and settings
- Win animations and optional hints

## Stack

React 19, TypeScript, Vite.
