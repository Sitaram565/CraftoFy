#!/bin/bash
set -euo pipefail

pnpm install --frozen-lockfile

if [ -z "${DATABASE_URL_UNPOOLED:-}" ] && [ -n "${DATABASE_URL:-}" ] && [[ "${DATABASE_URL}" == *"-pooler."* ]]; then
  echo "Error: DATABASE_URL_UNPOOLED is required for versioned migrations when DATABASE_URL is a pooled Neon connection." >&2
  exit 1
fi

pnpm --filter @workspace/db migrate
