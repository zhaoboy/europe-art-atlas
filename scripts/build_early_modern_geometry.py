#!/usr/bin/env python3
"""Generate schematic 1648-1815 territory polygons for the france view.

The atlas coastline comes from Natural Earth; modern country shapes are reused
where a state's core area stayed recognisable. Historic polities (HRE,
Poland-Lithuania, Prussia, Habsburg lands) are drawn from editorial guide
points. Boundaries are deliberately approximate: they show the broad shift of
power between snapshots, not surveyed frontiers.

The generated features are appended to atlas/geometry/france-snapshots.json and
referenced by the 26 early-modern snapshot keys. Re-running replaces only those
generated features, leaving medieval snapshots untouched.
"""
from __future__ import annotations

import json
from pathlib import Path

from shapely import set_precision
from shapely.geometry import MultiPolygon, box, mapping, shape
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
LAND = ROOT / "data/natural-earth-land.geojson"
EUROPE = ROOT / "data/europe-snapshots.json"
GEO = ROOT / "atlas/geometry/france-snapshots.json"
REGION = ROOT / "atlas/regions/france.json"

DATES = [
    "1648", "1649", "1651", "1653", "1659", "1660", "1661", "1665", "1666",
    "1668", "1670", "1672", "1678", "1682", "1683", "1686", "1688", "1689",
    "1690", "1697", "1700", "1701", "1702", "1704", "1706", "1707", "1709",
    "1713", "1714", "1715", "1717", "1720", "1721", "1727", "1733", "1738",
    "1739", "1740", "1742", "1745", "1748", "1755", "1756", "1757", "1759",
    "1760", "1762", "1763", "1768", "1769", "1772", "1773", "1775", "1776", "1778",
    "1781", "1783", "1787", "1789", "1791", "1792", "1793", "1794", "1795",
    "1796", "1797", "1798", "1799", "1800", "1801", "1802", "1804", "1805",
    "1806", "1807", "1809", "1812", "1815",
]


def parts(geometry):
    if geometry.geom_type == "Polygon":
        yield geometry
    elif hasattr(geometry, "geoms"):
        for member in geometry.geoms:
            yield from parts(member)


def clip(land, *coordinates):
    return land.intersection(shape({"type": "Polygon", "coordinates": [list(coordinates)]}))


def modern(code: int, year: str = "1900-01-01"):
    data = json.loads(EUROPE.read_text(encoding="utf-8"))
    for feature in data["features"]:
        props = feature["properties"]
        if props["code"] == code and props["from"] <= year <= props["to"]:
            return shape(feature["geometry"])
    raise KeyError(f"no modern geometry for code {code} at {year}")


def clean(geometry):
    geometry = set_precision(geometry.intersection(LAND), 0.00001)
    polygons = [p for p in parts(geometry) if p.area > 0.0008]
    if not polygons:
        return MultiPolygon()
    return MultiPolygon(polygons)


LAND = unary_union([
    shape(feature["geometry"])
    for feature in json.loads(LAND.read_text(encoding="utf-8"))["features"]
]).intersection(box(-13, 34, 46, 72))


def poly(*coordinates):
    return clean(clip(LAND, *coordinates))


# Stable cores reused across the period.
BASE = {
    1601: clean(modern(220)),
    1602: clean(modern(200)),
    1603: clean(modern(210)),
    1605: clean(modern(230)),
    1606: clean(modern(380, "1910-01-01")),
    1610: clean(modern(640, "1913-06-01")),
    1615: clean(modern(385, "1910-01-01")),  # Norway, under the Danish crown until 1814
}

FINLAND = clean(modern(375, "1920-01-01"))
ICELAND = clean(modern(395, "1900-01-01"))

RUSSIA = poly(
    (22, 50), (28, 50), (32, 50), (38, 47), (43, 48), (46, 52), (46, 60),
    (41, 63), (36, 66), (30, 69), (27, 70), (23, 68), (21, 64), (22, 60),
    (24, 56), (22, 53),
)
HABSBURG = poly(
    (9, 46.5), (13, 46), (16, 45.5), (19, 45.5), (22, 46), (24, 47),
    (25, 48.5), (23, 50), (20, 50.5), (18, 51), (16, 51), (15, 52),
    (13, 51.5), (12, 50), (10, 49.5), (9.5, 48.5),
)
HRE = poly(
    (6, 47.5), (9.5, 47.5), (12, 48), (14, 49), (15, 50.5), (15, 53.5),
    (13, 54.5), (11, 54.5), (9, 53.5), (7, 52.5), (6, 50.5), (5.5, 49.5),
)
RHINE = poly(
    (7, 48), (10, 47.5), (12, 49), (13, 50.5), (12, 52), (10, 52),
    (8, 51), (7, 49.5),
)
OTTOMAN_BALKANS = poly(
    (15, 39), (18, 40), (21, 40), (24, 41), (27, 41), (29, 43),
    (28, 45), (25, 46), (22, 45), (20, 44), (18, 43), (16, 42),
)
PRUSSIA_CORE = poly(
    (18, 53.5), (20, 53.5), (22, 54), (23, 55.5), (21, 56.5), (19, 55.5),
)
SILESIA = poly((15, 50), (17.5, 50.3), (18, 51.2), (16, 51.4), (15, 51))
WEST_PRUSSIA = poly((17, 53.3), (19.3, 53.7), (19.5, 54.8), (17.5, 54.5))
PRUSSIA_1793 = poly((18, 52), (21, 52.3), (21.5, 53.5), (18.5, 53.5))
BALTIC_COAST = poly((21, 56.5), (24, 57), (28, 58.5), (30, 60), (28, 61), (24, 59.5), (22, 58))
RUSSIA_1772 = poly((26, 51), (30, 52), (32, 55), (28, 55.5), (26, 53.5))
RUSSIA_1793 = poly((23, 49), (28, 50), (29, 52), (25, 52), (23, 51))
RUSSIA_1795 = poly((21, 51.5), (25, 51), (26, 53), (22, 53.5))

POLAND = {
    1648: poly(
        (14.5, 49), (17, 49.5), (21, 49.5), (24, 48.5), (26, 49), (29, 50.5),
        (32, 52), (33, 55), (31, 57), (28, 57), (26, 55.5), (24, 55),
        (22, 54.5), (20, 55.5), (18, 54.5), (16, 53), (14.5, 51.5),
    ),
    1772: poly(
        (17.5, 50), (21, 50), (24, 49.5), (26, 50), (27, 51.5), (26, 53),
        (24, 54), (21, 54), (19, 53.5), (17.5, 52),
    ),
    1793: poly(
        (19, 50.5), (23, 50.5), (25, 51.5), (24, 53), (21, 53.5), (19, 52.5),
    ),
}

FRENCH_EXPAND = poly(
    (2.5, 49.5), (6, 49.5), (7.5, 50), (8, 49), (9, 48.5), (8, 47),
    (7, 47), (6, 48), (4, 49),
)
FRENCH_ITALY = poly((7, 44), (10, 44), (12, 45), (12, 46), (9, 46.5), (7, 45.5))
FRENCH_GERMANY = poly(
    (8, 48), (11, 47.5), (14, 48), (15, 50), (13, 51.5), (10, 51),
    (8, 49.5),
)
FRENCH_ILLYRIA = poly((13, 44), (16, 43), (19, 42.5), (18, 44.5), (15, 46), (13, 45.5))


def france_for(year: int):
    base = BASE[1601]
    if year < 1792:
        return base
    if year == 1792:
        return clean(base.union(FRENCH_EXPAND))
    if year in (1793, 1795):
        return clean(base.union(FRENCH_EXPAND).union(FRENCH_ITALY))
    if year in (1797, 1799):
        return clean(base.union(FRENCH_EXPAND).union(FRENCH_ITALY).union(FRENCH_GERMANY))
    if year in (1804, 1806, 1812):
        return clean(base.union(FRENCH_EXPAND).union(FRENCH_ITALY)
                     .union(FRENCH_GERMANY).union(FRENCH_ILLYRIA))
    return base  # 1815: Bourbon restoration within the older French extent


def prussia_for(year: int):
    if year < 1701:
        return None
    g = PRUSSIA_CORE
    if year >= 1740:
        g = g.union(SILESIA)
    if year >= 1772:
        g = g.union(WEST_PRUSSIA)
    if year >= 1793:
        g = g.union(PRUSSIA_1793)
    return clean(g)


def russia_for(year: int):
    g = RUSSIA
    if year >= 1721:
        g = g.union(BALTIC_COAST)
    if year >= 1772:
        g = g.union(RUSSIA_1772)
    if year >= 1793:
        g = g.union(RUSSIA_1793)
    if year >= 1795:
        g = g.union(RUSSIA_1795)
    return clean(g)


def poland_for(year: int):
    if year >= 1795:
        return None
    if year >= 1793:
        return POLAND[1793]
    if year >= 1772:
        return POLAND[1772]
    return POLAND[1648]


def sweden_for(year: int):
    g = BASE[1606]
    if year <= 1721:
        g = g.union(FINLAND).union(BALTIC_COAST)
    return clean(g)


def denmark_for(year: int):
    return clean(BASE[1615].union(ICELAND))


def state_for(year: int):
    """Ordered list: earlier entries win where schematic shapes overlap."""
    if year < 1792 or year == 1815:
        france_code = 1601  # Kingdom
    elif year < 1804:
        france_code = 1613  # First Republic
    else:
        france_code = 1612  # First Empire
    codes = [
        (france_code, france_for(year)),
        (1602, BASE[1602]),
        (1605, BASE[1605]),
        (1603, BASE[1603] if year < 1797 else MultiPolygon()),
        (1606, sweden_for(year)),
        (1615, denmark_for(year)),
        (1604, HABSBURG),
    ]
    prussia = prussia_for(year)
    if prussia is not None and not prussia.is_empty:
        codes.append((1608, prussia))
    poland = poland_for(year)
    if poland is not None and not poland.is_empty:
        codes.append((1609, poland))
    russia = russia_for(year)
    if not russia.is_empty:
        codes.append((1607, russia))
    if year <= 1804:
        codes.append((1611, HRE))
    elif year <= 1812:
        codes.append((1614, RHINE))
    codes.append((1610, clean(BASE[1610].union(OTTOMAN_BALKANS))))
    return codes


def build() -> None:
    geo = json.loads(GEO.read_text(encoding="utf-8"))
    region = json.loads(REGION.read_text(encoding="utf-8"))
    names = {t["code"]: t.get("name", t.get("article", str(t["code"])))
             for t in region["territories"]}

    generated = [
        i for i, feature in enumerate(geo["features"])
        if feature.get("properties", {}).get("emSchematic")
    ]
    if generated:
        cutoff = min(generated)
        geo["features"] = geo["features"][:cutoff]
        for date in DATES:
            geo["snapshots"].pop(date, None)
        # All surviving snapshots point at features before the generated tail.
        for date, indexes in list(geo["snapshots"].items()):
            geo["snapshots"][date] = [i for i in indexes if i < cutoff]

    index = {
        (f["properties"]["code"], shape(f["geometry"]).wkb.hex()): i
        for i, f in enumerate(geo["features"])
    }
    for date in DATES:
        year = int(date)
        used = MultiPolygon()
        indices = []
        for code, geometry in state_for(year):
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
                        "name": names.get(code, str(code)),
                        "label": [round(label.y, 4), round(label.x, 4)],
                        "emSchematic": True,
                    },
                })
            indices.append(index[key])
        geo["snapshots"][date] = indices

    GEO.write_text(json.dumps(geo, ensure_ascii=False, separators=(",", ":")) + "\n",
                   encoding="utf-8")
    print(f"early-modern geometry: {len(geo['features'])} features, "
          f"{len(DATES)} snapshots, {sum(len(geo['snapshots'][d]) for d in DATES)} references")


if __name__ == "__main__":
    build()
