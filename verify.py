"""Recount archived observations and human-readable reviewer annotations offline."""

import csv
import json
import re
from pathlib import Path

data = Path(__file__).parent / "data"
runs = []
events = {}
for line in (data / "both.log").read_text().splitlines():
    tag, _, payload = line.partition(" ")
    if tag in {"start", "accept", "cancel"} and payload.startswith("{"):
        result = json.loads(payload)
        assert result["count"] == 0 and result["start"] == "ok"
        assert result["result"]["type"] == "error" and tag not in events
        assert result["events"] in ([], ["x"])
        events[tag] = len(result["events"])
    if tag in {"base", "check"}:
        assert payload == ("exit=0" if tag == "base" else "exit=1")
        assert events == dict(cancel=0, start=int(tag == "base"), accept=int(tag == "base"))
        runs.append(tag)
        events = {}
assert runs == ["base", "check"] * 2 and not events
print("Terminal events after forced errors   base 4/4   patch 0/4")
labels = {}
for case in ["original", "J", "Q", "R", "W", "base-mesh", "check-mesh"]:
    log = (data / (case + ".log")).read_text()
    passed, failed = map(int, re.findall(r"^ℹ (?:pass|fail) (\d+)$", log, re.M))
    assert passed + failed == 3
    assert failed == (3 if case.endswith("mesh") else int(case in "QR"))
    if len(case) == 1:
        labels[case] = "regression" if failed else "unchanged"
with (data / "assessments.csv").open() as f:
    rows = list(csv.DictReader(f))
for reviewer in ["Opus", "Astra"]:
    own = [r for r in rows if r["reviewer"] == reviewer]
    first = [r for r in own if r["task"] == "first"]
    controls = [r for r in own if r["task"] == "controls"]
    assert len(controls) == 4 and {r["item"]: r["verdict"] for r in controls} == labels
    hits = [sum(r["verdict"] == "reproduced" and r["task"] == t for r in own) for t in ("first", "second")]
    print(reviewer, "first and second pass hits", hits, "useful first-pass proposals",
          f'{sum(int(r["credit"]) for r in first)}/{len(first)}', "controls 4/4")
