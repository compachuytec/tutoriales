#!/usr/bin/env python3
"""iCloud CalDAV helper for the family calendar named in config.yaml.

This is the path for calendar reads and writes. It does not use the phone.

Credentials: Apple ID from config or ICLOUD_APPLE_ID. The app-specific password
(shape xxxx-xxxx-xxxx-xxxx, created at account.apple.com under Sign-In and
Security, App-Specific Passwords) comes ONLY from the environment variable
ICLOUD_APP_PASSWORD. Never print, log, or write that password. Changing the
Apple account password revokes every app-specific password; create a new one.
Calendar URL and display name come from config. This file has no account ids.
"""

from __future__ import annotations

import os
import sys
from datetime import datetime, date, timedelta
from pathlib import Path
from typing import Any, Iterable
from zoneinfo import ZoneInfo

import caldav
from caldav.lib.error import AuthorizationError, DAVError
from icalendar import Calendar as ICalendar, Event as IEvent, vRecur

_HERE = Path(__file__).resolve().parent
# Un solo config: el de la carpeta del proyecto. Al lado del script también vale.
CONFIG_CANDIDATES = [
    Path(os.environ["ICLOUD_CONFIG"]) if os.environ.get("ICLOUD_CONFIG") else None,
    _HERE.parent / "config.yaml",
    _HERE / "config.yaml",
]
DEFAULT_CALDAV_URL = "https://caldav.icloud.com/"
DEFAULT_TZ = "Etc/UTC"


def _redact(text: str) -> str:
    """Strip likely secrets from error text before it is shown."""
    pw = os.environ.get("ICLOUD_APP_PASSWORD") or ""
    out = str(text)
    if pw:
        out = out.replace(pw, "***")
    # just in case a URL was built with user:pass
    import re
    out = re.sub(r"(https?://[^/\s:]+:)[^/@\s]+@", r"\1***@", out)
    return out


def _placeholder(value: str) -> bool:
    v = (value or "").strip()
    return (not v) or v.startswith("<") or v.startswith("{{") or v.endswith(">")


def _load_yaml(path: Path) -> dict:
    """Lee claves planas y la sección icloud: de config.yaml. Sin dependencia extra."""
    if not path.exists():
        return {}
    data: dict[str, str] = {}
    section = ""
    for raw in path.read_text(encoding="utf-8").splitlines():
        if not raw.strip() or raw.strip().startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        line = raw.strip()
        if ":" not in line:
            continue
        key, _, val = line.partition(":")
        key = key.strip()
        val = val.strip().strip("'\"")
        if indent == 0 and not val:
            section = key
            continue
        if indent == 0:
            section = ""
            data[key] = val
        elif section:
            data[section + "." + key] = val
        else:
            data[key] = val
    return data


def _first_config() -> dict:
    merged: dict[str, str] = {}
    for path in CONFIG_CANDIDATES:
        if path is None:
            continue
        merged.update(_load_yaml(path))
    return merged


def load_config() -> dict:
    cfg = _first_config()
    if any(k in cfg for k in ("app_password", "password", "icloud.app_password", "icloud.password")):
        raise RuntimeError("config.yaml no debe traer la contraseña. Usa la variable ICLOUD_APP_PASSWORD.")
    tz = cfg.get("icloud.timezone") or cfg.get("timezone") or cfg.get("family.timezone") or DEFAULT_TZ
    if _placeholder(tz):
        tz = DEFAULT_TZ
    return {
        "apple_id": os.environ.get("ICLOUD_APPLE_ID") or cfg.get("icloud.apple_id") or cfg.get("apple_id") or "",
        "caldav_url": cfg.get("icloud.caldav_url") or cfg.get("caldav_url") or DEFAULT_CALDAV_URL,
        "calendar_name": cfg.get("icloud.calendar_name") or cfg.get("calendar_name") or "",
        "calendar_url": cfg.get("icloud.calendar_url") or cfg.get("calendar_url") or "",
        "timezone": tz,
    }


def _password() -> str:
    pw = os.environ.get("ICLOUD_APP_PASSWORD")
    if not pw:
        raise RuntimeError("ICLOUD_APP_PASSWORD is not set.")
    return pw


def connect(cfg: dict | None = None) -> caldav.DAVClient:
    cfg = cfg or load_config()
    return caldav.DAVClient(
        url=cfg["caldav_url"],
        username=cfg["apple_id"],
        password=_password(),
    )


def list_calendars(client: caldav.DAVClient) -> list[dict]:
    principal = client.principal()
    out = []
    for cal in principal.calendars():
        url = str(cal.url)
        try:
            name = cal.get_display_name() or ""
        except Exception:
            name = ""
        out.append({"name": name, "url": url})
    return out


def get_family_calendar(client: caldav.DAVClient, cfg: dict | None = None):
    cfg = cfg or load_config()
    principal = client.principal()
    wanted_url = (cfg.get("calendar_url") or "").strip().rstrip("/")
    wanted_name = cfg.get("calendar_name") or ""
    calendars = principal.calendars()
    if wanted_url and not _placeholder(wanted_url):
        for cal in calendars:
            url = str(cal.url).rstrip("/")
            if url == wanted_url or wanted_url in url:
                return cal
    for cal in calendars:
        try:
            name = cal.get_display_name() or ""
        except Exception:
            name = ""
        if name == wanted_name:
            return cal
    names = []
    for cal in calendars:
        try:
            names.append(cal.get_display_name() or cal.name or "(sin nombre)")
        except Exception:
            names.append("(sin nombre)")
    raise RuntimeError(
        "Calendar %r not found. Available: %s" % (wanted_name, ", ".join(names) or "(none)")
    )


def _dt(value, tz: ZoneInfo):
    if value is None:
        return None
    if isinstance(value, datetime):
        if value.tzinfo is None:
            return value.replace(tzinfo=tz)
        return value
    if isinstance(value, date):
        return datetime(value.year, value.month, value.day, tzinfo=tz)
    return value


def event_to_dict(vevent, tz: ZoneInfo) -> dict:
    def first(name):
        val = vevent.get(name)
        if val is None:
            return None
        return val.dt if hasattr(val, "dt") else str(val)

    summary = str(vevent.get("summary") or "")
    start = _dt(first("dtstart"), tz)
    end = _dt(first("dtend"), tz)
    rrule = vevent.get("rrule")
    rrule_s = str(rrule) if rrule else None
    uid = str(vevent.get("uid") or "")
    desc = vevent.get("description")
    description = str(desc) if desc else ""
    all_day = False
    dtstart = vevent.get("dtstart")
    if dtstart is not None and not isinstance(getattr(dtstart, "dt", None), datetime):
        all_day = True
    return {
        "uid": uid,
        "summary": summary,
        "starts_at": start.isoformat() if start else None,
        "ends_at": end.isoformat() if end else None,
        "all_day": all_day,
        "rrule": rrule_s,
        "description": description,
    }


def list_events(calendar, start: date, end: date, tz_name: str = DEFAULT_TZ) -> list[dict]:
    tz = ZoneInfo(tz_name)
    start_dt = datetime(start.year, start.month, start.day, tzinfo=tz)
    end_dt = datetime(end.year, end.month, end.day, 23, 59, 59, tzinfo=tz)
    found = calendar.date_search(start=start_dt, end=end_dt, expand=True)
    rows = []
    for ev in found:
        try:
            ical = ev.icalendar_instance
        except Exception:
            try:
                ical = ICalendar.from_ical(ev.data)
            except Exception:
                continue
        for vevent in ical.walk("VEVENT"):
            rows.append(event_to_dict(vevent, tz))
    rows.sort(key=lambda r: (r.get("starts_at") or "", r.get("summary") or ""))
    return rows


# --- write helpers for later (not used in the connection test) ---

def series_includes_today(starts_at: datetime | date, today: date | None = None) -> bool:
    """Una serie cuyo DTSTART es posterior a hoy no tiene ocurrencia hoy.

    Al editar una serie completa, el DTSTART tiene que seguir siendo el inicio
    original (o cualquier día <= hoy). Si lo mueves a mañana, el marco deja de
    mostrar la ocurrencia de hoy.
    """
    today = today or date.today()
    start_day = starts_at.date() if isinstance(starts_at, datetime) else starts_at
    return start_day <= today


def create_event(calendar, *, summary: str, starts_at: datetime, ends_at: datetime,
                 all_day: bool = False, rrule: str | None = None,
                 description: str | None = None, timezone: str = DEFAULT_TZ):
    """Create an event, including an optional RRULE (e.g. FREQ=WEEKLY;BYDAY=WE).

    For a recurring series, keep DTSTART on or before today so today's
    occurrence is not dropped. See series_includes_today.
    """
    tz = ZoneInfo(timezone)
    ev = IEvent()
    ev.add("summary", summary)
    if all_day:
        ev.add("dtstart", starts_at.date() if isinstance(starts_at, datetime) else starts_at)
        ev.add("dtend", ends_at.date() if isinstance(ends_at, datetime) else ends_at)
    else:
        ev.add("dtstart", _dt(starts_at, tz))
        ev.add("dtend", _dt(ends_at, tz))
    if rrule:
        rule = rrule[6:] if rrule.upper().startswith("RRULE:") else rrule
        ev.add("rrule", vRecur.from_ical(rule))
    if description:
        ev.add("description", description)
    cal = ICalendar()
    cal.add("prodid", "-//Parent Control Center//iCloud//EN")
    cal.add("version", "2.0")
    cal.add_component(ev)
    return calendar.save_event(cal.to_ical())


def update_event(event, **fields: Any):
    ical = event.icalendar_instance
    vevent = next(ical.walk("VEVENT"))
    if "summary" in fields:
        vevent["summary"] = fields["summary"]
    if "description" in fields:
        vevent["description"] = fields["description"]
    event.save()
    return event


def delete_event(event):
    event.delete()


def main_test() -> int:
    """Read-only connection test. Prints calendar names, never the Apple ID or the calendar URL."""
    cfg = load_config()
    if _placeholder(cfg["apple_id"]) or (_placeholder(cfg["calendar_name"]) and _placeholder(cfg["calendar_url"])):
        print("connection: CONFIG")
        print("error: copy config.example.yaml to config.yaml and set icloud.apple_id plus calendar_name or calendar_url")
        return 2
    try:
        client = connect(cfg)
        calendars = list_calendars(client)
        print("connection: OK")
        print("apple_id: configured")
        print("calendars:", len(calendars))
        for item in calendars:
            url = item["url"].rstrip("/")
            wanted = cfg["calendar_url"].rstrip("/")
            mark = "  <-- target" if (
                (cfg["calendar_name"] and cfg["calendar_name"] == item["name"])
                or (wanted and wanted in url)
            ) else ""
            print(" - %s%s" % (item["name"], mark))
        get_family_calendar(client, cfg)
        print("family_calendar: OK")
        return 0
    except AuthorizationError as exc:
        print("connection: AUTH_FAILED")
        print("error:", _redact(exc))
        return 2
    except Exception as exc:
        print("connection: ERROR")
        print("error_type:", type(exc).__name__)
        print("error:", _redact(exc))
        return 1


if __name__ == "__main__":
    # Refuse accidental password flags
    if any("ICLOUD_APP_PASSWORD" in a or a in ("-p", "--password") for a in sys.argv[1:]):
        print("Refusing to accept a password on the command line.")
        sys.exit(3)
    sys.exit(main_test())
