#!/usr/bin/env python3
"""Build data/atlas.json from the canonical atlas/ source."""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ATLAS = ROOT / "atlas"
OUT = ROOT / "data" / "atlas.json"
REGION_IDS = ["greece", "rome", "empire", "persia", "england", "france", "modern"]


def load(rel: Path):
    return json.loads((ATLAS / rel).read_text(encoding="utf-8"))


def main():
    # Validate first — never emit an artifact from invalid source.
    result = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "validate_atlas.py"), "--root", str(ATLAS)],
        capture_output=True,
        text=True,
    )
    print(result.stdout, end="")
    if result.returncode != 0:
        print("Build aborted: atlas validation failed.", file=sys.stderr)
        return 1

    bundle = {
        "version": 1,
        "manifest": load(Path("manifest.json")),
        "regions": {rid: load(Path("regions") / f"{rid}.json") for rid in REGION_IDS},
        "geometry": {
            "land": load(Path("geometry/natural-earth-land.geojson")),
            "aegeanLand": load(Path("geometry/aegean-land.geojson")),
            "water": load(Path("geometry/europe-water.geojson")),
            "greece": load(Path("geometry/greece-snapshots.json")),
            "rome": load(Path("geometry/rome-snapshots.json")),
            "persia": load(Path("geometry/persia-snapshots.json")),
            "england": load(Path("geometry/england-snapshots.json")),
            "france": load(Path("geometry/france-snapshots.json")),
            "europe": load(Path("geometry/europe-snapshots.json")),
        },
        "layers": load(Path("layers.json")),
        "images": load(Path("images.json")),
        "wikipedia": load(Path("wikipedia.json")),
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(bundle, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size = OUT.stat().st_size
    # Verify the artifact parses back.
    json.loads(OUT.read_text(encoding="utf-8"))
    print(f"Built {OUT.relative_to(ROOT)} ({size:,} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
