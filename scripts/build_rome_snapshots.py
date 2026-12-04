"""Build schematic Roman Republic snapshots on the atlas's ancient coastline."""

import json

from shapely import set_precision
from shapely.geometry import MultiPolygon, Point, box, mapping, shape
from shapely.ops import unary_union

from build_england_snapshots import ROOT, clip, parts


def build():
    land = shape(json.loads((ROOT / "data/aegean-land.geojson").read_text()))
    greece = json.loads((ROOT / "data/greece-snapshots.json").read_text())

    def region(*coordinates):
        return clip(land, *coordinates)

    def island(x, y):
        return next(polygon for polygon in parts(land) if polygon.covers(Point(x, y)))

    def eastern(year, *codes):
        features = (greece["features"][index] for index in greece["snapshots"][f"-{year:04}"])
        return [(feature["properties"]["code"], shape(feature["geometry"]))
                for feature in features if feature["properties"]["code"] in codes]

    sicily = island(14, 37.5)
    sardinia = island(9, 40)
    corsica = island(9, 42)
    cyprus = island(33, 35)
    crete = island(24.8, 35.2)
    sicily_west = sicily.intersection(box(11.8, 36.4, 13.65, 38.3))
    syracuse = sicily.intersection(box(14.18, 36.55, 15.6, 37.58))
    italy = region(
        (9.45, 44.08), (10.45, 44.05), (11.47, 44.20), (12.46, 44.38),
        (14.85, 44.34), (18.97, 41.10), (19.02, 38.6), (15.62, 37.95),
        (15.59, 38.22), (12.15, 40.00), (9.55, 42.20),
    ).difference(sicily)
    cisalpine = region(
        (7.05, 43.56), (7.05, 44.43), (7.30, 45.83), (9.75, 46.45),
        (11.61, 46.45), (13.76, 45.98), (14.75, 44.85), (14.85, 44.34),
        (12.46, 44.38), (11.47, 44.20), (10.45, 44.05), (9.45, 44.08),
    )
    core = region(
        (9.7, 43.67), (11.18, 43.75), (11.74, 43.38), (12.92, 43.98),
        (14.19, 43.78), (13.54, 42.62), (13.05, 42.15), (14.03, 41.27),
        (14.55, 40.68), (13.38, 40.48), (12.31, 40.99), (10.46, 42.89),
    )
    tarentum = region((16.71, 40.33), (17.00, 40.73), (17.70, 40.80), (17.61, 40.29))
    punic_italy = unary_union([
        region((13.78, 40.96), (14.12, 41.21), (14.52, 41.18), (14.55, 40.83)),
        region((15.33, 39.79), (16.05, 39.80), (16.44, 39.29), (15.90, 39.10)),
    ])
    revolt = region(
        (12.95, 42.86), (13.68, 42.95), (14.19, 42.56), (15.24, 41.92),
        (15.38, 41.16), (14.25, 41.12), (13.72, 41.58), (13.10, 41.78),
    )
    carthage = region(
        (8.74, 36.97), (9.26, 36.23), (9.74, 35.67), (10.04, 34.42),
        (10.84, 33.80), (11.71, 34.11), (11.69, 37.25), (9.67, 37.56),
    )
    numidia = region(
        (-3.55, 36.18), (-2.27, 35.04), (0.91, 34.43), (3.61, 34.26),
        (7.83, 34.47), (10.04, 34.42), (9.74, 35.67), (9.26, 36.23),
        (8.74, 36.97), (7.95, 37.61), (2.71, 37.43), (-1.52, 36.65),
    )
    new_africa = numidia.intersection(box(5.3, 33.5, 10.1, 37.7))
    punic_spain = region(
        (-6.65, 36.55), (-5.65, 37.65), (-3.72, 38.32), (-1.81, 39.31),
        (-0.23, 40.55), (0.65, 40.73), (1.52, 39.95), (0.7, 36.45), (-5.54, 35.75),
    )
    roman_coast = region(
        (-6.95, 36.84), (-5.72, 37.64), (-3.98, 37.99), (-2.62, 38.15),
        (-1.66, 39.17), (-0.81, 40.03), (0.16, 41.15), (1.26, 42.14),
        (3.32, 42.56), (4.20, 41.55), (1.82, 38.25), (-4.97, 35.68),
    )
    iberia = roman_coast.union(region(
        (-7.65, 36.99), (-7.51, 38.93), (-6.61, 39.40), (-5.20, 39.25),
        (-4.01, 40.45), (-3.53, 40.82), (-2.49, 41.26), (-1.58, 41.66),
        (0.68, 42.31), (1.26, 42.14), (-0.81, 40.03), (-2.62, 38.15),
        (-5.20, 37.45), (-6.95, 36.5),
    ))
    iberia_after_numantia = iberia.union(region(
        (-4.01, 40.42), (-3.55, 41.66), (-2.58, 42.08), (-1.59, 42.17),
        (-0.58, 42.21), (-0.28, 41.75), (-2.53, 40.31),
    ))
    late_iberia = iberia_after_numantia.union(region(
        (-9.75, 36.77), (-9.67, 43.62), (-7.28, 43.58), (-7.15, 42.62),
        (-5.67, 42.69), (-4.37, 42.58), (-3.29, 42.93), (-1.79, 43.29),
        (0.09, 42.80), (2.49, 42.55), (3.55, 42.54), (1.26, 41.80),
        (-1.25, 40.65), (-4.26, 37.56), (-7.82, 36.73),
    ))
    narbonensis = region(
        (1.26, 42.14), (2.32, 43.06), (2.87, 43.63), (4.13, 44.30),
        (4.84, 45.73), (5.73, 45.73), (7.05, 44.55), (7.67, 43.12),
        (6.14, 42.38), (3.32, 42.56),
    )
    gaul = narbonensis.union(region(
        (-5.36, 48.94), (-3.01, 49.80), (0.22, 50.38), (2.54, 51.50),
        (5.21, 51.82), (6.45, 51.49), (7.12, 50.35), (8.30, 49.20),
        (7.61, 48.03), (7.70, 47.54), (6.03, 46.33), (7.05, 44.55),
        (4.84, 45.73), (4.13, 44.30), (2.87, 43.63), (2.32, 43.06),
        (1.26, 42.14), (-1.78, 43.32), (-4.76, 45.54), (-5.36, 47.89),
    ))
    africa_early = carthage.intersection(box(8.75, 34.98, 12, 37.6))
    syria = region(
        (34.48, 32.89), (34.83, 34.37), (35.51, 35.84), (35.45, 36.75),
        (36.64, 36.86), (37.21, 36.38), (38.25, 35.64), (37.71, 34.56),
        (36.75, 33.38), (35.56, 32.76),
    )
    judaea = region(
        (34.27, 31.34), (34.84, 32.87), (35.55, 32.74), (35.72, 32.50),
        (35.56, 31.89), (35.28, 31.22), (34.79, 31.18),
    )
    pontus = region(
        (28.70, 40.93), (29.71, 40.27), (31.52, 40.19), (33.27, 40.69),
        (34.94, 40.88), (36.42, 41.25), (36.53, 42.15), (29.25, 42.66),
    )
    cyrenaica = region(
        (19.71, 31.13), (21.92, 31.52), (23.92, 31.24), (25.05, 31.51),
        (24.15, 32.85), (21.64, 33.35), (19.81, 32.48),
    )
    sicily_province = [(1220, sicily)]
    islands = [(1303, sardinia.union(corsica))]
    roman_italy = [(1216, italy.union(cisalpine))]
    old_italy = [(1216, core), (1301, italy)]
    early_west = [(1304, roman_coast), (1302, carthage), (1305, numidia)]
    africa = [(1306, africa_early), (1305, numidia)]
    middle_west = [(1304, iberia_after_numantia)] + africa
    east_after_63 = [
        (1309, syria), (1310, pontus), (1312, judaea), (1316, cyrenaica.union(crete)),
    ]
    late_east = eastern(146, 1221)
    asia = [(1222, eastern(146, 1217)[0][1])]
    egypt_land = eastern(146, 1211)[0][1]
    egypt = [(1211, egypt_land)]
    late_west = [(1304, late_iberia), (1306, carthage.union(new_africa)), (1305, numidia)]
    late_rome = roman_italy + sicily_province + islands + late_west + east_after_63 + late_east + asia + [(1308, gaul)]

    groups = {
        280: [(1311, tarentum)] + old_italy + [(1302, carthage.union(sicily_west).union(sardinia))]
             + eastern(280, 1215, 1206, 1211, 1209),
        241: old_italy + [(1302, carthage.union(sardinia)), (1206, syracuse), (1220, sicily)]
             + eastern(200, 1209, 1211),
        216: [(1314, punic_italy)] + old_italy + islands
             + [(1302, carthage.union(punic_spain)), (1206, syracuse), (1220, sicily)]
             + eastern(200, 1209, 1211),
        201: old_italy + islands + sicily_province + early_west + eastern(200, 1209, 1211),
        200: old_italy + islands + sicily_province + early_west
             + eastern(200, 1209, 1211, 1212, 1214, 1215, 1217),
        168: [(1216, core.union(cisalpine)), (1301, italy)] + islands + sicily_province
             + [(1304, iberia), (1302, carthage), (1305, numidia)]
             + eastern(168, 1211, 1212, 1214, 1217, 1218),
        146: [(1216, core.union(cisalpine)), (1301, italy)] + islands + sicily_province
             + [(1304, iberia)] + africa + eastern(146, 1211, 1212, 1214, 1217, 1221),
        133: [(1216, core.union(cisalpine)), (1301, italy)] + islands + sicily_province
             + middle_west + eastern(146, 1211, 1212, 1214, 1217, 1221),
        89: [(1307, revolt), (1216, core.union(cisalpine)), (1301, italy), (1315, narbonensis)]
            + islands + sicily_province + middle_west + late_east + asia + egypt,
        63: roman_italy + islands + sicily_province + middle_west + late_east + asia + egypt
            + east_after_63 + [(1315, narbonensis)],
        52: [(1308, gaul), (1317, cyprus)] + roman_italy + islands + sicily_province
            + middle_west + late_east + asia + egypt + east_after_63,
        44: late_rome + [(1211, egypt_land.union(cyprus))],
        31: late_rome + [(1211, egypt_land.union(cyprus))],
        30: late_rome + [(1219, egypt_land), (1317, cyprus)],
        27: late_rome + [(1219, egypt_land), (1317, cyprus)],
    }

    result = {"features": [], "snapshots": {}}
    indexes = {}
    for year, regions in groups.items():
        snapshot = f"-{year:04}"
        result["snapshots"][snapshot] = []
        used = MultiPolygon()
        for code, geometry in regions:
            # Subtract after rounding so shared edges are not snapped a second time.
            rounded = set_precision(geometry, 0.00001)
            geometry = set_precision(rounded, 0).difference(used)
            polygons = MultiPolygon(list(parts(geometry)))
            if polygons.is_empty or not polygons.is_valid:
                raise ValueError(f"Invalid geometry for {snapshot} {code}")
            used = used.union(polygons)
            key = (code, polygons.wkb)
            if key not in indexes:
                indexes[key] = len(result["features"])
                label = max(polygons.geoms, key=lambda polygon: polygon.area).representative_point()
                result["features"].append({
                    "type": "Feature",
                    "geometry": mapping(polygons),
                    "properties": {"code": code, "label": [round(label.y, 4), round(label.x, 4)]},
                })
            result["snapshots"][snapshot].append(indexes[key])
    (ROOT / "data/rome-snapshots.json").write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n",
    )


if __name__ == "__main__":
    build()
