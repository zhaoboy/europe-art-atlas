#!/usr/bin/env python3
"""Add dedicated European-region time points to the prehistoric timeline.

The 14 densified snapshots still bundle several region-defining milestones into
mixed Aegean-titled views. This adds 5 focused snapshots (steppe, beaker,
Britain, Troy, Hallstatt) and moves the matching events onto them, so each time
point carries 1-3 events and more European regions get their own tick.

The 6 quick-link anchor years (-3000/-2000/-1600/-1450/-1200/-0950) are kept.
Idempotent: snapshots keyed by date, event moves keyed by id.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGION = ROOT / "atlas/regions/greece.json"
GEO = ROOT / "atlas/geometry/greece-snapshots.json"

# date, title, summary, article (all article titles verified on zh.wikipedia)
SNAPSHOTS = [
    ("-2900", "草原坟冢：亚姆纳文化",
     "黑海—里海草原上的颜那亚人群留下坟冢与早期铜器，被视为印欧语系扩散的重要源头之一。",
     "颜那亚文化"),
    ("-2750", "钟杯文化兴起",
     "伊比利亚半岛的钟杯文化兴起，以独特陶杯和铜器随葬品为标志，随后向欧洲腹地传播。",
     "钟形杯文化"),
    ("-2400", "钟杯文化进入不列颠",
     "钟杯人群渡海抵达不列颠，带来新的墓葬习俗与冶金技术，与当地巨石传统交汇。",
     "巨石阵"),
    ("-2200", "特洛伊早期城市",
     "达达尼尔海峡口的特洛伊在青铜时代早期发展成设防城市，控制爱琴海与黑海之间的通道。",
     "特洛伊"),
    ("-1100", "哈尔施塔特盐矿",
     "青铜时代末至早期铁器时代，阿尔卑斯山区的哈尔施塔特盐矿持续开采，成为中欧重要贸易节点。",
     "哈尔施塔特文化"),
]

# Move region-defining events off the mixed snapshots onto their own time point.
MOVES = {
    "yamnaya-steppe": "-2900",
    "bell-beaker-origin": "-2750",
    "bell-beaker-britain": "-2400",
    "troy-early-city": "-2200",
    "hallstatt-salt-mines": "-1100",
}

# Culture-shape feature indices, matching neighbouring snapshots (safe subset).
GEO_FEATURES = {
    "-2900": [0], "-2750": [0], "-2400": [0], "-2200": [0], "-1100": [],
}

# Titles left stale after the event moves (images keyed by article, so safe).
RENAMES = {
    "-2800": ("西欧巨石村落与神庙",
              "爱尔兰、奥克尼与马耳他相继建起通道墓、石屋村落与巨石神庙。"),
    "-2600": ("爱琴海的跨岛祭祀",
              "凯罗斯与达斯卡利奥出现跨岛祭祀与聚落，爱琴海航海网络逐渐成形。"),
    "-1050": ("希腊黑暗时代",
              "宫殿体系崩解后，希腊进入黑暗时代，书写与长途贸易一度衰退。"),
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

    renamed = 0
    for date, (title, summary) in RENAMES.items():
        snap = by_date.get(date)
        if snap and snap.get("title") != title:
            snap["title"] = title
            snap["summary"] = summary
            renamed += 1

    region["snapshots"].sort(key=lambda s: int(s["date"]))

    changed = 0
    for event in region["events"]:
        eid = event.get("id")
        if eid not in MOVES:
            continue
        target = MOVES[eid]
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
    print(f"events moved: {changed}")
    print(f"geometry keys added: {geo_added}")
    print(f"titles updated: {renamed}")


if __name__ == "__main__":
    main()
