#!/usr/bin/env python3
"""ClassDojo parent feed reader (read-only).

Approach based on hammady/classdojo-attachment-downloader:
https://github.com/hammady/classdojo-attachment-downloader

Login:  POST https://home.classdojo.com/api/session  (session cookie)
Feed:   GET  /api/storyFeed?includePrivate=true&before=<time>
Direct: GET  /api/channel  +  /api/message?channelId=<id>

This client only reads the parent feed. It does not like, comment, or send.

Config (local, do not commit): ./config.json

    {
      "login": "<CLASSDOJO_EMAIL>",
      "timezone": "<TIMEZONE>",
      "default_child": "<CHILD_NAME>",
      "class_child_map": {
        "<CLASS_NAME>": "<CHILD_NAME>",
        "<TEACHER>": "<CHILD_NAME>"
      }
    }

Password: env CLASSDOJO_PASSWORD only (never printed or logged).
Email may also come from CLASSDOJO_EMAIL. Timezone from CLASSDOJO_TZ,
from the config, or else Etc/UTC.

State: ./state.json (ids already reported). Attachments: ./attachments/<date>/

Usage:
    python3 classdojo_reader.py [--days N] [--seed] [--all] [--no-state] [--no-download]

Output: JSON on stdout: {"status": ..., "items": [...]}.
Exit codes: 0 ok, 2 login needs verification or is blocked (stdout has the
reason), 3 other error.
"""
import argparse
import datetime as dt
import json
import os
import re
import sys
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

import requests

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = "https://home.classdojo.com"
PLACEHOLDER_RE = re.compile(r"^<.*>$")


def fail(code, status, detail):
    print(json.dumps({"status": status, "detail": detail}, ensure_ascii=False))
    sys.exit(code)


def is_placeholder(value):
    text = str(value or "").strip()
    return (not text) or bool(PLACEHOLDER_RE.match(text))


def load_config():
    path = os.path.join(HERE, "config.json")
    data = {}
    if os.path.exists(path):
        try:
            data = json.load(open(path))
        except Exception as exc:
            fail(3, "error", "config.json could not be read: %s" % exc)
    if not isinstance(data, dict):
        fail(3, "error", "config.json must be an object")
    email = os.environ.get("CLASSDOJO_EMAIL") or data.get("login") or data.get("email")
    if is_placeholder(email):
        fail(3, "error", "set CLASSDOJO_EMAIL or config.json login to the parent email")
    data["login"] = str(email).strip()
    tz_name = os.environ.get("CLASSDOJO_TZ") or data.get("timezone") or "Etc/UTC"
    if is_placeholder(tz_name):
        tz_name = "Etc/UTC"
    try:
        data["_tz"] = ZoneInfo(str(tz_name))
    except ZoneInfoNotFoundError:
        fail(3, "error", "unknown timezone %s" % tz_name)
    mapping = data.get("class_child_map") or data.get("teacher_child_map") or {}
    if not isinstance(mapping, dict):
        fail(3, "error", "class_child_map must be an object")
    data["class_child_map"] = mapping
    return data


def child_for(cfg, teacher, klass, text="", scope=""):
    """Assign a feed item to the child of that class or teacher."""
    blob = " ".join([teacher or "", klass or "", text or ""]).lower()
    for key, child in cfg["class_child_map"].items():
        key = str(key or "").strip()
        if is_placeholder(key) or is_placeholder(child):
            continue
        if re.search(r"\b" + re.escape(key.lower()) + r"\b", blob):
            return str(child).strip(), True
    if scope == "school":
        return "", False
    default = cfg.get("default_child") or ""
    if is_placeholder(default):
        return "", False
    return str(default).strip(), False


def login(cfg):
    pw = os.environ.get("CLASSDOJO_PASSWORD")
    if not pw:
        fail(3, "error", "CLASSDOJO_PASSWORD not set")
    session = requests.Session()
    response = session.post(
        BASE + "/api/session",
        json={"login": cfg["login"], "password": pw, "resumeAddClassFlow": False},
        timeout=30,
    )
    if response.status_code != 200:
        body = response.text.replace(pw, "***")[:500]
        fail(2, "login_blocked", "HTTP %s: %s" % (response.status_code, body))
    try:
        payload = response.json()
    except Exception:
        payload = {}
    low = json.dumps({k: v for k, v in payload.items() if k != "parent"}).lower()
    if any(w in low for w in ("verif", "captcha", "2fa", "twofactor", "code")) and not payload.get("parent"):
        fail(2, "login_needs_verification", low[:500])
    return session


def save_attachment(session, url, folder, name):
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, name)
    if os.path.exists(path):
        return path
    try:
        response = session.get(url, timeout=60)
        if response.status_code == 200:
            open(path, "wb").write(response.content)
            return path
    except Exception:
        pass
    return None


EXT = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "application/pdf": ".pdf",
    "image/gif": ".gif",
    "video/mp4": ".mp4",
}


def norm_att(session, attachment, when, pid, idx, download):
    url = attachment.get("path") or attachment.get("url")
    ctype = attachment.get("contentType") or {
        "photo": "image/jpeg",
        "video": "video/mp4",
    }.get(attachment.get("type"), "")
    out = {
        "type": attachment.get("type"),
        "contentType": ctype,
        "url": url,
        "name": attachment.get("name") or attachment.get("filename"),
    }
    if download and url and attachment.get("type") != "video":
        ext = EXT.get(ctype) or os.path.splitext((attachment.get("name") or "").split("?")[0])[1] or ".bin"
        path = save_attachment(
            session,
            url,
            os.path.join(HERE, "attachments", when[:10]),
            "%s_%s%s" % (pid, idx, ext),
        )
        out["local_path"] = path
    return out


def local_time(value, tz):
    return dt.datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(tz)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--days", type=int, default=14, help="lookback window when no state / with --all or --seed")
    parser.add_argument("--all", action="store_true", help="ignore state, return everything in the window")
    parser.add_argument("--no-state", action="store_true", help="do not update the state file")
    parser.add_argument("--no-download", action="store_true", help="do not save attachments to disk")
    parser.add_argument(
        "--seed",
        action="store_true",
        help="mark everything in the window as seen (no output items), then exit",
    )
    args = parser.parse_args()
    cfg = load_config()
    tz = cfg["_tz"]
    state_path = os.path.join(HERE, "state.json")
    state = json.load(open(state_path)) if os.path.exists(state_path) else {"seen": []}
    seen = set(state.get("seen") or [])
    cutoff = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=args.days)
    session = login(cfg)
    items = []

    # --- story feed (class + school posts)
    before = ""
    for _ in range(40):
        url = BASE + "/api/storyFeed?includePrivate=true"
        if before:
            url += "&before=" + before
        response = session.get(url, timeout=30)
        if response.status_code != 200:
            fail(3, "error", "storyFeed HTTP %s" % response.status_code)
        feed = response.json().get("_items", [])
        real = [i for i in feed if i.get("senderName") != "Mojo"]
        if not real:
            break
        for post in feed:
            stamp = dt.datetime.fromisoformat(post["time"].replace("Z", "+00:00"))
            if stamp < cutoff or post.get("senderName") == "Mojo":
                continue
            items.append(("post", post))
        last = real[-1]["time"]
        if dt.datetime.fromisoformat(last.replace("Z", "+00:00")) < cutoff:
            break
        before = last

    # --- parent <-> teacher direct messages
    channels = session.get(BASE + "/api/channel", timeout=30)
    if channels.status_code == 200:
        for channel in channels.json().get("_items", []):
            classes = ", ".join(c.get("name", "") for c in channel.get("classes", []))
            response = session.get(
                BASE + "/api/message?channelId=" + str(channel["_id"]),
                timeout=30,
            )
            if response.status_code != 200:
                continue
            for message in response.json().get("_items", []):
                stamp = dt.datetime.fromisoformat(message["createdAt"].replace("Z", "+00:00"))
                if stamp < cutoff or message.get("sender", {}).get("type") == "parent":
                    continue
                message["_class"] = classes
                message["_about"] = (channel.get("about") or {}).get("firstName")
                items.append(("message", message))

    out = []
    for kind, post in items:
        pid = post["_id"]
        if pid in seen and not args.all and not args.seed:
            continue
        if kind == "post":
            when = local_time(post["time"], tz).isoformat()
            teacher = (post.get("senderName") or post.get("headerText") or "").strip()
            klass = post.get("headerSubtext") or ""
            contents = post.get("contents") or {}
            text = (contents.get("body") or "").strip()
            atts = contents.get("attachments") or []
            scope = post.get("targetType")
        else:
            when = local_time(post["createdAt"], tz).isoformat()
            sender = post.get("sender", {})
            teacher = " ".join(
                [
                    str(sender.get("title") or ""),
                    str(sender.get("firstName") or ""),
                    str(sender.get("lastName") or ""),
                ]
            ).strip()
            klass = post.get("_class", "")
            text = (post.get("body") or "").strip()
            atts = post.get("attachments") or []
            scope = "direct"
        child, matched = child_for(cfg, teacher, klass, text, scope)
        out.append(
            {
                "id": pid,
                "kind": kind,
                "scope": scope,
                "date": when,
                "teacher": teacher,
                "class": klass,
                "child": child,
                "matched": matched,
                "school_wide": scope == "school",
                "text": text,
                "attachments": [
                    norm_att(session, item, when, pid, idx, not args.no_download)
                    for idx, item in enumerate(atts)
                ],
            }
        )
    out.sort(key=lambda row: row["date"])
    now = dt.datetime.now(tz).isoformat()
    if args.seed:
        state["seen"] = sorted(seen | {row["id"] for row in out})
        state["last_run"] = now
        json.dump(state, open(state_path, "w"))
        print(json.dumps({"status": "seeded", "count": len(out)}))
        return
    if not args.no_state and not args.all:
        state["seen"] = sorted(seen | {row["id"] for row in out})
        state["last_run"] = now
        json.dump(state, open(state_path, "w"))
    print(json.dumps({"status": "ok", "count": len(out), "items": out}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
