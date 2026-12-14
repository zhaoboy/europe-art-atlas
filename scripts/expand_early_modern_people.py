#!/usr/bin/env python3
"""Add major early-modern figures to the france view and link them to events.

Idempotent: people are keyed by id, event links are deduplicated. The article
titles were checked against the Wikimedia API before inclusion.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGION = ROOT / "atlas/regions/france.json"

ARTICLES = {
    "mazarin": "儒勒·马萨林",
    "colbert": "让-巴蒂斯特·柯尔贝尔",
    "vauban": "塞巴斯蒂安·勒普雷斯特·德·沃邦",
    "james-ii": "詹姆斯二世 (英格蘭)",
    "mary-ii": "玛丽二世 (英格兰)",
    "marlborough": "第一代馬爾博羅公爵約翰·丘吉爾",
    "eugene": "欧根亲王",
    "charles-xii": "卡爾十二世",
    "frederick-william-i": "腓特烈·威廉一世",
    "voltaire": "伏爾泰",
    "montesquieu": "孟德斯鸠",
    "rousseau": "让-雅克·卢梭",
    "diderot": "德尼·狄德罗",
    "poniatowski": "斯坦尼斯瓦夫·奥古斯特",
    "washington": "乔治·华盛顿",
    "franklin": "班哲文·富蘭克林",
    "marie-antoinette": "玛丽·安托瓦内特",
    "mirabeau": "奥诺雷·米拉波",
    "lafayette": "拉斐德侯爵",
    "danton": "乔治·雅克·丹东",
    "marat": "让-保尔·马拉",
    "talleyrand": "夏尔·莫里斯·德塔列朗-佩里戈尔",
    "barras": "保羅·巴拉斯",
    "sieyes": "埃马纽埃尔-约瑟夫·西哀士",
    "alexander-i": "亚历山大一世 (俄罗斯)",
    "francis-ii": "弗朗茨二世 (神圣罗马帝国)",
    "nelson": "第一代纳尔逊子爵霍雷肖·纳尔逊",
    "pitt": "小威廉·皮特",
    "wellington": "威靈頓公爵",
    "blucher": "格布哈德·莱贝雷希特·冯·布吕歇尔",
    "castlereagh": "卡蘇里子爵羅伯特·史都華",
    "murat": "若阿尚·缪拉",
    "ney": "米歇尔·内伊",
    "josephine": "约瑟芬·德·博阿尔内",
    "louis-xv": "路易十五",
    "stanislaus-i": "斯坦尼斯瓦夫一世",
    "leopold-i": "利奥波德一世 (神圣罗马帝国)",
    "sobieski": "扬三世·索别斯基",
}

# id, name, original, summary, article key
PEOPLE = [
    ("mazarin", "马扎然", "Jules Mazarin", "路易十四幼年时期的首席大臣，主持法国结束三十年战争并奠定西法霸权的基础。", "mazarin"),
    ("colbert", "柯尔贝尔", "Jean-Baptiste Colbert", "路易十四的财政与贸易大臣，推行重商主义改革，支撑法国王权与海外扩张。", "colbert"),
    ("vauban", "沃邦", "Sébastien Le Prestre de Vauban", "法国军事工程师，路易十四时期主持要塞体系的营造与攻城战，深刻影响近代战争。", "vauban"),
    ("james-ii", "詹姆斯二世", "James II", "英格兰、苏格兰和爱尔兰国王，因宗教政策与议会冲突在光荣革命中被废黜。", "james-ii"),
    ("mary-ii", "玛丽二世", "Mary II", "詹姆斯二世之女，与威廉三世共同登基，光荣革命后议会权力得到确认。", "mary-ii"),
    ("marlborough", "马尔博罗公爵", "John Churchill, 1st Duke of Marlborough", "英国将领与外交家，大同盟战争中的关键统帅，也是安妮女王时期的重要政治人物。", "marlborough"),
    ("eugene", "欧根亲王", "Prince Eugene of Savoy", "哈布斯堡将领，大同盟战争与西班牙王位继承战争中的名将，长期参与奥地利军政。", "eugene"),
    ("charles-xii", "卡尔十二世", "Charles XII", "瑞典国王，大北方战争初期连战连捷，最终败于俄罗斯，瑞典霸权随之衰落。", "charles-xii"),
    ("frederick-william-i", "腓特烈·威廉一世", "Friedrich Wilhelm I", "普鲁士国王，以军事化和财政改革著称，为儿子腓特烈二世的扩张打下基础。", "frederick-william-i"),
    ("voltaire", "伏尔泰", "Voltaire", "法国启蒙思想家，倡导言论自由与宗教宽容，对旧制度的批判影响深远。", "voltaire"),
    ("montesquieu", "孟德斯鸠", "Montesquieu", "法国启蒙思想家，《论法的精神》提出权力分立理论，影响近代宪政设计。", "montesquieu"),
    ("rousseau", "卢梭", "Jean-Jacques Rousseau", "启蒙思想家，《社会契约论》强调人民主权，对法国大革命的政治语言影响显著。", "rousseau"),
    ("diderot", "狄德罗", "Denis Diderot", "法国启蒙哲学家，《百科全书》主编之一，推动知识与思想的系统传播。", "diderot"),
    ("poniatowski", "波尼亚托夫斯基", "Stanisław August Poniatowski", "波兰立陶宛联邦末代国王，任内遭遇三次瓜分，1795 年联邦灭亡后退位。", "poniatowski"),
    ("washington", "华盛顿", "George Washington", "美国独立战争统帅与首任总统，其共和实践成为欧洲政治思想的重要参照。", "washington"),
    ("franklin", "富兰克林", "Benjamin Franklin", "美国政治家与科学家，参与北美独立外交，并在巴黎活动多年。", "franklin"),
    ("marie-antoinette", "玛丽·安托瓦内特", "Marie Antoinette", "路易十六的王后，法国大革命中被视为旧制度象征，1793 年被处决。", "marie-antoinette"),
    ("mirabeau", "米拉波", "Honoré Mirabeau", "法国大革命初期的演说家，三级会议和制宪议会中的重要人物，主张君主立宪。", "mirabeau"),
    ("lafayette", "拉法耶特", "Marquis de Lafayette", "法国贵族与军人，参与美国独立战争，又在法国大革命初期发挥重要作用。", "lafayette"),
    ("danton", "丹东", "Georges Jacques Danton", "法国大革命领袖，恐怖统治初期的重要人物，后因与罗伯斯庇尔冲突被处决。", "danton"),
    ("marat", "马拉", "Jean-Paul Marat", "法国大革命时期的记者与政治家，以激进刊物推动革命舆论，1793 年遇刺身亡。", "marat"),
    ("talleyrand", "塔列朗", "Charles Maurice de Talleyrand", "法国外交家，历经革命、拿破仑与波旁复辟，在维也纳会议上为法国争取席位。", "talleyrand"),
    ("barras", "巴拉斯", "Paul Barras", "法国督政府时期的重要成员，曾在热月政变与雾月政变中扮演关键角色。", "barras"),
    ("sieyes", "西哀士", "Emmanuel Joseph Sieyès", "法国革命思想家，《第三等级是什么？》作者，后参与雾月政变。", "sieyes"),
    ("alexander-i", "亚历山大一世", "Alexander I", "俄罗斯沙皇，经历奥斯特利茨、提尔西特与反拿破仑战争，也是维也纳体系的主导者之一。", "alexander-i"),
    ("francis-ii", "弗朗茨二世", "Francis II", "哈布斯堡君主，1806 年放弃神圣罗马帝国皇帝称号，改称奥地利皇帝弗朗茨一世。", "francis-ii"),
    ("nelson", "纳尔逊", "Horatio Nelson", "英国海军上将，特拉法加海战中击败法西联合舰队，确立英国海上优势。", "nelson"),
    ("pitt", "小皮特", "William Pitt the Younger", "英国首相，法国大革命与拿破仑战争时期主导英国财政与反法政策。", "pitt"),
    ("wellington", "威灵顿", "Duke of Wellington", "英国将领，在半岛战争与滑铁卢战役中击败法军，是拿破仑时代的终结者之一。", "wellington"),
    ("blucher", "布吕歇尔", "Gebhard Leberecht von Blücher", "普鲁士元帅，在莱比锡与滑铁卢率军参战，对拿破仑的最终失败至关重要。", "blucher"),
    ("castlereagh", "卡斯尔雷", "Robert Stewart, Viscount Castlereagh", "英国外交大臣，维也纳会议中代表英国，参与塑造战后欧洲均势。", "castlereagh"),
    ("murat", "缪拉", "Joachim Murat", "拿破仑的骑兵将领与那不勒斯国王，在意大利战役、奥斯特利茨与百日王朝中活跃。", "murat"),
    ("ney", "内伊", "Michel Ney", "法国元帅，以勇猛著称，参加俄罗斯战役、莱比锡与滑铁卢，百日王朝后遇害。", "ney"),
    ("josephine", "约瑟芬", "Joséphine de Beauharnais", "拿破仑的第一任妻子，1804 年拿破仑称帝时共同加冕。", "josephine"),
    ("louis-xv", "路易十五", "Louis XV", "波旁王朝法国国王，波兰王位继承战争与奥地利王位继承战争时期的法国君主。", "louis-xv"),
    ("stanislaus-i", "斯坦尼斯瓦夫一世", "Stanislaus I Leszczyński", "波兰前国王，法国支持的波兰王位继承人，1738 年后获得洛林公国。", "stanislaus-i"),
    ("leopold-i", "利奥波德一世", "Leopold I", "哈布斯堡神圣罗马帝国皇帝，1683 年维也纳被围时期的奥地利君主。", "leopold-i"),
    ("sobieski", "扬三世·索别斯基", "John III Sobieski", "波兰国王，1683 年率军驰援维也纳，在解围战中发挥关键作用。", "sobieski"),
]

# event key -> additional early-modern people
EXTRA_EVENT_PEOPLE = {
    "westphalia": ["mazarin"],
    "louis-xiv": ["mazarin", "colbert"],
    "war-devolution": ["vauban"],
    "dutch-war": ["vauban"],
    "nijmegen": ["vauban"],
    "vienna-siege": ["leopold-i", "sobieski"],
    "glorious": ["james-ii", "mary-ii"],
    "rights-bill": ["mary-ii"],
    "grand-alliance": ["marlborough", "eugene"],
    "utrecht": ["marlborough", "eugene"],
    "rastatt": ["eugene"],
    "great-northern": ["charles-xii"],
    "prussia": ["frederick-william-i"],
    "frederick-ii": ["frederick-william-i"],
    "poland-succession": ["louis-xv", "stanislaus-i"],
    "vienna-1738": ["stanislaus-i"],
    "austrian-succession": ["louis-xv"],
    "joseph-reforms": ["voltaire", "montesquieu", "rousseau", "diderot"],
    "poland-1st": ["poniatowski"],
    "poland-2nd": ["poniatowski"],
    "poland-3rd": ["poniatowski"],
    "paris-1783": ["washington", "franklin"],
    "us-constitution": ["washington", "franklin"],
    "french-revolution": ["marie-antoinette", "lafayette", "mirabeau"],
    "estates-general": ["mirabeau", "sieyes"],
    "constitution-1791": ["mirabeau", "lafayette", "marie-antoinette"],
    "louis-xvi": ["marie-antoinette", "marat"],
    "first-republic": ["danton"],
    "terror": ["danton", "marat"],
    "thermidor": ["barras"],
    "directory": ["barras", "talleyrand"],
    "brumaire": ["sieyes", "barras", "talleyrand"],
    "italy-campaign": ["murat"],
    "coronation": ["josephine", "murat"],
    "trafalgar": ["nelson", "pitt"],
    "austerlitz": ["alexander-i", "francis-ii", "murat"],
    "blockade": ["pitt"],
    "rhenish-conf": ["murat"],
    "hre-end": ["francis-ii"],
    "invasion-russia": ["alexander-i", "ney"],
    "borodino": ["ney"],
    "beresina": ["ney"],
    "leipzig": ["blucher", "alexander-i"],
    "paris-1814": ["alexander-i"],
    "abdication-1": ["talleyrand"],
    "paris-1st": ["talleyrand"],
    "vienna-congress": ["talleyrand", "castlereagh", "alexander-i", "francis-ii"],
    "hundred-days": ["murat", "ney"],
    "waterloo": ["wellington", "blucher", "ney"],
    "vienna-final": ["castlereagh", "talleyrand", "francis-ii"],
}


def main() -> None:
    region = json.loads(REGION.read_text(encoding="utf-8"))
    known_people = {p["id"] for p in region["people"]}
    added_people = 0
    for pid, name, original, summary, akey in PEOPLE:
        if pid in known_people:
            continue
        region["people"].append({
            "id": pid, "name": name, "original": original,
            "summary": summary, "article": ARTICLES[akey],
        })
        known_people.add(pid)
        added_people += 1

    missing = {p for ids in EXTRA_EVENT_PEOPLE.values() for p in ids} - known_people
    if missing:
        raise SystemExit(f"undefined people: {sorted(missing)}")

    by_id = {e["id"]: e for e in region["events"]}
    added_links = 0
    for eid, ids in EXTRA_EVENT_PEOPLE.items():
        event = by_id.get(f"em-{eid}")
        if event is None:
            raise SystemExit(f"unknown event: em-{eid}")
        current = event.setdefault("people", [])
        for pid in ids:
            if pid not in current:
                current.append(pid)
                added_links += 1

    REGION.write_text(json.dumps(region, ensure_ascii=False, indent=2) + "\n",
                      encoding="utf-8")
    print(f"people added: {added_people} (total {len(region['people'])})")
    print(f"event links added: {added_links}")


if __name__ == "__main__":
    main()
