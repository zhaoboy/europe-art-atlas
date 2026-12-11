#!/usr/bin/env python3
"""Validate the atlas/ canonical data source. Fails with non-zero exit on error."""
import argparse
import json
import re
import sys
from pathlib import Path

REGION_IDS = ["greece", "rome", "empire", "persia", "england", "france", "modern"]
DATE_RE = re.compile(r"^(-\d{4}|\d{4}|\d{4}-\d{2}-\d{2})$")
SNAPSHOT_KEY_RE = re.compile(r"^(-?\d{4}|\d{4}-\d{2}-\d{2})$")


class Validator:
    def __init__(self, root: Path):
        self.root = root
        self.errors: list[str] = []
        self.counts: dict[str, int] = {}

    def err(self, where: str, msg: str):
        self.errors.append(f"{where}: {msg}")

    def load(self, rel: Path):
        p = self.root / rel
        if not p.exists():
            self.err(str(rel), "missing file")
            return None
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except Exception as e:
            self.err(str(rel), f"invalid JSON: {e}")
            return None

    def run(self):
        manifest = self.load(Path("manifest.json"))
        images = self.load(Path("images.json"))
        layers = self.load(Path("layers.json"))
        wiki = self.load(Path("wikipedia.json"))
        if manifest is None:
            return self.finish()

        if manifest.get("version") != 1:
            self.err("manifest.json", "version must be 1")
        for key in ("bounds", "countryColors", "countryNames", "periods", "viewBounds"):
            if key not in manifest:
                self.err("manifest.json", f"missing {key}")
        if not isinstance(manifest.get("periods"), list):
            self.err("manifest.json/periods", "not a list")

        # ID registries: events/places/territories are global; people may repeat
        # across views (e.g. claudius appears in england + empire) and are local.
        event_ids: dict[str, str] = {}
        person_ids: dict[str, str] = {}
        place_ids: dict[str, str] = {}
        territory_codes: dict[int, str] = {}
        snapshot_dates: dict[str, set[str]] = {rid: set() for rid in REGION_IDS}
        # modern events reference CShapes country codes defined in manifest.countryNames
        known_country_codes = set()
        for k in manifest.get("countryNames", {}):
            try:
                known_country_codes.add(int(k))
            except (ValueError, TypeError):
                pass

        regions = {}
        for rid in REGION_IDS:
            data = self.load(Path("regions") / f"{rid}.json")
            if data is None:
                continue
            regions[rid] = data
            where = f"regions/{rid}.json"
            if data.get("id") != rid:
                self.err(where, f"id is {data.get('id')!r}, expected {rid!r}")

            # snapshots: date format + uniqueness
            snaps = data.get("snapshots")
            if not isinstance(snaps, list):
                self.err(f"{where}/snapshots", "not a list")
                snaps = []
            for i, s in enumerate(snaps):
                w = f"{where}/snapshots[{i}]"
                date = s.get("date")
                if not isinstance(date, str) or not DATE_RE.match(date):
                    self.err(w, f"invalid date {date!r}")
                if date in snapshot_dates[rid]:
                    self.err(w, f"duplicate snapshot date {date}")
                snapshot_dates[rid].add(date)
                if "title" not in s:
                    self.err(w, "missing title")

            # places
            for i, pl in enumerate(data.get("places", [])):
                w = f"{where}/places[{i}]"
                pid = pl.get("id")
                if not pid:
                    self.err(w, "missing id")
                    continue
                if pid in place_ids:
                    self.err(w, f"duplicate place id {pid} (also {place_ids[pid]})")
                place_ids[pid] = w
                pos = pl.get("position")
                if not (isinstance(pos, list) and len(pos) == 2 and
                        all(isinstance(x, (int, float)) for x in pos)):
                    self.err(w, "position must be [lat, lng]")

            # people (IDs unique within a region; shared persons across views are OK)
            local_person_ids: set[str] = set()
            for i, pe in enumerate(data.get("people", [])):
                w = f"{where}/people[{i}]"
                pid = pe.get("id")
                if not pid:
                    self.err(w, "missing id")
                    continue
                if pid in local_person_ids:
                    self.err(w, f"duplicate person id {pid} in {rid}")
                local_person_ids.add(pid)
                person_ids.setdefault(pid, w)

            # territories
            for i, te in enumerate(data.get("territories", [])):
                w = f"{where}/territories[{i}]"
                code = te.get("code")
                if not isinstance(code, int):
                    self.err(w, "code must be an integer")
                    continue
                if code in territory_codes:
                    self.err(w, f"duplicate territory code {code} (also {territory_codes[code]})")
                territory_codes[code] = w

            # events: unique id, valid refs
            for i, ev in enumerate(data.get("events", [])):
                w = f"{where}/events[{i}]"
                eid = ev.get("id")
                if not eid:
                    self.err(w, "missing id")
                    continue
                if eid in event_ids:
                    self.err(w, f"duplicate event id {eid} (also {event_ids[eid]})")
                event_ids[eid] = w
                pid = ev.get("placeId")
                if pid and pid not in place_ids and not any(
                    p.get("id") == pid for p in data.get("places", [])
                ):
                    self.err(w, f"dangling placeId {pid!r}")
                for person in ev.get("people", []):
                    if person not in person_ids and not any(
                        p.get("id") == person for p in data.get("people", [])
                    ):
                        self.err(w, f"dangling person {person!r}")
                for code in ev.get("countries", []):
                    if (code not in territory_codes
                            and code not in known_country_codes
                            and not any(t.get("code") == code for t in data.get("territories", []))):
                        self.err(w, f"dangling country code {code}")
                snap = ev.get("snapshot")
                if snap is not None and isinstance(snap, str):
                    # string snapshots must reference a date in this region
                    if snap not in snapshot_dates[rid]:
                        self.err(w, f"snapshot date {snap!r} not found in region")

            # sharedEvents keys must be valid events (local or global)
            for eid in (data.get("sharedEvents") or {}):
                if eid not in event_ids and not any(
                    e.get("id") == eid for e in data.get("events", [])
                ):
                    self.err(f"{where}/sharedEvents", f"unknown event {eid}")

            self.counts.setdefault("snapshots", 0)
            self.counts["snapshots"] += len(snaps)
            for key in ("events", "people", "places", "territories"):
                self.counts[key] = self.counts.get(key, 0) + len(data.get(key, []))

        # geometry: files exist and are valid JSON FeatureCollection
        geo_dir = self.root / "geometry"
        for rid, data in regions.items():
            geo = data.get("geometry")
            if not geo:
                continue
            p = geo_dir / geo
            if not p.exists():
                self.err(f"regions/{rid}.json/geometry", f"missing geometry/{geo}")
                continue
            try:
                gj = json.loads(p.read_text(encoding="utf-8"))
                if gj.get("type") != "FeatureCollection" and "features" not in gj:
                    self.err(f"geometry/{geo}", "not a FeatureCollection")
                # index bounds check
                feats = gj.get("features", [])
                for date, idxs in (gj.get("snapshots", {})).items():
                    if not SNAPSHOT_KEY_RE.match(str(date)):
                        self.err(f"geometry/{geo}/snapshots", f"invalid key {date}")
                    for idx in idxs:
                        if not isinstance(idx, int) or idx < 0 or idx >= len(feats):
                            self.err(f"geometry/{geo}/snapshots[{date}]",
                                     f"index {idx} out of bounds")
            except Exception as e:
                self.err(f"geometry/{geo}", f"invalid JSON: {e}")

        # images: keys must resolve to known records
        if images:
            for kind in ("events", "people"):
                for key, rec in (images.get(kind) or {}).items():
                    if key not in event_ids and key not in person_ids:
                        # some image keys are events/persons defined only via wikipedia aliases
                        self.err(f"images/{kind}/{key}", "unknown record key")
            # app.js uses one "rome" view spanning both rome and empire snapshots.
            view_alias = {"rome": ["rome", "empire"]}
            for key, rec in (images.get("snapshots") or {}).items():
                if ":" not in key:
                    self.err(f"images/snapshots/{key}", "key must be region:date")
                    continue
                rid, date = key.split(":", 1)
                if rid not in snapshot_dates:
                    self.err(f"images/snapshots/{key}", f"unknown region {rid}")
                    continue
                allowed = view_alias.get(rid, [rid])
                if not any(date in snapshot_dates[r] for r in allowed):
                    self.err(f"images/snapshots/{key}", f"date not in {rid} snapshots")
            self.counts["images"] = sum(len(images.get(k, {})) for k in ("events", "people", "snapshots"))

        # layers: references
        if layers:
            for eid in layers.get("artifactEvents", []):
                if eid not in event_ids:
                    self.err("layers/artifactEvents", f"unknown event {eid}")
            for loc in layers.get("personLocations", []):
                if loc.get("person") not in person_ids:
                    self.err("layers/personLocations", f"unknown person {loc.get('person')}")
                if loc.get("event") not in event_ids:
                    self.err("layers/personLocations", f"unknown event {loc.get('event')}")
            for shape in layers.get("shapes", []):
                if shape.get("event") and shape["event"] not in event_ids:
                    self.err("layers/shapes", f"unknown event {shape['event']}")
                if shape.get("person") and shape["person"] not in person_ids:
                    self.err("layers/shapes", f"unknown person {shape['person']}")

        # wikipedia territory rules reference known codes or article-map keys
        if wiki:
            for i, rule in enumerate(wiki.get("territoryRules", [])):
                code = rule.get("code")
                if code not in territory_codes and not any(
                    str(code) == str(k) for k in manifest.get("countryNames", {})
                ):
                    self.err(f"wikipedia/territoryRules[{i}]", f"unknown code {code}")

        return self.finish()

    def finish(self):
        if self.errors:
            print(f"FAILED: {len(self.errors)} error(s)")
            for e in self.errors[:100]:
                print("  " + e)
            if len(self.errors) > 100:
                print(f"  ... and {len(self.errors)-100} more")
            return 1
        parts = ", ".join(f"{k}={v}" for k, v in sorted(self.counts.items()))
        print(f"OK: atlas valid ({parts})")
        return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=None, help="path to atlas directory (default: repo/atlas)")
    args = ap.parse_args()
    if args.root:
        root = Path(args.root).resolve()
    else:
        root = Path(__file__).resolve().parent.parent / "atlas"
    sys.exit(Validator(root).run())


if __name__ == "__main__":
    main()
