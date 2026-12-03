"""Extract European records from the original CShapes 2.0 GeoJSON release."""

import argparse
import json
from datetime import date
from pathlib import Path


SNAPSHOTS = tuple(map(date.fromisoformat, (
    "1914-06-01", "1923-12-31", "1937-12-31", "1949-12-31", "1989-12-31", "1993-12-31",
)))
EUROPEAN_CODES = {
    200, 205, 210, 211, 212, 220, 225, 230, 235, 255, 260, 265, 290, 291, 300,
    305, 310, 315, 316, 317, 325, 338, 339, 340, 341, 343, 344, 345, 346, 349,
    350, 352, 355, 359, 360, 365, 366, 367, 368, 369, 370, 371, 372, 373, 375,
    380, 385, 390, 395, 640,
}


def extract(source):
    snapshots = {day.isoformat(): [] for day in SNAPSHOTS}
    features = []
    for feature in source["features"]:
        props = feature["properties"]
        code = props["gwcode"]
        if code not in EUROPEAN_CODES:
            continue
        start = date(props["gwsyear"], props["gwsmonth"], props["gwsday"])
        end = date(props["gweyear"], props["gwemonth"], props["gweday"])
        days = [day for day in SNAPSHOTS if start <= day <= end]
        if not days:
            continue
        for day in days:
            snapshots[day.isoformat()].append(len(features))
        features.append({
            "type": "Feature",
            "geometry": feature["geometry"],
            "properties": {
                "code": code,
                "name": props["cntry_name"],
                "capital": props["capname"],
                "from": start.isoformat(),
                "to": end.isoformat(),
            },
        })
    return {"features": features, "snapshots": snapshots}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Path to unmodified CShapes-2.0.geojson")
    parser.add_argument("--output", type=Path, default=Path("data/europe-snapshots.json"))
    args = parser.parse_args()
    result = extract(json.loads(args.source.read_text(encoding="utf-8")))
    args.output.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(", ".join(f"{day}: {len(items)}" for day, items in result["snapshots"].items()))


if __name__ == "__main__":
    main()
