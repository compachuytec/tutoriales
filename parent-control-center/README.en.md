# Family hub

An open kit from Compa ChuyTec. Technology, without the fuss.

The Spanish guide is the one to follow: [README.md](README.md), then [AGENTS.md](AGENTS.md) and [SETUP_AGENT.md](SETUP_AGENT.md). This page is the short English map.

A household copies the folder, hands it to an assistant, and answers questions. The assistant fills `config.yaml`. It does not edit the code. Placeholders look like `<CHILD_1>`. Examples in the docs are Kid A and Kid B.

## Pieces

1. A Skylight frame, linked to an iCloud calendar.
2. That iCloud calendar, the source of truth for events.
3. A Google Apps Script page for the phone.
4. A WhatsApp bot on the household machine, posting the morning note to one group.
5. Optional: a read-only ClassDojo parent-feed reader for classroom posts.

## Start

1. Copy `config.example.yaml` to `config.yaml`. Do not commit it.
2. Paste `prompts/system-prompt.en.md` into the assistant. Tell it to follow `AGENTS.md`.
3. Skylight password: the page form (`?setup=1`). Apple app password: `ICLOUD_APP_PASSWORD` only. WhatsApp key: `apikey.txt`, mode 600, never printed. ClassDojo password: `CLASSDOJO_PASSWORD` only.
4. Scan the QR from WhatsApp, Settings, Linked devices.
5. The page footer must read `página v23 · servidor v23`.
6. Two routines only: read at `summary.read_time` (default 06:00), send at `summary.send_time` (default 06:30). If bot status is `qr`, do not send. Alert the operator.

## Rules worth knowing

- Dated events go to iCloud. Recurring items and per-person deadlines go to chores, one Skylight category per person. One-off to-dos go to `To-Do List`. Missing schoolwork goes to a `Missing Work <name>` list plus a daily chore. Grades stay on the page. A tuition to-do is created when the invoice arrives, with no invented amount.
- List items carry `📅 3 dic · Text`. A missing date is inferred from context and marked `[inferido]`.
- Series edits apply to the whole series. Keep `DTSTART` on or before today or today's occurrence disappears.
- Skylight can lag iCloud. Do not create a native duplicate to fill the gap.
- The morning note is short and per kid, in Fahrenheit, with a clothes line. The page stays in Celsius.
- Calendar reads and writes go through CalDAV with an app-specific password in `ICLOUD_APP_PASSWORD`. Changing the Apple account password revokes it. Events can take hours to show on the frame and may arrive on every member; reassign the category.
- When ClassDojo is on, the morning read is read-only. New items go to the child of that class. Past items are not added. The first pass looks back four weeks.
- The bot binds to `127.0.0.1`, uses an unofficial library, and unlinks if the phone is offline for about 14 days. A 405 `client_too_old` loop is a stale WhatsApp Web version; the server fetches a current one at startup. No new QR is required for that fix.

Diagram, security, and troubleshooting: [ARQUITECTURA.md](ARQUITECTURA.md), [PROBLEMAS.md](PROBLEMAS.md), [LOGICA.md](LOGICA.md).
