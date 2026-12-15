#!/usr/bin/env python3
"""Expansion wave for the modern view (1914-1993).

The previous interrupted run injected ~486 events into atlas/regions/modern.json
but never wrote the snapshot timeline: every event still points at one of the
original 6 snapshots. This script builds the full timeline (76 snapshot dates,
kept from the event years), remaps every event to the snapshot matching its own
year, derives Wikipedia ``article`` fields from the events' source URLs, and
registers the new snapshot keys in europe-snapshots.json (borders are derived
from the existing CShapes feature from/to ranges — verified to reproduce all 6
original snapshots exactly).

Idempotent: snapshots keyed by date, events by id (snapshot index is always
recomputed from the date, article is only added when missing), geometry keys
are only added when absent. Safe to re-run any number of times.

The 1815-1914 band (nationalism / industrial revolution / unification /
imperialism themes) is intentionally left untouched: CShapes has no real
borders before 1886 and this wave focuses on organising the existing data.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
REGION = ROOT / "atlas/regions/modern.json"
GEO = ROOT / "atlas/geometry/europe-snapshots.json"

# Original snapshots keep their exact date strings; everything else is YYYY-12-31.
KEEP_DATES = {
    1914: "1914-06-01",
    1923: "1923-12-31",
    1937: "1937-12-31",
    1949: "1949-12-31",
    1989: "1989-12-31",
    1993: "1993-12-31",
}

# year -> (title, summary, grade)
YEAR_META: dict[int, tuple[str, str, str]] = {
    1914: ("一战爆发", "奥匈皇储在萨拉热窝遇刺引发七月危机，欧洲列强相继卷入第一次世界大战。", "S"),
    1915: ("加里波利与意大利参战", "协约国登陆加里波利半岛，意大利脱离同盟加入协约国，战争向多条战线蔓延。", "A"),
    1916: ("索姆河与凡尔登", "索姆河与凡尔登两场战役造成巨大伤亡，西线陷入长期消耗战。", "A"),
    1917: ("俄国二月革命", "沙皇政权垮台，俄国成立临时政府；美国加入协约国，战争力量对比改变。", "S"),
    1918: ("第一次世界大战结束", "贡比涅停战协定生效，大战结束；奥匈与德意志帝国崩溃，中东欧出现新国家。", "S"),
    1919: ("巴黎和会", "战胜国在凡尔赛商讨战后秩序，《凡尔赛条约》签订，战后格局初步确立。", "S"),
    1920: ("国际联盟成立", "国际联盟成立，凡尔赛体系运转；中东欧新边界逐步划定。", "A"),
    1921: ("《英爱条约》", "英爱条约签订，爱尔兰自由邦成立；苏俄转向新经济政策。", "A"),
    1922: ("向罗马进军", "墨索里尼率法西斯党进军罗马，意大利开启法西斯统治。", "A"),
    1923: ("一战后的新边界", "《洛桑条约》确立土耳其边界，鲁尔危机爆发，魏玛德国陷入恶性通胀。", "A"),
    1924: ("列宁逝世", "列宁去世，苏联进入权力过渡；道威斯计划缓解德国赔款危机。", "A"),
    1925: ("《洛迦诺公约》", "德、法、比、英、意签署洛迦诺公约，西欧关系出现短暂缓和。", "A"),
    1926: ("英国总罢工", "英国爆发全国性总罢工；德国加入国际联盟，战败国地位逐步正常化。", "A"),
    1927: ("战间期的社会张力", "维也纳七月起义等事件反映出战间期欧洲的社会矛盾，现代主义文化持续兴起。", "A"),
    1928: ("《非战公约》", "多国签署《巴黎非战公约》，试图以法律手段限制战争，但缺乏约束力。", "A"),
    1930: ("魏玛文化与现代主义", "包豪斯与现代主义建筑兴盛，魏玛德国的政治动荡也在加剧。", "A"),
    1931: ("西班牙第二共和国", "西班牙君主制被推翻，第二共和国成立；国际局势因远东危机趋紧。", "A"),
    1932: ("苏联工业化", "苏联第一个五年计划推进，莫斯科运河等大型工程开工。", "A"),
    1933: ("希特勒出任德国总理", "纳粹党上台，希特勒被任命为德国总理，魏玛共和国走向终结。", "S"),
    1934: ("长刀之夜", "希特勒清洗冲锋队领导层，巩固对纳粹党和军队的控制。", "A"),
    1935: ("纽伦堡法案", "纳粹德国颁布纽伦堡法案，系统性剥夺犹太人的公民权利。", "A"),
    1936: ("西班牙内战爆发", "西班牙内战爆发，成为欧洲法西斯与民主力量对抗的代理战场。", "A"),
    1937: ("战间期的欧洲", "格尔尼卡遭空袭，毕加索的同名画作控诉战争暴行；法西斯轴心逐步成形。", "A"),
    1938: ("德奥合并", "纳粹德国吞并奥地利；《慕尼黑协定》将苏台德地区割让给德国。", "S"),
    1939: ("第二次世界大战爆发", "《苏德互不侵犯条约》签订；德国入侵波兰，英法对德宣战。", "S"),
    1940: ("德国进攻西欧", "德军西线闪击，低地国家与法国相继沦陷，不列颠之战打响。", "A"),
    1941: ("德国入侵苏联", "巴巴罗萨行动展开，东线成为第二次世界大战的主战场。", "S"),
    1942: ("万湖会议", "纳粹高层在万湖会议策划种族灭绝的「最终方案」；东线战局胶着。", "A"),
    1943: ("斯大林格勒转折", "德军在斯大林格勒投降，墨索里尼政权倒台，欧洲战局出现逆转。", "S"),
    1944: ("华沙起义", "华沙起义爆发；诺曼底登陆后盟军开始解放西欧。", "A"),
    1945: ("第二次世界大战结束", "纳粹德国投降，欧洲战事结束；纽伦堡审判开庭，联合国成立。", "S"),
    1947: ("马歇尔计划", "美国提出马歇尔计划，西欧重建启动，冷战格局逐步成形。", "A"),
    1948: ("柏林封锁", "苏联封锁西柏林，第一次柏林危机爆发，东西方对立公开化。", "A"),
    1949: ("战后重组与德国分裂", "欧洲委员会成立；德国分裂为德意志联邦共和国与民主共和国。", "S"),
    1950: ("舒曼宣言", "舒曼宣言发表，提出建立欧洲煤钢共同体，欧洲一体化起步。", "S"),
    1951: ("欧洲煤钢共同体", "《巴黎条约》签署，欧洲煤钢共同体成立，法德和解制度化。", "A"),
    1952: ("战后欧洲重建", "欧洲防务共同体条约签署，西欧经济恢复，现代文化设施大量兴建。", "A"),
    1953: ("东德起义", "东柏林与东德多地爆发反政府起义，被苏军镇压，两德对立加深。", "A"),
    1954: ("日内瓦会议", "日内瓦会议讨论印度支那与德国问题，《波恩公约》签署。", "A"),
    1955: ("奥地利国家条约", "奥地利国家条约签署，奥地利恢复独立并保持中立；华沙条约组织成立。", "A"),
    1956: ("匈牙利革命", "匈牙利革命爆发后遭苏军镇压，冷战阵营内部裂痕显现。", "A"),
    1957: ("《罗马条约》", "六国签署《罗马条约》，建立欧洲经济共同体与欧洲原子能共同体。", "S"),
    1958: ("欧洲经济共同体启动", "欧洲经济共同体正式运作，欧洲一体化进入实质阶段。", "A"),
    1959: ("冷战与文化景观", "欧洲战后文化设施与纪念建筑大量落成，东西方对峙持续。", "A"),
    1960: ("欧洲自由贸易联盟", "英国等七国成立欧洲自由贸易联盟，与欧共体分庭抗礼。", "A"),
    1961: ("柏林墙开始修建", "东德开始修建柏林墙，东西柏林被物理隔开，成为冷战象征。", "S"),
    1962: ("古巴导弹危机", "古巴导弹危机将欧洲置于核对抗的阴影之下，东西方关系紧张到顶点。", "A"),
    1963: ("《部分禁止核试验条约》", "美英苏签署《部分禁止核试验条约》，核军备竞赛出现缓和。", "A"),
    1964: ("战后现代主义", "欧洲现代主义建筑与公共艺术进入高峰，城市面貌重塑。", "A"),
    1965: ("欧洲文化设施", "苏黎世歌剧院等文化设施落成，西欧战后文化繁荣。", "A"),
    1966: ("欧洲交通与政治妥协", "卢森堡妥协化解欧共体理事会僵局，跨国交通网络加速建设。", "A"),
    1967: ("希腊军政府政变", "希腊军人发动政变建立独裁统治，南欧政治局势动荡。", "A"),
    1968: ("华约入侵捷克斯洛伐克", "苏联率华约军队入侵捷克斯洛伐克，「布拉格之春」改革被镇压。", "A"),
    1969: ("欧洲环境意识兴起", "多尼亚纳等国家公园建立，生态与遗产保护意识上升。", "A"),
    1970: ("波兰与华约", "波兰在华约体系内的政治动向与疏离倾向显现。", "A"),
    1971: ("柏林四国协议", "美英法苏就柏林问题达成协议，缓解了冷战前沿的紧张局势。", "A"),
    1972: ("北爱尔兰血腥星期日", "北爱尔兰德里发生血腥星期日冲突，北爱问题进一步激化。", "A"),
    1973: ("石油危机与欧共体扩大", "石油危机冲击欧洲经济；英国、爱尔兰与丹麦加入欧洲共同体。", "A"),
    1974: ("康乃馨革命", "葡萄牙军人政变推翻独裁政权，民主化浪潮席卷南欧。", "A"),
    1975: ("《赫尔辛基协议》", "欧安会签署《赫尔辛基最后文件》，确认战后欧洲边界与人权原则。", "A"),
    1976: ("弗留利地震", "意大利东北部发生强烈地震，欧洲关注灾害应对与文物保护。", "A"),
    1977: ("弗朗恰地震", "罗马尼亚弗朗恰地区发生强震，造成重大人员伤亡。", "A"),
    1978: ("工业安全与灾难", "西班牙洛斯阿尔法克斯液化气罐车爆炸，引发工业安全反思。", "A"),
    1979: ("团结工会与撒切尔", "波兰团结工会运动兴起；玛格丽特·撒切尔出任英国首相。", "A"),
    1980: ("天花 eradication 与意大利地震", "世界卫生组织宣布消灭天花；伊尔皮尼亚地震重创意大利南部。", "A"),
    1981: ("希腊加入欧洲共同体", "希腊成为欧洲共同体第十个成员国，地中海一体化推进。", "A"),
    1984: ("北欧文化遗产", "斯库勒斯科根等国家公园建立，欧洲遗产保护持续推进。", "A"),
    1985: ("戈尔巴乔夫改革", "戈尔巴乔夫出任苏联领导人，推动改革与开放，冷战走向转折。", "S"),
    1986: ("切尔诺贝利核事故", "苏联切尔诺贝利核电站发生事故，放射性物质波及欧洲多国。", "S"),
    1987: ("歌唱革命", "波罗的海三国以大规模合唱表达独立诉求，苏联统治松动。", "A"),
    1988: ("冷战缓和", "美苏签署日内瓦协议，冷战对抗进一步缓和。", "A"),
    1989: ("冷战末期", "天鹅绒革命与柏林墙开放，东欧剧变，冷战格局走向瓦解。", "S"),
    1990: ("立陶宛恢复独立", "立陶宛宣布恢复独立，苏联加盟共和国独立浪潮兴起。", "A"),
    1991: ("南斯拉夫开始解体", "斯洛文尼亚与克罗地亚宣布独立，南斯拉夫陷入解体战争。", "S"),
    1992: ("《马斯特里赫特条约》", "欧盟条约签署，欧洲一体化从共同体迈向联盟。", "S"),
    1993: ("冷战后的新国家", "欧洲单一市场启动；捷克与斯洛伐克分立，冷战后格局确立。", "S"),
}

# Snapshots whose topic article differs from the representative event is rare;
# derive from events at runtime. A few well-known overrides for reliability.
ARTICLE_OVERRIDES: dict[int, str] = {
    1914: "@World War I",
    1918: "@Armistice with Germany",
    1919: "@Paris Peace Conference (1919–1920)",
    1939: "@Invasion of Poland",
    1945: "@World War II",
    1957: "@Treaty of Rome",
    1961: "@Berlin Wall",
    1969: "@Doñana National Park",
    1989: "@Fall of the Berlin Wall",
    1991: "@Dissolution of the Soviet Union",
    1993: "@European Union",
}

YEAR_RE = re.compile(r"(\d{4})")
WIKI_EN = re.compile(r"https?://en\.wikipedia\.org/wiki/(.+)")
WIKI_FR = re.compile(r"https?://fr\.wikipedia\.org/wiki/(.+)")

# Records whose source is a non-Wikipedia page (UNESCO / archives) but whose
# subject has a clear English Wikipedia article suitable for a lead image.
ARTICLE_PATCH: dict[str, str] = {
    # original hand-written events (images already present, kept for completeness)
    "sarajevo": "@Assassination of Archduke Franz Ferdinand of Austria",
    "polish-independence": "@Independence Day (Poland)",
    "versailles": "@Treaty of Versailles",
    "munich": "@Munich Agreement",
    "poland-invasion": "@Invasion of Poland",
    "yalta": "@Yalta Conference",
    "potsdam": "@Potsdam Conference",
    "rome": "@Treaties of Rome",
    "wall": "@Fall of the Berlin Wall",
    "unity": "@German reunification",
    "ussr": "@Dissolution of the Soviet Union",
    "czechoslovakia": "@Dissolution of Czechoslovakia",
    # UNESCO world-heritage events
    "modern-source-1915-030": "@Skogskyrkogården",
    "modern-source-1928-148": "@Þingvellir",
    "modern-source-1930-151": "@Villa Tugendhat",
    "modern-source-1931-160": "@Van Nelle Factory",
    "modern-source-1932-167": "@Białowieża Forest",
    "modern-source-1938-190": "@Sculptural Ensemble of Constantin Brâncuși at Târgu Jiu",
    "modern-source-1940-215": "@Auschwitz concentration camp",
    "modern-source-1948-306": "@Srebarna Nature Reserve",
    "modern-source-1949-309": "@Plitvice Lakes National Park",
    "modern-source-1952-314": "@Durmitor National Park",
    "modern-source-1962-334": "@Pirin National Park",
    "modern-source-1963-339": "@Surtsey",
    "modern-source-1967-350": "@Solovetsky Islands",
    "modern-source-1969-353": "@Doñana National Park",
    "modern-source-1973-365": "@Hortobágy National Park",
    "modern-source-1975-368": "@Lviv",
    "modern-source-1985-389": "@Cave of Altamira",
    "modern-source-1987-395": "@Delphi",
    "modern-source-1987-396": "@Mount Etna",
    "modern-source-1991-411": "@Danube Delta",
}


def article_from_url(source: str) -> str:
    """Derive an ``@``-prefixed English Wikipedia article from a source URL."""
    if not source:
        return ""
    for pattern in (WIKI_EN, WIKI_FR):
        match = pattern.match(source)
        if match:
            slug = unquote(match.group(1)).split("#", 1)[0]
            return "@" + slug.replace("_", " ")
    return ""


def event_year(date: str) -> int | None:
    match = YEAR_RE.search(str(date))
    return int(match.group(1)) if match else None


def main() -> None:
    region = json.loads(REGION.read_text(encoding="utf-8"))
    geo = json.loads(GEO.read_text(encoding="utf-8"))

    # Representative article per year: prefer curated events, then any enwiki source.
    by_year: dict[int, list[dict]] = {}
    for event in region["events"]:
        year = event_year(event.get("date"))
        if year in YEAR_META:
            by_year.setdefault(year, []).append(event)

    def representative_article(year: int) -> str:
        if year in ARTICLE_OVERRIDES:
            return ARTICLE_OVERRIDES[year]
        events = by_year.get(year, [])
        curated = [e for e in events if "curated" in e["id"]]
        pool = curated or events
        for event in pool:
            article = article_from_url(event.get("source", ""))
            if article:
                return article
        return ""

    # ---- snapshots ----
    by_date = {snapshot["date"]: snapshot for snapshot in region["snapshots"]}
    for year, (title, summary, grade) in sorted(YEAR_META.items()):
        date = KEEP_DATES.get(year, f"{year}-12-31")
        article = representative_article(year)
        if date in by_date:
            snap = by_date[date]
            snap.setdefault("summary", summary)
            # Backfill an article if a prior run left it empty (override first).
            if not snap.get("article") and (ARTICLE_OVERRIDES.get(year) or article):
                snap["article"] = ARTICLE_OVERRIDES.get(year) or article
            snap.setdefault("grade", grade)
            snap.setdefault("year", year)
        else:
            by_date[date] = {
                "date": date,
                "title": title,
                "summary": summary,
                "article": article,
                "grade": grade,
                "year": year,
            }
    # Preserve any existing snapshot outside our year set (e.g. hand-written extras).
    region["snapshots"] = sorted(by_date.values(), key=lambda s: s["date"])
    date_to_index = {s["date"]: i for i, s in enumerate(region["snapshots"])}
    year_to_date = {year: KEEP_DATES.get(year, f"{year}-12-31") for year in YEAR_META}

    # ---- events: remap snapshot index by own year, add article when missing ----
    remapped = 0
    articles_added = 0
    for event in region["events"]:
        year = event_year(event.get("date"))
        date = year_to_date.get(year)
        if date is not None:
            idx = date_to_index[date]
            if event.get("snapshot") != idx:
                event["snapshot"] = idx
                remapped += 1
        if not event.get("article"):
            article = ARTICLE_PATCH.get(event["id"]) or article_from_url(event.get("source", ""))
            if article:
                event["article"] = article
                articles_added += 1

    # ---- geometry: register every snapshot date, deriving borders from from/to ----
    features = geo["features"]
    geo_added = 0
    for snap in region["snapshots"]:
        date = snap["date"]
        if date in geo["snapshots"]:
            continue
        geo["snapshots"][date] = [
            i for i, feature in enumerate(features)
            if feature["properties"]["from"] <= date <= feature["properties"]["to"]
        ]
        geo_added += 1
    # Keep geometry snapshot keys sorted chronologically for readability.
    geo["snapshots"] = {k: geo["snapshots"][k] for k in sorted(geo["snapshots"])}

    REGION.write_text(json.dumps(region, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    GEO.write_text(json.dumps(geo, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

    print(
        f"snapshots={len(region['snapshots'])} events={len(region['events'])} "
        f"remapped={remapped} articles_added={articles_added} geometry_keys_added={geo_added}"
    )


if __name__ == "__main__":
    main()
