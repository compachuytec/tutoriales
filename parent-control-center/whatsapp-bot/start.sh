#!/usr/bin/env bash
# Arranca el bot de WhatsApp en segundo plano, solo en esta máquina.
cd "$(dirname "$0")" || exit 1
if [ -f server.pid ] && kill -0 "$(cat server.pid)" 2>/dev/null; then echo "already running (pid $(cat server.pid))"; exit 0; fi
# One local copy of the session before a version experiment. Not committed.
# The existing link stays valid; this fix does not ask for a new QR.
if [ -d auth ] && [ ! -e auth.backup ]; then
  cp -a auth auth.backup
  chmod 700 auth.backup 2>/dev/null || true
  echo "auth backed up to auth.backup (local only)"
fi
HOST=127.0.0.1 nohup node server.js >> server.log 2>&1 &
echo $! > server.pid
chmod 600 server.log server.pid 2>/dev/null || true
echo "started pid $(cat server.pid)"
