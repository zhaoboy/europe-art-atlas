#!/usr/bin/env python3
"""Densify the prehistoric timeline.

Splits the 6 prehistoric snapshots into 14 and redistributes the 36 prehistoric
events by their real dates, so each snapshot carries only 2-4 events. The six
quick-link anchor years (-3000/-2000/-1600/-1450/-1200/-800 -> -0950) are kept
as snapshots so the manifest themes still resolve. Idempotent: keyed by date/id.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGION = ROOT / "atlas/regions/greece.json"
GEO = ROOT / "atlas/geometry/greece-snapshots.json"

# Existing snapshots keep their title/article -> existing images stay valid.
# New snapshots get a plain title/summary and a reliable Wikipedia lead-image article.
SNAPSHOTS = [
    # date, title, summary, article
    ("-3000", "爱琴海的早期青铜时代",
     "从基克拉泽斯诸岛的聚落、航海联系与大理石造像开始。色块示意物质文化分布。",
     "基克拉泽斯文明"),
    ("-2800", "草原坟冢与西欧巨石",
     "颜那亚人群在黑海草原留下坟冢，爱尔兰、马耳他与不列颠相继兴起巨石墓与神庙。",
     "颜那亚文化"),
    ("-2600", "钟杯文化与跨岛祭祀",
     "伊比利亚的钟杯文化向外传播，爱琴海的凯罗斯与达斯卡利奥出现跨岛祭祀与聚落。",
     "钟形杯文化"),
    ("-2500", "马耳他地宫与伊比利亚石墓",
     "哈尔·萨夫列尼地宫与安特克拉石墓群建成，西欧巨石传统进入鼎盛。",
     "巨石阵"),
    ("-2300", "巨石阵主构与中欧青铜",
     "巨石阵立起砂岩巨石，钟杯文化渡海进入不列颠，中欧兴起了乌涅蒂采文化。",
     "特洛伊"),
    ("-2000", "克里特岛的第一批宫殿",
     "以克诺索斯和斐斯托斯看米诺斯文明。色块示意考古文化分布，地点卡区分遗址与有明确日期的事件。",
     "米诺斯文明"),
    ("-1700", "宫殿重建与锡拉火山",
     "克里特宫殿在破坏后重建，锡拉火山喷发掩埋阿克罗蒂里，年代仍有争议。",
     "米诺斯文明"),
    ("-1600", "迈锡尼与爱琴海的青铜时代",
     "迈锡尼轴墓与米诺斯宫殿同处爱琴海贸易网。锡拉火山喷发的年代仍有争议。",
     "迈锡尼文明"),
    ("-1450", "迈锡尼宫殿的兴起",
     "克里特部分宫殿遭毁，克诺索斯出现记录早期希腊语的线形文字 B。",
     "线形文字B"),
    ("-1350", "北欧青铜与太阳战车",
     "北欧铸造太阳战车，埃格特维德少女下葬，青铜技术传播至斯堪的纳维亚。",
     "青铜时代"),
    ("-1250", "迈锡尼宫殿的鼎盛",
     "迈锡尼狮子门与梯林斯防御工事显示宫殿体系的繁荣。",
     "迈锡尼文明"),
    ("-1200", "宫殿体系崩解",
     "皮洛斯的泥板和兵火遗迹记录了晚期青铜时代末尾的变化。",
     "青銅時代晚期崩潰"),
    ("-1050", "青铜时代余波与哈尔施塔特",
     "青铜时代崩溃后，中欧盐矿持续开采，希腊进入黑暗时代。",
     "希腊黑暗时代"),
    ("-0950", "早期铁器时代的勒夫坎迪",
     "宫殿体系崩解后，优卑亚岛的墓葬仍保存了海外贸易的证据。该快照以遗址定位。",
     "希腊黑暗时代"),
]

# Every prehistoric event is reassigned to exactly one snapshot, by real date.
ASSIGN = {
    # -3000: earliest Aegean / passage tomb
    "cycladic-early": "-3000", "minoan-early": "-3000",
    "newgrange-passage-tomb": "-3000",
    # -2800: steppe + west European megaliths
    "yamnaya-steppe": "-2800", "ggantija-temples": "-2800",
    "stonehenge-earthwork": "-2800", "skara-brae-village": "-2800",
    # -2600: beaker + cross-island exchange
    "bell-beaker-origin": "-2600", "keros-deposits": "-2600",
    "dhaskalio-settlement": "-2600",
    # -2500: hypogeum + dolmens
    "hal-saflieni-hypogeum": "-2500", "antequera-dolmens": "-2500",
    # -2300: Stonehenge sarsens + beaker in Britain + Únětice + early Troy
    "stonehenge-sarsens": "-2300", "bell-beaker-britain": "-2300",
    "unetice-culture": "-2300", "troy-early-city": "-2300",
    # -2000: first Cretan palaces + trade network
    "knossos-palace": "-2000", "phaistos-palace": "-2000",
    "aegean-trade-network": "-2000",
    # -1700: palace rebuild + Thera
    "minoan-palace-rebuild": "-1700", "thera-eruption": "-1700",
    # -1600: Mycenaean shaft graves + Menorca
    "mycenae-shaft-graves": "-1600", "menorca-talayotic": "-1600",
    # -1450: Crete destruction + Linear B
    "crete-palatial-destruction": "-1450", "knossos-linear-b": "-1450",
    # -1350: Nordic bronze
    "trundholm-sun-chariot": "-1350", "egtved-burial": "-1350",
    # -1250: Mycenaean palace peak
    "lion-gate": "-1250", "tiryns-fortification": "-1250",
    # -1200: palace collapse
    "troy-vii": "-1200", "pylos-fire": "-1200",
    "bronze-age-collapse": "-1200",
    # -1050: post-collapse / Hallstatt / dark ages
    "hallstatt-salt-mines": "-1050", "greek-dark-ages": "-1050",
    # -0950: Lefkandi + archaic
    "lefkandi-toumba": "-0950", "archaic-begin": "-0950",
}

# Culture-shape feature indices (illustrative), matching neighbouring snapshots.
GEO_FEATURES = {
    "-3000": [0], "-2800": [0], "-2600": [0], "-2500": [0], "-2300": [0],
    "-2000": [1], "-1700": [1], "-1600": [1, 2], "-1450": [3, 4],
    "-1350": [2], "-1250": [2], "-1200": [5, 6], "-1050": [], "-0950": [],
}


def main():
    region = json.loads(REGION.read_text(encoding="utf-8"))
    by_date = {s["date"]: s for s in region["snapshots"]}

    added = 0
    for date, title, summary, article in SNAPSHOTS:
        if date in by_date:
            continue
        snap = {"date": date, "year": int(date), "title": title,
                "summary": summary, "article": article}
        region["snapshots"].append(snap)
        by_date[date] = snap
        added += 1

    region["snapshots"].sort(key=lambda s: int(s["date"]))

    changed = 0
    for event in region["events"]:
        eid = event.get("id")
        if eid not in ASSIGN:
            continue
        target = ASSIGN[eid]
        if target not in by_date:
            raise SystemExit(f"target snapshot {target} missing for {eid}")
        if event.get("snapshot") != target:
            event["snapshot"] = target
            changed += 1

    REGION.write_text(json.dumps(region, ensure_ascii=False, indent=2) + "\n",
                      encoding="utf-8")

    geo = json.loads(GEO.read_text(encoding="utf-8"))
    geo_added = 0
    for date, idxs in GEO_FEATURES.items():
        if date not in geo["snapshots"]:
            geo["snapshots"][date] = idxs
            geo_added += 1
    GEO.write_text(json.dumps(geo, ensure_ascii=False, indent=2) + "\n",
                   encoding="utf-8")

    print(f"snapshots added: {added} (total {len(region['snapshots'])})")
    print(f"events reassigned: {changed}")
    print(f"geometry keys added: {geo_added}")


if __name__ == "__main__":
    main()
