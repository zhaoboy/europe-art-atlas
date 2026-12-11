"""Clip schematic English history regions to the atlas's Natural Earth coastline."""

import json
from pathlib import Path

from shapely import set_precision
from shapely.geometry import MultiPolygon, Point, Polygon, box, mapping, shape
from shapely.ops import unary_union


ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "data/natural-earth-land.geojson"
OUTPUT = ROOT / "data/england-snapshots.json"


def parts(geometry):
    if geometry.geom_type == "Polygon":
        yield geometry
    elif hasattr(geometry, "geoms"):
        for member in geometry.geoms:
            yield from parts(member)


def envelope(*coordinates):
    return Polygon(coordinates)


def clip(land, *coordinates):
    return land.intersection(envelope(*coordinates))


def south_of(land, frontier):
    return clip(land, (-12, 42), (8, 42), *reversed(frontier))


def build():
    land = unary_union([
        shape(feature["geometry"])
        for feature in json.loads(INPUT.read_text())["features"]
    ]).intersection(box(-12, 42, 8, 61))
    britain = next(island for island in parts(land) if island.covers(Point(-2, 52)))
    mainland = next(island for island in parts(land) if island.covers(Point(2, 47)))
    # Coordinates are broad editorial guides for the eras cited in atlas/regions/england.json.
    # Use one coastline for all periods. These lines are not surveyed boundaries.
    wall = [(-6, 55.00), (-3.12, 54.95), (-2.60, 54.99), (-1.54, 54.98), (4, 55.06)]
    forth_clyde = [(-9, 55.95), (-4.7, 55.94), (-3.8, 56.02), (-3.2, 56.06), (4, 56.07)]
    early_north = [(-9, 54.87), (-3.12, 54.92), (-2.65, 55.24),
                   (-2.12, 55.63), (-1.68, 55.84), (4, 55.84)]
    later_north = [(-9, 54.99), (-3.11, 54.97), (-2.75, 55.10),
                   (-2.48, 55.34), (-2.03, 55.65), (-1.98, 55.77), (4, 55.77)]
    west = [(-8, 53.69), (-3.22, 53.51), (-3.09, 53.12), (-3.07, 52.91),
            (-3.18, 52.59), (-3.03, 52.30), (-3.11, 52.12), (-2.99, 51.90),
            (-2.68, 51.64), (-2.63, 51.52), (-8, 51.36)]
    welsh = clip(britain, *west)
    england_early = south_of(britain, early_north).difference(welsh)
    england_later = south_of(britain, later_north).difference(welsh)
    alba = britain.difference(south_of(britain, forth_clyde))
    scotland = britain.difference(south_of(britain, later_north))
    # Treat Berwick, held by England from 1482, as a cut through the Tweed estuary.
    berwick = clip(britain, (-2.06, 55.75), (-1.96, 55.75), (-1.96, 55.83), (-2.06, 55.81))
    england_1485 = england_later.union(berwick)

    early_wales = welsh.union(clip(britain, (-5, 53.42), (-2.96, 53.11),
                                   (-3.22, 51.85), (-2.74, 51.55), (-5, 51.29)))
    saxon_land = britain.difference(early_wales)
    northumbria = clip(
        saxon_land, (-4.0, 53.38), (-2.9, 53.40), (-1.63, 53.63), (1.7, 53.46),
        (2, 55.98), (-3.55, 55.97), (-4.08, 55.54), (-3.42, 55.04), (-3.7, 54.64),
    )
    dumnonia = clip(saxon_land, (-7, 49.5), (-2.89, 49.5), (-2.81, 50.77),
                    (-3.06, 51.17), (-4.38, 51.31), (-7, 51.22))
    wessex = clip(
        saxon_land.difference(dumnonia), (-5, 49.60), (0.55, 49.6), (0.35, 50.96),
        (-0.45, 51.13), (-0.83, 51.51), (-1.38, 51.73), (-2.2, 51.79),
        (-3.07, 51.60), (-5, 51.39),
    )
    east_anglia = clip(saxon_land, (0.13, 51.96), (0.26, 52.27), (0.55, 52.45),
                       (0.05, 52.75), (0.08, 53.03), (2.6, 53.03), (2.6, 51.84))
    kent = clip(saxon_land, (0.03, 51.25), (0.23, 51.47), (2.3, 51.56),
                (2.3, 50.87), (0.42, 50.91))
    essex = clip(saxon_land, (-0.28, 51.47), (-0.08, 51.79), (0.22, 52.04),
                 (2.3, 51.96), (2.3, 51.45)).difference(east_anglia).difference(kent)
    sussex = clip(saxon_land, (-1.05, 50.62), (-0.91, 51.06), (0.17, 51.17),
                  (0.60, 50.91), (0.82, 50.62)).difference(wessex).difference(kent)
    mercia = clip(
        saxon_land, (-3.79, 53.45), (-2.85, 53.50), (-1.62, 53.68), (0.99, 53.49),
        (2.5, 52.26), (0.52, 51.76), (-0.45, 51.36), (-2.68, 51.46),
        (-3.44, 51.74), (-3.79, 52.50),
    ).difference(unary_union([northumbria, wessex, east_anglia, essex, kent]))
    # English and Scandinavian areas around 900, with the treaty line followed
    # roughly along the Lea, Bedford and Watling Street in the Midlands.
    danelaw = clip(
        england_early, (0.20, 51.50), (-0.06, 51.68), (-0.14, 51.89),
        (-0.48, 52.13), (-1.28, 52.42), (-2.31, 53.23), (-2.57, 53.97),
        (-2.30, 54.47), (-1.14, 54.65), (3, 54.76), (3, 51.35),
    )
    english_south = south_of(
        england_early, [(-9, 53.32), (-2.89, 53.55), (4, 53.84)],
    ).difference(danelaw)
    west_saxon = south_of(
        english_south, [(-9, 51.6), (-2.9, 51.58), (-1.62, 51.69), (-0.36, 51.61), (4, 51.60)],
    )
    west_mercia = english_south.difference(west_saxon)
    # The first map shows influence around Colchester and the southern tribes.
    camulodunum = clip(britain, (-0.42, 51.66), (-0.18, 52.09), (0.47, 52.37),
                       (1.06, 52.18), (1.7, 52.04), (1.6, 51.50), (0.41, 51.42))
    south_tribes = clip(
        britain, (-2.46, 50.39), (-2.35, 51.29), (-1.71, 51.54),
        (-0.44, 51.53), (0.18, 51.25), (0.32, 50.81), (0.15, 50.39),
    )
    # Norman and Plantagenet continental holdings are shown in regional groups.
    normandy = clip(
        mainland, (-2.4, 49.8), (1.55, 50.25), (1.67, 49.49),
        (1.51, 49.03), (0.87, 48.77), (0.47, 48.56), (-0.78, 48.57), (-1.58, 48.61),
    )
    anjou = clip(
        mainland, (-1.45, 47.05), (-1.63, 47.55), (-1.02, 47.98),
        (-1.14, 48.67), (0.92, 48.58), (0.92, 48.03), (0.52, 47.73), (1.35, 47.46),
        (1.14, 47.03), (0.55, 46.89), (-0.38, 47.12),
    ).difference(normandy)
    aquitaine = clip(
        mainland, (-2.72, 46.93), (-1.01, 47.13), (0.47, 46.98),
        (1.21, 46.59), (1.87, 45.97), (2.37, 45.33), (2.40, 44.66),
        (1.24, 44.57), (0.77, 44.02), (0.57, 43.51), (0.22, 42.79),
        (-0.81, 42.87), (-1.76, 43.33), (-2.94, 44.19),
    ).difference(anjou)
    gascony = clip(
        aquitaine, (-3.6, 42.0), (2.2, 42.0), (1.1, 43.80), (0.20, 44.45),
        (-0.35, 44.83), (-0.82, 45.55), (-3.6, 45.45),
    )
    calais = clip(
        mainland, (1.75, 51.08), (1.77, 50.94), (1.94, 50.90),
        (2.08, 50.91), (2.10, 51.08),
    )

    groups = {
        "0040": [
            (1001, "卡姆洛杜努姆周边", camulodunum),
            (1002, "南部部族聚居区", south_tribes),
        ],
        "0180": [(1010, "罗马不列颠", south_of(britain, wall))],
        "0650": [
            (1020, "诺森布里亚", northumbria), (1021, "麦西亚", mercia),
            (1022, "威塞克斯", wessex), (1023, "东盎格利亚", east_anglia),
            (1024, "肯特", kent), (1025, "威尔士诸王国", early_wales),
            (1026, "杜姆诺尼亚", dumnonia), (1027, "埃塞克斯", essex),
            (1028, "萨塞克斯", sussex),
        ],
        "0900": [
            (1022, "威塞克斯", west_saxon), (1025, "威尔士诸王国", welsh),
            (1030, "丹麦法区", danelaw), (1031, "阿尔巴王国", alba),
            (1032, "西麦西亚", west_mercia),
        ],
        "0927": [
            (1040, "英格兰王国", england_early), (1025, "威尔士诸王国", welsh),
            (1031, "阿尔巴王国", alba),
        ],
        "1086": [
            (1040, "英格兰王国", england_later), (1051, "诺曼底公国", normandy),
            (1025, "威尔士诸王国", welsh), (1050, "苏格兰王国", scotland),
        ],
        "1189": [
            (1040, "英格兰王国", england_later), (1051, "诺曼底公国", normandy),
            (1025, "威尔士诸王国", welsh), (1050, "苏格兰王国", scotland),
            (1052, "安茹及邻近领地", anjou), (1053, "阿基坦公国", aquitaine),
        ],
        "1303": [
            (1040, "英格兰王国", england_later), (1050, "苏格兰王国", scotland),
            (1060, "威尔士", welsh), (1053, "阿基坦公国（加斯科涅为主）", gascony),
        ],
        "1485": [
            (1040, "英格兰王国", england_1485), (1050, "苏格兰王国", scotland.difference(berwick)),
            (1060, "威尔士", welsh), (1070, "加来", calais),
        ],
    }

    result = {"features": [], "snapshots": {}}
    for year, regions in groups.items():
        indexes = []
        for code, name, geometry in regions:
            polygons = MultiPolygon(list(parts(set_precision(geometry, 0.00001))))
            if not polygons.is_valid or polygons.is_empty:
                raise ValueError(f"Invalid geometry for {year} {name}")
            label = max(polygons.geoms, key=lambda polygon: polygon.area).representative_point()
            feature = {
                "type": "Feature",
                "geometry": mapping(polygons),
                "properties": {
                    "code": code, "name": name,
                    "label": [round(label.y, 3), round(label.x, 3)],
                },
            }
            try:
                index = result["features"].index(feature)
            except ValueError:
                index = len(result["features"])
                result["features"].append(feature)
            indexes.append(index)
        result["snapshots"][year] = indexes

    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    build()
