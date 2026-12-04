"""Draw selected French historical regions on the atlas's shared coastline."""

import json

from shapely import set_precision
from shapely.geometry import MultiPolygon, Point, box, mapping, shape
from shapely.ops import unary_union

from build_england_snapshots import INPUT, ROOT, clip, parts


def build():
    land = unary_union([
        shape(feature["geometry"])
        for feature in json.loads(INPUT.read_text())["features"]
    ])
    mainland = next(polygon for polygon in parts(land) if polygon.covers(Point(2, 47)))
    # Guide lines follow broad historical regions. Colors and notes distinguish
    # kingdoms, their vassals, and territory held by other rulers.
    gaul = clip(
        mainland, (-7, 43.25), (-1.8, 43.32), (-0.45, 42.83), (1.8, 42.52),
        (3.3, 42.47), (7.6, 43.73), (7.95, 44.8), (7.55, 45.95), (8.8, 47.55),
        (8, 48.25), (8.55, 49.75), (6.65, 50.4), (5.78, 51.85), (3.55, 52.15), (-7, 51.5),
    )
    narbonensis = clip(
        gaul, (-0.05, 43.02), (0.94, 43.86), (2.82, 44.21), (4.44, 44.95),
        (5.55, 45.30), (7.7, 44.9), (8.0, 42.10), (-0.06, 42.22),
    )
    south = clip(
        gaul, (-5.5, 46.63), (-1.1, 46.77), (0.33, 47.18), (2.69, 47.23),
        (4.9, 46.8), (6.48, 46.45), (8, 45), (8, 42), (-5.5, 42),
    )
    aquitania = south.difference(narbonensis)
    belgica = clip(
        gaul, (1.46, 50.02), (3.75, 49.52), (4.75, 48.8), (5.77, 47.87),
        (8.86, 47.62), (9, 52.4), (1.46, 52.4),
    ).difference(south)
    lugdunensis = gaul.difference(unary_union([belgica, aquitania, narbonensis]))
    west_francia = clip(
        gaul, (-6.6, 50), (1.35, 50.9), (3.4, 51.29), (3.9, 50.28),
        (4.91, 49.72), (5.54, 48.1), (5.05, 46.39), (4.84, 45.76),
        (4.80, 44.1), (3.72, 43.65), (3.2, 42.3), (-1.8, 42.67), (-6.7, 42.9),
    )
    brittany = clip(
        gaul, (-6, 49.1), (-1.42, 48.79), (-1.12, 48.06), (-1.15, 47.51),
        (-1.52, 47.05), (-2.3, 46.98), (-6, 47.4),
    )
    norman_foothold = clip(
        gaul, (0.05, 49.81), (1.58, 50.13), (1.78, 49.25), (1.30, 48.90),
        (0.68, 48.91), (0.11, 49.16), (-0.13, 49.43),
    )
    norman_927 = norman_foothold.union(clip(
        gaul, (-1.07, 49.56), (0.36, 49.54), (0.41, 49.05),
        (-0.62, 48.84), (-1.08, 49.04),
    ))
    austrasia = clip(
        gaul, (3.0, 51.84), (3.7, 50.16), (3.93, 49.59), (4.14, 48.96),
        (5.17, 48.40), (5.8, 47.99), (8.3, 47.96), (9.0, 51.96),
    )
    frankish_burgundy = clip(
        gaul, (2.55, 48.38), (5.5, 48.02), (7.45, 47.3), (7.45, 44.27),
        (5.3, 43.73), (4.23, 44.17), (3.49, 45.36), (3.20, 46.61),
    ).difference(austrasia)
    franks_486 = clip(
        gaul, (-2.3, 49.80), (0.25, 48.83), (0.74, 47.67), (2.65, 47.76),
        (4.46, 48.26), (6.09, 48.45), (8.8, 48.65), (8.9, 52.4), (-2.3, 52.4),
    ).difference(brittany)
    west_goths = south.union(clip(
        gaul, (-3, 47.8), (0.1, 47.78), (2.3, 47.30),
        (3.6, 46.51), (3.65, 44.5), (3.3, 42.4), (-3, 42.5),
    )).difference(frankish_burgundy).difference(franks_486)
    neustria = gaul.difference(unary_union([austrasia, frankish_burgundy, south, brittany]))
    early_burgundy = clip(
        gaul, (4.98, 46.65), (5.36, 47.11), (5.49, 47.78),
        (6.38, 47.94), (7.54, 47.62), (7.32, 46.37),
        (7.75, 43.38), (4.72, 43.05), (4.79, 44.59),
    ).difference(west_francia)
    capet = clip(
        gaul, (1.12, 49.23), (2.13, 49.48), (3.06, 49.3), (3.44, 48.09),
        (2.80, 47.28), (1.42, 47.62), (0.99, 48.38),
    )
    flanders = clip(
        gaul, (1.85, 51.47), (3.79, 51.37), (3.66, 50.4), (2.31, 50.6), (1.95, 50.95),
    )
    champagne = clip(
        west_francia, (2.89, 49.50), (4.18, 49.68), (4.85, 49.1), (5.43, 48.76),
        (5.25, 48.1), (4.56, 47.75), (3.44, 48.03), (3.08, 48.64),
    )
    burgundy_duchy = clip(
        west_francia, (3.02, 47.91), (4.26, 47.84), (5.09, 48.08), (5.24, 47.24),
        (5.17, 46.40), (4.77, 46.00), (3.59, 46.18), (3.15, 46.61),
    )
    toulouse = clip(
        west_francia, (0.02, 44.40), (1.34, 44.88), (2.98, 44.71), (4.15, 44.0),
        (3.41, 42.94), (2.10, 43.03), (1.20, 42.95), (0.66, 43.30),
    )
    provence = clip(
        gaul, (4.53, 44.79), (5.94, 45.02), (7.65, 44.58), (7.8, 42.88), (4.43, 43.08),
    ).difference(west_francia)
    modern_core = west_francia.union(clip(
        gaul, (4.75, 44.6), (5.05, 46.24), (5.95, 46.4), (7.03, 45.45),
        (7.4, 44.1), (6.2, 43.69), (4.20, 43.45),
    )).difference(provence)
    england = json.loads((ROOT / "data/england-snapshots.json").read_text())

    def english(year, code):
        return next(
            shape(england["features"][i]["geometry"])
            for i in england["snapshots"][year]
            if england["features"][i]["properties"]["code"] == code
        )

    normandy = english("1189", 1051)
    anjou = english("1189", 1052)
    aquitaine = english("1189", 1053)
    gascony = english("1303", 1053)
    calais = english("1485", 1070)
    royal1204 = capet.union(normandy).union(anjou)
    royal1303 = modern_core.difference(unary_union([brittany, burgundy_duchy, flanders, gascony]))
    english1429 = normandy.union(clip(
        west_francia, (0.5, 49.81), (2.53, 50.56), (4.21, 50.22), (4.03, 49.15),
        (3.12, 48.73), (2.32, 48.17), (1.47, 48.10), (0.28, 48.58),
    )).union(calais).difference(brittany).difference(flanders)
    burgundy1429 = burgundy_duchy.union(flanders).union(champagne.difference(english1429))
    royal1429 = modern_core.difference(unary_union([brittany, burgundy1429, gascony, english1429]))
    royal1453 = modern_core.difference(unary_union([brittany, burgundy1429, calais]))
    burgundy1485 = flanders.difference(clip(flanders, (1.3, 50.8), (3.25, 50.77), (4, 50.45), (1.3, 50.4)))
    royal1485 = modern_core.union(provence).difference(unary_union([brittany, burgundy1485, calais]))

    provinces = [(1101, lugdunensis), (1102, aquitania), (1103, belgica), (1104, narbonensis)]
    carolingian = [(1120, west_francia.difference(brittany)), (1121, brittany), (1122, early_burgundy)]
    early_capet = [(1130, capet), (1121, brittany), (1132, normandy), (1133, aquitaine),
                   (1134, anjou), (1135, flanders), (1136, champagne), (1137, burgundy_duchy),
                   (1138, toulouse), (1124, provence)]
    groups = {
        "0040": provinces,
        "0180": provinces,
        "0486": [(1110, franks_486), (1111, west_goths), (1112, frankish_burgundy), (1121, brittany)],
        "0650": [(1113, neustria), (1114, austrasia), (1112, frankish_burgundy),
                 (1115, south.difference(frankish_burgundy)), (1121, brittany)],
        "0843": carolingian[:2] + [(1123, early_burgundy)],
        "0900": carolingian,
        "0911": [(1120, west_francia.difference(brittany).difference(norman_foothold)),
                 (1121, brittany), (1122, early_burgundy), (1132, norman_foothold)],
        "0927": [(1120, west_francia.difference(brittany).difference(norman_927)),
                 (1121, brittany), (1122, early_burgundy), (1132, norman_927)],
        "0987": early_capet,
        "1086": [entry for entry in early_capet if entry[0] != 1132],
        "1189": [entry for entry in early_capet if entry[0] not in (1132, 1133, 1134)],
        "1204": [(1130, royal1204), (1121, brittany), (1135, flanders), (1136, champagne),
                 (1137, burgundy_duchy), (1138, toulouse), (1124, provence)],
        "1303": [(1130, royal1303), (1121, brittany), (1135, flanders),
                 (1137, burgundy_duchy), (1124, provence)],
        "1429": [(1130, royal1429), (1121, brittany), (1140, burgundy1429),
                 (1141, english1429), (1124, provence)],
        "1453": [(1130, royal1453), (1121, brittany), (1140, burgundy1429),
                 (1070, calais), (1124, provence)],
        "1485": [(1130, royal1485), (1121, brittany), (1140, burgundy1485)],
    }
    names = {
        1070: "加来", 1101: "卢格敦高卢", 1102: "阿基坦高卢", 1103: "比利时高卢",
        1104: "纳博讷高卢", 1110: "克洛维治下的法兰克人", 1111: "西哥特王国",
        1112: "勃艮第", 1113: "纽斯特里亚", 1114: "奥斯特拉西亚", 1115: "阿基坦",
        1120: "西法兰克王国", 1121: "布列塔尼", 1122: "勃艮第与普罗旺斯",
        1123: "中法兰克王国西部", 1124: "普罗旺斯伯国", 1130: "法兰西王室领地", 1132: "诺曼底",
        1133: "阿基坦公国", 1134: "安茹", 1135: "佛兰德伯国", 1136: "香槟伯国",
        1137: "勃艮第公国", 1138: "图卢兹伯国", 1140: "勃艮第公爵领地",
        1141: "英方控制区",
    }
    result = {"features": [], "snapshots": {}}
    indexes = {}
    for year, regions in groups.items():
        result["snapshots"][year] = []
        used = {
            "1086": normandy,
            "1189": unary_union([normandy, anjou, aquitaine]),
            "1204": aquitaine,
            "1303": gascony,
            "1429": gascony,
            "1485": calais,
        }.get(year, MultiPolygon())
        for code, geometry in regions:
            geometry = geometry.difference(used)
            used = used.union(geometry)
            polygons = MultiPolygon(list(parts(set_precision(geometry, 0.00001))))
            if not polygons.is_valid or polygons.is_empty:
                raise ValueError(f"Invalid geometry for {year} {code}")
            key = (code, polygons.wkb)
            if key not in indexes:
                indexes[key] = len(result["features"])
                label = max(polygons.geoms, key=lambda polygon: polygon.area).representative_point()
                result["features"].append({
                    "type": "Feature",
                    "geometry": mapping(polygons),
                    "properties": {"code": code, "name": names[code], "label": [round(label.y, 4), round(label.x, 4)]},
                })
            result["snapshots"][year].append(indexes[key])
    (ROOT / "data/france-snapshots.json").write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    build()
