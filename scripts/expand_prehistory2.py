#!/usr/bin/env python3
"""One-off (idempotent): fill the remaining historical nodes from the user's
prehistory timeline. Adds events to the greece view's six prehistoric snapshots.

Complements expand_prehistory.py. Covers: Yamnaya, Stonehenge earliest phase,
Early Minoan, Cycladic, Bell Beaker (origin + Britain), Únětice, early Troy,
Aegean trade network, Middle Minoan palace rebuild, Bronze Age collapse,
Greek Dark Ages, Archaic period beginning.

Also widens the prehistoric map bound east to 42E so the Pontic-Caspian steppe
(Yamnaya) is visible alongside Ireland/Scotland in the west.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ATLAS = ROOT / "atlas"


def load(rel):
    return json.loads((ATLAS / rel).read_text(encoding="utf-8"))


def dump(rel, data):
    (ATLAS / rel).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


WIKI_YAM = "https://en.wikipedia.org/wiki/Yamnaya_culture"
WIKY_BB = "https://en.wikipedia.org/wiki/Bell_Beaker_culture"
WIKI_UNE = "https://en.wikipedia.org/wiki/%C3%9An%C4%9Btice_culture"
WIKI_BAC = "https://en.wikipedia.org/wiki/Late_Bronze_Age_collapse"
WIKI_DARK = "https://en.wikipedia.org/wiki/Greek_Dark_Ages"
WIKI_ARCH = "https://en.wikipedia.org/wiki/Archaic_Period"
UNESCO_STONE = "https://whc.unesco.org/en/list/373/"
UNESCO_MINOAN = "https://whc.unesco.org/en/list/1733/"
UNESCO_TROY = "https://whc.unesco.org/en/list/849/"
CAM_KEROS = "https://www.arch.cam.ac.uk/research/projects/recently-completed-projects/keros-project"

NEW_PLACES = [
    {"id": "yamnaya-kurgan", "name": "颜那亚坟冢（约略地点）", "position": [48.0, 37.0],
     "summary": "黑海—里海北岸草原的坟冢（库尔干）分布区约略定位，用于示意颜那亚文化的活动范围。",
     "article": "颜那亚文化", "source": WIKI_YAM, "publisher": "维基百科"},
    {"id": "bell-beaker-core", "name": "贝尔烧杯文化核心区（约略地点）", "position": [37.5, -6.0],
     "summary": "伊比利亚半岛西南部的铜石并用时代遗址群约略定位，贝尔烧杯文化的早期中心之一。",
     "article": "钟形杯文化", "source": WIKY_BB, "publisher": "维基百科"},
    {"id": "unetice", "name": "乌涅蒂采遗址（约略地点）", "position": [50.1, 14.4],
     "summary": "波希米亚中部的青铜时代墓地与聚落约略定位，乌涅蒂采文化的命名地。",
     "article": "@Únětice culture", "source": WIKI_UNE, "publisher": "维基百科"},
]

NEW_EVENTS = [
    # ---- -3000 : earliest phase, steppe + Atlantic + Aegean ----
    {"id": "yamnaya-steppe", "snapshot": "-3000", "date": "前 3300—2600 年",
     "title": "颜那亚文化在草原兴起", "placeId": "yamnaya-kurgan", "place": "颜那亚坟冢（约略地点）",
     "position": [48.0, 37.0], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "黑海与里海北岸的草原人群以坟冢（库尔干）埋葬死者，随葬马车、铜器与武器。其向西扩张与马匹驯化、印欧语系扩散密切相关。",
     "article": "颜那亚文化", "source": WIKI_YAM, "publisher": "维基百科"},
    {"id": "stonehenge-earthwork", "snapshot": "-3000", "date": "约前 3000 年",
     "title": "巨石阵最早的土垒与木构", "placeId": "stonehenge", "place": "巨石阵",
     "position": [51.1789, -1.8262], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "巨石阵最早阶段只是一圈土垒、壕沟与木柱，入口朝向夏至日出方向。砂岩巨石是数百年后才立起的。",
     "article": "巨石阵", "source": UNESCO_STONE, "publisher": "联合国教科文组织"},
    {"id": "minoan-early", "snapshot": "-3000", "date": "前 3000—1900 年（前宫殿时期）",
     "title": "米诺斯文明早期发展", "placeId": "knossos", "place": "克诺索斯",
     "position": [35.298, 25.163], "category": "考古与遗址", "people": [], "countries": [1200],
     "summary": "克里特岛出现长住聚落与铜器使用，克诺索斯一带逐渐形成区域中心，为后来的宫殿文明打下基础。",
     "article": "米诺斯文明", "source": UNESCO_MINOAN, "publisher": "联合国教科文组织"},
    {"id": "cycladic-early", "snapshot": "-3000", "date": "前 3200—2000 年（早基克拉泽斯时期）",
     "title": "基克拉泽斯文明发展", "placeId": "keros", "place": "凯罗斯岛卡沃斯遗址",
     "position": [36.895, 25.634], "category": "考古与遗址", "people": [], "countries": [1223],
     "summary": "爱琴海诸岛形成以航海与大理石造像为特色的文化。抽象人形雕像与跨岛聚落反映了早期的海上联系。",
     "article": "基克拉泽斯文明", "source": CAM_KEROS, "publisher": "剑桥大学凯罗斯考古项目"},
    {"id": "bell-beaker-origin", "snapshot": "-3000", "date": "前 2800 年起",
     "title": "贝尔烧杯文化兴起", "placeId": "bell-beaker-core", "place": "贝尔烧杯文化核心区（约略地点）",
     "position": [37.5, -6.0], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "以翻唇陶杯、铜短剑与墓葬为标志的贝尔烧杯文化在伊比利亚与中欧一带出现，随后迅速向西欧扩散。",
     "article": "钟形杯文化", "source": WIKY_BB, "publisher": "维基百科"},

    # ---- -2000 : early Bronze Age ----
    {"id": "bell-beaker-britain", "snapshot": "-2000", "date": "前 2400 年左右",
     "title": "贝尔烧杯文化进入不列颠", "placeId": "stonehenge", "place": "巨石阵",
     "position": [51.1789, -1.8262], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "贝尔烧杯人群渡海抵达不列颠，带来新的陶器、铜器与墓葬习俗，与当地巨石建筑传统交汇。",
     "article": "钟形杯文化", "source": WIKY_BB, "publisher": "维基百科"},
    {"id": "unetice-culture", "snapshot": "-2000", "date": "前 2300—1600 年",
     "title": "乌涅蒂采文化兴起", "placeId": "unetice", "place": "乌涅蒂采遗址（约略地点）",
     "position": [50.1, 14.4], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "中欧最早的青铜时代文化之一，以精美的青铜合金随葬品和定居聚落著称，开启了中欧的青铜冶金传统。",
     "article": "@Únětice culture", "source": WIKI_UNE, "publisher": "维基百科"},
    {"id": "troy-early-city", "snapshot": "-2000", "date": "前 3000—1700 年（特洛伊 I—V 层）",
     "title": "特洛伊早期城市发展", "placeId": "troy", "place": "特洛伊（希萨尔勒克）",
     "position": [39.957, 26.239], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "希萨尔勒克丘在青铜时代早期已形成设防城市，处在安纳托利亚、爱琴海与巴尔干交通的十字路口。",
     "article": "特洛伊", "source": UNESCO_TROY, "publisher": "联合国教科文组织"},
    {"id": "aegean-trade-network", "snapshot": "-2000", "date": "前 1900 年左右",
     "title": "爱琴海贸易网络发展", "placeId": "dhaskalio", "place": "达斯卡利奥聚落",
     "position": [36.895, 25.631], "category": "考古与遗址", "people": [], "countries": [1223],
     "summary": "基克拉泽斯的岛屿据点与克里特、小亚细亚之间形成稳定的海上交换网络，流通铜、大理石与陶器。",
     "article": "爱琴海", "source": CAM_KEROS, "publisher": "剑桥大学凯罗斯考古项目"},

    # ---- -1600 : middle Minoan ----
    {"id": "minoan-palace-rebuild", "snapshot": "-1600", "date": "前 1700 年左右",
     "title": "米诺斯宫殿遭破坏并重建", "placeId": "phaistos", "place": "斐斯托斯",
     "position": [35.051, 24.813], "category": "考古与遗址", "people": [], "countries": [1200],
     "summary": "克里特多处宫殿在地震或冲突后受损，随后以更宏大的规模重建，开启米诺斯宫殿文明的鼎盛期。",
     "article": "米诺斯文明", "source": UNESCO_MINOAN, "publisher": "联合国教科文组织"},

    # ---- -1200 : late Bronze Age collapse ----
    {"id": "bronze-age-collapse", "snapshot": "-1200", "date": "前 1200 年左右",
     "title": "青铜时代崩溃", "placeId": "troy", "place": "特洛伊（希萨尔勒克）",
     "position": [39.957, 26.239], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "东地中海的宫殿经济与城市体系大面积瓦解，贸易中断、文字失传。原因可能是气候、战争与迁徙交织所致，至今仍有争论。",
     "article": "青銅時代晚期崩潰", "source": WIKI_BAC, "publisher": "维基百科"},

    # ---- -950 : post-palatial transition ----
    {"id": "greek-dark-ages", "snapshot": "-0950", "date": "前 1100—800 年",
     "title": "希腊黑暗时代", "placeId": "lefkandi", "place": "勒夫坎迪图姆巴遗址",
     "position": [38.41, 23.67], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "宫殿与线形文字消失后，希腊世界人口锐减、联系稀疏。勒夫坎迪等遗址仍保留了跨海交往与贵族宅邸的迹象。",
     "article": "希腊黑暗时代", "source": WIKI_DARK, "publisher": "维基百科"},
    {"id": "archaic-begin", "snapshot": "-0950", "date": "前 800 年起",
     "title": "希腊古风时代开始", "placeId": "olympia", "place": "奥林匹亚",
     "position": [37.638, 21.63], "category": "考古与遗址", "people": [], "countries": [],
     "summary": "传统以首届古代奥林匹克运动会（前 776 年）为古风时代开端。城邦制度、海外殖民与希腊字母书写在此期逐渐成形。",
     "article": "@Archaic Period", "source": WIKI_ARCH, "publisher": "维基百科"},
]


def main():
    g = load("regions/greece.json")
    place_ids = {p["id"] for p in g["places"]}
    event_ids = {e["id"] for e in g["events"]}

    added_places = [p for p in NEW_PLACES if p["id"] not in place_ids]
    g["places"].extend(added_places)
    added_events = [e for e in NEW_EVENTS if e["id"] not in event_ids]
    g["events"].extend(added_events)
    dump("regions/greece.json", g)

    # widen prehistoric bound east so the steppe (Yamnaya) is in view
    m = load("manifest.json")
    m["bounds"]["prehistoric"] = [[35, -11], [61, 42]]
    dump("manifest.json", m)

    print(f"added places: {len(added_places)}, added events: {len(added_events)}")
    print(f"total places: {len(g['places'])}, events: {len(g['events'])}")


if __name__ == "__main__":
    main()
