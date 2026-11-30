# Family hub

An open kit from Compa ChuyTec. Technology, without the fuss.

A family copies this folder into a Grok Bot and runs school, the calendar, chores, everyday safety and the daily summary together.

The north star is one idea: **family things only**. What the whole household can **see**, **do** and **plan** together, so nothing slips and everyone stays current. The page, the sheet, the wall calendar (if you have one) and the summary belong to everyone. This is not a private board for one adult.

Your household data does not live here. This folder has placeholders (`{{PARENT_1}}`, `{{CHILD_1}}`, `{{SCHOOL_NAME}}`) and fictional examples. The license is the repo's MIT license (`LICENSE`).

The Spanish guide is [README.md](README.md).

## Start here

Do it in this order. A short note after each step is enough: what is done, and what is still open.

1. **Copy, then a private config.** Copy this folder. Copy `config.example.yaml` to `config.yaml` beside it. `config.yaml` is gitignored: do not commit it. Fill the placeholders. If you do not know a fact, leave it empty. The bot says "not on record". It does not invent a grade or a score.
2. **The sheet.** Create a blank Google Sheet. Suggested title: `{{FAMILY_NAME}} — Family hub`. In the file settings, set the household timezone (`{{TIMEZONE}}`). Share it only with the family accounts. Whoever checks boxes needs edit access.
3. **The page.** Follow [apps-script/README.md](apps-script/README.md). Paste the templates, run "Preparar pestañas", and deploy the web app. Save the link as `{{SHARED_PAGE_URL}}` in `config.yaml`. Access starts restricted. Opening it to anyone with the link is a conscious choice, not the starting point.
4. **The wall frame, if you have one.** In the frame's app, see which calendar it is tied to (Google, Apple iCloud, Outlook, or another). Do not give the bot the frame password, and do not type it in the chat. Connect that calendar and create **one** test event. When it shows on the frame, then import the rest.
5. **Sources, not an inbox.** Connect `{{PARENT_1}}`'s mail and, if you use one, the school platform (`{{SCHOOL_PLATFORM}}`: FACTS/RenWeb, PowerSchool, Google Classroom, or another). They feed the sheet. They do not become a private mail portal.
6. **The summary.** Pick a channel: WhatsApp Web to get a message tomorrow, the Cloud API if you want a stable daily send, or both. Put recipients in `{{SUMMARY_RECIPIENTS}}`. Test one send. Write down plan B: if it does not go out, the bot hands over the full text and a link to send it by hand. It does not claim the message was sent.
7. **The bot.** Create a Grok Bot. Paste all of `prompts/system-prompt.en.md` into the instructions (or the Spanish file if that is the house language). If the product has skills, also paste each file in `prompts/skills/`. Create two routines from `routines/daily-chain.md`: read at 06:00 and summarize at 06:30, in `{{TIMEZONE}}`. Change those hours in `config.yaml` if the house starts earlier or later. Do not add more clocks.
8. **First run.** Compare the sheet with the newest report and newsletters. If two sources disagree, the newest confirmation wins, and the bot says what changed. If a time is not settled, show both and mark them unconfirmed.
9. **One pass each morning.** If something urgent shows up at midday, say it in the operator chat. Do not invent a second scheduled run. Before a manual rerun, the bot checks that a run is not already going.

After that, the family uses the page on a phone: checkboxes, "Add an action", the calendar, chores and the day's plan. Someone without a bot account is not left out.

Open `apps-script/index.html` in a browser to see the placeholder example before you connect a sheet.

## Modules

| Module | What it is for | Where |
|---|---|---|
| School, homework and grades | Scores when a report exists, missing work, to-dos from a teacher newsletter | [modules/escuela.md](modules/escuela.md) |
| Calendar and activities | One household agenda, also on the frame if you have one | [modules/calendario.md](modules/calendario.md) |
| Chores and rewards | A shared list. Points are optional and start off | [modules/quehaceres.md](modules/quehaceres.md) |
| Safety and location | Plans, pickups, contacts and check-in. Live location off | [modules/seguridad.md](modules/seguridad.md) |
| Daily summary | The morning message, read from the sheet | [modules/resumen-diario.md](modules/resumen-diario.md) |

Each module has a skill to paste, the steps that run inside the morning chain (not a separate clock), and connectors with a fallback.

## Three rules that prevent a mess

- **The sheet is the source of truth.** The page reads it live. The frame is a screen of the same data, not a second list you maintain by hand.
- **Dates are plain text.** `Jan 12`, not a native spreadsheet date. Otherwise the page can show the previous day. See [sheet/schema.md](sheet/schema.md).
- **A family checkbox stays checked.** If someone marked done, the morning refresh does not clear it or duplicate the row.

More on data: [PRIVACY.md](PRIVACY.md).
