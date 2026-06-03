# Solitaire

Klondike solitaire in the browser — phase 1: a fully playable game with a modern UI.

## Run locally (development)

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

## Run locally (production container)

```bash
docker compose up --build
```

Open http://localhost:8080. Health check: http://localhost:8080/health

## CI/CD layout

This repo is structured for a typical Harness (or other) pipeline:

| Stage | What runs | Output |
|-------|-----------|--------|
| **Source scan** | `npm run test:ci` or `npm run ci:validate` | Pass/fail on typecheck, lint, and dependency audit |
| **Build** | `docker build -t <registry>/solitaire:<tag> .` | OCI image with nginx + static `dist/` |
| **Artifact publish** | Push image to your registry (ECR, GCR, Docker Hub, Harness artifact registry, etc.) | Versioned deployable artifact |
| **CD deploy** | Apply `deploy/kubernetes/` manifests with the published image tag | Running service on port 80 → container 8080 |

### CI validation scripts

```bash
npm run typecheck    # TypeScript
npm run lint:ci      # ESLint (zero warnings)
npm run audit:ci     # npm audit (high severity and above)
npm run test:ci      # All of the above
npm run ci:validate  # test:ci + production build
```

Harness STO/SAST steps can scan the cloned source before or alongside these scripts. Container image scanning runs on the built Docker image.

### Docker image

- Multi-stage build: Node 22 builds assets, nginx (non-root) serves them on **port 8080**
- `GET /health` returns `200 ok` for liveness/readiness probes
- SPA routing handled by nginx (`try_files` → `index.html`)

### Kubernetes manifests

Manifests live in `deploy/kubernetes/`:

- `deployment.yaml` — replace `image: solitaire:latest` with your registry path and tag from the CI build
- `service.yaml` — ClusterIP on port 80

In Harness CD, point a Kubernetes deploy step at these manifests and substitute the artifact image expression for the container image field.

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

React 19, TypeScript, Vite, nginx (production).
