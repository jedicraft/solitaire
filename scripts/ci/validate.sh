#!/usr/bin/env bash
set -euo pipefail

# CI validation entry point — run security and quality gates on source before build.
# Intended for Harness CI (or any pipeline) prior to Docker image creation.

echo "==> Typecheck"
npm run typecheck

echo "==> Lint"
npm run lint:ci

echo "==> Dependency audit"
npm run audit:ci

echo "==> Production build"
npm run build:prod

echo "All validation steps passed."
