#!/usr/bin/env python3
"""Generate schematic medieval (476-1453) territory polygons for the france view.

The generated features are inserted as a contiguous ``medSchematic`` block
between the hand-drawn medieval features and the ``emSchematic`` early-modern
tail of france-snapshots.json. Because the early-modern builder truncates at
the first emSchematic feature, re-running it preserves this medieval block.
Re-running this script replaces only its own medSchematic block.

Boundaries are deliberately approximate: they show the broad political shape
of Western Europe across the Middle Ages, not surveyed frontiers.
"""
from __future__ import annotations

import json
from pathlib import Path

from shapely import set_precision
from shapely.geometry import MultiPolygon, box, mapping, shape
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
LAND_SRC = ROOT / "data/natural-earth-land.geojson"
GEO = ROOT / "atlas/geometry/france-snapshots.json"

# All medieval snapshot dates in the france region (hand-drawn + this wave).
# Only dates flagged with a medSchematic block are generated here; the
# hand-drawn core dates below are left to build_france_snapshots.py.
HANDDRAWN = {
    "0486", "0650", "0843", "0900", "0911", "0927", "0987",
    "1086", "1189", "1204", "1303", "1429", "1453",
}


def parts(geometry):
    if geometry.geom_type == "Polygon":
        yield geometry
    elif hasattr(geometry, "geoms"):
        for member in geometry.geoms:
            yield from parts(member)


def clip(land, *coordinates):
    return land.intersection(shape({"type": "Polygon", "coordinates": [list(coordinates)]}))


def clean(geometry):
    geometry = set_precision(geometry.intersection(LAND), 0.00001)
    polygons = [p for p in parts(geometry) if p.area > 0.0008]
    if not polygons:
        return MultiPolygon()
    return MultiPolygon(polygons)


LAND = unary_union([
    shape(feature["geometry"])
    for feature in json.loads(LAND_SRC.read_text(encoding="utf-8"))["features"]
]).intersection(box(-13, 34, 46, 72))


def poly(*coordinates):
    return clean(clip(LAND, *coordinates))


# --- Broad, stable guide shapes ------------------------------------------------
FRANCIA = poly(
    (-5.6, 43), (-1.8, 43.3), (0.5, 42.9), (3.3, 42.6), (7.6, 43.7),
    (8.7, 45.2), (8.0, 47.5), (8.5, 49.7), (6.6, 50.6), (5.0, 51.7),
    (3.5, 52.1), (-1, 51.6), (-5.6, 49.5),
)
NEUSTRIA = poly(
    (-5.6, 46.5), (-1.2, 46.8), (1.5, 47.3), (3.7, 48.4), (4.7, 49.2),
    (4.0, 50.5), (2.6, 51.0), (-1, 50.8), (-5.6, 49.3),
)
AUSTRASIA = poly(
    (3.6, 46.2), (6.2, 46.0), (8.4, 47.0), (9.2, 49.5), (8.4, 51.5),
    (6.4, 51.3), (4.6, 50.4), (4.0, 49.2), (4.7, 48.4), (3.7, 47.3),
)
AQUITAINE = poly((-1.6, 46.7), (2.2, 46.8), (4.9, 46.4), (6.5, 46.2), (8.0, 45), (8, 42), (-1.6, 42))
BURGUNDY = poly(
    (3.0, 46.6), (5.4, 48.1), (7.4, 47.4), (7.5, 44.3), (5.3, 43.8),
    (4.2, 44.2), (3.5, 45.4),
)
BRITTANY = poly((-6, 49.1), (-1.4, 48.8), (-1.1, 48.0), (-1.5, 47.1), (-2.4, 47.0), (-6, 47.4))
PROVENCE = poly((4.5, 44.8), (6.0, 45.1), (7.7, 44.6), (7.8, 42.9), (4.4, 43.1))
NORMANDY = poly((-1.2, 49.7), (1.6, 50.1), (1.8, 49.2), (1.3, 48.9), (0.6, 48.9), (0.1, 49.2), (-0.2, 49.5))
FLANDERS = poly((1.8, 51.4), (3.8, 51.3), (3.6, 50.4), (2.3, 50.6))
CHAMPAGNE = poly((2.9, 49.6), (4.9, 49.1), (5.5, 48.1), (4.5, 47.8), (3.1, 48.6))
ANJOU = poly((-0.6, 47.6), (1.4, 47.6), (1.2, 46.2), (-0.4, 46.3))
TOULOUSE = poly((0.0, 44.4), (4.1, 44.0), (3.4, 42.9), (0.7, 43.3))
CAPET = poly((1.1, 49.3), (2.9, 49.3), (3.4, 48.1), (2.8, 47.3), (1.4, 47.6), (1.0, 48.4))
LORRAINE = poly((5.0, 49.5), (6.8, 49.6), (6.6, 48.6), (5.2, 48.5))
ITALY_N = poly((7.5, 44.0), (10.0, 44.0), (12.5, 45.5), (12.5, 46.5), (9.0, 46.6), (7.5, 45.5))
GERMANY = poly((6.0, 47.5), (12.0, 47.5), (14.5, 49.0), (14.0, 52.5), (10.0, 53.5), (7.0, 52.5), (6.0, 50.0))

# Names keyed by territory code (from france.json territories).
NAMES = {
    1110: "克洛维治下的法兰克人", 1111: "西哥特王国", 1112: "勃艮第",
    1113: "纽斯特里亚", 1114: "奥斯特拉西亚", 1115: "阿基坦",
    1120: "西法兰克王国", 1121: "布列塔尼", 1122: "勃艮第与普罗旺斯",
    1123: "中法兰克王国西部", 1124: "普罗旺斯伯国", 1130: "法兰西王室领地",
    1132: "诺曼底公国", 1133: "阿基坦公国", 1134: "安茹伯国",
    1135: "佛兰德伯国", 1136: "香槟伯国", 1137: "勃艮第公国",
    1138: "图卢兹伯国", 1140: "勃艮第公爵领地", 1141: "英方控制区",
    1611: "神圣罗马帝国",
}


def era(year: int) -> list[tuple[int, object]]:
    """Ordered (code, geometry) list: earlier entries win on overlap."""
    if year < 600:
        return [(1110, FRANCIA), (1111, AQUITAINE), (1112, BURGUNDY), (1121, BRITTANY)]
    if year < 700:
        return [(1113, NEUSTRIA), (1114, AUSTRASIA), (1112, BURGUNDY), (1115, AQUITAINE), (1121, BRITTANY)]
    if year < 840:  # Carolingian high empire
        return [(1120, FRANCIA.difference(BRITTANY)), (1121, BRITTANY), (1122, BURGUNDY), (1124, PROVENCE)]
    if year < 900:  # post-Verdun
        return [(1120, NEUSTRIA), (1123, LORRAINE), (1114, GERMANY), (1122, BURGUNDY), (1124, PROVENCE), (1121, BRITTANY)]
    if year < 987:  # late Carolingian, Normandy rising
        return [(1120, FRANCIA.difference(BRITTANY).difference(NORMANDY)), (1121, BRITTANY),
                (1122, BURGUNDY), (1132, NORMANDY), (1124, PROVENCE)]
    if year < 1154:  # early Capet with great fiefs
        return [(1130, CAPET), (1121, BRITTANY), (1132, NORMANDY), (1133, AQUITAINE),
                (1134, ANJOU), (1135, FLANDERS), (1136, CHAMPAGNE), (1137, BURGUNDY),
                (1138, TOULOUSE), (1124, PROVENCE)]
    if year < 1214:  # Plantagenet "Angevin empire" zenith
        return [(1130, CAPET), (1121, BRITTANY), (1132, NORMANDY), (1133, AQUITAINE),
                (1134, ANJOU), (1135, FLANDERS), (1136, CHAMPAGNE), (1137, BURGUNDY),
                (1138, TOULOUSE), (1124, PROVENCE)]
    if year < 1337:  # Capetian consolidation after Bouvines
        return [(1130, FRANCIA.difference(unary_union([BRITTANY, FLANDERS, BURGUNDY, AQUITAINE, PROVENCE]))),
                (1121, BRITTANY), (1135, FLANDERS), (1137, BURGUNDY), (1133, AQUITAINE),
                (1138, TOULOUSE), (1124, PROVENCE)]
    if year < 1450:  # Hundred Years' War
        english = NORMANDY.union(poly((0.5, 49.8), (2.5, 50.5), (4.2, 50.2), (4.0, 49.1),
                                      (3.1, 48.7), (2.3, 48.1), (1.4, 48.1), (0.2, 48.5)))
        royal = FRANCIA.difference(unary_union([BRITTANY, BURGUNDY, FLANDERS, AQUITAINE, PROVENCE, english]))
        return [(1130, royal), (1121, BRITTANY), (1140, BURGUNDY), (1141, english),
                (1135, FLANDERS), (1133, AQUITAINE), (1124, PROVENCE)]
    # 1450+ Valois victory, Burgundy ascendant
    royal = FRANCIA.difference(unary_union([BRITTANY, BURGUNDY, FLANDERS, PROVENCE]))
    return [(1130, royal), (1121, BRITTANY), (1140, BURGUNDY), (1135, FLANDERS), (1124, PROVENCE)]


def build() -> None:
    geo = json.loads(GEO.read_text(encoding="utf-8"))
    feats = geo["features"]

    # Snapshot dates to generate: every france medieval date that is not hand-drawn.
    region = json.loads((ROOT / "atlas/regions/france.json").read_text(encoding="utf-8"))
    dates = sorted(
        {s["date"] for s in region["snapshots"] if 476 <= int(s["date"]) <= 1453}
        - HANDDRAWN
    )

    # Strip any previous medSchematic block, remapping snapshot indices that
    # pointed into the em block (which shifts back by the removed count).
    med_idx = [i for i, f in enumerate(feats) if f.get("properties", {}).get("medSchematic")]
    if med_idx:
        start, end = min(med_idx), max(med_idx) + 1
        removed = end - start
        del feats[start:end]
        for date, indexes in list(geo["snapshots"].items()):
            geo["snapshots"][date] = [
                (i - removed if i >= end else i) for i in indexes if not (start <= i < end)
            ]

    # Insertion point: after hand-drawn features, before emSchematic tail.
    em_idx = [i for i, f in enumerate(feats) if f.get("properties", {}).get("emSchematic")]
    insert_at = min(em_idx) if em_idx else len(feats)

    index = {
        (f["properties"]["code"], shape(f["geometry"]).wkb.hex()): i
        for i, f in enumerate(feats)
    }
    new_features: list[dict] = []
    for date in dates:
        year = int(date)
        used = MultiPolygon()
        indices = []
        for code, geometry in era(year):
            geometry = clean(geometry.difference(used))
            if geometry.is_empty:
                continue
            used = used.union(geometry)
            key = (code, geometry.wkb.hex())
            found = index.get(key)
            if found is None:
                largest = max(parts(geometry), key=lambda p: p.area)
                label = largest.representative_point()
                found = insert_at + len(new_features)
                index[key] = found
                new_features.append({
                    "type": "Feature",
                    "geometry": mapping(geometry),
                    "properties": {
                        "code": code,
                        "name": NAMES.get(code, str(code)),
                        "label": [round(label.y, 4), round(label.x, 4)],
                        "medSchematic": True,
                    },
                })
            indices.append(found)
        geo["snapshots"][date] = indices

    # em indices shift forward by the number of inserted med features.
    if new_features:
        for date, indexes in list(geo["snapshots"].items()):
            if date in dates:
                continue
            geo["snapshots"][date] = [i + len(new_features) if i >= insert_at else i for i in indexes]
        feats[insert_at:insert_at] = new_features

    GEO.write_text(json.dumps(geo, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"medieval geometry: +{len(new_features)} features, "
          f"{len(dates)} snapshots, total {len(feats)} features")


if __name__ == "__main__":
    build()
