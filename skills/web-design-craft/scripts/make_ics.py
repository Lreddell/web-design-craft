#!/usr/bin/env python3
"""Write add-to-calendar files (.ics) for a schedule: one per event plus one with everything.

  python3 -I make_ics.py events.json <out-dir>

events.json:
{
  "calendar": "TEK Spring Rush 2027",
  "prodid": "-//Tau Epsilon Kappa at Indiana University//Spring Rush 2027//EN",
  "uid_domain": "tekatiu.com", "uid_suffix": "sp27",
  "url": "https://www.tekatiu.com/rush/SP27/",
  "all_file": "tek-spring-rush-2027.ics",
  "summary_prefix": "TEK Rush: ",
  "events": [
    {"slug": "the-deal", "title": "The Deal", "start": "2027-01-25T19:30:00-05:00",
     "end": "2027-01-25T21:00:00-05:00", "location": "Luddy Hall 1106, Indiana University Bloomington",
     "description": "Meet the chapter, night one."},
    {"slug": "the-final-hand", "title": "The Final Hand", "runs": [["2027-02-03T18:30:00-05:00", "2027-02-03T20:30:00-05:00"],
                                                                     ["2027-02-04T18:30:00-05:00", "2027-02-04T20:30:00-05:00"]], ...}
  ]
}
Times carry their UTC offset and are written in UTC (Z), which every calendar app reads correctly.
Lines are CRLF, folded at 75 octets, with commas, semicolons and backslashes escaped (RFC 5545).
Keep the event data in the page markup too (data-start/data-end), so one schedule drives both.
"""
import json, os, sys
from datetime import datetime, timezone

with open(sys.argv[1]) as fh:
    spec = json.load(fh)
out = sys.argv[2]
os.makedirs(out, exist_ok=True)
stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")


def esc(s):
    return s.replace("\\", "\\\\").replace(";", r"\;").replace(",", r"\,").replace("\n", r"\n")


def fold(line):
    raw = line.encode("utf-8")
    if len(raw) <= 75:
        return line
    parts, cur = [], b""
    for ch in line:
        b = ch.encode("utf-8")
        if len(cur) + len(b) > (75 if not parts else 74):
            parts.append(cur.decode("utf-8")); cur = b""
        cur += b
    parts.append(cur.decode("utf-8"))
    return "\r\n ".join(parts)


def utc(iso):
    return datetime.fromisoformat(iso).astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")


def vevents(ev):
    runs = ev.get("runs") or [[ev["start"], ev["end"]]]
    lines = []
    for k, (s, e) in enumerate(runs):
        uid = f"{ev['slug']}{'-' + str(k + 1) if len(runs) > 1 else ''}-{spec.get('uid_suffix', 'event')}@{spec['uid_domain']}"
        desc = ev.get("description", "") + (" " + spec["url"] if spec.get("url") else "")
        lines += ["BEGIN:VEVENT", f"UID:{uid}", f"DTSTAMP:{stamp}", f"DTSTART:{utc(s)}", f"DTEND:{utc(e)}",
                  f"SUMMARY:{esc(spec.get('summary_prefix', '') + ev['title'])}", f"DESCRIPTION:{esc(desc.strip())}"]
        if ev.get("location"):
            lines.append(f"LOCATION:{esc(ev['location'])}")
        if spec.get("url"):
            lines.append(f"URL:{spec['url']}")
        lines.append("END:VEVENT")
    return lines


def write(name, events):
    lines = ["BEGIN:VCALENDAR", "VERSION:2.0", f"PRODID:{spec['prodid']}", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
             f"X-WR-CALNAME:{esc(spec['calendar'])}"]
    for ev in events:
        lines += vevents(ev)
    lines.append("END:VCALENDAR")
    with open(os.path.join(out, name), "w", newline="") as f:
        f.write("\r\n".join(fold(l) for l in lines) + "\r\n")
    print("wrote", name)


for ev in spec["events"]:
    write(f"{ev['slug']}.ics", [ev])
if spec.get("all_file"):
    write(spec["all_file"], spec["events"])
