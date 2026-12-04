"""Extract water geometry and map label anchors from Natural Earth 5.1.2."""

import argparse
import json
from math import asinh, hypot, radians, tan
from pathlib import Path


BOUNDS = -42, 28, 81, 77
OUTPUT = Path(__file__).resolve().parents[1] / "data/europe-water.geojson"
RIVER_NAMES = {
    "Al Furat": "幼发拉底河", "Amu  Darya": "阿姆河", "Danube": "多瑙河",
    "Dicle": "底格里斯河", "Dnepre": "第聂伯河", "Dnieper": "第聂伯河",
    "Dniester": "德涅斯特河", "Don": "顿河", "Drava": "德拉瓦河",
    "Duero": "杜罗河", "Ebro": "埃布罗河", "Elbe": "易北河",
    "Ertis": "额尔齐斯河", "Euphrates": "幼发拉底河", "Firat": "幼发拉底河",
    "Ganges": "恒河", "Garonne": "加龙河", "Glåma": "格洛马河", "Göta älv": "约塔河",
    "Indus": "印度河", "Irtysh": "额尔齐斯河", "Jordan": "约旦河", "Kama": "卡马河",
    "Kemijoki": "凯米河", "Kokemäenjoki": "科凯迈基河", "Loire": "卢瓦尔河",
    "Neva": "涅瓦河", "Nile": "尼罗河", "Ob": "鄂毕河", "Oder": "奥得河",
    "Pechora": "伯朝拉河", "Po": "波河", "Rhein": "莱茵河", "Rhine": "莱茵河",
    "Rhône": "罗讷河", "Seine": "塞纳河", "Severnaya Dvina": "北德维纳河",
    "Suez Canal": "苏伊士运河", "Sukhona": "苏霍纳河", "Svir’": "斯维里河",
    "Syr Darya": "锡尔河", "Tagus": "塔霍河", "Tajo": "塔霍河", "Taz": "塔兹河",
    "Thames": "泰晤士河", "Tigris": "底格里斯河", "Tisa": "蒂萨河", "Tisza": "蒂萨河",
    "Tobol": "托博尔河", "Ural": "乌拉尔河", "Vistula": "维斯瓦河", "Volga": "伏尔加河",
    "Vuoksi": "武奥克西河", "Vychegda": "维切格达河", "Waal": "瓦尔河",
    "Zapadnaya Dvina": "西德维纳河",
}
LAKE_NAMES = {
    "Constance": "博登湖", "Geneva": "日内瓦湖", "IJsselmeer": "艾瑟尔湖",
    "Oulujärvi": "奥卢湖", "Rikkavesi": "里卡韦西湖", "Urmia": "乌尔米耶湖",
}
OVERVIEW_RIVERS = {
    "Danube", "Dnepre", "Dnieper", "Elbe", "Ebro", "Loire", "Nile", "Po",
    "Rhein", "Rhine", "Rhône", "Seine", "Tagus", "Tajo", "Thames", "Vistula", "Volga",
}
OVERVIEW_LAKES = {"Ladoga", "Onega", "Vänern"}


def overlaps(points):
    if not points:
        return False
    longitude, latitude = zip(*points)
    west, south, east, north = BOUNDS
    return (
        max(longitude) >= west and min(longitude) <= east
        and max(latitude) >= south and min(latitude) <= north
    )


def rounded(point):
    return [round(value, 5) for value in point]


def river_anchors(lines):
    # Sample along the longest sections first, using Web Mercator distances.
    def segment_lengths(line):
        projected = [(radians(x), asinh(tan(radians(y)))) for x, y in line]
        return [
            hypot(x2 - x1, y2 - y1)
            for (x1, y1), (x2, y2) in zip(projected, projected[1:])
        ]

    def point_at(line, lengths, distance):
        for start, end, length in zip(line, line[1:], lengths):
            if length and distance <= length:
                return [a + (b - a) * distance / length for a, b in zip(start, end)]
            distance -= length
        return line[-1]

    sections = [(line, segment_lengths(line)) for line in lines]
    sections.sort(key=lambda section: sum(section[1]), reverse=True)
    anchors = []
    for line, lengths in sections[:4]:
        length = sum(lengths)
        for fraction in (0.5, 0.27, 0.73, 0.1, 0.9):
            point = rounded(point_at(line, lengths, length * fraction))
            if overlaps([point]) and point not in anchors:
                anchors.append(point)
    return anchors


def lake_anchor(rings):
    # Find a wide intersection with the interior, including for concave lakes.
    south = min(y for _, y in rings[0])
    north = max(y for _, y in rings[0])
    spans = []
    for fraction in (0.5, 0.35, 0.65, 0.2, 0.8):
        y = south + (north - south) * fraction
        crossings = sorted(
            x1 + (x2 - x1) * (y - y1) / (y2 - y1)
            for ring in rings
            for (x1, y1), (x2, y2) in zip(ring, ring[1:])
            if (y1 > y) != (y2 > y)
        )
        spans.extend(
            (right - left, [(left + right) / 2, y])
            for left, right in zip(crossings[::2], crossings[1::2])
        )
    return rounded(max(spans)[1])


def extract(source, river):
    features = []
    for record in json.loads(source.read_text(encoding="utf-8"))["features"]:
        props = record["properties"]
        geometry = record["geometry"]
        coordinates = geometry["coordinates"]
        name = props.get("name_en") or props.get("name")
        if river:
            if props["featurecla"] != "River":
                continue
            lines = [line for line in coordinates if overlaps(line)]
            if not lines:
                continue
            attrs = {"rank": props["scalerank"]}
            anchors = river_anchors(lines) if name else []
            label = RIVER_NAMES.get(name, name)
            min_zoom = 2 if name in OVERVIEW_RIVERS else max(4, props["min_zoom"])
        else:
            if props["featurecla"] not in {"Lake", "Alkaline Lake"} or not overlaps(coordinates[0]):
                continue
            lines = coordinates
            attrs = {}
            label = LAKE_NAMES.get(name) or props.get("name_zh") or name
            anchors = [lake_anchor(lines)] if label else []
            min_zoom = 2 if name in OVERVIEW_LAKES else max(3.75, props["min_label"] or 5)
        if name:
            attrs["name"] = name
        if label and anchors:
            attrs.update(label=label, minZoom=min_zoom, anchors=anchors)
        features.append({
            "type": "Feature",
            "properties": attrs,
            "geometry": {
                "type": geometry["type"],
                "coordinates": [[rounded(point) for point in line] for line in lines],
            },
        })
    return features


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("rivers", type=Path, help="ne_50m_rivers_lake_centerlines.geojson")
    parser.add_argument("lakes", type=Path, help="ne_50m_lakes.geojson")
    args = parser.parse_args()
    features = extract(args.rivers, river=True) + extract(args.lakes, river=False)
    with OUTPUT.open("w", encoding="utf-8") as output:
        output.write('{"type":"FeatureCollection","features":[\n')
        output.write(",\n".join(
            json.dumps(feature, ensure_ascii=False, separators=(",", ":"))
            for feature in features
        ))
        output.write("\n]}\n")


if __name__ == "__main__":
    main()
