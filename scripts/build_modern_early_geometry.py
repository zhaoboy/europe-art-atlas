#!/usr/bin/env python3
"""Generate schematic 1815-1885 territory polygons for the modern (europe) view.

CShapes real borders only begin in 1886, so the 1815-1885 snapshots need
schematic shapes. Coastlines come from Natural Earth; historic polities are
drawn from editorial guide points. Boundaries are deliberately approximate:
they show the broad shift of power between snapshots, not surveyed frontiers.

Codes reuse the CShapes values so the existing countryColors / countryNames
palette applies without changes. Generated features are tagged
``modernSchematic`` so re-running replaces only those features and leaves the
real CShapes features and the 1886+ derived snapshot keys untouched.
"""
from __future__ import annotations

import json
from pathlib import Path

from shapely import set_precision
from shapely.geometry import MultiPolygon, box, mapping, shape
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
LAND = ROOT / "data/natural-earth-land.geojson"
GEO = ROOT / "atlas/geometry/europe-snapshots.json"
REGION = ROOT / "atlas/regions/modern.json"

LAND_GEOM = unary_union([
    shape(f["geometry"]) for f in json.loads(LAND.read_text(encoding="utf-8"))["features"]
]).intersection(box(-12, 34, 46, 72))


def parts(geometry):
    if geometry.geom_type == "Polygon":
        yield geometry
    elif hasattr(geometry, "geoms"):
        for member in geometry.geoms:
            yield from parts(member)


def clip(land, *coordinates):
    return land.intersection(shape({"type": "Polygon", "coordinates": [list(coordinates)]}))


def clean(geometry):
    geometry = set_precision(geometry.intersection(LAND_GEOM), 0.00001)
    polygons = [p for p in parts(geometry) if p.area > 0.0008]
    return MultiPolygon(polygons) if polygons else MultiPolygon()


def poly(*coordinates):
    return clean(clip(LAND_GEOM, *coordinates))


# Stable cores: approximate historic states from guide points, clipped to coast.
UK = poly((-8, 50), (2, 50), (2, 59), (-6, 59), (-8, 55))
IRELAND = poly((-10, 51.5), (-6, 51.5), (-6, 55.5), (-10, 55.5))
FRANCE = poly((-5, 42), (8, 42), (8, 51), (-5, 51))
SPAIN = poly((-9, 36), (3, 36), (3, 44), (-9, 44))
PORTUGAL = poly((-9.5, 37), (-6, 37), (-6, 42), (-9.5, 42))
ITALY_NORTH = poly((6, 44), (13, 44), (13, 47), (6, 47))   # Lombardy-Venetia
ITALY_CENTRAL = poly((9, 41), (16, 41), (16, 45), (9, 45))  # Papal / Tuscany
ITALY_SOUTH = poly((15, 37), (18.5, 38), (18.5, 42), (15, 42))  # Two Sicilies
SARDINIA = poly((7, 44), (9.5, 44), (9.5, 46), (7, 46))     # Piedmont-Sardinia
GERMANY_NORTH = poly((6, 51), (15, 51), (15, 55), (6, 55))  # Prussian north
GERMANY_SOUTH = poly((7, 47), (13, 47), (13, 51), (7, 51))  # South German states
AUSTRIA = poly((9, 46), (18, 46), (18, 50), (9, 50))
HUNGARY = poly((18, 45.5), (23, 45.5), (23, 49), (18, 49))
BOHEMIA = poly((12, 48.5), (16, 48.5), (16, 51), (12, 51))
POLAND = poly((18, 49), (24, 49), (24, 55), (18, 55))
RUSSIA = poly((24, 45), (46, 45), (46, 68), (26, 68), (24, 55))
OTTOMAN_BALKANS = poly((19, 39), (29, 39), (29, 47), (19, 47))
OTTOMAN_ANATOLIA = poly((27, 36), (44, 36), (44, 42), (27, 42))
SWEDEN = poly((11, 55), (24, 55), (24, 69), (13, 69))
NORWAY = poly((5, 58), (12, 58), (12, 70), (5, 70))
DENMARK = poly((8, 54.5), (13, 54.5), (13, 58), (8, 58))
NETHERLANDS = poly((3, 50.5), (7.5, 50.5), (7.5, 53.5), (3, 53.5))
BELGIUM = poly((2.5, 49.5), (6, 49.5), (6, 51.5), (2.5, 51.5))
SWITZERLAND = poly((6, 45.8), (10.5, 45.8), (10.5, 47.8), (6, 47.8))
GREECE = poly((19, 35), (28, 35), (28, 42), (19, 42))
SERBIA = poly((19, 42), (23, 42), (23, 46), (19, 46))
ROMANIA = poly((21, 43), (29, 43), (29, 48), (21, 48))

# Names matching manifest.countryNames where available.
NAMES = {
    200: "英国", 220: "法国", 230: "西班牙", 235: "葡萄牙", 255: "德国",
    300: "奥匈帝国", 325: "意大利", 365: "俄罗斯", 380: "瑞典", 385: "挪威",
    390: "丹麦", 640: "土耳其", 210: "荷兰", 211: "比利时", 225: "瑞士",
    350: "希腊", 355: "保加利亚", 360: "罗马尼亚", 340: "塞尔维亚",
    205: "爱尔兰",
}


def states_for(year: int):
    """Ordered list of (code, geometry); earlier wins on overlap."""
    out = [
        (200, UK), (205, IRELAND), (220, FRANCE),
        (230, SPAIN), (235, PORTUGAL),
        (210, NETHERLANDS), (211, BELGIUM if year >= 1830 else MultiPolygon()),
        (225, SWITZERLAND),
        (380, SWEDEN), (385, NORWAY if year >= 1905 else MultiPolygon()),
        (390, DENMARK),
        (365, RUSSIA),
        (640, clean(OTTOMAN_BALKANS.union(OTTOMAN_ANATOLIA))),
    ]
    # Italy: fragmented before 1860, unified kingdom afterwards.
    if year < 1860:
        out += [
            (325, SARDINIA), (325, ITALY_NORTH),
            (325, ITALY_CENTRAL), (325, ITALY_SOUTH),
        ]
    else:
        out += [(325, clean(SARDINIA.union(ITALY_NORTH).union(ITALY_CENTRAL).union(ITALY_SOUTH)))]
    # Germany: confederation before 1871, empire afterwards.
    if year < 1871:
        out += [(255, GERMANY_NORTH), (255, GERMANY_SOUTH)]
    else:
        out += [(255, clean(GERMANY_NORTH.union(GERMANY_SOUTH)))]
    # Habsburg lands: Austria + Hungary + Bohemia (Austria-Hungary after 1867).
    out += [(300, clean(AUSTRIA.union(HUNGARY).union(BOHEMIA)))]
    if 1830 <= year < 1913:
        out += [(340, SERBIA)]
    if 1878 <= year:
        out += [(360, ROMANIA), (355, clean(poly((22, 42), (28, 42), (28, 45), (22, 45))))]
    if year >= 1830:
        out += [(350, GREECE)]
    return out


def build() -> None:
    geo = json.loads(GEO.read_text(encoding="utf-8"))
    region = json.loads(REGION.read_text(encoding="utf-8"))

    # Remove previously generated schematic features and their snapshot keys.
    generated = [
        i for i, f in enumerate(geo["features"])
        if f.get("properties", {}).get("modernSchematic")
    ]
    if generated:
        cutoff = min(generated)
        geo["features"] = geo["features"][:cutoff]
        for date, idxs in list(geo["snapshots"].items()):
            geo["snapshots"][date] = [i for i in idxs if i < cutoff]

    # 1815-1885 dates that exist as snapshots in the region.
    dates = [
        s["date"] for s in region["snapshots"]
        if "1815-01-01" <= s["date"] <= "1885-12-31"
    ]

    index = {
        (f["properties"]["code"], shape(f["geometry"]).wkb.hex()): i
        for i, f in enumerate(geo["features"])
    }
    for date in dates:
        year = int(date[:4])
        used = MultiPolygon()
        indices = []
        for code, geometry in states_for(year):
            geometry = clean(geometry.difference(used))
            if geometry.is_empty:
                continue
            used = used.union(geometry)
            key = (code, geometry.wkb.hex())
            if key not in index:
                largest = max(parts(geometry), key=lambda p: p.area)
                label = largest.representative_point()
                index[key] = len(geo["features"])
                geo["features"].append({
                    "type": "Feature",
                    "geometry": mapping(geometry),
                    "properties": {
                        "code": code,
                        "name": NAMES.get(code, str(code)),
                        "label": [round(label.y, 4), round(label.x, 4)],
                        "modernSchematic": True,
                    },
                })
            indices.append(index[key])
        geo["snapshots"][date] = indices

    # 1886-1913: derive from CShapes from/to ranges (same rule as expand_modern.py).
    features = geo["features"]
    for snap in region["snapshots"]:
        date = snap["date"]
        if "1886-01-01" <= date <= "1913-12-31":
            geo["snapshots"][date] = [
                i for i, f in enumerate(features)
                if f["properties"].get("from", "9999") <= date <= f["properties"].get("to", "0000")
                and not f["properties"].get("modernSchematic")
            ]

    geo["snapshots"] = {k: geo["snapshots"][k] for k in sorted(geo["snapshots"])}
    GEO.write_text(
        json.dumps(geo, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8"
    )
    total = sum(len(geo["snapshots"][d]) for d in dates)
    print(f"modern-early geometry: {len(geo['features'])} features, {len(dates)} schematic snapshots, {total} refs")


if __name__ == "__main__":
    build()
