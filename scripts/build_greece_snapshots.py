"""Build schematic ancient Greek and Hellenistic map regions on the shared land layer."""

import argparse
import json
from pathlib import Path

from shapely import set_precision
from shapely.geometry import MultiPolygon, Point, box, mapping, shape
from shapely.ops import unary_union

from build_england_snapshots import INPUT, ROOT, clip, parts


def read_land(path):
    return unary_union([
        shape(feature["geometry"])
        for feature in json.loads(path.read_text())["features"]
    ])


def build(detail_path):
    detailed_extent = box(12, 29, 37, 43)
    land = read_land(INPUT).difference(detailed_extent).union(
        read_land(detail_path).intersection(detailed_extent)
    )
    (ROOT / "data/aegean-land.geojson").write_text(
        json.dumps(mapping(set_precision(land, 0.00001)), separators=(",", ":")) + "\n",
    )

    def region(*coordinates):
        return clip(land, *coordinates)

    crete = land.intersection(box(23.35, 34.8, 26.40, 35.8))
    cyclades = land.intersection(box(24.05, 36.27, 26.15, 37.90))
    minoan = crete.union(cyclades)
    mycenaean = region(
        (20.65, 36.0), (23.20, 35.82), (24.55, 37.90), (24.62, 38.95),
        (23.33, 39.77), (21.59, 39.57), (20.92, 38.37),
    )
    attica = region(
        (23.06, 38.03), (23.32, 38.23), (23.57, 38.30), (24.17, 38.31),
        (24.38, 37.68), (23.85, 37.59), (23.28, 37.88),
    )
    sparta = region(
        (21.48, 36.33), (22.96, 36.37), (23.13, 37.11), (22.82, 37.43),
        (22.33, 37.42), (21.71, 37.20),
    )
    boeotia = region(
        (22.61, 38.36), (22.76, 38.64), (23.17, 38.63), (23.91, 38.44),
        (23.94, 38.31), (23.55, 38.29), (23.41, 38.18), (23.06, 38.18),
    )
    ionia = region(
        (26.42, 37.33), (27.48, 37.40), (27.62, 37.79), (27.69, 38.23),
        (27.26, 38.73), (26.52, 38.77), (26.24, 38.25),
    )
    macedon = region(
        (21.02, 40.39), (21.19, 41.16), (22.50, 41.42), (23.20, 41.32),
        (24.33, 41.12), (24.83, 40.83), (24.57, 40.02), (22.78, 39.95),
        (22.22, 40.24),
    )
    epirus = region(
        (19.55, 39.45), (19.90, 40.83), (20.65, 40.82), (21.02, 40.37),
        (21.34, 39.60), (21.17, 39.0), (20.48, 38.95),
    )
    syracuse = region(
        (14.48, 36.67), (15.44, 36.69), (15.39, 37.43), (14.87, 37.4), (14.51, 37.10),
    )
    islands = cyclades.union(land.intersection(box(25.80, 37.52, 26.77, 37.91))).union(
        land.intersection(box(25.78, 38.85, 26.68, 39.45))
    )
    islands_415 = islands.difference(box(24.30, 36.59, 24.62, 36.87))
    rhodes = land.intersection(box(27.65, 35.83, 28.40, 36.56))
    sicily = next(polygon for polygon in parts(land) if polygon.covers(Point(14, 37.5)))
    italy = region(
        (6.1, 44.0), (7.31, 45.92), (9.78, 46.2), (12.57, 46.22), (14.35, 45.21),
        (15.64, 43.62), (18.82, 40.6), (18.98, 37.5), (14.99, 37.65), (11.0, 40.10),
    ).difference(sicily)
    greece = region(
        (18.2, 35.91), (23.8, 35.55), (26.14, 36.3), (26.91, 38.50), (26.22, 40.43),
        (24.3, 41.65), (20.43, 41.36), (19.24, 40.63), (18.51, 39.35),
    )
    egypt = region(
        (26.0, 31.63), (28.34, 29.58), (29.57, 27.1), (30.65, 23.7),
        (33.7, 23.60), (35.46, 27.02), (35.18, 30.98), (34.42, 31.65),
        (30.49, 31.98),
    )
    persia = region(
        (25.09, 41.95), (28.75, 42.25), (34.1, 42.17), (44.25, 43.48), (50.54, 40.4),
        (57.71, 41.83), (67.69, 39.5), (72.11, 38.41), (74.68, 34.15),
        (73.20, 29.89), (68.8, 25.44), (60.66, 24.72), (52.22, 25.80),
        (47.6, 29.17), (41.42, 29.80), (36.43, 28.50), (33.01, 29.8),
        (26.46, 35.84),
    ).union(egypt)
    empire = persia.union(macedon).union(greece).union(region(
        (24.0, 42.15), (28.55, 42.60), (29.71, 41.93), (26.45, 40.15), (24.00, 40.5),
    ))
    levant = region((33.81, 32.1), (35.65, 35.44), (36.42, 35.54),
                    (37.05, 34.23), (36.40, 31.22), (35.02, 30.4), (33.76, 30.97))
    ptolemaic = egypt.union(levant).union(land.intersection(box(32.15, 34.48, 34.72, 35.74)))
    lysimachus = region(
        (24.50, 41.06), (25.83, 42.78), (28.53, 42.97), (29.15, 41.78),
        (32.74, 41.71), (33.07, 39.24), (30.29, 38.27), (29.84, 36.50),
        (25.8, 37.10), (25.48, 40.26),
    )
    asia = region(
        (25.58, 40.86), (29.91, 40.72), (30.92, 39.14), (30.97, 37.70),
        (30.3, 36.17), (26.06, 36.32),
    )
    pergamon_small = region(
        (26.3, 39.62), (27.67, 39.60), (28.23, 39.09), (27.81, 38.45), (26.45, 38.64),
    )
    seleucid_301 = persia.difference(ptolemaic).difference(lysimachus)
    seleucid_200 = persia.difference(egypt).difference(pergamon_small)
    seleucid_reduced = seleucid_200.difference(asia).intersection(box(30.7, 26.5, 58.5, 41.8))
    roman_east = greece.union(macedon).union(epirus).union(asia).union(region(
        (29.03, 36.02), (32.54, 37.92), (36.60, 38.43), (40.2, 36.97),
        (41.2, 34.57), (36.05, 29.76), (34.21, 31.19), (30.38, 32.30),
    ))

    archaic = [(1202, attica), (1203, sparta), (1206, syracuse)]
    classical = archaic + [(1208, boeotia), (1209, macedon)]
    persian = classical + [(1205, ionia), (1204, persia)]
    alliance = classical + [(1207, islands), (1204, persia)]
    groups = {
        3000: [(1223, cyclades)],
        2000: [(1200, minoan)],
        1600: [(1200, minoan), (1201, mycenaean)],
        1450: [(1201, mycenaean.union(crete)), (1200, cyclades)],
        1200: [(1201, mycenaean), (1200, crete)],
        950: [],
        776: [(1202, attica), (1203, sparta), (1205, ionia)],
        600: archaic + [(1205, ionia)],
        508: persian,
        490: persian,
        480: persian,
        450: alliance,
        431: alliance,
        415: classical + [(1207, islands_415), (1204, persia)],
        399: classical + [(1204, persia)],
        338: classical + [(1204, persia)],
        334: classical + [(1204, persia)],
        323: [(1214, rhodes), (1210, empire), (1206, syracuse)],
        301: [(1214, rhodes), (1209, macedon), (1211, ptolemaic), (1213, lysimachus),
              (1212, seleucid_301), (1206, syracuse), (1215, epirus)],
        280: [(1214, rhodes), (1209, macedon), (1211, ptolemaic), (1217, pergamon_small),
              (1212, seleucid_301), (1215, epirus), (1206, syracuse), (1216, italy)],
        200: [(1214, rhodes), (1209, macedon), (1211, egypt), (1217, pergamon_small),
              (1212, seleucid_200), (1215, epirus), (1216, italy), (1220, sicily)],
        168: [(1218, macedon), (1211, egypt), (1217, asia), (1212, seleucid_reduced),
              (1214, rhodes), (1216, italy), (1220, sicily)],
        146: [(1221, greece), (1211, egypt), (1217, asia), (1212, seleucid_reduced),
              (1214, rhodes), (1216, italy), (1220, sicily)],
        31: [(1211, egypt), (1220, sicily), (1216, italy.union(roman_east))],
        30: [(1219, egypt), (1220, sicily), (1216, italy.union(roman_east))],
    }
    result = {"features": [], "snapshots": {}}
    indexes = {}
    for year, regions in groups.items():
        snapshot_id = f"-{year:04}"
        result["snapshots"][snapshot_id] = []
        used = MultiPolygon()
        for code, geometry in regions:
            geometry = geometry.difference(used)
            used = used.union(geometry)
            polygons = MultiPolygon(list(parts(set_precision(geometry, 0.00001))))
            if polygons.is_empty or not polygons.is_valid:
                raise ValueError(f"Invalid geometry for {snapshot_id} {code}")
            key = (code, polygons.wkb)
            if key not in indexes:
                indexes[key] = len(result["features"])
                label = max(polygons.geoms, key=lambda polygon: polygon.area).representative_point()
                result["features"].append({
                    "type": "Feature",
                    "geometry": mapping(polygons),
                    "properties": {"code": code, "label": [round(label.y, 4), round(label.x, 4)]},
                })
            result["snapshots"][snapshot_id].append(indexes[key])
    (ROOT / "data/greece-snapshots.json").write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("detail_path", type=Path, help="Natural Earth 1:50m land GeoJSON")
    build(parser.parse_args().detail_path)
