"""Build schematic Persian and neighboring territories on the atlas coastline."""

import json

from shapely import set_precision
from shapely.geometry import MultiPolygon, box, mapping, shape
from shapely.ops import unary_union

from build_england_snapshots import ROOT, clip, parts


def groups(land):
    # Historical coverage follows the sources in atlas/regions/persia.json.
    # These envelopes indicate areas of rule, with the coastline clipped to Natural Earth.
    def region(*coordinates):
        return clip(land, *coordinates)

    media_persis = region(
        (44, 39), (48, 39.1), (52, 37.3), (55.8, 36.9), (57.4, 33),
        (56.8, 27), (51.1, 27.1), (48.1, 30.2), (46.1, 33.1), (43.8, 36.7),
    )
    lydia = region(
        (25.7, 40.1), (28.1, 41.2), (34, 42.1), (35.1, 40.7),
        (34.7, 38.4), (34, 36.8), (31, 35.5), (26.1, 35.4),
    )
    babylonia = region(
        (35, 34.7), (36.6, 36.1), (39.3, 36.7), (42.6, 36.2),
        (44.5, 35), (47.7, 31.7), (48.5, 29.8), (43.7, 29.5),
        (40.4, 31.4), (36.6, 30.6), (34, 31.1),
    )
    western_provinces = region(
        (25.8, 41.7), (28.8, 42.5), (36, 42.4), (40.9, 42.2),
        (44.8, 42), (49.2, 40.5), (47.8, 31), (43.3, 28.8),
        (39.1, 29.7), (35.5, 28.8), (32.6, 30.6), (34.9, 32.1), (26, 35.5),
    )
    egypt = region(
        (25, 32.1), (31.4, 32.2), (35.3, 31.3), (34.7, 28.9),
        (35.7, 25.1), (33.5, 23.8), (31.6, 23.8), (30.4, 26.8), (26.5, 29.2),
    )
    iran = region(
        (44.8, 41.1), (49, 40.5), (53.8, 37.7), (58.7, 38.9), (61.3, 38),
        (63.9, 34.8), (63.2, 30.3), (65, 26.6), (60.1, 24.5),
        (56.6, 24.9), (50, 26.5), (46.2, 29.5), (44.8, 33), (43.2, 36),
    )
    eastern_provinces = region(
        (55.4, 37.3), (58.9, 39.7), (63, 40.3), (67, 41.2), (70.5, 40.5),
        (71.9, 37), (73.8, 35), (72.4, 30), (69.5, 25.1), (62.8, 24.4),
        (58.6, 27.3), (56.4, 32.8),
    )
    cyprus = land.intersection(box(32, 34.4, 34.8, 35.8))
    thrace = region(
        (24.6, 40.6), (25.5, 42.4), (28.5, 43), (29.5, 41.3), (27.9, 39.9),
    )
    cyrus = unary_union([media_persis, iran.intersection(box(44, 24, 58.5, 41)),
                         western_provinces, babylonia])
    cambyses = unary_union([cyrus, iran, egypt, cyprus])
    achaemenid = unary_union([cambyses, eastern_provinces, thrace])
    macedonian_west = unary_union([egypt, cyprus, region(
        (21.4, 39.6), (23.1, 41.8), (29.2, 42.7), (36.3, 42.6),
        (39.2, 40.5), (38.8, 37.8), (39.7, 35.8), (38.9, 34.3),
        (37.2, 32.1), (35.3, 30.1), (32.8, 30), (26.6, 34.6), (22.2, 37.7),
    )])

    seleucid = unary_union([iran, eastern_provinces.intersection(box(54, 24, 70.6, 42)),
                            babylonia, region((30.2, 39.6), (34.7, 40.4), (38.3, 39.4),
                            (42.1, 37), (38.9, 33), (35.3, 35.9), (31.8, 37.3))])
    bactria = region(
        (62.5, 36.3), (64.3, 38.9), (68.2, 39.6), (71.6, 37.7), (69.2, 35.2),
        (65, 34.5),
    )
    parthian_core = region(
        (55.5, 36.3), (56, 38.7), (58.7, 39.1), (60.9, 38.2), (61.6, 36.3),
        (58.8, 34.9),
    )
    mesopotamia = region(
        (39.3, 36.1), (41.1, 37.3), (44, 37.2), (46.3, 35.5), (49, 30.2),
        (47.4, 28.5), (43.5, 30.4), (41.1, 33.8),
    )
    parthia = unary_union([iran, mesopotamia, parthian_core])
    roman_syria = region(
        (34.7, 37.7), (37.2, 38.3), (40, 37.5), (39.8, 35.9),
        (37.4, 34.2), (36.3, 32.6), (34.3, 33.2),
    )
    trajan_occupation = region(
        (39, 36.5), (41.8, 38.1), (43.8, 37.5), (44.3, 36),
        (45.2, 33.4), (44.7, 32.7), (43.1, 33.1), (41.1, 34.5),
    )
    ardeshir_core = region(
        (47.4, 31.6), (49.9, 32.6), (53.2, 31.8), (56.3, 29.4),
        (56.7, 26.3), (50.7, 26.6), (48.2, 29.2),
    )
    sasanian = parthia.union(region(
        (57.3, 35.8), (61.7, 36.4), (64.8, 34.8), (64, 32.5),
        (66.7, 29.3), (66.3, 25.9), (61.4, 25.1), (59.2, 28.7),
    ))
    nisibis = region(
        (39.35, 37.35), (40.5, 37.9), (42.25, 37.45), (42.1, 36.8),
        (41.04, 36.5), (39.75, 36),
    )

    return {
        -550: [(1504, lydia), (1505, babylonia), (1500, media_persis)],
        -539: [(1500, cyrus), (1506, egypt)],
        -525: [(1500, cambyses)],
        -508: [(1500, achaemenid)],
        -480: [(1500, achaemenid)],
        -331: [(1210, macedonian_west), (1500, achaemenid.difference(thrace))],
        -301: [(1212, seleucid)],
        -238: [(1501, parthian_core), (1507, bactria), (1212, seleucid)],
        -141: [(1501, parthia), (1212, roman_syria)],
        -53: [(1501, parthia), (1508, roman_syria)],
        117: [(1509, trajan_occupation), (1501, parthia), (1508, roman_syria)],
        224: [(1502, ardeshir_core), (1503, parthia)],
        260: [(1508, roman_syria.union(nisibis)), (1502, sasanian)],
        363: [(1502, sasanian.union(nisibis.intersection(box(40.65, 35, 43.5, 38)))),
              (1508, roman_syria.union(nisibis))],
    }


def build():
    land = shape(json.loads((ROOT / "data/aegean-land.geojson").read_text()))
    result = {"features": [], "snapshots": {}}
    indexes = {}
    for year, regions in groups(land).items():
        date = f"-{abs(year):04}" if year < 0 else f"{year:04}"
        result["snapshots"][date] = []
        used = MultiPolygon()
        for code, geometry in regions:
            polygons = MultiPolygon(list(parts(set_precision(geometry.difference(used), 0.00001))))
            if polygons.is_empty or not polygons.is_valid:
                raise ValueError(f"Invalid geometry for {date} {code}")
            used = used.union(polygons)
            key = (code, polygons.wkb)
            if key not in indexes:
                label = max(polygons.geoms, key=lambda polygon: polygon.area).representative_point()
                indexes[key] = len(result["features"])
                result["features"].append({
                    "type": "Feature",
                    "geometry": mapping(polygons),
                    "properties": {"code": code, "label": [round(label.y, 4), round(label.x, 4)]},
                })
            result["snapshots"][date].append(indexes[key])
    (ROOT / "data/persia-snapshots.json").write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n",
    )


if __name__ == "__main__":
    build()
