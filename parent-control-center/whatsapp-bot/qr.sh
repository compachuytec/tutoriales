#!/usr/bin/env bash
# Regenera qr.png desde el QR de la página local. qr.png no se sube a git.
cd "$(dirname "$0")" || exit 1
curl -s http://127.0.0.1:3000/ | grep -o 'data:image/png;base64,[A-Za-z0-9+/=]*' | head -1 | sed 's/^data:image\/png;base64,//' | base64 -d > qr.png.tmp
if [ -s qr.png.tmp ]; then mv qr.png.tmp qr.png; chmod 600 qr.png; echo "qr.png updated $(date '+%H:%M:%S %Z')"; else rm -f qr.png.tmp; echo "no QR right now; status: $(curl -s http://127.0.0.1:3000/status)"; fi
