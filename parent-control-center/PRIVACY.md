# Privacidad

Español primero. English follows.

Este folder es un kit vacío. No conoce a tu familia. La hoja, la página, los calendarios y los mensajes viven en las cuentas de tu casa. El framework no junta datos de varias familias.

## Qué no va en el repositorio

Ni nombres reales, ni apodos, ni teléfonos, ni correos, ni direcciones, ni ciudades, ni escuelas de una familia concreta, ni empleadores, ni identificadores de hojas, ni enlaces de la página de una casa, ni acortadores. Tampoco el id del marco, ids de listas o quehaceres, nombres o URLs de calendarios de iCloud, ids de Apps Script, ids de grupo de WhatsApp, la carpeta `auth/`, `apikey.txt`, `qr.png`, registros, ni un `config.yaml` relleno. De ClassDojo no van el correo real, la contraseña, un `config.json` relleno, `state.json` ni `attachments/`.

En el git solo hay marcadores: `<PARENT_1>`, `<CHILD_1>`, `<SCHOOL_NAME>`, `<SCHOOL_SHEET_ID>`, `<SKYLIGHT_FRAME_ID>`, `<WHATSAPP_GROUP_ID>`, `<SHARED_PAGE_URL>`. Los ejemplos de niños son Kid A y Kid B.

Los nombres de productos sí pueden aparecer: Gmail, Google Sheets, Google Calendar, Google Classroom, Apps Script, Grok Bot, WhatsApp, Skylight, ClassDojo, FACTS/RenWeb, PowerSchool.

## Cómo se queda privada tu copia

1. Copia `config.example.yaml` a `config.yaml`. Ese archivo está en `.gitignore`. No lo subas.
2. Comparte la hoja y la página solo con las cuentas de la familia. El valor de fábrica no es "cualquiera en internet puede editar".
3. Si relajas el acceso, que sea una decisión consciente.
4. Quien no usa el bot sigue el día por la página, el calendario de pared y el resumen. No hace falta que se dé de alta.
5. El bot no manda datos de la casa a otro servicio para armar un expediente, ni los mezcla con proyectos ajenos a la vida familiar.
6. Ubicación en vivo: apagada por defecto. Solo si la familia la enciende, con consentimiento, de forma adecuada a la edad, y nunca en un enlace público. Este kit no trae un mapa.
7. No escribas contraseñas en el chat del bot ni en estos archivos. El inicio de sesión ocurre en la pantalla del producto.
8. Un token que se muestra una sola vez se guarda en el conector, en ese momento. Si se pierde, se crea otro. No se imprime en el repo ni en un registro público.

## Olvidar un tema

Si la familia pide borrar un asunto y no volver a hablar de él, se quita de la hoja y de la página, y la mañana no lo restaura. El correo original puede quedarse en la bandeja.

## Qué no es este centro

No es un buzón privado, ni un tablero de pagos personales, ni una lista de suscripciones, ni un vigilante. El correo solo sirve de fuente para lo que la casa debe ver, hacer o planear junta.

---

# Privacy

This folder is an empty kit. It does not know your family. The sheet, the page, the calendars and the messages live in your household accounts. The framework does not pool data from many families.

## What never belongs in the repository

No real names, nicknames, phones, email addresses, street addresses, cities, a real family's school, employers, sheet ids, a household page link, or short links.

Git holds placeholders only: `<PARENT_1>`, `<CHILD_1>`, `<SCHOOL_NAME>`, `<SCHOOL_SHEET_ID>`, `<SKYLIGHT_FRAME_ID>`, `<WHATSAPP_GROUP_ID>`, `<SHARED_PAGE_URL>`, `<CLASSDOJO_EMAIL>`, `<TEACHER>`. Doc examples use Kid A and Kid B. Do not commit `config.yaml`, `auth/`, `apikey.txt`, `qr.png`, logs, or ClassDojo `config.json`, `state.json`, or `attachments/`.

Generic product names are fine: Gmail, Google Sheets, Google Calendar, Google Classroom, Apps Script, Grok Bot, WhatsApp, Skylight, ClassDojo, FACTS/RenWeb, PowerSchool.

## How your copy stays private

1. Copy `config.example.yaml` to `config.yaml`. That file is gitignored. Do not commit it.
2. Share the sheet and the page only with the family accounts. The factory setting is not "anyone on the internet can edit".
3. Widening access is a conscious choice.
4. Someone who does not use the bot still follows the day on the page, the wall calendar and the summary. They do not need an account.
5. The bot does not ship household facts to another service to build a file, and it does not mix them with projects outside family life.
6. Live location is off by default. It turns on only if the family says so, with consent, in an age-appropriate way, and never on a public link. This kit has no map.
7. Do not type passwords into the bot chat or into these files. Sign-in happens on the product's own screen.
8. A token shown once is saved in the connector, right then. If it is lost, create another. Do not print it in the repo or in a public log.

## Forgetting an item

If the family asks to erase a subject and not bring it up again, it leaves the sheet and the page, and the morning run does not restore it. The original email can stay in the inbox.

## What this hub is not

It is not a private inbox, a personal-payments board, a subscription list, or a surveillance tool. Mail is only a source for what the household needs to see, do, or plan together.
