"""Build schematic Roman snapshots on the atlas's ancient coastline."""

import json

from shapely import set_precision
from shapely.geometry import MultiPolygon, Point, box, mapping, shape
from shapely.ops import unary_union

from build_england_snapshots import ROOT, clip, parts


def imperial_groups(land):
    # Approximate historical control on the shared coastline. Frontier districts
    # and client kingdoms varied considerably within the span of a snapshot.
    def region(*coordinates):
        return clip(land, *coordinates)

    continental = region(
        (-10.5, 44.5), (-6.5, 49.2), (1.1, 50.65), (4.8, 52.1), (5.8, 51.88),
        (6.75, 51.16), (7.22, 50.73), (7.52, 50.34), (8.25, 50.0),
        (8.43, 49.1), (7.8, 48.65), (7.59, 47.59), (8.7, 47.68),
        (10.2, 47.67), (11.3, 48.0), (12.9, 48.3), (14.3, 48.3),
        (16.4, 48.23), (17.1, 48.13), (18.7, 47.8), (19.1, 47.6),
        (18.87, 46.08), (19.0, 45.25), (20.5, 44.82), (22.6, 44.72),
        (22.7, 44.1), (23.2, 43.82), (25.3, 43.66), (27.2, 44.12),
        (28.0, 45.32), (29.8, 45.5), (31.1, 42.0), (30.5, 35.0),
        (26.1, 34.2), (22, 34.3), (16, 35.9), (12.4, 36.7), (11, 37.65),
        (7.7, 37.65), (5.5, 38.4), (0.2, 37.4), (-3, 36), (-5.6, 35.91), (-10.5, 36),
    )
    macedonia = region((19, 39.5), (21, 42.1), (24.9, 42.5), (26.4, 40.8),
                       (25.8, 34.5), (19, 34.5))
    thrace = region((24.9, 42.5), (26.0, 43.12), (29.2, 43.3),
                    (30.1, 40.55), (26.4, 40.8)).difference(macedonia)
    anatolia = region(
        (25.8, 39.0), (28.6, 42.4), (36.4, 43), (37.15, 40.25),
        (36.48, 38.6), (36.43, 36.8), (35.5, 35.5), (34.4, 34.4),
        (29.8, 34.2), (26, 35.4),
    )
    lycia = region((28.15, 37.05), (30.04, 37.56), (30.7, 36.9),
                   (30.7, 35.9), (28.15, 35.9))
    cappadocia = region((33, 39.7), (35.3, 40.25), (37.15, 40.25),
                        (38.4, 39.7), (37.7, 37.6), (36.2, 37.35),
                        (34, 37.65))
    eastern_anatolia = region(
        (35.7, 42.4), (41.7, 42.4), (41.6, 40.7), (40.1, 39.6),
        (39.4, 38.3), (38.5, 37.25), (37.4, 36.95), (36.4, 36.15),
        (35.75, 37.9),
    )
    syria = region(
        (32.95, 37.65), (36.1, 37.65), (37.9, 37.35), (38.55, 36.65),
        (39.2, 35.6), (38.7, 34.6), (37.0, 33.1), (36.2, 32.56),
        (35.53, 32.34), (33.8, 33.0),
    )
    judaea = region((33.85, 32.3), (34.98, 32.76), (35.56, 32.6),
                    (35.55, 31.37), (35.16, 30.57), (34.39, 30.74),
                    (33.85, 31.25))
    nabataea = region((34.12, 31.6), (35.85, 32.62), (37.32, 32.77),
                      (38.18, 31.18), (38.42, 29.0), (36.24, 27.25),
                      (34.95, 28.25), (34.03, 29.78)).difference(judaea)
    egypt = region((24.5, 32.05), (34.88, 32.62), (34.44, 29.48),
                   (35.38, 27.19), (34.2, 23.5), (32.51, 23.5),
                   (31.46, 26.42), (30.1, 28.34), (25.18, 29.15))
    north_africa = region(
        (3.6, 37.8), (12.6, 38), (20.15, 34.1), (25.18, 33.2),
        (25.4, 29.92), (22.5, 30.02), (21.25, 30.1), (19.45, 30.1),
        (15.9, 31), (12.62, 31.12), (10, 32.2), (8.3, 33.4),
        (6.54, 34.57), (3.1, 34.8),
    )
    mauretania = region(
        (-10.0, 36.9), (-1.55, 36.99), (4.77, 37.15), (4.3, 34.54),
        (0.12, 34.33), (-2.0, 34.52), (-4.02, 34.14), (-6.1, 33.07),
        (-8.6, 32.3), (-10, 32.4),
    )
    britain = next(polygon for polygon in parts(land) if polygon.covers(Point(-2, 52)))

    def british_frontier(*frontier):
        return clip(britain, (-7, 49), (3, 49), *reversed(frontier))

    britain_43 = british_frontier((-3.75, 50.3), (-1.75, 51.2), (-1.05, 51.91),
                                  (0.43, 52.13), (2.3, 52.10))
    britain_54 = british_frontier((-6, 50.55), (-3.08, 51.55), (-2.85, 52.1),
                                  (-2.81, 52.93), (-1.5, 53.19), (2.8, 53.25))
    britain_69 = british_frontier((-6, 52.1), (-3.95, 52.22), (-3.98, 52.8),
                                  (-2.9, 53.27), (-1.52, 53.43), (2.8, 53.73))
    hadrians_wall = british_frontier((-7, 54.95), (-3.12, 54.95), (-2.6, 54.99),
                                     (-1.54, 54.98), (3, 55.04))
    antonine_wall = british_frontier((-7, 55.96), (-4.49, 55.92), (-3.64, 55.99),
                                     (-3.45, 56.02), (3, 56.05))
    limes = region((7.49, 48.58), (8.12, 48.9), (9.15, 49.66), (9.52, 49.46),
                   (9.51, 48.9), (10.38, 48.84), (10.9, 48.72), (11.77, 48.92),
                   (13.06, 48.12), (8.12, 47.56))
    dacia = region(
        (20.9, 44.68), (21.05, 45.52), (22.11, 46.05), (22.68, 47.41),
        (24.07, 47.72), (25.12, 47.11), (25.87, 46.32), (26.44, 45.2),
        (27.91, 45.2), (28.04, 44.25), (26.5, 43.5), (22.62, 43.71),
    ).difference(continental)
    armenia = region(
        (38.7, 40.65), (40.44, 41.25), (42.9, 41.42), (44.8, 41.56),
        (46.56, 39.25), (46.28, 38.54), (44.8, 38.18), (43.2, 37.12),
        (41.7, 37.35), (39.6, 38.12),
    ).difference(eastern_anatolia)
    mesopotamia_north = region(
        (37.9, 37.37), (40.0, 38.26), (42.7, 37.39), (42.35, 36.45),
        (41.22, 35.67), (40.28, 35.17), (38.25, 35.91),
    )
    mesopotamia_trajan = mesopotamia_north.union(region(
        (38.3, 36.5), (41.0, 37.6), (43.05, 37.13), (44.18, 35.25),
        (44.57, 33.8), (44.82, 32.98), (43.36, 32.7), (41.23, 33.74),
        (39.14, 34.93),
    ))
    mesopotamia_late = mesopotamia_north.intersection(box(37.5, 34.9, 40.65, 38.4))
    gallic_area = region(
        (-7, 50), (1.5, 52.6), (8.8, 52.6), (9.73, 49.74), (8.83, 47.55),
        (7.05, 46.02), (5.1, 44.24), (4.18, 42.95), (2.88, 42.35),
        (0, 42.62), (-2, 43.4), (-6, 44.0),
    ).intersection(continental.union(limes))

    cyprus = next(polygon for polygon in parts(land) if polygon.covers(Point(33, 35)))
    core = unary_union([continental.difference(thrace), anatolia.difference(lycia),
                        cyprus, syria, north_africa.difference(mauretania)])
    after_augustus = core.union(cappadocia)
    after_claudius = unary_union([after_augustus, mauretania, thrace, lycia])
    after_flavians = after_claudius.union(limes).union(eastern_anatolia)
    palmyrene_area = unary_union([
        egypt, syria, judaea, nabataea, mesopotamia_north,
        anatolia.union(cappadocia).union(eastern_anatolia).intersection(box(32, 34, 41, 38.7)),
    ])
    late_core = after_flavians.difference(limes.difference(continental))
    tetrarchy_west = region((-11, 34.8), (7.5, 34.8), (8, 40), (8, 44),
                           (10.6, 46.5), (8.9, 53), (-11, 53))
    tetrarchy_east = region((25.5, 34.5), (25.5, 39.5), (27, 42.5),
                           (31, 46.5), (49, 46.5), (49, 27), (27, 27))
    tetrarchy_danube = region((13.5, 48.9), (29.8, 48.9), (30.0, 43.5),
                             (26.7, 42.5), (24, 40.6), (19, 39),
                             (16, 45), (13.5, 46.4))

    def snapshot(main, *districts):
        # Add named districts first so the imperial feature fills the rest.
        return [*districts, (1400, main)]

    return {
        -9: snapshot(core, (1401, egypt), (1406, nabataea), (1407, armenia),
                     (1408, mauretania), (1412, judaea), (1414, thrace)),
        9: snapshot(core, (1401, egypt), (1406, nabataea), (1407, armenia),
                    (1408, mauretania), (1413, judaea), (1414, thrace)),
        14: snapshot(core, (1401, egypt), (1406, nabataea), (1407, armenia),
                     (1408, mauretania), (1413, judaea), (1414, thrace)),
        40: snapshot(after_augustus, (1401, egypt), (1406, nabataea), (1407, armenia),
                     (1408, mauretania), (1412, judaea), (1414, thrace)),
        43: snapshot(after_augustus.union(mauretania).union(lycia), (1401, egypt),
                     (1402, britain_43), (1406, nabataea), (1407, armenia),
                     (1412, judaea), (1414, thrace)),
        54: snapshot(after_claudius, (1401, egypt), (1402, britain_54),
                     (1406, nabataea), (1407, armenia), (1413, judaea)),
        69: snapshot(after_claudius, (1401, egypt), (1402, britain_69),
                     (1406, nabataea), (1407, armenia), (1413, judaea)),
        80: snapshot(after_claudius.union(eastern_anatolia), (1401, egypt),
                     (1402, hadrians_wall), (1406, nabataea), (1407, armenia), (1413, judaea)),
        96: snapshot(after_flavians, (1401, egypt), (1402, hadrians_wall),
                     (1406, nabataea), (1407, armenia), (1413, judaea)),
        117: snapshot(after_flavians, (1401, egypt), (1402, hadrians_wall), (1403, dacia),
                      (1404, mesopotamia_trajan), (1405, nabataea), (1415, armenia), (1413, judaea)),
        122: snapshot(after_flavians, (1401, egypt), (1402, hadrians_wall), (1403, dacia),
                      (1405, nabataea), (1407, armenia), (1413, judaea)),
        161: snapshot(after_flavians, (1401, egypt), (1402, antonine_wall), (1403, dacia),
                      (1405, nabataea), (1407, armenia)),
        180: snapshot(after_flavians, (1401, egypt), (1402, hadrians_wall), (1403, dacia),
                      (1405, nabataea), (1407, armenia)),
        193: snapshot(after_flavians, (1401, egypt), (1402, hadrians_wall), (1403, dacia),
                      (1405, nabataea), (1407, armenia)),
        212: snapshot(after_flavians, (1401, egypt), (1402, hadrians_wall), (1403, dacia),
                      (1404, mesopotamia_north), (1405, nabataea), (1407, armenia)),
        235: snapshot(after_flavians, (1401, egypt), (1402, hadrians_wall), (1403, dacia),
                      (1404, mesopotamia_north), (1405, nabataea), (1407, armenia)),
        260: snapshot(late_core,
                      (1409, gallic_area.union(hadrians_wall)), (1401, egypt), (1403, dacia),
                      (1404, mesopotamia_north), (1405, nabataea), (1407, armenia)),
        272: snapshot(late_core,
                      (1409, gallic_area.union(hadrians_wall)), (1410, palmyrene_area),
                      (1403, dacia), (1407, armenia)),
        293: [
            (1416, hadrians_wall),
            (1407, armenia),
            (1417, late_core.intersection(tetrarchy_east).union(egypt).union(nabataea)
             .union(mesopotamia_north)),
            (1418, late_core.intersection(tetrarchy_danube)),
            (1419, late_core.intersection(tetrarchy_west).intersection(box(-11, 42, 10.7, 54))
             .difference(region((-10, 41), (3, 41), (3, 42.5), (-3, 43.5), (-10, 44.5)))),
            (1420, late_core),
        ],
    } | {
        year: snapshot(late_core,
                       (1401, egypt), (1402, hadrians_wall), (1404, mesopotamia),
                       (1405, nabataea), (1407, armenia))
        for year, mesopotamia in [
            (274, mesopotamia_north), (284, mesopotamia_north), (312, mesopotamia_north),
            (324, mesopotamia_north), (330, mesopotamia_north), (337, mesopotamia_north),
            (363, mesopotamia_late), (378, mesopotamia_late), (380, mesopotamia_late),
            (394, mesopotamia_late),
        ]
    }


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

    groups = {-year: territories for year, territories in groups.items()}
    groups.update(imperial_groups(land))
    result = {"features": [], "snapshots": {}}
    indexes = {}
    for year, regions in sorted(groups.items()):
        snapshot = f"{year:05}" if year < 0 else f"{year:04}"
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
