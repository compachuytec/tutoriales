#!/usr/bin/env bash
# Arranca skylight-mcp (stdio, vía npx). El servidor lee dotenv en SU directorio
# de trabajo, así que este script entra aquí antes de lanzarlo.
# No imprime la contraseña. No la acepta como argumento.
CALLER_CWD="$(pwd)"
cd "$(dirname "$0")" || exit 1

for arg in "$@"; do
  case "$arg" in
    *SKYLIGHT_PASSWORD*|*PASSWORD*)
      echo "No pases la contraseña como argumento." >&2
      exit 1
      ;;
  esac
done

if [ ! -e .env ] && [ "$CALLER_CWD" != "$(pwd)" ] && [ -f "$CALLER_CWD/.env" ]; then
  ln -s "$CALLER_CWD/.env" .env
fi

if [ -z "${SKYLIGHT_PASSWORD:-}" ] && [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

if [ -f .env ] && [ ! -L .env ]; then
  chmod 600 .env 2>/dev/null || true
fi

if [ -z "${SKYLIGHT_PASSWORD:-}" ]; then
  echo "Falta SKYLIGHT_PASSWORD. Copia env.example a .env, rellénalo y deja chmod 600." >&2
  exit 1
fi

exec npx -y skylight-mcp
