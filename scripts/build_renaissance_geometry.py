#!/usr/bin/env python3
"""Generate schematic Renaissance & Reformation (1454-1647) territory polygons
for the france view.

The generated features are inserted as a contiguous ``renSchematic`` block
between the hand-drawn + medieval block and the ``emSchematic`` early-modern
tail of france-snapshots.json. Re-running this script replaces only its own
renSchematic block and remaps the snapshot indices of the other blocks, so it
coexists idempotently with build_medieval_geometry.py and
build_early_modern_geometry.py regardless of run order.

Boundaries are deliberately approximate: they show the broad political shape
of Europe during the Renaissance, Reformation and Wars of Religion, not
surveyed frontiers.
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
REGION = ROOT / "atlas/regions/france.json"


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
FRANCE = poly(
    (-5.1, 43.4), (-1.7, 43.3), (3.0, 42.9), (7.6, 43.7), (8.0, 45.0),
    (7.6, 47.5), (8.2, 49.0), (6.5, 50.2), (5.0, 51.0), (3.5, 51.5),
    (1.5, 50.9), (-1.6, 49.8), (-4.8, 48.5),
)
FRANCE_N = poly(
    (-1.8, 48.6), (1.5, 49.0), (3.5, 50.0), (4.5, 50.2), (4.2, 49.0),
    (2.8, 48.1), (1.4, 47.6), (-0.6, 47.8),
)
FRANCE_ITALY = poly(  # French footing in northern Italy (Milanese)
    (6.5, 45.0), (9.5, 45.2), (9.8, 44.4), (7.6, 44.2),
)
ENGLAND = poly((-6.0, 50.0), (-3.0, 50.7), (1.7, 51.0), (1.7, 53.0), (-1.0, 55.9), (-3.0, 58.6), (-6.0, 57.0))
SCOTLAND = poly((-6.0, 54.8), (-2.0, 55.0), (-1.8, 56.0), (-3.0, 58.7), (-5.5, 58.6), (-6.0, 56.0))
SPAIN = poly(
    (-9.5, 43.7), (-8.0, 43.8), (-1.8, 43.4), (3.2, 42.4), (3.2, 41.0),
    (0.9, 39.5), (-0.5, 38.3), (-2.2, 36.7), (-5.6, 36.0), (-9.0, 37.0),
)
SPAIN_ITALY = poly((8.0, 44.2), (10.5, 45.0), (12.3, 45.6), (12.0, 46.4), (9.0, 46.2), (7.9, 45.2))
HRE = poly(
    (6.0, 47.6), (10.0, 47.6), (13.0, 48.5), (15.0, 50.0), (14.5, 52.8),
    (11.0, 53.8), (8.0, 53.6), (6.5, 51.5), (6.0, 49.0),
)
HABSBURG = poly(
    (9.0, 46.6), (13.0, 46.7), (16.5, 47.0), (17.0, 48.5), (16.0, 49.5),
    (13.0, 49.0), (11.0, 48.0), (9.5, 47.5),
)
PAPAL = poly((10.0, 43.0), (13.5, 43.0), (13.7, 44.6), (12.6, 45.2), (10.5, 44.6), (9.6, 43.5))
TUSCANY = poly((10.0, 44.5), (11.8, 44.6), (11.9, 43.2), (11.0, 42.6), (10.1, 42.9))
VENICE = poly((11.9, 45.4), (13.0, 45.9), (13.4, 46.6), (12.3, 46.7), (11.6, 45.6))
MILAN = poly((8.6, 45.6), (10.2, 45.5), (10.5, 46.3), (9.0, 46.4), (8.5, 45.8))
NAPLES = poly((14.0, 41.0), (16.0, 41.5), (18.4, 40.5), (17.0, 39.0), (15.0, 38.9), (13.6, 40.0))
SAVOY = poly((6.0, 45.0), (7.6, 45.2), (7.5, 46.3), (6.2, 46.2))
SWITZERLAND = poly((5.9, 46.1), (9.5, 46.0), (10.5, 47.0), (9.4, 47.8), (7.2, 47.7), (6.0, 47.0))
OTTOMAN_BALKANS = poly((14.0, 42.0), (20.0, 41.5), (28.0, 41.0), (28.5, 44.5), (22.0, 45.5), (17.0, 46.0), (14.5, 45.5), (13.0, 44.0))
OTTOMAN_HUNGARY = poly((18.5, 45.5), (22.5, 46.5), (21.0, 48.5), (17.0, 48.5), (16.0, 46.5))
SPAIN = poly((-9.5, 43.0), (-1.8, 43.4), (3.0, 42.4), (3.2, 40.0), (-0.5, 38.0), (-6.0, 36.0), (-9.5, 37.0))
PORTUGAL = poly((-9.5, 42.0), (-6.2, 42.0), (-6.5, 37.0), (-9.5, 37.0))
ENGLAND = poly((-5.0, 50.0), (1.7, 51.0), (1.4, 52.9), (-1.0, 54.0), (-3.0, 55.0), (-5.0, 53.0))
SCOTLAND = poly((-5.5, 55.0), (-2.0, 55.0), (-1.8, 57.5), (-3.0, 58.7), (-5.0, 58.4))
NETHERLANDS = poly((3.4, 51.4), (7.2, 51.9), (7.1, 53.5), (5.0, 53.5), (3.4, 52.3))
HRE = poly((6.0, 47.5), (12.5, 47.5), (15.0, 49.0), (14.5, 53.0), (10.0, 54.0), (7.5, 53.5), (6.0, 51.0))
DENMARK = poly((8.0, 54.5), (12.5, 54.5), (12.5, 57.5), (10.0, 57.7), (8.0, 56.0))
SWEDEN = poly((12.0, 56.0), (18.5, 56.0), (19.0, 60.0), (17.0, 64.0), (14.0, 64.0), (12.0, 60.0))
POLAND = poly((14.5, 49.0), (23.5, 49.0), (24.0, 54.0), (19.0, 54.5), (14.5, 53.0))
MUSCOVY = poly((27.0, 50.0), (40.0, 50.0), (44.0, 55.0), (38.0, 60.0), (30.0, 59.0), (27.0, 56.0))

# Names keyed by territory code (from france.json territories).
NAMES = {
    1601: "法兰西王国", 1602: "英格兰与不列颠", 1603: "荷兰共和国",
    1604: "哈布斯堡君主国", 1605: "西班牙王国", 1606: "瑞典王国",
    1607: "俄罗斯帝国", 1609: "波兰立陶宛联邦", 1610: "奥斯曼帝国",
    1611: "神圣罗马帝国",
    1510: "教皇国", 1511: "佛罗伦萨共和国", 1512: "威尼斯共和国",
    1513: "米兰公国", 1514: "那不勒斯王国", 1515: "萨伏依公国",
    1516: "瑞士联邦", 1517: "匈牙利王国", 1518: "葡萄牙王国",
    1519: "丹麦—挪威", 1520: "乌尔比诺公国", 1521: "苏格兰王国",
}


def era(year: int) -> list[tuple[int, object]]:
    """Ordered (code, geometry) list: earlier entries win on overlap."""
    base = [(1601, FRANCE), (1602, ENGLAND.union(SCOTLAND)), (1605, SPAIN),
            (1611, HRE), (1510, PAPAL), (1512, VENICE), (1609, POLAND),
            (1607, MUSCOVY), (1610, OTTOMAN_BALKANS)]
    if year < 1500:
        # Italian Wars early: France establishes a Milanese footing.
        return [(1601, FRANCE.union(FRANCE_ITALY)), (1602, ENGLAND.union(SCOTLAND)),
                (1605, SPAIN), (1611, HRE), (1510, PAPAL), (1513, MILAN),
                (1512, VENICE), (1514, NAPLES), (1511, TUSCANY), (1515, SAVOY),
                (1516, SWITZERLAND), (1610, OTTOMAN_BALKANS)]
    if year < 1530:
        # Habsburg-Valois wars; Spain dominates Italy.
        spain = SPAIN.union(SPAIN_ITALY).union(MILAN)
        return [(1601, FRANCE), (1602, ENGLAND.union(SCOTLAND)), (1605, spain),
                (1604, HABSBURG), (1611, HRE), (1510, PAPAL), (1512, VENICE),
                (1514, NAPLES), (1511, TUSCANY), (1515, SAVOY), (1516, SWITZERLAND),
                (1610, OTTOMAN_BALKANS), (1609, POLAND), (1607, MUSCOVY)]
    if year < 1560:
        # Reformation solidifies; Ottoman into Hungary.
        spain = SPAIN.union(SPAIN_ITALY).union(MILAN).union(NAPLES)
        return [(1601, FRANCE), (1602, ENGLAND), (1605, spain), (1604, HABSBURG),
                (1611, HRE), (1510, PAPAL), (1512, VENICE), (1511, TUSCANY),
                (1515, SAVOY), (1516, SWITZERLAND), (1610, OTTOMAN_BALKANS.union(OTTOMAN_HUNGARY)),
                (1519, DENMARK.union(SWEDEN)), (1606, SWEDEN), (1609, POLAND), (1607, MUSCOVY)]
    if year < 1600:
        # Wars of Religion; Dutch Republic emerges.
        spain = SPAIN.union(SPAIN_ITALY).union(MILAN).union(NAPLES)
        return [(1601, FRANCE), (1602, ENGLAND.union(SCOTLAND)), (1605, spain),
                (1603, NETHERLANDS), (1604, HABSBURG), (1611, HRE), (1510, PAPAL),
                (1512, VENICE), (1511, TUSCANY), (1515, SAVOY), (1516, SWITZERLAND),
                (1610, OTTOMAN_BALKANS.union(OTTOMAN_HUNGARY)), (1606, SWEDEN),
                (1519, DENMARK), (1609, POLAND), (1607, MUSCOVY)]
    if year < 1625:
        # Iberian union; Thirty Years' War begins.
        spain = SPAIN.union(PORTUGAL).union(SPAIN_ITALY).union(MILAN).union(NAPLES)
        return [(1601, FRANCE), (1602, ENGLAND.union(SCOTLAND)), (1605, spain),
                (1603, NETHERLANDS), (1604, HABSBURG), (1611, HRE), (1510, PAPAL),
                (1512, VENICE), (1511, TUSCANY), (1515, SAVOY), (1516, SWITZERLAND),
                (1610, OTTOMAN_BALKANS.union(OTTOMAN_HUNGARY)), (1606, SWEDEN),
                (1519, DENMARK), (1609, POLAND), (1607, MUSCOVY)]
    # 1625+ Sweden and France intervene; Portugal restores 1640.
    spain = SPAIN.union(SPAIN_ITALY).union(MILAN).union(NAPLES)
    return [(1601, FRANCE), (1602, ENGLAND.union(SCOTLAND)), (1605, spain),
            (1603, NETHERLANDS), (1604, HABSBURG), (1611, HRE), (1510, PAPAL),
            (1512, VENICE), (1511, TUSCANY), (1515, SAVOY), (1516, SWITZERLAND),
            (1610, OTTOMAN_BALKANS.union(OTTOMAN_HUNGARY)), (1606, SWEDEN),
            (1519, DENMARK), (1609, POLAND), (1607, MUSCOVY)]


def build() -> None:
    geo = json.loads(GEO.read_text(encoding="utf-8"))
    region = json.loads(REGION.read_text(encoding="utf-8"))
    names = {t["code"]: t.get("article", str(t["code"])) for t in region["territories"]}
    names = {**NAMES, **names}

    feats = geo["features"]

    # Snapshot dates to generate: every renaissance date in the france region.
    dates = sorted({s["date"] for s in region["snapshots"] if 1454 <= int(s["date"]) <= 1647})

    # Strip any previous renSchematic block, remapping indices that pointed
    # past it (they shift back by the removed count).
    ren_idx = [i for i, f in enumerate(feats) if f.get("properties", {}).get("renSchematic")]
    if ren_idx:
        start, end = min(ren_idx), max(ren_idx) + 1
        removed = end - start
        del feats[start:end]
        for date, indexes in list(geo["snapshots"].items()):
            geo["snapshots"][date] = [
                (i - removed if i >= end else i) for i in indexes if not (start <= i < end)
            ]

    # Insertion point: before the emSchematic tail (after hand-drawn + medieval).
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
                        "name": names.get(code, str(code)),
                        "label": [round(label.y, 4), round(label.x, 4)],
                        "renSchematic": True,
                    },
                })
            indices.append(found)
        geo["snapshots"][date] = indices

    # em indices shift forward by the number of inserted ren features.
    if new_features:
        for date, indexes in list(geo["snapshots"].items()):
            if date in dates:
                continue
            geo["snapshots"][date] = [i + len(new_features) if i >= insert_at else i for i in indexes]
        feats[insert_at:insert_at] = new_features

    GEO.write_text(json.dumps(geo, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"renaissance geometry: +{len(new_features)} features, "
          f"{len(dates)} snapshots, total {len(feats)} features")


if __name__ == "__main__":
    build()
