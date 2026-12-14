#!/usr/bin/env python3
"""Populate the 1648-1815 early-modern period of the atlas.

The source data follows the four-stage outline supplied for the project:
Westphalian order, Enlightenment rivalry, French Revolution and Napoleon.
Events are attached to the france view (which already carries medieval Europe
records) and use the shared 4-digit snapshot dates, so they appear in the
「近代欧洲」 period of the combined timeline.

Idempotent: snapshots are keyed by date, events/people by id, territory by code.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
REGION = ROOT / "atlas/regions/france.json"
GEO = ROOT / "atlas/geometry/france-snapshots.json"
LAYERS = ROOT / "atlas/layers.json"

# Resolved Wikipedia article titles (verified against the Wikimedia API).
ARTICLES: dict[str, str] = {
    "westphalia": "@Peace of Westphalia",
    "dutch-war-1": "@First Anglo-Dutch War",
    "restoration": "斯图亚特王朝复辟",
    "louis-xiv": "路易十四",
    "war-devolution": "遗产战争",
    "dutch-war": "法荷战争",
    "nijmegen": "@Treaties of Nijmegen",
    "vienna-siege": "维也纳之战",
    "nantes": "南特敕令",
    "glorious": "光荣革命",
    "rights-bill": "权利法案",
    "grand-alliance": "大同盟戰爭",
    "karlowitz": "卡洛维茨条约",
    "great-northern": "大北方戰爭",
    "prussia": "普魯士王國",
    "spanish-succession": "西班牙王位繼承戰爭",
    "utrecht": "烏得勒支和約",
    "rastatt": "烏得勒支和約",
    "louis-death": "路易十四",
    "nystad": "尼斯塔德和約",
    "poland-succession": "波兰王位继承战争",
    "vienna-1738": "维也纳会议",
    "frederick-ii": "@Frederick the Great",
    "austrian-succession": "奧地利王位繼承戰爭",
    "aix-la-chapelle": "1748年亚琛条约",
    "diplomatic-revolution": "1756年外交革命",
    "seven-years": "七年战争",
    "catherine-ii": "叶卡捷琳娜二世",
    "paris-1763": "巴黎條約 (1763年)",
    "hubertusburg": "@Treaty of Hubertusburg",
    "poland-1st": "第一次瓜分波兰",
    "wealth-nations": "國富論",
    "joseph-ii": "@Joseph II",
    "paris-1783": "@Treaty of Paris (1783)",
    "us-constitution": "美国宪法",
    "french-revolution": "法国大革命",
    "estates-general": "@Estates General of 1789",
    "bastille": "攻占巴士底狱",
    "feudal-abolition": "法国大革命",
    "human-rights": "人权和公民权宣言",
    "constitution-1791": "法国宪法",
    "first-republic": "法兰西第一共和国",
    "first-coalition": "第一次反法同盟",
    "louis-xvi": "路易十六",
    "terror": "革命恐怖",
    "poland-2nd": "第二次瓜分波兰",
    "thermidor": "热月政变",
    "directory": "督政府",
    "poland-3rd": "第一次瓜分波兰",
    "italy-campaign": "@Napoleon",
    "campoformio": "维也纳会议",
    "second-coalition": "第二次反法同盟",
    "brumaire": "雾月政变",
    "marengo": "马伦哥战役",
    "luneville": "维也纳会议",
    "amiens": "巴黎條約 (1763年)",
    "code-civil": "法国民法典",
    "coronation": "@Napoleon",
    "trafalgar": "特拉法加海战",
    "austerlitz": "奥斯特利茨战役",
    "pressburg": "普雷斯堡和约",
    "rhenish-conf": "莱茵邦联",
    "hre-end": "神圣罗马帝国",
    "jena": "耶拿战役",
    "blockade": "大陆封锁体系",
    "friedland": "弗里德兰战役",
    "tilsit": "提爾西特條約",
    "peninsular": "半岛战争",
    "madrid-uprising": "半岛战争",
    "wagram": "瓦格拉姆战役",
    "schonbrunn": "维也纳会议",
    "invasion-russia": "俄法战争",
    "borodino": "博罗季诺战役",
    "moscow-fire": "俄法战争",
    "beresina": "別列津納河之戰",
    "leipzig": "莱比锡战役",
    "paris-1814": "巴黎之戰 (1814年)",
    "abdication-1": "枫丹白露条约 (1814年)",
    "paris-1st": "巴黎條約 (1815年)",
    "vienna-congress": "维也纳会议",
    "hundred-days": "百日王朝",
    "waterloo": "滑铁卢战役",
    "abdication-2": "枫丹白露条约 (1814年)",
    "vienna-final": "维也纳会议",
    "paris-2nd": "巴黎條約 (1815年)",
    "snap-westphalia": "@Peace of Westphalia",
    "snap-louis": "路易十四",
    "snap-dutch": "法荷战争",
    "snap-vienna": "维也纳之战",
    "snap-glorious": "光荣革命",
    "snap-bill": "权利法案",
    "snap-great-northern": "大北方戰爭",
    "snap-prussia": "普魯士王國",
    "snap-spanish": "西班牙王位繼承戰爭",
    "snap-utrecht": "烏得勒支和約",
    "snap-nystad": "尼斯塔德和約",
    "snap-poland-war": "波兰王位继承战争",
    "snap-frederick": "@Frederick the Great",
    "snap-austrian": "奧地利王位繼承戰爭",
    "snap-seven": "七年战争",
    "snap-paris": "巴黎條約 (1763年)",
    "snap-poland-partition": "第一次瓜分波兰",
    "snap-revolution": "法国大革命",
    "snap-constitution": "法国宪法",
    "snap-republic": "法兰西第一共和国",
    "snap-louis16": "路易十六",
    "snap-poland3": "第一次瓜分波兰",
    "snap-campoformio": "维也纳会议",
    "snap-brumaire": "雾月政变",
    "snap-napoleon": "拿破仑一世",
    "snap-hre": "神圣罗马帝国",
    "snap-russia": "俄法战争",
    "snap-vienna-congress": "维也纳会议",
    "p-louis-xiv": "路易十四",
    "p-william": "威廉三世 (英格兰)",
    "p-frederick": "@Frederick the Great",
    "p-maria": "玛丽亚·特蕾西亚",
    "p-catherine": "叶卡捷琳娜二世",
    "p-peter": "彼得一世",
    "p-napoleon": "拿破仑一世",
    "p-robespierre": "馬克西米連·羅伯斯比爾",
    "p-louis16": "路易十六",
    "p-adam-smith": "亚当·斯密",
    "p-joseph": "@Joseph II",
    "p-metternich": "@Klemens von Metternich",
    "denmark-norway": "@Denmark–Norway"
}

# Importance grade supplied with the source timeline (S = core node, A = major node).
GRADES = {
    "1648": "S", "1661": "A", "1672": "A", "1683": "A", "1688": "S",
    "1689": "S", "1700": "S", "1701": "S", "1713": "S", "1721": "A",
    "1733": "A", "1740": "A", "1756": "S", "1763": "S", "1772": "S",
    "1789": "S", "1791": "A", "1792": "S", "1793": "S", "1795": "S",
    "1797": "A", "1799": "S", "1804": "S", "1806": "S", "1812": "S",
    "1815": "S",
}

# date, title, summary, article key
SNAPSHOTS = [
    ("1648", "威斯特伐利亚体系",
     "三十年战争结束，荷兰与瑞士的地位获得承认，欧洲外交进入以主权国家与均势为核心的威斯特伐利亚体系。", "snap-westphalia"),
    ("1661", "太阳王亲政",
     "路易十四开始独立执政，凡尔赛逐渐成为欧洲王权政治的中心，法国国力与文化影响力同步上升。", "snap-louis"),
    ("1672", "法荷战争",
     "法国进攻荷兰共和国，战争扩大到低地国家与莱茵河流域，路易十四的扩张引发欧洲列强的警惕。", "snap-dutch"),
    ("1683", "维也纳之围",
     "奥斯曼帝国围攻哈布斯堡首都，波兰等地援军解围，奥斯曼在中欧的扩张势头被遏制。", "snap-vienna"),
    ("1688", "英国光荣革命",
     "威廉三世与玛丽二世取代詹姆斯二世，英国君主权力被重新约束，议会政治站稳脚跟。", "snap-glorious"),
    ("1689", "权利法案与大同盟战争",
     "英国《权利法案》确立议会优势；同年法国与英国、荷兰、奥地利、西班牙等国组成的大同盟开战，均势成为欧洲外交核心。", "snap-bill"),
    ("1700", "大北方战争",
     "俄罗斯、丹麦、波兰等国与瑞典争夺波罗的海霸权，俄罗斯由此逐步进入欧洲强国之列。", "snap-great-northern"),
    ("1701", "普鲁士建国与西班牙王位继承",
     "勃兰登堡选帝侯加冕为普鲁士国王；同年西班牙哈布斯堡王朝绝嗣，列强围绕王位与帝国遗产展开争夺。", "snap-prussia"),
    ("1713", "乌得勒支和约",
     "西班牙王位继承战争基本结束，波旁王朝取得西班牙王位但不得与法国合并，英国获得直布罗陀等重要据点。", "snap-utrecht"),
    ("1721", "尼斯塔德和约",
     "大北方战争结束，俄罗斯获得波罗的海沿岸领土，瑞典失去北欧霸权。", "snap-nystad"),
    ("1733", "波兰王位继承战争",
     "法国、奥地利与俄罗斯介入波兰王位争夺，王朝政治与大国竞争交织，领土在西欧与意大利之间重新分配。", "snap-poland-war"),
    ("1740", "腓特烈二世即位与奥地利继承危机",
     "腓特烈二世登上普鲁士王位；同年玛丽亚·特蕾西亚继承哈布斯堡领地引发争端，普鲁士夺取西里西亚。", "snap-frederick"),
    ("1756", "外交革命与七年战争",
     "奥地利与法国结盟、英国与普鲁士结盟，传统联盟格局被打破；随后爆发的七年战争把欧洲列强卷入全球性冲突。", "snap-seven"),
    ("1763", "巴黎和约",
     "七年战争落幕，法国将加拿大等北美殖民地割让给英国，英国海外优势显著增强；普鲁士保住西里西亚。", "snap-paris"),
    ("1772", "波兰第一次瓜分",
     "俄罗斯、普鲁士与奥地利共同瓜分波兰立陶宛联邦领土，波兰的独立空间被大幅压缩。", "snap-poland-partition"),
    ("1789", "法国大革命爆发",
     "财政危机下的三级会议转化为制宪进程，攻占巴士底狱与废除封建特权动摇旧制度，欧洲政治思想被彻底改写。", "snap-revolution"),
    ("1791", "法国君主立宪制",
     "法国宪法颁布，君主立宪制度建立，革命进入新的政治阶段，但国王与革命政府之间的矛盾并未消解。", "snap-constitution"),
    ("1792", "法兰西第一共和国",
     "君主制被废除，法国进入共和时代，战争与内政压力把革命推向更激进的方向。", "snap-republic"),
    ("1793", "路易十六被处决与恐怖统治",
     "国王被送上断头台，欧洲君主国对革命的敌意加深；雅各宾派主导的恐怖统治以应对内外危机。", "snap-louis16"),
    ("1795", "波兰第三次瓜分与督政府",
     "俄罗斯、普鲁士和奥地利完成对波兰的瓜分；法国则建立督政府，革命政治进入新的阶段。", "snap-poland3"),
    ("1797", "坎波福尔米奥和约",
     "奥地利承认法国在比利时与莱茵河左岸的优势，威尼斯领土被重新分配，第一次反法同盟瓦解。", "snap-campoformio"),
    ("1799", "雾月政变",
     "拿破仑推翻督政府、建立执政府，法国革命政治转入由军人主导的新阶段。", "snap-brumaire"),
    ("1804", "拿破仑称帝",
     "《法国民法典》颁布；拿破仑加冕为皇帝，法兰西第一帝国取代共和国，革命时代的法国转向帝国体制。", "snap-napoleon"),
    ("1806", "神圣罗马帝国解体",
     "莱茵邦联成立，德意志诸邦脱离帝国体系；弗朗茨二世放弃神圣罗马帝国皇帝称号，延续近千年的帝国终结。", "snap-hre"),
    ("1812", "拿破仑远征俄罗斯",
     "法军深入俄国后遭遇焦土抵抗与严冬，撤退途中损失惨重，帝国扩张的转折点到来。", "snap-russia"),
    ("1815", "维也纳体系与滑铁卢",
     "维也纳会议确立战后欧洲领土安排；拿破仑在滑铁卢败于英普联军，法国接受更严格的战后和约。", "snap-vienna-congress"),
]

# key, date label, snapshot, title, place, lat, lng, summary, article key, people, country codes
EVENTS = [
    ("westphalia", "1648 年", "1648", "威斯特伐利亚和约", "明斯特、奥斯纳布吕克", 51.96, 7.63,
     "三十年战争结束，承认荷兰独立和瑞士邦联地位，重塑神圣罗马帝国及欧洲外交秩序。", "westphalia", "", "1611"),
    ("dutch-war-1", "1652—1654 年", "1648", "第一次英荷战争", "英吉利海峡、北海", 50.5, -1.5,
     "英格兰与荷兰围绕海上贸易和航运霸权发生战争，海上贸易路线成为新的争夺焦点。", "dutch-war-1", "", "1602,1603"),
    ("restoration", "1660 年", "1661", "英国王政复辟", "伦敦", 51.507, -0.128,
     "查理二世返回英国，斯图亚特王朝恢复统治，共和国实验告一段落。", "restoration", "", "1602"),
    ("louis-xiv", "1661 年", "1661", "路易十四亲政", "巴黎、凡尔赛", 48.804, 2.12,
     "法国进入绝对君主制的鼎盛时期，凡尔赛逐渐成为欧洲王权政治中心。", "louis-xiv", "louis-xiv", "1601"),
    ("war-devolution", "1667—1668 年", "1661", "遗产战争", "西属尼德兰、法兰德斯", 50.85, 4.35,
     "路易十四以王室继承权为由进攻西属尼德兰，法国获得部分边境领土。", "war-devolution", "louis-xiv", "1601,1605"),
    ("dutch-war", "1672—1678 年", "1672", "法荷战争", "荷兰、低地国家、莱茵河流域", 52.1, 5.2,
     "法国与荷兰及其盟友发生战争，法国进一步扩大在欧洲的影响力。", "dutch-war", "louis-xiv", "1601,1603"),
    ("nijmegen", "1679 年", "1672", "奈梅亨和约", "奈梅亨", 51.84, 5.87,
     "法国获得弗朗什-孔泰等领土，法国的欧洲地位进一步加强。", "nijmegen", "", "1601"),
    ("vienna-siege", "1683 年", "1683", "维也纳之围", "维也纳", 48.208, 16.373,
     "奥斯曼帝国围攻哈布斯堡王朝首都，波兰军队等基督教联盟力量解围，奥斯曼在中欧的扩张受到遏制。", "vienna-siege", "", "1604,1610"),
    ("nantes", "1685 年", "1683", "南特敕令被废除", "凡尔赛、法国各地", 48.804, 2.12,
     "路易十四取消法国新教徒的宗教宽容政策，大量胡格诺派教徒流亡。", "nantes", "louis-xiv", "1601"),
    ("glorious", "1688 年", "1688", "英国光荣革命", "伦敦、英格兰", 51.507, -0.128,
     "威廉三世和玛丽二世取代詹姆斯二世，英国君主政治结构发生重大变化。", "glorious", "william-iii", "1602"),
    ("rights-bill", "1689 年", "1689", "英国权利法案", "伦敦", 51.507, -0.128,
     "限制王权，确立议会在立法和财政等方面的重要地位，君主立宪制逐渐成形。", "rights-bill", "william-iii", "1602"),
    ("grand-alliance", "1689—1697 年", "1689", "大同盟战争", "西欧、中欧", 50.0, 6.0,
     "法国与英国、荷兰、奥地利、西班牙等国组成的联盟交战，欧洲均势成为外交核心。", "grand-alliance", "louis-xiv", "1601,1602,1603,1604,1605"),
    ("karlowitz", "1697 年", "1689", "卡尔洛维茨和约", "卡尔洛维茨（今斯雷姆斯基卡尔洛夫奇）", 45.2, 20.0,
     "奥斯曼帝国在中欧和东欧的领土大幅收缩，哈布斯堡势力扩张。", "karlowitz", "", "1604,1610"),
    ("great-northern", "1700—1721 年", "1700", "大北方战争", "波罗的海、瑞典、波兰、俄罗斯", 59.0, 24.0,
     "俄罗斯、丹麦、波兰等国与瑞典争夺波罗的海霸权，俄罗斯逐渐成为欧洲强国。", "great-northern", "peter-i", "1607,1606,1609"),
    ("prussia", "1701 年", "1701", "普鲁士王国建立", "柯尼斯堡", 54.72, 20.51,
     "勃兰登堡选帝侯腓特烈三世加冕为普鲁士国王腓特烈一世，普鲁士成为欧洲重要政治力量。", "prussia", "", "1608"),
    ("spanish-succession", "1701—1714 年", "1701", "西班牙王位继承战争", "西班牙、意大利、低地国家、德意志地区", 40.4, -3.7,
     "西班牙哈布斯堡王朝绝嗣，引发欧洲列强争夺西班牙王位及其帝国遗产。", "spanish-succession", "louis-xiv", "1601,1605,1604"),
    ("utrecht", "1713 年", "1713", "乌得勒支和约", "乌得勒支", 52.09, 5.12,
     "英国获得直布罗陀和梅诺卡等地，西班牙王位由波旁王朝继承，但法国与西班牙王位不得合并。", "utrecht", "", "1601,1602,1605"),
    ("rastatt", "1714 年", "1713", "拉施塔特和约", "拉施塔特", 48.86, 8.24,
     "奥地利与法国达成和约，西班牙王位继承战争在欧洲大陆基本结束。", "rastatt", "", "1601,1604"),
    ("louis-death", "1715 年", "1713", "路易十四去世", "凡尔赛", 48.804, 2.12,
     "法国太阳王时代结束，欧洲王权政治进入新的阶段。", "louis-death", "louis-xiv", "1601"),
    ("nystad", "1721 年", "1721", "尼斯塔德和约", "尼斯塔德（今芬兰新考蓬基）", 60.5, 21.5,
     "大北方战争结束，俄罗斯获得波罗的海沿岸重要领土，瑞典失去北欧霸权。", "nystad", "peter-i", "1607,1606"),
    ("poland-succession", "1733—1738 年", "1733", "波兰王位继承战争", "波兰、意大利、莱茵河流域", 52.0, 21.0,
     "法国、奥地利、俄罗斯等国介入波兰王位争夺，反映欧洲王朝政治与大国竞争。", "poland-succession", "", "1601,1604,1607,1609"),
    ("vienna-1738", "1738 年", "1733", "维也纳和约", "维也纳", 48.208, 16.373,
     "波兰王位继承战争结束，欧洲部分领土重新分配，哈布斯堡与波旁两阵营各自调整。", "vienna-1738", "", "1604,1601"),
    ("frederick-ii", "1740 年", "1740", "腓特烈二世即位", "柏林", 52.52, 13.405,
     "普鲁士进入腓特烈大帝时代，军事和行政力量迅速增强。", "frederick-ii", "frederick-ii", "1608"),
    ("austrian-succession", "1740—1748 年", "1740", "奥地利王位继承战争", "奥地利、波希米亚、西里西亚", 50.0, 15.0,
     "玛丽亚·特蕾西亚继承哈布斯堡领地引发争端，普鲁士夺取西里西亚。", "austrian-succession", "maria-theresa,frederick-ii", "1604,1608"),
    ("aix-la-chapelle", "1748 年", "1740", "亚琛和约", "亚琛", 50.775, 6.084,
     "奥地利王位继承战争结束，普鲁士保有西里西亚，列强间的矛盾并未消除。", "aix-la-chapelle", "", "1604,1608,1601"),
    ("diplomatic-revolution", "1756 年", "1756", "外交革命", "凡尔赛、伦敦、柏林", 48.804, 2.12,
     "奥地利与法国结盟，打破传统联盟格局；英国与普鲁士结盟。", "diplomatic-revolution", "maria-theresa,frederick-ii", "1601,1604,1602,1608"),
    ("seven-years", "1756—1763 年", "1756", "七年战争", "欧洲、中欧、北美、印度", 51.0, 10.0,
     "英法、普奥及其盟友展开全球性战争，欧洲、北美、印度等地均成为战场。普鲁士保住大国地位，英国确立海外优势。", "seven-years", "frederick-ii,maria-theresa", "1601,1602,1604,1608"),
    ("catherine-coup", "1762 年", "1756", "俄罗斯政变", "圣彼得堡", 59.93, 30.33,
     "叶卡捷琳娜二世推翻彼得三世，开始统治俄罗斯帝国，俄国继续向东欧与黑海方向扩张。", "catherine-ii", "catherine-ii", "1607"),
    ("paris-1763", "1763 年", "1763", "巴黎和约", "巴黎", 48.857, 2.352,
     "七年战争后，法国将加拿大等北美殖民地割让给英国，英国海外殖民优势显著增强。", "paris-1763", "", "1601,1602"),
    ("hubertusburg", "1763 年", "1763", "胡贝图斯堡和约", "胡贝图斯堡（萨克森）", 51.27, 12.76,
     "普鲁士与奥地利、萨克森媾和，西里西亚归属普鲁士得到确认。", "hubertusburg", "frederick-ii,maria-theresa", "1608,1604"),
    ("poland-1st", "1772 年", "1772", "波兰第一次瓜分", "波兰立陶宛联邦", 52.0, 23.0,
     "俄罗斯、普鲁士和奥地利共同瓜分波兰立陶宛联邦领土。", "poland-1st", "catherine-ii,frederick-ii,maria-theresa", "1607,1608,1604,1609"),
    ("wealth-nations", "1776 年", "1772", "亚当·斯密出版《国富论》", "伦敦", 51.507, -0.128,
     "古典政治经济学的重要著作问世，系统讨论分工、市场与财富增长。", "wealth-nations", "adam-smith", "1602"),
    ("joseph-reforms", "1780—1790 年", "1772", "约瑟夫二世改革", "维也纳、哈布斯堡领地", 48.208, 16.373,
     "哈布斯堡君主国推动宗教宽容、行政和社会改革，体现开明专制思想。", "joseph-ii", "joseph-ii", "1604"),
    ("paris-1783", "1783 年", "1772", "巴黎和约", "巴黎", 48.857, 2.352,
     "英国正式承认美国独立，欧洲列强对北美政治格局的影响发生变化。", "paris-1783", "", "1602"),
    ("french-revolution", "1789 年", "1789", "法国大革命爆发", "巴黎、凡尔赛", 48.857, 2.352,
     "法国旧制度受到根本挑战，封建特权和等级制度开始瓦解。", "french-revolution", "", "1601"),
    ("estates-general", "1789 年 5 月", "1789", "三级会议召开", "凡尔赛", 48.804, 2.12,
     "法国财政危机引发政治改革诉求，第三等级成为革命的重要推动力量。", "estates-general", "", "1601"),
    ("bastille", "1789 年 7 月 14 日", "1789", "巴士底狱事件", "巴黎", 48.853, 2.352,
     "巴黎民众攻占巴士底狱，成为法国大革命的标志性事件。", "bastille", "", "1601"),
    ("feudal-abolition", "1789 年 8 月 4 日", "1789", "废除封建特权", "凡尔赛", 48.804, 2.12,
     "国民制宪议会废除封建特权和部分封建义务，等级社会的基础被拆除。", "feudal-abolition", "", "1601"),
    ("human-rights", "1789 年 8 月 26 日", "1789", "《人权与公民权宣言》", "巴黎", 48.857, 2.352,
     "确立自由、平等、人民主权等原则，成为现代政治思想的重要文献。", "human-rights", "", "1601"),
    ("us-constitution", "1787 年", "1789", "美国宪法制定", "费城", 39.95, -75.16,
     "新的共和宪政制度成为欧洲政治思想的重要参照。", "us-constitution", "", ""),
    ("constitution-1791", "1791 年", "1791", "法国宪法颁布", "巴黎", 48.857, 2.352,
     "法国建立君主立宪制度，革命进入新的政治阶段。", "constitution-1791", "louis-xvi", "1601"),
    ("first-republic", "1792 年", "1792", "法兰西第一共和国建立", "巴黎", 48.857, 2.352,
     "君主制被废除，法国进入共和时代。", "first-republic", "", "1613"),
    ("first-coalition", "1792—1797 年", "1792", "第一次反法同盟战争", "法国、低地国家、意大利", 48.8, 4.0,
     "奥地利、普鲁士、英国等国联合对抗革命法国，欧洲战争进入长期化阶段。", "first-coalition", "", "1601,1604,1608,1602"),
    ("louis-xvi", "1793 年 1 月 21 日", "1793", "路易十六被处决", "巴黎", 48.857, 2.352,
     "法国国王被送上断头台，欧洲君主国对法国革命的敌意进一步加深。", "louis-xvi", "louis-xvi", "1613"),
    ("terror", "1793—1794 年", "1793", "法国恐怖统治", "巴黎", 48.857, 2.352,
     "雅各宾派主导革命政府，以革命法庭和政治镇压应对内外危机。", "terror", "robespierre", "1613"),
    ("poland-2nd", "1793 年", "1793", "波兰第二次瓜分", "波兰", 52.0, 21.0,
     "俄罗斯与普鲁士进一步瓜分波兰领土，联邦的存续已岌岌可危。", "poland-2nd", "catherine-ii,frederick-ii", "1607,1608,1609"),
    ("thermidor", "1794 年 7 月", "1795", "热月政变", "巴黎", 48.857, 2.352,
     "罗伯斯庇尔被推翻并处决，雅各宾派统治结束。", "thermidor", "robespierre", "1613"),
    ("directory", "1795 年", "1795", "督政府成立", "巴黎", 48.857, 2.352,
     "法国建立新的共和政府，政治权力转向督政府。", "directory", "", "1613"),
    ("poland-3rd", "1795 年", "1795", "波兰第三次瓜分", "波兰", 52.0, 21.0,
     "俄罗斯、普鲁士和奥地利完成对波兰的瓜分，波兰国家从欧洲地图上消失。", "poland-3rd", "catherine-ii,frederick-ii,maria-theresa", "1607,1608,1604"),
    ("italy-campaign", "1796—1797 年", "1797", "拿破仑意大利战役", "伦巴第、米兰、曼图亚", 45.46, 9.19,
     "拿破仑击败奥地利及其盟友，法国势力深入意大利半岛。", "italy-campaign", "napoleon", "1613,1604"),
    ("campoformio", "1797 年", "1797", "坎波福尔米奥和约", "坎波福尔米奥", 45.8, 12.6,
     "奥地利承认法国在比利时和莱茵河左岸的优势，威尼斯领土被重新分配。", "campoformio", "napoleon", "1613,1604"),
    ("second-coalition", "1798—1799 年", "1799", "第二次反法同盟战争", "意大利、瑞士、荷兰", 46.0, 9.0,
     "英国、俄罗斯、奥地利等国再次联合对抗法国。", "second-coalition", "", "1602,1607,1604,1613"),
    ("brumaire", "1799 年 11 月 9 日", "1799", "雾月政变", "巴黎", 48.857, 2.352,
     "拿破仑推翻督政府，建立执政府，法国革命政治进入新阶段。", "brumaire", "napoleon", "1613"),
    ("marengo", "1800 年 6 月", "1799", "马伦哥战役", "马伦哥（意大利）", 44.9, 8.5,
     "拿破仑击败奥地利军队，巩固法国在意大利北部的地位。", "marengo", "napoleon", "1613,1604"),
    ("luneville", "1801 年 2 月", "1799", "吕内维尔和约", "吕内维尔", 48.6, 6.5,
     "法国与奥地利媾和，法国在莱茵河左岸的控制地位得到确认。", "luneville", "", "1613,1604"),
    ("amiens", "1802 年 3 月", "1804", "亚眠和约", "亚眠", 49.9, 2.3,
     "法国与英国暂时结束战争，欧洲迎来短暂和平。", "amiens", "", "1613,1602"),
    ("code-civil", "1804 年 3 月", "1804", "《法国民法典》颁布", "巴黎", 48.857, 2.352,
     "确立法律面前平等、财产权保护等原则，成为欧洲大陆法律现代化的重要影响源。", "code-civil", "napoleon", "1612"),
    ("coronation", "1804 年 12 月", "1804", "拿破仑加冕称帝", "巴黎圣母院", 48.853, 2.35,
     "法兰西第一帝国建立，法国从革命共和国转变为帝国体制。", "coronation", "napoleon", "1612"),
    ("trafalgar", "1805 年 10 月", "1806", "特拉法加海战", "特拉法加角（西班牙）", 36.0, -6.0,
     "英国海军击败法国与西班牙联合舰队，英国掌握海上优势。", "trafalgar", "", "1602,1605,1612"),
    ("austerlitz", "1805 年 12 月", "1806", "奥斯特里茨战役", "奥斯特里茨（今捷克斯拉夫科夫）", 49.15, 16.77,
     "拿破仑击败奥地利和俄罗斯联军，法军在欧洲大陆取得决定性胜利。", "austerlitz", "napoleon", "1612,1604,1607"),
    ("pressburg", "1805 年 12 月", "1806", "普雷斯堡和约", "普雷斯堡（今布拉迪斯拉发）", 48.14, 17.11,
     "奥地利战败并割让大量领土，法国在中欧影响力扩大。", "pressburg", "napoleon", "1612,1604"),
    ("rhenish-conf", "1806 年 7 月", "1806", "莱茵邦联成立", "巴黎、德意志地区", 50.0, 9.0,
     "德意志诸邦脱离神圣罗马帝国体系，加入拿破仑主导的邦联。", "rhenish-conf", "napoleon", "1612,1611"),
    ("hre-end", "1806 年 8 月 6 日", "1806", "神圣罗马帝国解体", "维也纳、德意志地区", 48.208, 16.373,
     "弗朗茨二世放弃神圣罗马帝国皇帝称号，延续近千年的帝国体系正式终结。", "hre-end", "", "1611,1604"),
    ("jena", "1806 年 10 月", "1806", "耶拿—奥尔施泰特战役", "耶拿、奥尔施泰特", 50.92, 11.59,
     "法军击败普鲁士军队，普鲁士遭受重大军事失败。", "jena", "napoleon", "1612,1608"),
    ("blockade", "1806 年 11 月", "1806", "柏林敕令", "柏林", 52.52, 13.405,
     "拿破仑实施大陆封锁，试图切断英国与欧洲大陆的贸易。", "blockade", "napoleon", "1612,1602"),
    ("friedland", "1807 年 6 月", "1806", "弗里德兰战役", "弗里德兰（今俄罗斯普拉夫金斯克）", 54.5, 21.0,
     "法军击败俄罗斯军队，迫使俄罗斯寻求和平。", "friedland", "napoleon", "1612,1607"),
    ("tilsit", "1807 年 7 月", "1806", "提尔西特和约", "提尔西特（今俄罗斯苏维埃茨克）", 55.08, 21.86,
     "法国与俄罗斯、普鲁士达成协议，拿破仑势力达到新高峰，普鲁士领土大幅缩减。", "tilsit", "napoleon", "1612,1607,1608"),
    ("peninsular", "1808 年", "1806", "半岛战争爆发", "西班牙、葡萄牙", 40.4, -3.7,
     "法国入侵西班牙和葡萄牙，引发长期抵抗战争，消耗法国大量军事资源。", "peninsular", "napoleon", "1612,1605"),
    ("madrid-uprising", "1808 年 5 月 2 日", "1806", "马德里起义", "马德里", 40.42, -3.70,
     "西班牙民众反抗法国占领，成为西班牙独立战争的重要标志。", "madrid-uprising", "", "1605,1612"),
    ("wagram", "1809 年 7 月", "1812", "瓦格拉姆战役", "瓦格拉姆（今奥地利）", 48.1, 16.5,
     "拿破仑击败奥地利军队，巩固法国在中欧的地位。", "wagram", "napoleon", "1612,1604"),
    ("schonbrunn", "1809 年 10 月", "1812", "申布伦和约", "维也纳申布伦宫", 48.18, 16.3,
     "奥地利战败并割让领土，法国势力继续扩大。", "schonbrunn", "napoleon", "1612,1604"),
    ("invasion-russia", "1812 年 6 月", "1812", "法国入侵俄罗斯", "涅曼河、俄罗斯西部", 55.0, 23.0,
     "拿破仑率大军越过涅曼河进攻俄罗斯，战争成为帝国衰落的转折点。", "invasion-russia", "napoleon", "1612,1607"),
    ("borodino", "1812 年 9 月", "1812", "博罗季诺战役", "博罗季诺（莫斯科以西）", 55.52, 35.82,
     "法俄两军展开大规模决战，法军虽进入莫斯科，却未能迫使俄国屈服。", "borodino", "napoleon", "1612,1607"),
    ("moscow-fire", "1812 年 9 月", "1812", "拿破仑进入莫斯科", "莫斯科", 55.75, 37.62,
     "俄军撤退并实施焦土策略，莫斯科大火后法军补给和战略处境恶化。", "moscow-fire", "napoleon", "1612,1607"),
    ("beresina", "1812 年 10—12 月", "1812", "法军撤离俄罗斯", "俄罗斯西部、别列津纳河", 54.0, 29.0,
     "法军在严寒、饥饿和俄军追击下遭受毁灭性损失。", "beresina", "napoleon", "1612,1607"),
    ("leipzig", "1813 年 10 月", "1812", "莱比锡会战", "莱比锡", 51.34, 12.37,
     "俄、普、奥、瑞典等联军击败拿破仑，被称为民族大会战，法国势力退出德意志大部。", "leipzig", "napoleon", "1612,1607,1608,1604"),
    ("paris-1814", "1814 年 3 月", "1815", "联军进入巴黎", "巴黎", 48.857, 2.352,
     "反法同盟攻占法国首都，拿破仑统治走向终结。", "paris-1814", "", "1607,1608,1604,1612"),
    ("abdication-1", "1814 年 4 月", "1815", "拿破仑第一次退位", "枫丹白露、厄尔巴岛", 48.41, 2.70,
     "拿破仑退位并被流放至厄尔巴岛，波旁王朝复辟。", "abdication-1", "napoleon,metternich", "1612,1601"),
    ("paris-1st", "1814 年 5 月", "1815", "第一次巴黎和约", "巴黎", 48.857, 2.352,
     "法国恢复波旁王朝统治，欧洲列强开始安排战后秩序。", "paris-1st", "metternich", "1601,1612"),
    ("vienna-congress", "1814 年 9 月", "1815", "维也纳会议召开", "维也纳", 48.208, 16.373,
     "欧洲列强讨论战后边界、王朝恢复和国际秩序重建。", "vienna-congress", "metternich", "1604,1601,1602,1607,1608"),
    ("hundred-days", "1815 年 3 月", "1815", "百日王朝开始", "戛纳、巴黎", 43.55, 7.02,
     "拿破仑离开厄尔巴岛返回法国，重新掌权。", "hundred-days", "napoleon", "1612"),
    ("waterloo", "1815 年 6 月 18 日", "1815", "滑铁卢战役", "滑铁卢（今比利时）", 50.68, 4.41,
     "英普联军击败拿破仑，拿破仑时代最终结束。", "waterloo", "napoleon", "1602,1608,1612"),
    ("abdication-2", "1815 年 6 月", "1815", "拿破仑第二次退位", "巴黎", 48.857, 2.352,
     "拿破仑再次退位，随后被流放至圣赫勒拿岛。", "abdication-2", "napoleon", "1612"),
    ("vienna-final", "1815 年 6 月", "1815", "维也纳会议最后议定书", "维也纳", 48.208, 16.373,
     "确立战后欧洲领土安排，建立德意志邦联，形成新的欧洲均势体系。", "vienna-final", "metternich", "1611,1612"),
    ("paris-2nd", "1815 年 11 月", "1815", "第二次巴黎和约", "巴黎", 48.857, 2.352,
     "法国接受更严格的战后安排，拿破仑战争正式结束。", "paris-2nd", "", "1601,1612"),
]

# id, name, original, summary, article key
PEOPLE = [
    ("louis-xiv", "路易十四", "Louis XIV", "波旁王朝法国国王，亲政后把绝对君主制推向高峰；凡尔赛宫成为欧洲王权政治的象征。", "p-louis-xiv"),
    ("william-iii", "威廉三世", "William III", "奥兰治亲王、英格兰国王，光荣革命后与玛丽二世共同执政，议会权力得到确认。", "p-william"),
    ("peter-i", "彼得一世", "Peter the Great", "俄罗斯沙皇，大北方战争中击败瑞典，为俄罗斯打开波罗的海出海口。", "p-peter"),
    ("frederick-ii", "腓特烈二世", "Friedrich II", "普鲁士国王，史称腓特烈大帝；通过西里西亚战争确立普鲁士的欧洲强国地位。", "p-frederick"),
    ("maria-theresa", "玛丽亚·特蕾西亚", "Maria Theresa", "哈布斯堡君主国统治者，在奥地利王位继承战争中保住大部分领地，推动行政改革。", "p-maria"),
    ("catherine-ii", "叶卡捷琳娜二世", "Catherine II", "俄罗斯女皇，通过政变上台，继续扩大俄罗斯在波罗的海与黑海方向的影响力。", "p-catherine"),
    ("adam-smith", "亚当·斯密", "Adam Smith", "苏格兰经济学家，《国富论》作者，古典政治经济学的奠基者之一。", "p-adam-smith"),
    ("joseph-ii", "约瑟夫二世", "Joseph II", "哈布斯堡君主，推行宗教宽容与行政改革，被视为开明专制的代表。", "p-joseph"),
    ("louis-xvi", "路易十六", "Louis XVI", "法国大革命前的波旁国王，君主立宪尝试失败后被处决。", "p-louis16"),
    ("robespierre", "罗伯斯庇尔", "Maximilien Robespierre", "雅各宾派领袖，恐怖统治时期主导革命政府，后在热月政变中被推翻。", "p-robespierre"),
    ("napoleon", "拿破仑·波拿巴", "Napoléon Bonaparte", "法国军人政治家，从意大利战役崛起，称帝后建立法兰西第一帝国，最终在滑铁卢战败。", "p-napoleon"),
    ("metternich", "梅特涅", "Klemens von Metternich", "奥地利外交家，维也纳会议的主导者之一，主导战后欧洲的保守均势秩序。", "p-metternich"),
]

# code, name, color, note, article key
TERRITORIES = [
    (1601, "法兰西王国", "#c0705a", "波旁王朝统治下的法国，路易十四时期王权高度集中。", "louis-xiv"),
    (1602, "英格兰与不列颠", "#7f9fb8", "光荣革命后议会权力上升，海外贸易与殖民扩张同步推进。", "glorious"),
    (1603, "荷兰共和国", "#8fa4a8", "低地国家组成的共和国，海上贸易与金融业发达。", "dutch-war"),
    (1604, "哈布斯堡君主国", "#b09ac0", "奥地利分支主导的哈布斯堡领地，长期是欧洲均势的关键一环。", "austrian-succession"),
    (1605, "西班牙王国", "#c99a6a", "西班牙哈布斯堡王朝绝嗣后由波旁王朝继承，海外帝国逐渐收缩。", "spanish-succession"),
    (1606, "瑞典王国", "#88a99b", "大北方战争前控制波罗的海霸权，1721 年后势力衰退。", "great-northern"),
    (1607, "俄罗斯帝国", "#9c8cbe", "大北方战争后崛起为欧洲强国，叶卡捷琳娜二世时期继续扩张。", "catherine-ii"),
    (1608, "普鲁士王国", "#b5a26c", "1701 年建国，腓特烈二世时期夺取西里西亚，成为中欧新强权。", "frederick-ii"),
    (1609, "波兰立陶宛联邦", "#b89a92", "18 世纪先后被俄、普、奥三次瓜分，1795 年从欧洲地图上消失。", "poland-3rd"),
    (1610, "奥斯曼帝国", "#a7b06d", "1683 年维也纳之围失败后，在中欧的扩张受到遏制。", "vienna-siege"),
    (1611, "神圣罗马帝国", "#a69bb0", "1806 年弗朗茨二世放弃帝号，帝国体系正式终结。", "hre-end"),
    (1612, "法兰西第一帝国", "#c4644f", "拿破仑称帝后建立的帝国体制，1815 年在滑铁卢战败后终结。", "coronation"),
    (1613, "法兰西第一共和国", "#b87c6c", "1792 年君主制被废除后建立，历经恐怖统治、督政府与执政府。", "first-republic"),
    (1614, "莱茵邦联", "#b6a27b", "1806 年德意志诸邦脱离神圣罗马帝国后加入的邦联，受拿破仑主导。", "rhenish-conf"),
    (1615, "丹麦—挪威", "#8da5af", "近代前期由丹麦王室统治的北欧王国，1814 年后挪威转入瑞典。", "denmark-norway"),
]

# id, name, lat, lng, summary, Wikipedia article (blank = no dedicated link)
PLACES = [
    ("em-munster", "明斯特", 51.96, 7.63, "《威斯特伐利亚和约》签署地之一，另一处为奥斯纳布吕克。", "明斯特"),
    ("em-channel", "英吉利海峡", 50.5, -1.5, "17 世纪英荷海上贸易与航运霸权争夺的重要水域。", "英吉利海峡"),
    ("em-london", "伦敦", 51.507, -0.128, "英国政治中心，光荣革命与《权利法案》在此重塑王权结构。", "伦敦"),
    ("em-versailles", "凡尔赛", 48.804, 2.12, "路易十四亲政后的法国王权中心，也是旧制度末期的重要政治舞台。", "凡尔赛"),
    ("em-brussels", "布鲁塞尔", 50.85, 4.35, "西属尼德兰的重要城市，遗产战争与后续低地争夺的关键区域。", "布鲁塞尔"),
    ("em-hague", "海牙", 52.08, 4.30, "荷兰共和国的政治中心，法荷战争时期对外交涉的枢纽。", "海牙"),
    ("em-nijmegen", "奈梅亨", 51.84, 5.87, "1678 年《奈梅亨和约》签署地，和约结束了法荷战争。", "奈梅亨"),
    ("em-vienna", "维也纳", 48.208, 16.373, "哈布斯堡君主国首都，1683 年围城与 1815 年维也纳会议均在此发生。", "维也纳"),
    ("em-karlowitz", "卡尔洛维茨", 45.2, 20.0, "1699 年《卡尔洛维茨和约》签署地，今塞尔维亚斯雷姆斯基卡尔洛夫奇。", ""),
    ("em-baltic", "波罗的海", 59.0, 24.0, "大北方战争中俄、瑞等国争夺霸权的核心水域。", "波罗的海"),
    ("em-konigsberg", "柯尼斯堡", 54.72, 20.51, "勃兰登堡选帝侯在此加冕为普鲁士国王，今俄罗斯加里宁格勒。", "加里宁格勒"),
    ("em-madrid", "马德里", 40.42, -3.70, "西班牙王位继承战争与半岛战争中的政治中心。", "马德里"),
    ("em-utrecht", "乌得勒支", 52.09, 5.12, "1713 年《乌得勒支和约》签署地，和约重塑了西欧王位与领土安排。", "乌得勒支"),
    ("em-rastatt", "拉施塔特", 48.86, 8.24, "1714 年《拉施塔特和约》签署地，西班牙王位继承战争由此在欧洲大陆收尾。", "拉施塔特"),
    ("em-nystad", "尼斯塔德", 60.5, 21.5, "1721 年《尼斯塔德和约》签署地，今芬兰新考蓬基。", ""),
    ("em-warsaw", "华沙", 52.0, 21.0, "波兰王位继承战争与三次瓜分中的核心城市。", "华沙"),
    ("em-berlin", "柏林", 52.52, 13.405, "普鲁士王国都城，腓特烈二世即位与柏林敕令发布地。", "柏林"),
    ("em-prague", "布拉格", 50.08, 14.44, "波希米亚中心，奥地利王位继承战争中的争夺要地。", "布拉格"),
    ("em-aachen", "亚琛", 50.775, 6.084, "1748 年《亚琛和约》签署地，奥地利王位继承战争暂告结束。", "亚琛"),
    ("em-central-europe", "中欧战场", 51.0, 10.0, "外交革命与七年战争时期列强交涉和作战的核心区域。", ""),
    ("em-st-petersburg", "圣彼得堡", 59.93, 30.33, "俄罗斯帝国首都，1762 年政变后叶卡捷琳娜二世在此执政。", "圣彼得堡"),
    ("em-paris", "巴黎", 48.857, 2.352, "法国政治中心，旧制度危机、革命与拿破仑时代的许多关键事件在此发生。", "巴黎"),
    ("em-hubertusburg", "胡贝图斯堡", 51.27, 12.76, "1763 年普鲁士与奥地利、萨克森媾和之地，西里西亚归属得到确认。", ""),
    ("em-philadelphia", "费城", 39.95, -75.16, "1787 年美国宪法制定地，新的共和宪政成为欧洲政治思想的参照。", "费城"),
    ("em-bastille", "巴士底狱", 48.853, 2.352, "1789 年 7 月 14 日巴黎民众攻占的王室监狱，法国大革命的象征。", "巴士底狱"),
    ("em-northeast-france", "法国东北边境", 48.8, 4.0, "第一次反法同盟战争的主要战场方向。", ""),
    ("em-milan", "米兰", 45.46, 9.19, "拿破仑意大利战役中的重要城市，法军由此深入伦巴第。", "米兰"),
    ("em-campoformio", "坎波福尔米奥", 45.8, 12.6, "1797 年《坎波福尔米奥和约》签署地，第一次反法同盟瓦解。", ""),
    ("em-swiss-italy", "意大利与瑞士战场", 46.0, 9.0, "第二次反法同盟战争时期法军与联军交战的区域。", ""),
    ("em-marengo", "马伦哥", 44.9, 8.5, "1800 年拿破仑击败奥地利军队的战场，位于意大利北部。", ""),
    ("em-luneville", "吕内维尔", 48.6, 6.5, "1801 年《吕内维尔和约》签署地，法国在莱茵河左岸的控制得到确认。", "吕内维尔"),
    ("em-amiens", "亚眠", 49.9, 2.3, "1802 年英法《亚眠和约》签署地，欧洲迎来短暂和平。", "亚眠"),
    ("em-notre-dame", "巴黎圣母院", 48.853, 2.35, "1804 年拿破仑加冕称帝的地点，法兰西第一帝国由此建立。", "巴黎圣母院"),
    ("em-trafalgar", "特拉法加角", 36.0, -6.0, "1805 年英国海军击败法国与西班牙联合舰队的海域。", "特拉法加海战"),
    ("em-austerlitz", "奥斯特里茨", 49.15, 16.77, "1805 年拿破仑击败奥俄联军的战场，今捷克斯拉夫科夫。", "奥斯特利茨战役"),
    ("em-bratislava", "普雷斯堡", 48.14, 17.11, "1805 年《普雷斯堡和约》签署地，今斯洛伐克布拉迪斯拉发。", "布拉迪斯拉发"),
    ("em-rhineland", "莱茵兰", 50.0, 9.0, "1806 年莱茵邦联成立与德意志诸邦重组的核心区域。", "莱茵兰"),
    ("em-jena", "耶拿", 50.92, 11.59, "1806 年耶拿—奥尔施泰特战役的战场之一，普鲁士遭受重创。", "耶拿"),
    ("em-friedland", "弗里德兰", 54.5, 21.0, "1807 年法军击败俄军的战场，今俄罗斯普拉夫金斯克。", ""),
    ("em-tilsit", "提尔西特", 55.08, 21.86, "1807 年《提尔西特和约》签署地，今俄罗斯苏维埃茨克。", ""),
    ("em-wagram", "瓦格拉姆", 48.1, 16.5, "1809 年拿破仑击败奥地利军队的战场，位于今奥地利。", ""),
    ("em-schonbrunn", "申布伦宫", 48.18, 16.3, "1809 年法奥《申布伦和约》签署地，位于维也纳。", "美泉宫"),
    ("em-niemen", "涅曼河", 55.0, 23.0, "1812 年拿破仑大军渡过涅曼河，开始远征俄罗斯。", "涅曼河"),
    ("em-borodino", "博罗季诺", 55.52, 35.82, "1812 年法俄两军大规模决战地点，位于莫斯科以西。", "博罗季诺战役"),
    ("em-moscow", "莫斯科", 55.75, 37.62, "1812 年法军进入后遭遇大火与补给危机，被迫撤离的俄国首都。", "莫斯科"),
    ("em-berezina", "别列津纳河", 54.0, 29.0, "1812 年法军撤退途中损失惨重的渡河地点。", "别列津纳河战役"),
    ("em-leipzig", "莱比锡", 51.34, 12.37, "1813 年民族大会战地点，拿破仑势力退出德意志大部。", "莱比锡战役"),
    ("em-fontainebleau", "枫丹白露", 48.41, 2.70, "1814 年拿破仑第一次退位相关文书的签署地。", "枫丹白露"),
    ("em-cannes", "戛纳", 43.55, 7.02, "1815 年拿破仑离开厄尔巴岛后返回法国的登陆地。", "戛纳"),
    ("em-waterloo", "滑铁卢", 50.68, 4.41, "1815 年英普联军击败拿破仑的战场，位于今比利时。", "滑铁卢战役"),
]

# Every imported event gets a named place marker in the timeline and on the map.
EVENT_PLACE = {
    "westphalia": "em-munster", "dutch-war-1": "em-channel", "restoration": "em-london",
    "louis-xiv": "em-versailles", "war-devolution": "em-brussels", "dutch-war": "em-hague",
    "nijmegen": "em-nijmegen", "vienna-siege": "em-vienna", "nantes": "em-versailles",
    "glorious": "em-london", "rights-bill": "em-london", "grand-alliance": "em-central-europe",
    "karlowitz": "em-karlowitz", "great-northern": "em-baltic", "prussia": "em-konigsberg",
    "spanish-succession": "em-madrid", "utrecht": "em-utrecht", "rastatt": "em-rastatt",
    "louis-death": "em-versailles", "nystad": "em-nystad", "poland-succession": "em-warsaw",
    "vienna-1738": "em-vienna", "frederick-ii": "em-berlin", "austrian-succession": "em-prague",
    "aix-la-chapelle": "em-aachen", "diplomatic-revolution": "em-versailles",
    "seven-years": "em-central-europe", "catherine-coup": "em-st-petersburg",
    "paris-1763": "em-paris", "hubertusburg": "em-hubertusburg", "poland-1st": "em-warsaw",
    "wealth-nations": "em-london", "joseph-reforms": "em-vienna", "paris-1783": "em-paris",
    "us-constitution": "em-philadelphia", "french-revolution": "em-paris",
    "estates-general": "em-versailles", "bastille": "em-bastille",
    "feudal-abolition": "em-versailles", "human-rights": "em-paris",
    "constitution-1791": "em-paris", "first-republic": "em-paris",
    "first-coalition": "em-northeast-france", "louis-xvi": "em-paris", "terror": "em-paris",
    "poland-2nd": "em-warsaw", "thermidor": "em-paris", "directory": "em-paris",
    "poland-3rd": "em-warsaw", "italy-campaign": "em-milan", "campoformio": "em-campoformio",
    "second-coalition": "em-swiss-italy", "brumaire": "em-paris", "marengo": "em-marengo",
    "luneville": "em-luneville", "amiens": "em-amiens", "code-civil": "em-paris",
    "coronation": "em-notre-dame", "trafalgar": "em-trafalgar", "austerlitz": "em-austerlitz",
    "pressburg": "em-bratislava", "rhenish-conf": "em-rhineland", "hre-end": "em-vienna",
    "jena": "em-jena", "blockade": "em-berlin", "friedland": "em-friedland",
    "tilsit": "em-tilsit", "peninsular": "em-madrid", "madrid-uprising": "em-madrid",
    "wagram": "em-wagram", "schonbrunn": "em-schonbrunn", "invasion-russia": "em-niemen",
    "borodino": "em-borodino", "moscow-fire": "em-moscow", "beresina": "em-berezina",
    "leipzig": "em-leipzig", "paris-1814": "em-paris", "abdication-1": "em-fontainebleau",
    "paris-1st": "em-paris", "vienna-congress": "em-vienna", "hundred-days": "em-cannes",
    "waterloo": "em-waterloo", "abdication-2": "em-paris", "vienna-final": "em-vienna",
    "paris-2nd": "em-paris",
}

WAR_WORDS = ("战争", "战役", "围", "入侵", "会战", "起义", "政变", "瓜分")


def wiki_fields(article: str) -> tuple[str, str]:
    if article.startswith("@"):
        return f"https://en.wikipedia.org/wiki/{quote(article[1:].replace(' ', '_'))}", "维基百科"
    return f"https://zh.wikipedia.org/wiki/{quote(article.replace(' ', '_'))}", "维基百科"


def main() -> None:
    missing = [k for k in ARTICLES if not ARTICLES[k]]
    keys = ({a for _, _, _, a in SNAPSHOTS} | {a for *_, a, _, _ in EVENTS}
            | {a for *_, a in PEOPLE} | {a for *_, a in TERRITORIES})
    event_keys = {e[0] for e in EVENTS}
    if event_keys != set(EVENT_PLACE):
        raise SystemExit(f"event/place mapping mismatch: {sorted(event_keys ^ set(EVENT_PLACE))}")
    place_ids = {p[0] for p in PLACES}
    if set(EVENT_PLACE.values()) - place_ids:
        raise SystemExit("EVENT_PLACE refers to undefined places")
    unresolved = [k for k in sorted(keys) if k not in ARTICLES or not ARTICLES[k]]
    if missing or unresolved:
        raise SystemExit(f"unresolved article keys: {sorted(set(missing + unresolved))}")

    region = json.loads(REGION.read_text(encoding="utf-8"))
    known_snaps = {s["date"] for s in region["snapshots"]}
    known_events = {e["id"] for e in region["events"]}
    known_people = {p["id"] for p in region["people"]}
    known_codes = {t["code"] for t in region["territories"]}
    known_places = {p["id"] for p in region.get("places", [])}
    place_added = 0
    for pid, name, lat, lng, summary, article in PLACES:
        if pid in known_places:
            continue
        place = {
            "id": pid, "name": name, "position": [lat, lng], "summary": summary,
        }
        if article:
            place["article"] = article
            place["source"] = f"https://zh.wikipedia.org/wiki/{quote(article)}"
            place["publisher"] = "维基百科"
        region.setdefault("places", []).append(place)
        known_places.add(pid)
        place_added += 1
    snap_added = 0
    for date, title, summary, akey in SNAPSHOTS:
        if date in known_snaps:
            continue
        region["snapshots"].append({
            "date": date, "title": title, "summary": summary,
            "article": ARTICLES[akey], "year": int(date), "grade": GRADES.get(date, "A"),
        })
        snap_added += 1
    region["snapshots"].sort(key=lambda s: int(s["date"]))

    for cid, name, color, note, akey in TERRITORIES:
        if cid in known_codes:
            continue
        region["territories"].append({
            "code": cid, "name": name, "color": color,
            "article": ARTICLES[akey], "note": note, "publisher": "维基百科",
        })
        known_codes.add(cid)

    people_added = 0
    for pid, name, original, summary, akey in PEOPLE:
        if pid in known_people:
            continue
        region["people"].append({
            "id": pid, "name": name, "original": original,
            "summary": summary, "article": ARTICLES[akey],
        })
        known_people.add(pid)
        people_added += 1

    ev_added = 0
    ev_places_added = 0
    events_by_id = {e["id"]: e for e in region["events"]}
    for (eid, date_label, snap, title, place, lat, lng, summary, akey,
         people_csv, codes_csv) in EVENTS:
        imported_id = f"em-{eid}"
        if imported_id in known_events:
            existing = events_by_id[imported_id]
            if not existing.get("placeId"):
                existing["placeId"] = EVENT_PLACE[eid]
                ev_places_added += 1
            continue
        article = ARTICLES[akey]
        source, publisher = wiki_fields(article)
        category = "战争与外交" if any(w in title for w in WAR_WORDS) else "政治与社会"
        region["events"].append({
            "id": imported_id, "title": title, "date": date_label,
            "place": place, "placeId": EVENT_PLACE[eid],
            "position": [lat, lng], "snapshot": snap,
            "category": category,
            "people": [p for p in people_csv.split(",") if p],
            "countries": [int(c) for c in codes_csv.split(",") if c],
            "summary": summary, "article": article,
            "source": source, "publisher": publisher,
        })
        ev_added += 1
    event_order = {f"em-{e[0]}": i for i, e in enumerate(EVENTS)}
    region["events"].sort(
        key=lambda e: (int(e["snapshot"]) if str(e.get("snapshot", "")).isdigit() else 9999,
                       event_order.get(e["id"], 9999))
    )

    REGION.write_text(json.dumps(region, ensure_ascii=False, indent=2) + "\n",
                      encoding="utf-8")

    geo = json.loads(GEO.read_text(encoding="utf-8"))
    geo_added = 0
    for date, *_ in SNAPSHOTS:
        if date not in geo["snapshots"]:
            # No reliable historical boundary polygons were supplied; keep the
            # geometry index explicit (empty feature list) so the app can render.
            geo["snapshots"][date] = []
            geo_added += 1
    GEO.write_text(json.dumps(geo, ensure_ascii=False, indent=2) + "\n",
                   encoding="utf-8")

    print(f"snapshots added: {snap_added} (total {len(region['snapshots'])})")
    print(f"events added: {ev_added} (total {len(region['events'])})")
    print(f"event place links added: {ev_places_added}")
    print(f"places added: {place_added} (total {len(region.get('places', []))})")
    print(f"people added: {people_added} (total {len(region['people'])})")
    print(f"territories added: {len(TERRITORIES)} (total {len(region['territories'])})")
    print(f"geometry keys added: {geo_added}")

    for script in ("build_early_modern_geometry.py", "expand_early_modern_people.py"):
        subprocess.run([sys.executable, str(ROOT / "scripts" / script)], check=True)


if __name__ == "__main__":
    main()
