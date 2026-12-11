#!/usr/bin/env python3
"""One-off: enrich the prehistoric snapshots with contemporaneous evidence from
other European regions (Atlantic/British Isles, Malta, Iberia, Central/Northern Europe).

Keeps all records in the greece view so no new perspective/geometry is needed;
adds a Europe-wide `prehistoric` map bound used for years <= -800.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ATLAS = ROOT / "atlas"


def load(rel):
    p = ATLAS / rel
    return json.loads(p.read_text(encoding="utf-8"))


def dump(rel, data):
    p = ATLAS / rel
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


# ---------------------------------------------------------------- new places
NEW_PLACES = [
    {
        "id": "ggantija", "name": "季甘蒂亚神庙", "position": [36.0428, 14.2681],
        "summary": "戈佐岛上的巨石神庙，以巨大的珊瑚石灰岩块垒砌。马耳他神庙建筑的早期代表之一。",
        "article": "季甘蒂亞神廟",
        "source": "https://whc.unesco.org/en/list/132/", "publisher": "联合国教科文组织",
    },
    {
        "id": "newgrange", "name": "纽格莱奇墓", "position": [53.6947, -6.4756],
        "summary": "爱尔兰博因河河曲的通道墓，冬至日阳光可经入口通道照入墓室。",
        "article": "纽格莱奇墓",
        "source": "https://whc.unesco.org/en/list/659/", "publisher": "联合国教科文组织",
    },
    {
        "id": "skara-brae", "name": "斯卡拉布雷", "position": [59.0489, -3.3417],
        "summary": "奥克尼群岛的新石器村落，石砌家具与屋舍保存完整，入驻约始于前 3100 年。",
        "article": "斯卡拉布雷新石器时代遗迹",
        "source": "https://whc.unesco.org/en/list/514/", "publisher": "联合国教科文组织",
    },
    {
        "id": "hal-saflieni", "name": "哈尔·萨夫列尼地宫", "position": [35.8636, 14.5069],
        "summary": "马耳他的地下多层墓窟，约前 2500 年开凿，后用作集体墓葬。",
        "article": "哈尔萨夫列尼地宫",
        "source": "https://whc.unesco.org/en/list/130/", "publisher": "联合国教科文组织",
    },
    {
        "id": "antequera", "name": "安特克拉石墓遗址", "position": [37.1308, -4.5358],
        "summary": "安达卢西亚的门加、维拉支石墓与埃尔罗梅拉尔穹墓，是伊比利亚巨石建筑的代表。",
        "article": "安特克拉石墓遗址",
        "source": "https://whc.unesco.org/en/list/1501/", "publisher": "联合国教科文组织",
    },
    {
        "id": "menorca-talayot", "name": "梅诺卡塔拉约特遗址", "position": [39.8886, 4.1637],
        "summary": "巴利阿里群岛梅诺卡岛的巨石聚落与墓葬群，塔拉约特建筑自前 1600 年起持续发展。",
        "article": "梅诺卡岛塔拉约特史前遗址",
        "source": "https://whc.unesco.org/en/list/1528/", "publisher": "联合国教科文组织",
    },
    {
        "id": "stonehenge", "name": "巨石阵", "position": [51.1789, -1.8262],
        "summary": "英格兰威尔特郡的环形巨石与土方遗迹，主体约建于前 3000—前 1500 年，轴线朝向至日。",
        "article": "巨石阵",
        "source": "https://whc.unesco.org/en/list/373/", "publisher": "联合国教科文组织",
    },
    {
        "id": "trundholm", "name": "特伦德尔霍尔姆太阳战车", "position": [55.9347, 11.6125],
        "summary": "丹麦西兰岛出土的青铜时代太阳战车，镀金圆盘象征太阳，约属前 14 世纪。",
        "article": "特倫德霍姆太陽戰車",
        "source": "https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-bronze-age/the-sun-chariot/",
        "publisher": "丹麦国家博物馆",
    },
    {
        "id": "hallstatt", "name": "哈尔施塔特盐矿", "position": [47.5614, 13.6500],
        "summary": "上奥地利阿尔卑斯山区的盐矿与墓地，盐业自青铜时代中期延续千年，是哈尔施塔特文化的命名地。",
        "article": "哈尔施塔特",
        "source": "https://whc.unesco.org/en/list/806/", "publisher": "联合国教科文组织",
    },
    {
        "id": "egtved", "name": "埃格特维德少女墓", "position": [55.3733, 9.3481],
        "summary": "丹麦日德兰半岛的青铜时代墓葬，约前 1370 年，随葬的短裙与铜腰带保存了北欧纺织与服饰信息。",
        "article": "Egtved Girl",
        "source": "https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-bronze-age/the-egtved-girl/",
        "publisher": "丹麦国家博物馆",
    },
]

# ---------------------------------------------------------------- new events
# countries use new archaeological-culture codes (1224+) defined below; those
# codes are referenced by the Europe-wide culture shapes in layers.json, so the
# culture layer can show regional colour patches where appropriate.
NEW_EVENTS = [
    # -3000 : early farming / megalithic
    {
        "id": "ggantija-temples", "snapshot": "-3000", "date": "约前 3600—2500 年",
        "title": "马耳他建起巨石神庙", "placeId": "ggantija", "place": "季甘蒂亚神庙",
        "position": [36.0428, 14.2681], "category": "考古与遗址", "people": [], "countries": [1224],
        "summary": "戈佐岛的巨石神庙用巨大石块垒成，属于地中海中部岛屿在新石器时代晚期发展出的独特建筑传统。",
        "article": "季甘蒂亞神廟", "source": "https://whc.unesco.org/en/list/132/", "publisher": "联合国教科文组织",
    },
    {
        "id": "newgrange-passage-tomb", "snapshot": "-3000", "date": "约前 3200 年",
        "title": "纽格莱奇通道墓建成", "placeId": "newgrange", "place": "纽格莱奇墓",
        "position": [53.6947, -6.4756], "category": "考古与遗址", "people": [], "countries": [1225],
        "summary": "爱尔兰的通道墓在冬至日迎来阳光穿入墓室。它与附近的诺斯、道斯一同构成欧洲重要的史前巨石艺术群。",
        "article": "纽格莱奇墓", "source": "https://whc.unesco.org/en/list/659/", "publisher": "联合国教科文组织",
    },
    {
        "id": "skara-brae-village", "snapshot": "-3000", "date": "约前 3100—2500 年",
        "title": "斯卡拉布雷的石屋村落", "placeId": "skara-brae", "place": "斯卡拉布雷",
        "position": [59.0489, -3.3417], "category": "考古与遗址", "people": [], "countries": [1225],
        "summary": "奥克尼群岛的村落保留了石砌床榻、壁橱和火塘，展现不列颠北部新石器居民的日常生计。",
        "article": "斯卡拉布雷新石器时代遗迹", "source": "https://whc.unesco.org/en/list/514/", "publisher": "联合国教科文组织",
    },
    # -2000 : early bronze
    {
        "id": "hal-saflieni-hypogeum", "snapshot": "-2000", "date": "约前 2500 年",
        "title": "哈尔·萨夫列尼地宫开凿", "placeId": "hal-saflieni", "place": "哈尔·萨夫列尼地宫",
        "position": [35.8636, 14.5069], "category": "考古与遗址", "people": [], "countries": [1224],
        "summary": "马耳他的地下墓窟分层开凿，部分墓室仿照地面神庙的石构，出土有宝石饰品与「睡美人」陶俑。",
        "article": "哈尔萨夫列尼地宫", "source": "https://whc.unesco.org/en/list/130/", "publisher": "联合国教科文组织",
    },
    {
        "id": "antequera-dolmens", "snapshot": "-2000", "date": "约前 2500—1800 年",
        "title": "安特克拉石墓群建成", "placeId": "antequera", "place": "安特克拉石墓遗址",
        "position": [37.1308, -4.5358], "category": "考古与遗址", "people": [], "countries": [1226],
        "summary": "伊比利亚南部出现带顶的支石墓与穹顶尖墓，墓室朝向附近山体，体现巨石建筑与地形的结合。",
        "article": "安特克拉石墓遗址", "source": "https://whc.unesco.org/en/list/1501/", "publisher": "联合国教科文组织",
    },
    # -1600 : middle bronze
    {
        "id": "menorca-talayotic", "snapshot": "-1600", "date": "前 1600 年起",
        "title": "梅诺卡岛出现塔拉约特建筑", "placeId": "menorca-talayot", "place": "梅诺卡塔拉约特遗址",
        "position": [39.8886, 4.1637], "category": "考古与遗址", "people": [], "countries": [1226],
        "summary": "西地中海岛屿上的社群用巨石垒成塔楼、牛形墓与祭祀围场，建筑形式延续超过千年。",
        "article": "梅诺卡岛塔拉约特史前遗址", "source": "https://whc.unesco.org/en/list/1528/", "publisher": "联合国教科文组织",
    },
    # -1450 : bronze apex
    {
        "id": "stonehenge-sarsens", "snapshot": "-1450", "date": "约前 2500—2000 年",
        "title": "巨石阵立起砂岩巨石", "placeId": "stonehenge", "place": "巨石阵",
        "position": [51.1789, -1.8262], "category": "考古与遗址", "people": [], "countries": [1225],
        "summary": "不列颠南部的巨石阵在数百年间分期修建，砂岩横梁与蓝砂岩列成同心圆，主轴对准夏至日出。",
        "article": "巨石阵", "source": "https://whc.unesco.org/en/list/373/", "publisher": "联合国教科文组织",
    },
    {
        "id": "trundholm-sun-chariot", "snapshot": "-1450", "date": "约前 1400 年",
        "title": "北欧铸造太阳战车", "placeId": "trundholm", "place": "特伦德尔霍尔姆太阳战车",
        "position": [55.9347, 11.6125], "category": "文化与科学", "people": [], "countries": [1227],
        "summary": "丹麦出土的青铜战车以镀金圆盘表现太阳，反映北欧青铜时代的太阳崇拜与金属铸造技术。",
        "article": "特倫德霍姆太陽戰車", "source": "https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-bronze-age/the-sun-chariot/", "publisher": "丹麦国家博物馆",
    },
    {
        "id": "egtved-burial", "snapshot": "-1450", "date": "约前 1370 年",
        "title": "埃格特维德少女下葬", "placeId": "egtved", "place": "埃格特维德少女墓",
        "position": [55.3733, 9.3481], "category": "考古与遗址", "people": [], "countries": [1227],
        "summary": "日德兰半岛的橡木棺墓保存了羊毛短裙与青铜腰带。墓中 herbal 遗存为北欧青铜时代的服饰和农业提供证据。",
        "article": "Egtved Girl", "source": "https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-bronze-age/the-egtved-girl/", "publisher": "丹麦国家博物馆",
    },
    # -1200 : late bronze collapse / central europe
    {
        "id": "hallstatt-salt-mines", "snapshot": "-1200", "date": "青铜时代中期起",
        "title": "哈尔施塔特开采盐矿", "placeId": "hallstatt", "place": "哈尔施塔特盐矿",
        "position": [47.5614, 13.6500], "category": "考古与遗址", "people": [], "countries": [1228],
        "summary": "阿尔卑斯山区的盐矿支撑了当地社会的繁荣，千余座墓葬出土金饰、武器与来自远方的琥珀和象牙。",
        "article": "哈尔施塔特", "source": "https://whc.unesco.org/en/list/806/", "publisher": "联合国教科文组织",
    },
]

# ---------------------------------------------------------------- new territories
# archaeological-culture codes for the colour patches shown in the prehistoric view
NEW_TERRITORIES = [
    {"code": 1224, "name": "马耳他神庙文化", "color": "#b8a274", "article": "马耳他巨石神庙",
     "note": "示意马耳他群岛新石器时代晚期至铜石并用时代的神庙与地下墓窟分布。",
     "source": "https://whc.unesco.org/en/list/132/"},
    {"code": 1225, "name": "大西洋巨石文化", "color": "#8ea5a0", "article": "巨石文化",
     "note": "示意不列颠与爱尔兰的巨石墓、石圈和聚落。各地建筑传统并不相同。",
     "source": "https://whc.unesco.org/en/list/373/"},
    {"code": 1226, "name": "西地中海巨石文化", "color": "#a795a8", "article": "巨石文化",
     "note": "示意伊比利亚南部与巴利阿里群岛的巨石墓和塔拉约特建筑。",
     "source": "https://whc.unesco.org/en/list/1501/"},
    {"code": 1227, "name": "北欧青铜时代", "color": "#a2b19a", "article": "北欧青铜时代",
     "note": "示意斯堪的纳维亚与日德兰半岛的青铜时代墓葬与祭祀遗存。",
     "source": "https://whc.unesco.org/en/list/806/"},
    {"code": 1228, "name": "哈尔施塔特文化", "color": "#b58f7e", "article": "哈尔施塔特文化",
     "note": "示意以盐矿和墓地闻名的中欧早期铁器时代文化范围。",
     "source": "https://whc.unesco.org/en/list/806/"},
]


def main():
    # regions/greece.json
    g = load("regions/greece.json")
    existing_place_ids = {p["id"] for p in g["places"]}
    existing_event_ids = {e["id"] for e in g["events"]}
    existing_codes = {t["code"] for t in g["territories"]}

    g["places"].extend(p for p in NEW_PLACES if p["id"] not in existing_place_ids)
    g["events"].extend(e for e in NEW_EVENTS if e["id"] not in existing_event_ids)
    g["territories"].extend(t for t in NEW_TERRITORIES if t["code"] not in existing_codes)
    dump("regions/greece.json", g)

    # manifest.json : new Europe-wide bound + greece view rule for prehistoric years
    m = load("manifest.json")
    m["bounds"]["prehistoric"] = [[35, -11], [61, 32]]
    rules = m["viewBounds"]["greece"]
    if not any(r.get("bounds") == "prehistoric" for r in rules):
        rules.insert(0, {"maxYear": -800, "bounds": "prehistoric"})
    dump("manifest.json", m)

    print("places:", len(g["places"]), "events:", len(g["events"]), "territories:", len(g["territories"]))


if __name__ == "__main__":
    main()
