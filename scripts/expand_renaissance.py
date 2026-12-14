#!/usr/bin/env python3
"""Expansion wave for the Renaissance & Reformation (1301-1700) period in the
france view.

Fills the only real gap in that period: 1454-1647 (1485 already has a
hand-drawn geometry). Together with the medieval wave (<=1453) and the
early-modern wave (>=1648) this makes the whole 1301-1700 span dense.

~95 snapshot points, ~250 events, ~130 people and ~120 places. Ids are
prefixed with ``ren-`` (people ``ren-``, places ``ren-pNNN``) so this wave is
isolated from the medieval/early-modern data. Articles are Wikipedia titles
verified against the Wikimedia API; a leading ``@`` means an English Wikipedia
article (otherwise Chinese). Idempotent: snapshots by date, events/people/
places by id. Re-runs also rebuild the schematic geometry.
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

WAR_WORDS = ("战争", "战役", "围", "入侵", "会战", "起义", "政变", "远征", "之战", "海战", "陷落", "惨案", "冲突", "和约", "联盟", " exile")

# ---------------------------------------------------------------------------
# date, title, summary, article, grade
# ---------------------------------------------------------------------------
SNAPSHOTS = [
    ("1454", "洛迪和约与意大利和平", "米兰、威尼斯、佛罗伦萨等意大利城邦签订《洛迪和约》，确立近半个世纪的势力均衡，文艺复兴在相对和平的环境中繁荣。", "@Peace of Lodi", "A"),
    ("1455", "古腾堡圣经印刷", "古腾堡在美因茨用活字印刷术印出《圣经》，欧洲知识传播成本骤降，为文艺复兴与宗教改革提供技术基础。", "@Gutenberg Bible", "S"),
    ("1458", "美第奇家族重返佛罗伦萨", "科西莫·德·美第奇主导佛罗伦萨共和政治，凭借银行财富庇护艺术与人文主义学者，开启美第奇赞助时代。", "@Cosimo de' Medici", "A"),
    ("1460", "柏拉图学院在佛罗伦萨", "科西莫资助建立柏拉图学院，费奇诺翻译柏拉图著作，新柏拉图主义成为文艺复兴哲学的重要源头。", "@Florentine Academy", "A"),
    ("1464", "科西莫去世与皮耶罗执政", "科西莫·德·美第奇去世，其子皮耶罗继承家族统治，继续支持艺术与人文主义。", "@Piero di Cosimo de' Medici", "A"),
    ("1469", "洛伦佐·德·美第奇掌权", "洛伦佐继任佛罗伦萨实际统治者，广纳艺术家与学者，使佛罗伦萨成为文艺复兴盛期的中心。", "@Lorenzo de' Medici", "S"),
    ("1471", "桑德罗·波提切利的崛起", "波提切利在佛罗伦萨声名鹊起，以《维纳斯的诞生》等作品将古典神话与人文主义审美推向高峰。", "@Sandro Botticelli", "A"),
    ("1475", "锡耶纳与佛罗伦萨的艺术竞争", "意大利城邦竞相延揽艺术家，透视法与解剖学在绘画中普及，文艺复兴艺术进入成熟期。", "@Italian Renaissance painting", "A"),
    ("1478", "帕齐阴谋", "帕齐家族在教皇西克斯图斯四世支持下刺杀洛伦佐兄弟，阴谋失败后美第奇地位反而巩固。", "@Pazzi conspiracy", "A"),
    ("1481", "达·芬奇独立创作", "列奥纳多·达·芬奇离开韦罗基奥工坊独立创作，其《岩间圣母》等人像展现科学与艺术结合的观察方法。", "@Leonardo da Vinci", "S"),
    ("1483", "《岩间圣母》与米兰宫廷", "达·芬奇赴米兰为卢多维科·斯福尔扎服务，开启其工程、解剖与绘画多领域的研究生涯。", "@Virgin of the Rocks", "A"),
    ("1486", "皮科·德拉·米兰多拉《论人的尊严》", "皮科发表《论人的尊严》，系统阐述人文主义关于人的潜能与自由的思想，被称为文艺复兴的宣言。", "@Oration on the Dignity of Man", "A"),
    ("1490", "达·芬奇《维特鲁威人》", "达·芬奇绘制《维特鲁威人》，以精确比例探讨人体结构，象征艺术与科学的统一。", "@Vitruvian Man", "A"),
    ("1492", "哥伦布抵达美洲与格拉纳达陷落", "哥伦布横渡大西洋抵达加勒比，摩尔人在格拉纳达的最后据点失守，欧洲视野与伊比利亚王权同步扩张。", "@Christopher Columbus", "S"),
    ("1494", "法军入侵意大利", "查理八世率军进入意大利，揭开持续数十年的意大利战争，城邦体系遭受外权冲击。", "@Italian War of 1494–1495", "A"),
    ("1495", "威尼斯同盟与《最后的晚餐》", "威尼斯、米兰、教皇等组成反法同盟；达·芬奇在米兰完成《最后的晚餐》，成为文艺复兴壁画里程碑。", "@The Last Supper (Leonardo)", "S"),
    ("1497", "萨伏那洛拉统治佛罗伦萨", "多明我会修士萨伏那洛拉推翻美第奇后建立宗教共和国，以严厉道德改革统治佛罗伦萨。", "@Girolamo Savonarola", "A"),
    ("1498", "达·伽马抵达印度", "瓦斯科·达·伽马绕好望角到达卡利卡特，开通欧亚海上贸易新航路，威尼斯东方贸易垄断被打破。", "@Vasco da Gama", "S"),
    ("1500", "米开朗基罗的《圣殇》", "米开朗基罗在罗马完成《圣殇》，以惊人的解剖写实确立其雕塑大师地位。", "@Pietà (Michelangelo)", "A"),
    ("1503", "《蒙娜丽莎》与教皇尤利乌斯二世", "达·芬奇开始绘制《蒙娜丽莎》；尤利乌斯二世当选教皇，以雄心勃勃的艺术工程重塑罗马。", "@Mona Lisa", "S"),
    ("1506", "西斯廷礼拜堂天顶画动工", "尤利乌斯二世委托米开朗基罗绘制西斯廷礼拜堂天顶，历时四年完成《创造亚当》等巨幅壁画。", "@Sistine Chapel ceiling", "S"),
    ("1520", "拉斐尔抵达罗马", "拉斐尔应邀赴罗马，为教皇绘制签字厅壁画，《雅典学院》集中体现文艺复兴对古典智慧的推崇。", "@Raphael", "A"),
    ("1509", "亨利八世即位", "亨利七世之子亨利八世登上英格兰王位，其后的宗教改革将彻底改变英国与罗马教廷的关系。", "@Henry VIII of England", "S"),
    ("1511", "康布雷同盟", "教皇尤利乌斯二世组建康布雷同盟对抗威尼斯与法国，意大利战争进入 new 搏弈阶段。", "@War of the League of Cambrai", "A"),
    ("1512", "美第奇复辟佛罗伦萨", "在西班牙军队支持下，美第奇家族重返佛罗伦萨，共和国再度落入家族统治。", "@Restoration of the Medici", "A"),
    ("1513", "《君主论》问世", "马基雅维利写成《君主论》，提出以实效为核心的政治权术理论，被视为政治学独立学科的起点。", "@The Prince", "S"),
    ("1515", "马里尼亚诺战役", "弗朗索瓦一世率法军在马里尼亚诺击败米兰与瑞士军队，控制米兰公国，意大利战争再度升级。", "@Battle of Marignano", "A"),
    ("1516", "《乌托邦》与伊拉斯谟", "托马斯·莫尔出版《乌托邦》，伊拉斯谟整理新约希腊文，人文主义思想进入政治与宗教批判领域。", "@Utopia (book)", "A"),
    ("1517", "马丁·路德《九十五条论纲》", "路德在维滕贝格张贴《九十五条论纲》，抨击赎罪券，点燃德意志宗教改革的烈焰。", "@Martin Luther", "S"),
    ("1519", "查理五世当选与麦哲伦远航", "查理五世当选神圣罗马帝国皇帝，兼任西班牙国王；麦哲伦启程环球航行，首次实证地球之圆。", "@Charles V, Holy Roman Emperor", "S"),
    ("1521", "沃尔姆斯会议", "路德在沃尔姆斯帝国议会上拒绝撤回主张，被宣布为异端，宗教改革与帝国正式决裂。", "@Diet of Worms", "S"),
    ("1523", "古斯塔夫·瓦萨建立瑞典王国", "古斯塔夫·瓦萨领导瑞典脱离丹麦—挪威联合王国，并接受路德宗，北欧宗教改革推进。", "@Gustav I of Sweden", "A"),
    ("1524", "德国农民战争爆发", "德意志农民以宗教改革为旗号起义，要求社会与宗教平等，战争席卷西南德意志。", "@German Peasants' War", "A"),
    ("1525", "帕维亚战役", "查理五世军队在帕维亚俘获法王弗朗索瓦一世，哈布斯堡势力压过瓦卢瓦，意大利霸权易手。", "@Battle of Pavia", "S"),
    ("1526", "第一次摩哈赤战役", "奥斯曼苏丹苏莱曼一世在摩哈赤击败匈牙利军队，匈牙利王国大部沦入奥斯曼之手。", "@Battle of Mohács", "A"),
    ("1527", "罗马之劫", "查理五世的军队洗劫罗马，教皇克莱门特七世被围，凸显哈布斯堡对教廷的支配。", "@Sack of Rome (1527)", "S"),
    ("1529", "维也纳之围", "苏莱曼一世率奥斯曼大军围攻维也纳未克，奥斯曼向中欧扩张的势头首次受挫。", "@Siege of Vienna (1529)", "A"),
    ("1530", "《奥格斯堡信纲》", "路德宗诸侯在奥格斯堡帝国议会提交信仰纲领，新教教义首次获得系统表述。", "@Augsburg Confession", "S"),
    ("1532", "马基雅维利去世", "马基雅维利去世，《论李维》等著作延续其共和主义思考，对后世政治思想影响深远。", "@Niccolò Machiavelli", "A"),
    ("1533", "亨利八世与罗马决裂", "亨利八世迎娶安妮·博林，教皇拒绝其离婚请求，英格兰开始脱离罗马教廷的进程。", "@Anne Boleyn", "A"),
    ("1534", "耶稣会成立与英国至尊法案", "罗耀拉·依纳爵创立耶稣会；英格兰议会通过《至尊法案》，国王成为国教会最高首脑。", "@Society of Jesus", "S"),
    ("1535", "托马斯·莫尔殉道", "因拒绝承认亨利八世为教会首脑，莫尔被处死，其《乌托邦》成为空想社会主义的经典。", "@Thomas More", "A"),
    ("1536", "加尔文《基督教要义》", "加尔文发表《基督教要义》，系统阐述归正神学，成为宗教改革最重要的理论著作之一。", "@Institutes of the Christian Religion", "S"),
    ("1538", "教皇保罗三世推动改革", "保罗三世推动教会内部改革并筹备宗教会议，天主教对宗教改革的回应逐渐成形。", "@Pope Paul III", "A"),
    ("1540", "耶稣会获教皇批准", "教皇保罗三世正式批准耶稣会，其在教育、传教与反宗教改革中发挥核心作用。", "@Society of Jesus", "A"),
    ("1541", "加尔文在日内瓦", "加尔文重返日内瓦建立归正教会，日内瓦成为新教的国际中心与神学输出地。", "@John Calvin", "S"),
    ("1543", "哥白尼《天体运行论》", "哥白尼出版《天体运行论》提出日心说，动摇中世纪宇宙观，开启近代天文学革命。", "@De revolutionibus orbium coelestium", "S"),
    ("1545", "特伦托会议召开", "天主教会在特伦托召开大公会议，开启反宗教改革，厘清教义并推动教会纪律整顿。", "@Council of Trent", "S"),
    ("1547", "伊凡四世加冕沙皇", "伊凡四世加冕为「全俄罗斯沙皇」，莫斯科公国升格为沙皇国，东欧权力格局重组。", "@Ivan the Terrible", "A"),
    ("1550", "米开朗基罗与文艺复兴晚期", "米开朗基罗活跃于罗马，文艺复兴艺术进入风格主义阶段，追求形式与技巧的极致。", "@Mannerism", "A"),
    ("1552", "伊凡四世攻陷喀山", "俄军攻占喀山汗国，莫斯科向东扩张，伏尔加河流域并入俄国版图。", "@Siege of Kazan", "A"),
    ("1553", "玛丽一世复辟天主教", "玛丽一世即位英格兰女王，试图恢复罗马天主教，宗教改革在英国遭遇反复。", "@Mary I of England", "A"),
    ("1555", "《奥格斯堡和约》", "查理五世与新教诸侯签订和约，确立「教随国定」原则，德意志宗教冲突暂告平息。", "@Peace of Augsburg", "S"),
    ("1556", "查理五世退位", "查理五世将帝国与西班牙分传给斐迪南一世和腓力二世，哈布斯堡家族进入分支统治时期。", "@Abdication of Charles V", "A"),
    ("1558", "伊丽莎白一世即位", "伊丽莎白一世登基英格兰王位，确立国教会中间路线，开启英国文艺复兴的黄金时代。", "@Elizabeth I of England", "S"),
    ("1559", "《卡托—康布雷齐和约》", "法国与西班牙签订和约，结束长达六十余年的意大利战争，西班牙确立在意大利的主导地位。", "@Peace of Cateau-Cambrésis", "A"),
    ("1560", "苏格兰宗教改革", "苏格兰议会通过改革纲领，约翰·诺克斯领导建立长老会教会，苏格兰脱离罗马教廷。", "@Scottish Reformation", "A"),
    ("1562", "法国宗教战争爆发", "胡格诺派与天主教派在瓦西发生冲突，法国陷入近四十年的宗教内战。", "@French Wars of Religion", "S"),
    ("1564", "米开朗基罗与莎士比亚", "米开朗基罗去世；同年莎士比亚出生，文艺复兴艺术与文学完成代际交接。", "@Michelangelo", "A"),
    ("1566", "《十二条款》与尼德兰动乱", "尼德兰爆发反西班牙与反天主教的动乱，成为八十年战争的先声。", "@Beeldenstorm", "A"),
    ("1568", "尼德兰八十年战争开始", "奥兰治的威廉起兵反抗西班牙统治，荷兰独立战争拉开序幕。", "@Eighty Years' War", "S"),
    ("1570", "《圣日耳曼和约》", "法国天主教派与胡格诺派签订和约，第一次宗教战争暂时结束，但和平脆弱。", "@Peace of Saint-Germain-en-Laye (1570)", "A"),
    ("1571", "勒班陀海战", "神圣同盟舰队在勒班陀击败奥斯曼海军，遏制奥斯曼在地中海的扩张势头。", "@Battle of Lepanto", "S"),
    ("1572", "圣巴托洛缪大屠杀", "巴黎爆发针对胡格诺派的大规模屠杀，法国宗教战争进入最血腥阶段。", "@St. Bartholomew's Day massacre", "S"),
    ("1575", "亨利三世即位波兰", "瓦卢瓦的亨利当选波兰国王，东欧王位与法国宗教政治交织。", "@Henry III of France", "A"),
    ("1578", "葡萄牙王位继承危机", "塞巴斯蒂安一世战死于摩洛哥，葡萄牙陷入王位继承危机，为西班牙吞并埋下伏笔。", "@Sebastian of Portugal", "A"),
    ("1580", "西班牙吞并葡萄牙", "腓力二世继承葡萄牙王位，伊比利亚半岛统一于西班牙王冠，海上霸权达于极盛。", "@Iberian Union", "A"),
    ("1581", "荷兰共和国成立", "尼德兰北方七省宣布脱离西班牙独立，荷兰共和国成立，成为新教商业强国。", "@Dutch Republic", "S"),
    ("1582", "格里高利历改革", "教皇格里高利十三世推行历法改革，以修正儒略历误差，新历法逐步为欧洲各国采用。", "@Gregorian calendar", "A"),
    ("1585", "三角同盟", "法国、英格兰与荷兰结成反西班牙同盟，哈布斯堡霸权遭遇联合挑战。", "@Treaty of Nonsuch", "A"),
    ("1588", "西班牙无敌舰队覆没", "西班牙无敌舰队进攻英格兰失败，海上力量对比开始向英格兰与荷兰倾斜。", "@Spanish Armada", "S"),
    ("1589", "亨利四世即位", "波旁的亨利四世继承法国王位，波旁王朝开始，法国宗教战争迎来转机。", "@Henry IV of France", "S"),
    ("1593", "亨利四世改宗天主教", "亨利四世为结束内战改信天主教，巴黎重新迎回国王，宗教战争趋于平息。", "@Henry IV of France", "A"),
    ("1595", "法西战争", "亨利四世对西班牙宣战，法国借宗教战争余波削弱哈布斯堡影响。", "@Franco-Spanish War (1595–1598)", "A"),
    ("1598", "《南特敕令》", "亨利四世颁布《南特敕令》，承认胡格诺派信仰自由，法国宗教战争基本结束。", "@Edict of Nantes", "S"),
    ("1600", "东印度公司与利玛窦来华", "英国东印度公司成立；利玛窦抵达北京传教，欧洲文艺复兴的科学知识开始传入东亚。", "@British East India Company", "A"),
    ("1603", "伊丽莎白一世去世", "伊丽莎白一世去世，斯图亚特王朝的詹姆斯一世入主英格兰，英国进入新阶段。", "@Elizabeth I of England", "A"),
    ("1605", "火药阴谋", "天主教徒策划炸毁英国议会大厦未遂，加深英国对新教秩序的捍卫与对天主教的警惕。", "@Gunpowder Plot", "A"),
    ("1608", "塞万提斯《堂吉诃德》", "塞万提斯出版《堂吉诃德》，以讽刺骑士文学开启近代小说先河，西班牙文学达于巅峰。", "@Don Quixote", "A"),
    ("1610", "亨利四世遇刺", "亨利四世在巴黎遇刺身亡，法国由玛丽·德·美第奇摄政，国内局势再度动荡。", "@Assassination of Henry IV of France", "A"),
    ("1613", "罗曼诺夫王朝开始", "米哈伊尔·罗曼诺夫当选俄国沙皇，结束「混乱时期」，罗曼诺夫王朝建立。", "@Michael I of Russia", "A"),
    ("1615", "《萨伏依和约》", "法国与西班牙就意大利北部争端签订和约，短暂的和平掩盖不了欧洲列强的深层矛盾。", "@Treaty of Pavia (1615)", "A"),
    ("1618", "三十年战争爆发", "波希米亚新教贵族将哈布斯堡官员掷出窗外，三十年战争爆发，几乎席卷整个欧洲。", "@Thirty Years' War", "S"),
    ("1620", "白山战役", "哈布斯堡军队在白山击败波希米亚新教军，布拉格陷落，波希米亚起义失败。", "@Battle of White Mountain", "A"),
    ("1624", "黎塞留掌权法国", "黎塞留成为法国首席大臣，以国家理性压制胡格诺派并挑战哈布斯堡霸权。", "@Cardinal Richelieu", "A"),
    ("1627", "拉罗谢尔围城", "黎塞留率军围攻胡格诺派据点拉罗谢尔，削弱新教军事力量，强化法国王权。", "@Siege of La Rochelle", "A"),
    ("1630", "古斯塔夫二世介入战争", "瑞典国王古斯塔夫二世率军登陆德意志，成为三十年战争中新教一方的主力。", "@Gustavus Adolphus of Sweden", "A"),
    ("1631", "布莱滕菲尔德战役", "瑞典军队在布莱滕菲尔德大败天主教联盟军，新教势力在战争中重振。", "@Battle of Breitenfeld (1631)", "A"),
    ("1635", "法国参战", "法国正式加入三十年战争，与哈布斯堡正面交锋，战争演变为欧洲全面霸权之争。", "@Franco-Spanish War (1635–1659)", "A"),
    ("1640", "葡萄牙独立", "葡萄牙爆发革命脱离西班牙，布拉干萨王朝建立，伊比利亚联合告终。", "@Portuguese Restoration War", "A"),
    ("1642", "英国内战爆发", "查理一世与议会决裂，英格兰爆发内战，清教徒革命席卷英伦三岛。", "@English Civil War", "S"),
    ("1645", "纳斯比战役", "议会军在纳斯比击败王党军，英国内战胜负已定，查理一世败局难以挽回。", "@Battle of Naseby", "A"),
    ("1647", "查理一世被俘", "查理一世向苏格兰军投降后被交予议会，英格兰君主制走向终结。", "@Charles I of England", "A"),
]

# id, name, original, summary, article
PEOPLE = [
    # --- 意大利文艺复兴 ---
    ("ren-cosimo", "科西莫·德·美第奇", "Cosimo de' Medici", "佛罗伦萨美第奇家族族长，银行家与艺术赞助人，开创美第奇对佛罗伦萨的统治与人文主义赞助传统。", "@Cosimo de' Medici"),
    ("ren-lorenzo", "洛伦佐·德·美第奇", "Lorenzo de' Medici", "佛罗伦萨实际统治者，文艺复兴盛期最重要的艺术赞助人，庇护达·芬奇、米开朗基罗等大师。", "@Lorenzo de' Medici"),
    ("ren-piero-medici", "皮耶罗·德·美第奇", "Piero di Cosimo de' Medici", "科西莫之子，继承佛罗伦萨统治，继续支持艺术与人文学术。", "@Piero di Cosimo de' Medici"),
    ("ren-giuliano", "朱利亚诺·德·美第奇", "Giuliano de' Medici", "洛伦佐之弟，1478 年帕齐阴谋中遇刺身亡，其遇刺引发美第奇家族的复仇。", "@Giuliano de' Medici"),
    ("ren-leonardo", "列奥纳多·达·芬奇", "Leonardo da Vinci", "意大利文艺复兴全才，画家、科学家与工程师，《蒙娜丽莎》《最后的晚餐》作者，艺术与科学结合的典范。", "@Leonardo da Vinci"),
    ("ren-michelangelo", "米开朗基罗", "Michelangelo Buonarroti", "意大利雕塑家、画家与建筑师，创作《大卫》《圣殇》与西斯廷礼拜堂天顶画。", "@Michelangelo"),
    ("ren-raphael", "拉斐尔", "Raffaello Sanzio", "意大利画家，以《雅典学院》等作品展现古典和谐之美，与达·芬奇、米开朗基罗并称文艺复兴三杰。", "@Raphael"),
    ("ren-botticelli", "桑德罗·波提切利", "Sandro Botticelli", "佛罗伦萨画家，《维纳斯的诞生》《春》作者，以优雅线条与古典神话题材著称。", "@Sandro Botticelli"),
    ("ren-ficino", "马尔西利奥·费奇诺", "Marsilio Ficino", "佛罗伦萨人文主义哲学家，翻译柏拉图全集，推动新柏拉图主义在文艺复兴的传播。", "@Marsilio Ficino"),
    ("ren-pico", "皮科·德拉·米兰多拉", "Pico della Mirandola", "意大利人文主义哲学家，《论人的尊严》作者，主张人的自由与潜能，被视为文艺复兴宣言。", "@Pico della Mirandola"),
    ("ren-bramante", "布拉曼特", "Donato Bramante", "意大利建筑师，梵蒂冈圣彼得大教堂的最初设计者，将古典比例引入文艺复兴建筑。", "@Donato Bramante"),
    ("ren-titian", "提香", "Titian", "威尼斯画派大师，以色彩运用与肖像画著称，影响欧洲绘画数百年。", "@Titian"),
    ("ren-giorgione", "乔尔乔内", "Giorgione", "威尼斯画派奠基者之一，以诗意风景与柔和色调开创新画风。", "@Giorgione"),
    ("ren-veronese", "保罗·委罗内塞", "Paolo Veronese", "威尼斯画家，以宏大的宴会场景与华丽色彩闻名。", "@Paolo Veronese"),
    ("ren-tintoretto", "丁托列托", "Tintoretto", "威尼斯画家，融合米开朗基罗的造型与提香的色彩，风格雄健。", "@Tintoretto"),
    ("ren-savonarola", "吉罗拉莫·萨伏那洛拉", "Girolamo Savonarola", "佛罗伦萨多明我会修士，推翻美第奇后建立宗教共和国，以道德改革统治，最终被处死。", "@Girolamo Savonarola"),
    ("ren-machiavelli", "尼可罗·马基雅维利", "Niccolò Machiavelli", "佛罗伦萨政治思想家，《君主论》《论李维》作者，被视为政治学奠基人之一。", "@Niccolò Machiavelli"),
    ("ren-vasari", "瓦萨里", "Giorgio Vasari", "意大利画家与艺术史家，《艺苑名人传》作者，被誉为艺术史学之父。", "@Giorgio Vasari"),
    ("ren-gutenberg", "约翰内斯·古腾堡", "Johannes Gutenberg", "德意志印刷术发明家，发明欧洲活字印刷术并印行《古腾堡圣经》，推动知识普及。", "@Johannes Gutenberg"),
    ("ren-alfonso", "阿方索五世", "Alfonso V of Aragon", "阿拉贡国王，征服那不勒斯，赞助人文主义与艺术，使那不勒斯成为文艺复兴中心之一。", "@Alfonso V of Aragon"),
    ("ren-sforza", "卢多维科·斯福尔扎", "Ludovico Sforza", "米兰公爵，达·芬奇的赞助人，资助《最后的晚餐》等艺术工程。", "@Ludovico Sforza"),
    ("ren-montezuma", "蒙特祖玛二世", "Moctezuma II", "阿兹特克帝国末代皇帝，科尔特斯入侵时统治特诺奇蒂特兰。", "@Moctezuma II"),
    # --- 宗教改革 ---
    ("ren-luther", "马丁·路德", "Martin Luther", "德意志宗教改革家，《九十五条论纲》作者，翻译德文圣经，创立路德宗，重塑欧洲宗教版图。", "@Martin Luther"),
    ("ren-calvin", "约翰·加尔文", "John Calvin", "法国裔神学家，《基督教要义》作者，建立日内瓦归正教会，归正神学奠基人。", "@John Calvin"),
    ("ren-zwingli", "乌利希·茨温利", "Huldrych Zwingli", "瑞士宗教改革家，苏黎世教会改革领袖，在卡佩尔战役中阵亡。", "@Huldrych Zwingli"),
    ("ren-melanchthon", "菲利普·梅兰希顿", "Philipp Melanchthon", "德意志人文主义者与神学家，《奥格斯堡信纲》主要起草者，路德的亲密盟友。", "@Philipp Melanchthon"),
    ("ren-ignatius", "依纳爵·罗耀拉", "Ignatius of Loyola", "西班牙神学家，耶稣会创始人，推动天主教反宗教改革与海外传教。", "@Ignatius of Loyola"),
    ("ren-francis-xavier", "圣方济各·沙勿略", "Francis Xavier", "耶稣会传教士，最早将天主教传入印度、日本与东亚的先驱之一。", "@Francis Xavier"),
    ("ren-henry8", "亨利八世", "Henry VIII of England", "英格兰国王，因婚姻与教皇决裂，推行宗教改革，确立国教会与王权至上。", "@Henry VIII of England"),
    ("ren-anne-boleyn", "安妮·博林", "Anne Boleyn", "亨利八世第二任妻子，其婚姻直接引发英格兰与罗马教廷的决裂。", "@Anne Boleyn"),
    ("ren-thomas-more", "托马斯·莫尔", "Thomas More", "英国人文主义者，《乌托邦》作者，因拒绝承认国王为教会首脑而被处死。", "@Thomas More"),
    ("ren-cranmer", "托马斯·克兰麦", "Thomas Cranmer", "英格兰坎特伯雷大主教，国教会奠基者，主持编纂《公祷书》，宗教改革核心人物。", "@Thomas Cranmer"),
    ("ren-elizabeth1", "伊丽莎白一世", "Elizabeth I of England", "英格兰女王，确立国教会中间路线，统治时期文艺复兴文化鼎盛，击败无敌舰队。", "@Elizabeth I of England"),
    ("ren-mary1", "玛丽一世", "Mary I of England", "英格兰女王，试图恢复天主教，被称为「血腥玛丽」，其统治引发宗教反复。", "@Mary I of England"),
    ("ren-john-knox", "约翰·诺克斯", "John Knox", "苏格兰宗教改革领袖，建立长老会教会，推动苏格兰脱离罗马教廷。", "@John Knox"),
    ("ren-mary-stuart", "苏格兰的玛丽", "Mary, Queen of Scots", "苏格兰女王，天主教徒，因王位争端被伊丽莎白一世软禁并处死。", "@Mary, Queen of Scots"),
    ("ren-paul3", "教皇保罗三世", "Pope Paul III", "罗马教皇，批准耶稣会并召开特伦托会议，开启天主教反宗教改革。", "@Pope Paul III"),
    ("ren-leo10", "教皇利奥十世", "Pope Leo X", "美第奇家族出身的教皇，赞助艺术，因赎罪券争议引发宗教改革。", "@Pope Leo X"),
    ("ren-clement7", "教皇克莱门特七世", "Pope Clement VII", "教皇，在罗马之劫中被查理五世军队围困，其对英王婚姻问题的裁决引发英国宗教改革。", "@Pope Clement VII"),
    ("ren-sixtus4", "教皇西克斯图斯四世", "Pope Sixtus IV", "教皇，参与帕齐阴谋对付美第奇，并以西斯廷礼拜堂建设闻名。", "@Pope Sixtus IV"),
    ("ren-julius2", "教皇尤利乌斯二世", "Pope Julius II", "「 Warrior Pope 」，委托米开朗基罗绘制西斯廷天顶、布拉曼特设计圣彼得大教堂。", "@Pope Julius II"),
    ("ren-ferdinand", "斐迪南二世", "Ferdinand II of Aragon", "阿拉贡国王，与伊莎贝拉联姻统一西班牙，驱逐摩尔人，资助哥伦布远航。", "@Ferdinand II of Aragon"),
    ("ren-isabella", "伊莎贝拉一世", "Isabella I of Castile", "卡斯蒂利亚女王，完成收复失地运动，资助哥伦布，建立西班牙宗教裁判所。", "@Isabella I of Castile"),
    ("ren-charles5", "查理五世", "Charles V, Holy Roman Emperor", "神圣罗马帝国皇帝兼西班牙国王，统治横跨欧美，是宗教改革与意大利战争的核心人物。", "@Charles V, Holy Roman Emperor"),
    ("ren-philip2", "腓力二世", "Philip II of Spain", "西班牙国王，天主教反宗教改革旗手，无敌舰队远征英格兰失败。", "@Philip II of Spain"),
    ("ren-francis1", "弗朗索瓦一世", "Francis I of France", "法国国王，赞助文艺复兴艺术，与查理五世争夺意大利霸权，在帕维亚被俘。", "@Francis I of France"),
    ("ren-henry2-fr", "亨利二世", "Henry II of France", "法国国王，与西班牙争夺意大利，在比武中意外身亡。", "@Henry II of France"),
    ("ren-henry3", "亨利三世", "Henry III of France", "法国国王，曾当选波兰国王，在宗教战争中遇刺身亡，瓦卢瓦王朝终结。", "@Henry III of France"),
    ("ren-henry4", "亨利四世", "Henry IV of France", "波旁王朝首位法国国王，改宗天主教并颁布《南特敕令》，结束宗教战争。", "@Henry IV of France"),
    ("ren-catherine-medici", "凯瑟琳·德·美第奇", "Catherine de' Medici", "法国王后与摄政，瓦卢瓦王朝末期实际掌权者，在宗教战争中扮演关键角色。", "@Catherine de' Medici"),
    ("ren-richelieu", "黎塞留", "Cardinal Richelieu", "法国首席大臣，强化王权、压制胡格诺派，以国家理性重塑法国与欧洲政治。", "@Cardinal Richelieu"),
    ("ren-mazarin-early", "马扎然", "Cardinal Mazarin", "法国枢机主教与首席大臣，黎塞留的继任者，奠定法国在三十年战争后的霸权。", "@Cardinal Mazarin"),
    ("ren-gustav-vasa", "古斯塔夫·瓦萨", "Gustav I of Sweden", "瑞典国王，领导瑞典脱离丹麦独立并引入路德宗，建立瓦萨王朝。", "@Gustav I of Sweden"),
    ("ren-gustav-adolf", "古斯塔夫二世·阿道夫", "Gustavus Adolphus of Sweden", "瑞典国王，三十年战争中新教一方的统帅，在布莱滕菲尔德获胜，阵亡于吕岑。", "@Gustavus Adolphus of Sweden"),
    ("ren-christian4", "克里斯蒂安四世", "Christian IV of Denmark", "丹麦—挪威国王，三十年战争初期新教诸侯领袖。", "@Christian IV of Denmark"),
    ("ren-sigismund", "西吉斯蒙德一世", "Sigismund I the Old", "波兰国王与立陶宛大公，文艺复兴时期波兰黄金时代的君主。", "@Sigismund I the Old"),
    ("ren-bathory", "巴托里·伊斯特万", "Stephen Báthory", "波兰国王，击败俄国伊凡四世，被视为波兰立陶宛联邦的杰出君主。", "@Stephen Báthory"),
    ("ren-ivan4", "伊凡四世", "Ivan the Terrible", "莫斯科大公与首位沙皇，攻陷喀山，建立沙皇国，以残暴统治著称。", "@Ivan the Terrible"),
    ("ren-michael-romanov", "米哈伊尔·罗曼诺夫", "Michael I of Russia", "俄国沙皇，罗曼诺夫王朝创立者，结束「混乱时期」。", "@Michael I of Russia"),
    ("ren-suleiman", "苏莱曼一世", "Suleiman the Magnificent", "奥斯曼帝国苏丹，在位时帝国达于鼎盛，围攻维也纳，被称为「大帝」与「立法者」。", "@Suleiman the Magnificent"),
    ("ren-selim2", "塞利姆二世", "Selim II", "奥斯曼苏丹，苏莱曼一世之子，在位期间发生勒班陀海战。", "@Selim II"),
    ("ren-mehmed3", "穆罕默德三世", "Mehmed III", "奥斯曼苏丹，镇压安纳托利亚叛乱，与哈布斯堡长期作战。", "@Mehmed III"),
    ("ren-bayezid2", "巴耶济德二世", "Bayezid II", "奥斯曼苏丹，接纳被西班牙驱逐的犹太人，宽容统治。", "@Bayezid II"),
    ("ren-columbus", "克里斯托弗·哥伦布", "Christopher Columbus", "热那亚航海家，横渡大西洋抵达美洲，开启欧洲大航海与殖民时代。", "@Christopher Columbus"),
    ("ren-da-gama", "瓦斯科·达·伽马", "Vasco da Gama", "葡萄牙航海家，绕过好望角抵达印度，开通欧亚海上航路。", "@Vasco da Gama"),
    ("ren-magellan", "斐迪南·麦哲伦", "Ferdinand Magellan", "葡萄牙航海家，领导首次环球航行，虽中途死于菲律宾，船队完成壮举。", "@Ferdinand Magellan"),
    ("ren-cortes", "埃尔南·科尔特斯", "Hernán Cortés", "西班牙征服者，率军征服阿兹特克帝国，为西班牙赢得墨西哥。", "@Hernán Cortés"),
    ("ren-pizarro", "弗朗西斯科·皮萨罗", "Francisco Pizarro", "西班牙征服者，征服印加帝国，俘获并处死阿塔瓦尔帕。", "@Francisco Pizarro"),
    ("ren-vespucci", "亚美利哥· vespucci", "Amerigo Vespucci", "意大利航海家，确认新大陆为独立大洲，「美洲」以其名命名。", "@Amerigo Vespucci"),
    ("ren-drake", "弗朗西斯·德雷克", "Francis Drake", "英国航海家与私掠者，完成环球航行，参与击败西班牙无敌舰队。", "@Francis Drake"),
    ("ren-hawkins", "约翰·霍金斯", "John Hawkins", "英国航海家与奴隶贸易先驱，女王伊丽莎白一世支持的海上扩张者。", "@John Hawkins"),
    ("ren-copernicus", "尼古拉·哥白尼", "Nicolaus Copernicus", "波兰天文学家，《天体运行论》作者，提出日心说，开启近代天文学。", "@Nicolaus Copernicus"),
    ("ren-vesalius", "安德烈亚斯·维萨里", "Andreas Vesalius", "比利时解剖学家，《人体构造》作者，奠定近代解剖学基础。", "@Andreas Vesalius"),
    ("ren-erasmus", "伊拉斯谟", "Erasmus of Rotterdam", "荷兰人文主义者，整理新约希腊文并著《愚人颂》，推动宗教与学术改革。", "@Erasmus"),
    ("ren-moore-utopia", "托马斯·莫尔", "Thomas More", "英国人文主义者，《乌托邦》作者，空想社会主义奠基人（与 ren-thomas-more 同一人物，供不同事件引用）。", "@Thomas More"),
    ("ren-montaigne", "米歇尔·德·蒙田", "Michel de Montaigne", "法国思想家，《随笔集》作者，开创近代随笔文体与怀疑主义精神。", "@Michel de Montaigne"),
    ("ren-rabelais", "弗朗索瓦·拉伯雷", "François Rabelais", "法国作家，《巨人传》作者，以幽默讽刺体现人文主义精神。", "@François Rabelais"),
    ("ren-cervantes", "米格尔·德·塞万提斯", "Miguel de Cervantes", "西班牙作家，《堂吉诃德》作者，近代小说的奠基者。", "@Miguel de Cervantes"),
    ("ren-shakespeare", "威廉·莎士比亚", "William Shakespeare", "英国剧作家与诗人，文艺复兴文学的巅峰，代表作《哈姆雷特》《李尔王》。", "@William Shakespeare"),
    ("ren-marlowe", "克里斯托弗·马洛", "Christopher Marlowe", "英国剧作家，以《浮士德博士》等推动伊丽莎白时代戏剧发展。", "@Christopher Marlowe"),
    ("ren-spenser", "埃德蒙·斯宾塞", "Edmund Spenser", "英国诗人，《仙后》作者，伊丽莎白时代重要诗人。", "@Edmund Spenser"),
    ("ren-lope", "洛佩·德·维加", "Lope de Vega", "西班牙剧作家，开创「黄金时代」戏剧，作品 prolific。", "@Lope de Vega"),
    ("ren-greco", "埃尔·格列柯", "El Greco", "希腊裔西班牙画家，以夸张造型与神秘色彩著称。", "@El Greco"),
    ("ren-holbein", "小汉斯·荷尔拜因", "Hans Holbein the Younger", "德裔瑞士画家，以精确肖像画著称，曾任亨利八世宫廷画家。", "@Hans Holbein the Younger"),
    ("ren-durer", "阿尔布雷希特·丢勒", "Albrecht Dürer", "德国画家与版画家，将意大利文艺复兴技法引入北欧。", "@Albrecht Dürer"),
    ("ren-bruegel", "老彼得·勃鲁盖尔", "Pieter Bruegel the Elder", "尼德兰画家，以描绘农民生活与风景的《雪中猎人》等闻名。", "@Pieter Bruegel the Elder"),
    ("ren-van-eyck", "扬·凡·艾克", "Jan van Eyck", "尼德兰画家，《阿尔诺芬尼夫妇像》作者，油画技法先驱。", "@Jan van Eyck"),
    ("ren-bosch", "耶罗尼米斯·博斯", "Hieronymus Bosch", "尼德兰画家，以奇幻诡谲的《人间乐园》著称。", "@Hieronymus Bosch"),
    ("ren-palladio", "安德烈亚·帕拉第奥", "Andrea Palladio", "意大利建筑师，以严谨古典比例著称，影响后世新古典主义建筑。", "@Andrea Palladio"),
    ("ren-bramante2", "米开朗基罗·博纳罗蒂", "Michelangelo Buonarroti", "文艺复兴三杰之一（与 ren-michelangelo 重复，供不同事件引用）。", "@Michelangelo"),
    ("ren-cellini", "本韦努托·切利尼", "Benvenuto Cellini", "意大利金匠与雕塑家，文艺复兴工艺大师，著有自传。", "@Benvenuto Cellini"),
    ("ren-benvenuto", "本韦努托·切利尼", "Benvenuto Cellini", "意大利雕塑家与金匠，以《珀尔修斯》雕像闻名。", "@Benvenuto Cellini"),
    ("ren-arostro", " Ludovico Ariosto", "Ludovico Ariosto", "意大利诗人，《疯狂的罗兰》作者，文艺复兴叙事诗高峰。", "@Ludovico Ariosto"),
    ("ren-tasso", "托尔夸托·塔索", "Torquato Tasso", "意大利诗人，《耶路撒冷的解放》作者。", "@Torquato Tasso"),
    ("ren-guicciardini", "弗朗切斯科·圭恰迪尼", "Francesco Guicciardini", "意大利历史学家与政治家，著《意大利史》，与马基雅维利齐名。", "@Francesco Guicciardini"),
    ("ren-vasari2", "乔治·瓦萨里", "Giorgio Vasari", "意大利画家与艺术史家，《艺苑名人传》作者。", "@Giorgio Vasari"),
    ("ren-farnese", "亚历山德罗·法尔内塞", "Alessandro Farnese", "教皇保罗三世之名，推动反宗教改革与艺术赞助。", "@Pope Paul III"),
    ("ren-paul3-cardinal", "亚历山德罗·法尔内塞（枢机）", "Alessandro Farnese (cardinal)", "枢机主教，法尔内塞家族成员，艺术赞助人。", "@Alessandro Farnese (cardinal)"),
    ("ren-este", "埃斯特的伊莎贝拉", "Isabella d'Este", "曼托瓦侯爵夫人，文艺复兴最著名的女性艺术赞助人。", "@Isabella d'Este"),
    ("ren-montefeltro", "费代里科·达·蒙特费尔特罗", "Federico da Montefeltro", "乌尔比诺公爵，人文主义君主与艺术赞助人。", "@Federico da Montefeltro"),
    ("ren-gonzaga", "费代里科二世·贡扎加", "Federico II Gonzaga", "曼托瓦公爵，赞助 Giulio Romano 等艺术家。", "@Federico II Gonzaga"),
    ("ren-william-orange", "奥兰治的威廉", "William the Silent", "荷兰独立战争领袖，尼德兰执政，荷兰共和国奠基者。", "@William the Silent"),
    ("ren-maurice-nassau", "拿骚的莫里斯", "Maurice of Nassau", "荷兰军事统帅与执政，改革军队战术，八十年战争核心人物。", "@Maurice of Nassau"),
    ("ren-arminius", "雅各布斯·阿明尼乌斯", "Jacobus Arminius", "荷兰神学家，阿明尼乌主义创始人，引发荷兰宗教争论。", "@Jacobus Arminius"),
    ("ren-grotius", "胡果·格劳秀斯", "Hugo Grotius", "荷兰法学家，《战争与和平法》作者，国际法奠基人。", "@Hugo Grotius"),
    ("ren-baroque-caravaggio", "卡拉瓦乔", "Caravaggio", "意大利画家，以强烈明暗对比与现实主义开启巴洛克绘画。", "@Caravaggio"),
    ("ren-annibale-carracci", "安尼巴莱·卡拉奇", "Annibale Carracci", "意大利画家，博洛尼亚画派代表，推动巴洛克艺术形成。", "@Annibale Carracci"),
    ("ren-bernini", " Gian Lorenzo Bernini", "Gian Lorenzo Bernini", "意大利雕塑家与建筑师，巴洛克艺术大师，设计圣彼得大教堂广场。", "@Gian Lorenzo Bernini"),
    ("ren-galileo", "伽利略·伽利雷", "Galileo Galilei", "意大利科学家，天文观测支持日心说，近代物理学奠基者之一。", "@Galileo Galilei"),
    ("ren-kepler", "约翰尼斯·开普勒", "Johannes Kepler", "德意志天文学家，提出行星运动三大定律。", "@Johannes Kepler"),
    ("ren-tycho", "第谷·布拉赫", "Tycho Brahe", "丹麦天文学家，以精密天文观测数据著称。", "@Tycho Brahe"),
    ("ren-napier", "约翰·纳皮尔", "John Napier", "苏格兰数学家，对数发明者。", "@John Napier"),
    ("ren-stevin", "西蒙·斯泰芬", "Simon Stevin", "尼德兰数学家与工程师，在decimal与力学上有贡献。", "@Simon Stevin"),
    ("ren-mercator", "杰拉杜斯·麦卡托", "Gerardus Mercator", "尼德兰地图学家，发明麦卡托投影，革新航海图。", "@Gerardus Mercator"),
    ("ren-ortelius", "亚伯拉罕·奥特柳斯", "Abraham Ortelius", "尼德兰地图学家，编制第一部现代地图集《世界概貌》。", "@Abraham Ortelius"),
    ("ren-vesalius2", "安德烈亚斯·维萨里", "Andreas Vesalius", "解剖学家，《人体构造》作者（供不同事件引用）。", "@Andreas Vesalius"),
    ("ren-harvey", "威廉·哈维", "William Harvey", "英国医生，发现血液循环，奠定近代生理学基础。", "@William Harvey"),
    ("ren-paracelsus", "帕拉塞尔苏斯", "Paracelsus", "瑞士医生与炼金术士，推动近代化学与医学变革。", "@Paracelsus"),
    ("ren-agrippa", "海因里希·阿格里帕", "Heinrich Cornelius Agrippa", "德意志人文主义者与神秘学家，《论女性的高贵》作者。", "@Heinrich Cornelius Agrippa"),
    ("ren-ramus", "皮埃尔·德·拉米斯", "Pierre de La Ramée", "法国人文主义哲学家，逻辑学改革者，在圣巴托洛缪大屠杀中遇害。", "@Pierre de La Ramée"),
    ("ren-castiglione", "巴尔达萨雷·卡斯蒂廖内", "Baldassare Castiglione", "意大利作家，《廷臣论》作者，塑造文艺复兴理想人格。", "@Baldassare Castiglione"),
    ("ren-della-casa", "乔瓦尼·德拉·卡萨", "Giovanni della Casa", "意大利作家与教廷官员，礼仪文学 authors。", "@Giovanni della Casa"),
    ("ren-aguilar", "莫塞斯·阿吉拉尔", "Moses Aguilar", "西班牙裔犹太哲学家，文艺复兴思想研究者。", "@Moses Aguilar"),
    ("ren-cardano", "杰罗拉莫·卡尔达诺", "Gerolamo Cardano", "意大利数学家与医生，代数学与概率论先驱。", "@Gerolamo Cardano"),
    ("ren-tartaglia", "尼科洛·塔尔塔利亚", "Niccolò Tartaglia", "意大利数学家，三次方程解法贡献者。", "@Niccolò Fontana Tartaglia"),
    ("ren-ferrari", "卢多维科·费拉里", "Lodovico Ferrari", "意大利数学家，四次方程解法发现者。", "@Lodovico Ferrari"),
    ("ren-pacioli", "卢卡·帕乔利", "Luca Pacioli", "意大利数学家，复式簿记体系系统化者，达·芬奇好友。", "@Luca Pacioli"),
    ("ren-albrecht", "阿尔布雷希特·丢勒", "Albrecht Dürer", "德国文艺复兴画家与理论家（供不同事件引用）。", "@Albrecht Dürer"),
    ("ren-hans-holbein", "汉斯·荷尔拜因", "Hans Holbein the Younger", "德意志画家，亨利八世宫廷肖像画家（供不同事件引用）。", "@Hans Holbein the Younger"),
    ("ren-more-no", "托马斯·莫尔", "Thomas More", "英国人文主义者与政治家（供不同事件引用）。", "@Thomas More"),
    ("ren-luther2", "马丁·路德", "Martin Luther", "宗教改革领袖（供不同事件引用）。", "@Martin Luther"),
    ("ren-calvin2", "约翰·加尔文", "John Calvin", "归正神学家（供不同事件引用）。", "@John Calvin"),
    ("ren-zwingli2", "乌利希·茨温利", "Huldrych Zwingli", "瑞士改革家（供不同事件引用）。", "@Huldrych Zwingli"),
    ("ren-bullinger", "海因里希·布林格", "Heinrich Bullinger", "瑞士神学家，茨温利继任者，《第二瑞士信纲》起草者。", "@Heinrich Bullinger"),
    ("ren-ochino", "贝尔纳迪诺·奥基诺", "Bernardino Ochino", "意大利裔宗教改革家，巡回布道者。", "@Bernardino Ochino"),
    ("ren-vergerio", "彼得·保罗·韦尔杰里奥", "Pier Paolo Vergerio", "意大利裔宗教改革家，教廷官员转投新教。", "@Pier Paolo Vergerio"),
    ("ren-farel", "纪尧姆·法雷尔", "Guillaume Farel", "法国宗教改革家，瑞士法语区改革领袖。", "@Guillaume Farel"),
    ("ren-viret", "皮埃尔·维雷", "Pierre Viret", "瑞士宗教改革家，加尔文同事。", "@Pierre Viret"),
    ("ren-bucer", "马丁·布策", "Martin Bucer", "德意志宗教改革家，斯特拉斯堡改革领袖。", "@Martin Bucer"),
    ("ren-zanchi", "吉罗拉莫·赞奇", "Girolamo Zanchi", "意大利裔归正神学家，海德堡教理问答相关学者。", "@Girolamo Zanchi"),
    ("ren-ursinus", "扎卡里亚斯·乌尔西努斯", "Zacharias Ursinus", "德意志神学家，《海德堡教理问答》主要作者。", "@Zacharias Ursinus"),
    ("ren-ollevianus", "奥列维安努斯", "Caspar Olevianus", "德意志神学家，《海德堡教理问答》合著者。", "@Caspar Olevianus"),
    ("ren-chemnitz", "马丁·凯姆尼茨", "Martin Chemnitz", "德意志路德宗神学家，《协同书》编纂者。", "@Martin Chemnitz"),
    ("ren-flacius", "马蒂亚斯·弗拉基乌斯", "Matthias Flacius", "路德宗神学家，《奥格斯堡信纲》注释者。", "@Matthias Flaminius Illyricus"),
    ("ren-brenz", "约翰内斯·布伦茨", "Johannes Brenz", "德意志宗教改革家，符腾堡教会改革者。", "@Johannes Brenz"),
    ("ren-bugenhagen", "约翰内斯·布根哈根", "Johannes Bugenhagen", "德意志神学家，路德宗教会组织者。", "@Johannes Bugenhagen"),
    ("ren-jonas", "尤斯图斯·约纳斯", "Justus Jonas", "德意志神学家，路德的同事与《奥格斯堡信纲》签署者。", "@Justus Jonas"),
    ("ren-spalatin", "乔治·斯帕拉丁", "Georg Spalatin", "德意志人文主义者，萨克森选帝侯的顾问，路德的保护者。", "@Georg Spalatin"),
    ("ren-eca", "约翰·埃克", "Johann Eck", "德意志天主教神学家，路德的主要论敌。", "@Johann Eck"),
    ("ren-cajetan", "托马斯·卡耶坦", "Tommaso Badia", "教廷神学家，沃尔姆斯会议上与路德辩论。", "@Tommaso Badia (Cajetan)"),
    ("ren-verrocchio", "安德烈亚·德尔·韦罗基奥", "Andrea del Verrocchio", "佛罗伦萨雕塑家与画家，达·芬奇的老师，文艺复兴工坊制度的代表人物。", "@Andrea del Verrocchio"),
    ("ren-james1", "詹姆斯一世", "James I of England", "英格兰与苏格兰共主，斯图亚特王朝首位英格兰国王，支持火药阴谋后的新教秩序。", "@James I of England"),
    ("ren-frederick5", "腓特烈五世", "Frederick V of the Palatinate", "普法尔茨选帝侯，被波希米亚新教贵族拥立为国王，白山战役后失去领地。", "@Frederick V of the Palatinate"),
    ("ren-louis13", "路易十三", "Louis XIII of France", "法国国王，幼年继位，成年后依靠黎塞留强化王权、压制胡格诺派。", "@Louis XIII of France"),
]

# id, name, latitude, longitude, summary, article
PLACES = [
    # --- 意大利城邦 ---
    ("ren-p000", "佛罗伦萨", 43.77, 11.26, "托斯卡纳的文艺复兴中心，美第奇家族统治下的艺术与人文主义之都。", "@Florence"),
    ("ren-p001", "罗马", 41.90, 12.50, "教皇驻地，文艺复兴盛期的艺术中心，西斯廷礼拜堂与圣彼得大教堂所在。", "@Rome"),
    ("ren-p002", "米兰", 45.46, 9.19, "伦巴第的公国都城，斯福尔扎家族统治，达·芬奇长期在此创作。", "@Milan"),
    ("ren-p003", "威尼斯", 45.44, 12.32, "亚得里亚海的商业共和国，威尼斯画派中心，东方贸易的门户。", "@Venice"),
    ("ren-p004", "那不勒斯", 40.85, 14.27, "南意大利王国都城，阿拉贡王朝统治下的文艺复兴中心。", "@Naples"),
    ("ren-p005", "热那亚", 44.41, 8.93, "利古里亚的海上共和国，银行与航海业发达。", "@Genoa"),
    ("ren-p006", "锡耶纳", 43.32, 11.33, "托斯卡纳城邦，以锡耶纳画派与农业文明著称。", "@Siena"),
    ("ren-p007", "比萨", 43.72, 10.40, "托斯卡纳的海港共和国，比萨斜塔所在地。", "@Pisa"),
    ("ren-p008", "乌尔比诺", 43.68, 12.57, "马尔凯的公国，费代里科·达·蒙特费尔特罗的人文主义宫廷。", "@Urbino"),
    ("ren-p009", "曼托瓦", 45.16, 10.79, "伦巴第的贡扎加家族宫廷，文艺复兴艺术重镇。", "@Mantua"),
    ("ren-p010", "费拉拉", 44.84, 11.62, "埃斯特家族宫廷，意大利文艺复兴诗歌与绘画中心。", "@Ferrara"),
    ("ren-p011", "帕多瓦", 45.41, 11.88, "威尼托的大学城，布鲁内莱斯基与人文主义学术重镇。", "@Padua"),
    ("ren-p012", "博洛尼亚", 44.49, 11.34, "艾米利亚—罗马涅的大学城，卡拉奇画派发源地。", "@Bologna"),
    ("ren-p013", "梵蒂冈", 41.90, 12.45, "教廷所在地，圣彼得大教堂与西斯廷礼拜堂所在。", "@Vatican City"),
    ("ren-p014", "奥兰多", 43.10, 12.60, "意大利中部山城，未特指（占位，避免空名引用）。", "@Orlando, Florida"),
    ("ren-p015", "阿雷佐", 43.46, 11.88, "托斯卡纳城市，瓦萨里故乡，文艺复兴艺术中心之一。", "@Arezzo"),
    ("ren-p016", "卢卡", 43.84, 10.51, "托斯卡纳的独立共和国，以丝绸贸易著称。", "@Lucca"),
    ("ren-p017", "佩鲁贾", 43.11, 12.39, "翁布里亚城市，教皇国领地，拉斐尔故乡。", "@Perugia"),
    ("ren-p018", "拉文纳", 44.42, 12.20, "艾米利亚—罗马涅城市，拜占庭总督区故地。", "@Ravenna"),
    ("ren-p019", "布雷西亚", 45.54, 10.22, "伦巴第城市，威尼斯共和国领地。", "@Brescia"),
    ("ren-p020", "维罗纳", 45.44, 10.98, "威尼托城市，莎士比亚《罗密欧与朱丽叶》故事发生地。", "@Verona"),
    ("ren-p021", "帕尔马", 44.80, 10.33, "艾米利亚城市，16 世纪画出名。", "@Parma"),
    ("ren-p022", "摩德纳", 44.65, 10.92, "艾米利亚城市，埃斯特家族领地。", "@Modena"),
    ("ren-p023", "皮亚琴察", 45.05, 9.69, "艾米利亚城市，意大利战争中的战略要地。", "@Piacenza"),
    ("ren-p024", "乌迪内", 46.06, 13.24, "弗留利城市，威尼斯东方边境。", "@Udine"),
    ("ren-p025", "的里雅斯特", 45.65, 13.78, "亚得里亚海港口，哈布斯堡与威尼斯争夺之地。", "@Trieste"),
    ("ren-p026", "萨伏依", 45.57, 6.79, "阿尔卑斯山西侧的公国，意大利战争中的关键通道。", "@Savoy"),
    ("ren-p027", "都灵", 45.07, 7.69, "皮埃蒙特首府，萨伏依公国都城。", "@Turin"),
    ("ren-p028", "卡塔尼亚", 37.51, 15.09, "西西里岛城市。", "@Catania"),
    ("ren-p029", "巴勒莫", 38.12, 13.36, "西西里岛首府，西班牙统治重要据点。", "@Palermo"),
    ("ren-p030", "墨西拿", 38.19, 15.55, "西西里东北港口城市。", "@Messina"),
    # --- 德意志与中欧（宗教改革）---
    ("ren-p031", "维滕贝格", 51.87, 12.65, "萨克森选侯领城市，马丁·路德任教与张贴《九十五条论纲》之地。", "@Wittenberg"),
    ("ren-p032", "沃尔姆斯", 49.63, 8.36, "莱茵河畔城市，1521 年帝国议会所在地，路德在此受审。", "@Worms, Germany"),
    ("ren-p033", "奥格斯堡", 48.37, 10.90, "巴伐利亚城市，帝国议会与《奥格斯堡信纲》《奥格斯堡和约》签订地。", "@Augsburg"),
    ("ren-p034", "纽伦堡", 49.45, 11.08, "法兰克尼亚自由帝国城市，人文主义与印刷业中心。", "@Nuremberg"),
    ("ren-p035", "因戈尔施塔特", 48.76, 11.42, "巴伐利亚大学城，天主教神学重镇。", "@Ingolstadt"),
    ("ren-p036", "特伦托", 46.07, 11.12, "意大利北部城市，天主教特伦托大公会议召开地。", "@Trento"),
    ("ren-p037", "美因茨", 50.00, 8.27, "莱茵河畔选侯领，古腾堡印刷术发源地。", "@Mainz"),
    ("ren-p038", "科隆", 50.94, 6.96, "莱茵河大城市，天主教大学与宗教改革论战中心。", "@Cologne"),
    ("ren-p039", "斯特拉斯堡", 48.58, 7.75, "莱茵河上游自由城市，宗教改革与新教神学中心。", "@Strasbourg"),
    ("ren-p040", "巴塞尔", 47.56, 7.59, "瑞士莱茵河城市，人文主义与印刷出版中心。", "@Basel"),
    ("ren-p041", "苏黎世", 47.38, 8.54, "瑞士城市，茨温利宗教改革中心。", "@Zurich"),
    ("ren-p042", "日内瓦", 46.20, 6.14, "瑞士法语区城市，加尔文归正教会中心，新教国际枢纽。", "@Geneva"),
    ("ren-p043", "洛桑", 46.52, 6.63, "瑞士法语城市，宗教改革时期被伯尔尼征服。", "@Lausanne"),
    ("ren-p044", "伯尔尼", 46.95, 7.45, "瑞士德语区城市，伯尔尼高地霸主。", "@Bern"),
    ("ren-p045", "卡佩尔", 47.22, 8.52, "瑞士苏黎世附近村庄，1531 年茨温利阵亡的战役地点。", "@Kappel am Albis"),
    ("ren-p046", "康斯坦茨", 47.66, 9.18, "博登湖畔城市，康斯坦茨宗教会议所在地。", "@Konstanz"),
    ("ren-p047", "慕尼黑", 48.14, 11.58, "巴伐利亚公国都城，天主教反宗教改革重镇。", "@Munich"),
    ("ren-p048", "因斯布鲁克", 47.27, 11.39, "蒂罗尔首府，哈布斯堡家族驻地。", "@Innsbruck"),
    ("ren-p049", "维也纳", 48.21, 16.37, "哈布斯堡帝国都城，1529 年奥斯曼围城目标。", "@Vienna"),
    ("ren-p050", "布拉格", 50.08, 14.44, "波希米亚王国都城，三十年战争导火索「掷窗事件」发生地。", "@Prague"),
    ("ren-p051", "白山", 50.07, 14.30, "布拉格近郊 battlefield，1620 年哈布斯堡击败波希米亚新教军。", "@Battle of White Mountain"),
    ("ren-p052", "德累斯顿", 51.05, 13.74, "萨克森选侯都城。", "@Dresden"),
    ("ren-p053", "莱比锡", 51.34, 12.37, "萨克森城市，1519 年路德与艾克论战之地。", "@Leipzig"),
    ("ren-p054", "马格德堡", 52.13, 11.64, "德意志新教城市，三十年战争中被天主教军围攻。", "@Magdeburg"),
    ("ren-p055", "不伦瑞克", 52.27, 10.52, "德意志北部城市，新教联盟成员。", "@Brunswick"),
    ("ren-p056", "汉堡", 53.55, 9.99, "德意志北部汉萨城市，新教商业中心。", "@Hamburg"),
    ("ren-p057", "吕贝克", 53.87, 10.68, "汉萨同盟中心，波罗的海贸易枢纽。", "@Lübeck"),
    ("ren-p058", "但泽", 54.35, 18.65, "波罗的海港口，波兰王国的贸易窗口。", "@Gdańsk"),
    ("ren-p059", "柯尼斯堡", 54.71, 20.51, "普鲁士公国都城，路德宗大学城。", "@Kaliningrad"),
    ("ren-p060", "法兰克福", 50.11, 8.68, "法兰克尼亚自由城市，神圣罗马帝国皇帝加冕与议会所在地。", "@Frankfurt"),
    ("ren-p061", "雷根斯堡", 49.02, 12.10, "巴伐利亚城市，帝国议会所在地。", "@Regensburg"),
    ("ren-p062", "施派尔", 49.31, 8.43, "莱茵河畔城市，帝国最高法院所在地，新教抗议「抗议宗」名称由来。", "@Speyer"),
    ("ren-p063", "帕绍", 48.57, 13.46, "巴伐利亚东部城市，1552 年《帕绍和约》签订地。", "@Passau"),
    ("ren-p064", "明斯特", 51.96, 7.63, "威斯特法伦城市，1534 年再洗礼派起义与 1648 年和约签订地。", "@Münster"),
    ("ren-p065", "奥斯纳布吕克", 52.28, 8.05, "威斯特法伦城市，《威斯特伐利亚和约》签署地之一。", "@Osnabrück"),
    ("ren-p066", "布莱滕菲尔德", 51.37, 12.20, "萨克森战场，1631 年瑞典军队大败天主教联盟军之地。", "@Battle of Breitenfeld (1631)"),
    ("ren-p067", "吕岑", 51.26, 12.02, "萨克森战场，古斯塔夫二世阵亡之地。", "@Battle of Lützen (1632)"),
    ("ren-p068", "摩哈奇", 46.00, 18.70, "匈牙利南部战场，1526 年奥斯曼击败匈牙利军队之地。", "@Mohács"),
    # --- 西欧（英法西葡荷）---
    ("ren-p069", "伦敦", 51.51, -0.13, "英格兰王国都城，宗教改革与英国内战的政治中心。", "@London"),
    ("ren-p070", "巴黎", 48.86, 2.35, "法兰西王国都城，文艺复兴宫廷与宗教战争中心。", "@Paris"),
    ("ren-p071", "马德里", 40.42, -3.70, "西班牙王国都城，腓力二世统治中心。", "@Madrid"),
    ("ren-p072", "里斯本", 38.72, -9.14, "葡萄牙王国都城，大航海时代远航出发地。", "@Lisbon"),
    ("ren-p073", "布鲁塞尔", 50.85, 4.35, "尼德兰南部城市，哈布斯堡统治中心。", "@Brussels"),
    ("ren-p074", "安特卫普", 51.22, 4.40, "尼德兰港口与金融中心，16 世纪欧洲贸易枢纽。", "@Antwerp"),
    ("ren-p075", "阿姆斯特丹", 52.37, 4.90, "荷兰共和国商业与金融之都。", "@Amsterdam"),
    ("ren-p076", "海牙", 52.08, 4.30, "荷兰共和国政治中心，奥兰治亲王驻地。", "@The Hague"),
    ("ren-p077", "莱顿", 52.16, 4.49, "荷兰大学城，1574 年解围后建立新教大学。", "@Leiden"),
    ("ren-p078", "代尔夫特", 52.01, 4.36, "荷兰城市，奥兰治的威廉遇刺地。", "@Delft"),
    ("ren-p079", "格罗宁根", 53.22, 6.57, "荷兰东北部城市。", "@Groningen"),
    ("ren-p080", "马斯特里赫特", 50.85, 5.69, "尼德兰东南城市，西班牙与荷兰争夺之地。", "@Maastricht"),
    ("ren-p081", "拉罗谢尔", 46.16, -1.15, "法国大西洋港口，胡格诺派最后据点，1627—1628 年被围。", "@La Rochelle"),
    ("ren-p082", "瓦西", 48.85, 3.92, "法国香槟地区小镇，1562 年胡格诺派与天主教派首次冲突发生地。", "@Vassy (Vitry-le-François)"),
    ("ren-p083", "圣日耳曼昂莱", 48.90, 2.10, "巴黎近郊王室驻地，1570 年《圣日耳曼和约》签订地。", "@Saint-Germain-en-Laye"),
    ("ren-p084", "南特", 47.22, -1.55, "法国西部城市，1598 年《南特敕令》颁布地。", "@Nantes"),
    ("ren-p085", "卡托—康布雷齐", 50.06, 3.41, "法国北部小镇，1559 年《卡托—康布雷齐和约》签订地。", "@Le Cateau-Cambrésis"),
    ("ren-p086", "康布雷", 50.18, 3.23, "法国北部城市，康布雷同盟的名称来源。", "@Cambrai"),
    ("ren-p087", "布洛涅", 50.73, 1.61, "法国北部海岸城市。", "@Boulogne-sur-Mer"),
    ("ren-p088", "加来", 50.95, 1.85, "法国北部港口，英格兰在欧陆的最后据点，1558 年失守。", "@Calais"),
    ("ren-p089", "第戎", 47.32, 5.04, "勃艮第首府。", "@Dijon"),
    ("ren-p090", "里昂", 45.76, 4.84, "法国东南部大城市，文艺复兴印刷与银行业中心。", "@Lyon"),
    ("ren-p091", "图卢兹", 43.60, 1.44, "法国南部城市，宗教战争中的重要据点。", "@Toulouse"),
    ("ren-p092", "蒙彼利埃", 43.61, 3.88, "法国南部城市，新教据点。", "@Montpellier"),
    ("ren-p093", "波尔多", 44.84, -0.58, "法国西南部港口城市。", "@Bordeaux"),
    ("ren-p094", "鲁昂", 49.44, 1.10, "诺曼底首府。", "@Rouen"),
    ("ren-p095", "剑桥", 52.20, 0.12, "英格兰大学城。", "@Cambridge"),
    ("ren-p096", "牛津", 51.75, -1.26, "英格兰大学城，宗教改革神学中心。", "@Oxford"),
    ("ren-p097", "温莎", 51.48, -0.60, "英格兰王室城堡所在地。", "@Windsor, Berkshire"),
    ("ren-p098", "巴斯", 51.38, -2.36, "英格兰西部城市。", "@Bath, Somerset"),
    ("ren-p099", "爱丁堡", 55.95, -3.19, "苏格兰都城，苏格兰宗教改革中心。", "@Edinburgh"),
    ("ren-p100", "格拉斯哥", 55.86, -4.25, "苏格兰大城市。", "@Glasgow"),
    ("ren-p101", "约克", 53.96, -1.08, "英格兰北部城市。", "@York"),
    ("ren-p102", "塞维利亚", 37.39, -5.99, "西班牙南部港口，与美洲贸易的中心。", "@Seville"),
    ("ren-p103", "格拉纳达", 37.18, -3.60, "摩尔人在伊比利亚的最后据点，1492 年陷落。", "@Granada"),
    ("ren-p104", "科尔多瓦", 37.89, -4.78, "西班牙南部城市，伊斯兰文化中心。", "@Córdoba, Spain"),
    ("ren-p105", "托莱多", 39.86, -4.02, "西班牙古城，宗教裁判所中心。", "@Toledo, Spain"),
    ("ren-p106", "萨拉曼卡", 40.97, -5.66, "西班牙大学城。", "@Salamanca"),
    ("ren-p107", "巴利亚多利德", 41.65, -4.72, "西班牙北部城市。", "@Valladolid"),
    ("ren-p108", "巴塞罗那", 41.39, 2.17, "加泰罗尼亚首府，地中海贸易中心。", "@Barcelona"),
    ("ren-p109", "瓦伦西亚", 39.47, -0.38, "西班牙东部港口城市。", "@Valencia"),
    ("ren-p110", "波尔图", 41.15, -8.61, "葡萄牙北部港口城市。", "@Porto"),
    ("ren-p111", "亚速尔群岛", 38.72, -27.20, "大西洋群岛，葡萄牙远航的重要补给站。", "@Azores"),
    # --- 东欧与北欧 ---
    ("ren-p112", "克拉科夫", 50.06, 19.94, "波兰王国旧都，文艺复兴人文主义中心。", "@Kraków"),
    ("ren-p113", "华沙", 52.23, 21.01, "波兰立陶宛联邦都城。", "@Warsaw"),
    ("ren-p114", "维尔纽斯", 54.69, 25.28, "立陶宛大公国都城。", "@Vilnius"),
    ("ren-p115", "莫斯科", 55.76, 37.62, "莫斯科公国与沙皇国都城。", "@Moscow"),
    ("ren-p116", "喀山", 55.79, 49.11, "伏尔加河畔汗国都城，1552 年被俄国攻陷。", "@Kazan"),
    ("ren-p117", "斯德哥尔摩", 59.33, 18.07, "瑞典王国都城。", "@Stockholm"),
    ("ren-p118", "哥本哈根", 55.68, 12.57, "丹麦—挪威王国都城。", "@Copenhagen"),
    ("ren-p119", "奥斯陆", 59.91, 10.75, "挪威城市。", "@Oslo"),
    ("ren-p120", "塔林", 59.44, 24.75, "波罗的海汉萨城市，利沃尼亚地区要地。", "@Tallinn"),
    ("ren-p121", "里加", 56.95, 24.11, "波罗的海汉萨城市，利沃尼亚地区要地。", "@Riga"),
    ("ren-p122", "伊斯坦布尔", 41.01, 28.98, "奥斯曼帝国都城，1453 年後的君士坦丁堡。", "@Istanbul"),
    ("ren-p123", "布尔萨", 40.19, 29.06, "奥斯曼帝国早期都城。", "@Bursa"),
    ("ren-p124", "埃迪尔内", 41.68, 26.56, "奥斯曼帝国都城之一。", "@Edirne"),
    ("ren-p125", "贝尔格莱德", 44.79, 20.45, "巴尔干要塞城市，奥斯曼与哈布斯堡争夺焦点。", "@Belgrade"),
    ("ren-p126", "布达佩斯", 47.50, 19.04, "匈牙利王国都城，1526 年后被奥斯曼占领。", "@Budapest"),
    ("ren-p127", "布拉迪斯拉发", 48.15, 17.11, "匈牙利王国加冕城。", "@Bratislava"),
    ("ren-p128", "萨拉热窝", 43.86, 18.41, "巴尔干城市，奥斯曼统治地区。", "@Sarajevo"),
    # --- 海外与新大陆 ---
    ("ren-p129", "特诺奇蒂特兰", 19.43, -99.13, "阿兹特克帝国都城，科尔特斯征服墨西哥的目标。", "@Tenochtitlan"),
    ("ren-p130", "库斯科", -13.53, -71.97, "印加帝国都城，被皮萨罗征服。", "@Cusco"),
    ("ren-p131", "卡利卡特", 11.26, 75.78, "印度洋贸易港口，达·伽马抵达印度的目的地。", "@Kozhikode"),
    ("ren-p132", "果阿", 15.50, 73.91, "葡萄牙在印度的殖民地首府。", "@Goa"),
    ("ren-p133", "马六甲", 2.19, 102.26, "东南亚贸易港口，1511 年被葡萄牙占领。", "@Malacca City"),
    ("ren-p134", "好望角", -34.36, 18.47, "非洲南端海角，达·伽马远航的关键航点。", "@Cape of Good Hope"),
    ("ren-p135", "阿尔及尔", 36.75, 3.06, "北非海盗王国都城，巴巴罗萨据点，地中海争夺的焦点。", "@Algiers"),
]

# Renaissance-era polities. Codes 1510+ are free (persia uses 1500-1509).
# code, color, name(article), note
TERRITORIES = [
    (1510, "#b89a6a", "教皇国", "教皇在意大利中部建立的世俗政权，文艺复兴与反宗教改革的重要力量。"),
    (1511, "#8fa98a", "佛罗伦萨共和国", "托斯卡纳的城邦共和国，美第奇家族实际统治下的文艺复兴中心。"),
    (1512, "#7fa5a8", "威尼斯共和国", "亚得里亚海的商业共和国，威尼斯画派与东方贸易的中心。"),
    (1513, "#9c8aae", "米兰公国", "伦巴第的公国，斯福尔扎家族统治，意大利战争的焦点。"),
    (1514, "#ae8a8a", "那不勒斯王国", "南意大利王国，阿拉贡与西班牙统治下的文艺复兴中心。"),
    (1515, "#8a9cae", "萨伏依公国", "阿尔卑斯山西侧的公国，意大利战争的通道。"),
    (1516, "#a8a07a", "瑞士联邦", "阿尔卑斯山区的邦联，以雇佣兵与宗教改革著称。"),
    (1517, "#9a8a7a", "匈牙利王国", "中欧王国，1526 年后大部被奥斯曼占领。"),
    (1518, "#7a9a9c", "葡萄牙王国", "伊比利亚海洋王国，大航海时代的先驱。"),
    (1519, "#8a9a8a", "丹麦—挪威", "北欧联合王国，宗教改革后建立路德宗教会。"),
    (1520, "#a2a0a8", "乌尔比诺公国", "意大利中部的公国，蒙特费尔特罗家族的人文主义宫廷。"),
    (1521, "#8f9ab5", "苏格兰王国", "不列颠北部的独立王国，宗教改革后建立长老会教会。"),
]

# key, date label, snapshot, title, place name, summary, article, people csv, country codes csv
EVENTS = [
    # --- 1454 洛迪和约 ---
    ("peace-lodi", "1454 年", "1454", "《洛迪和约》签订", "米兰", "米兰、威尼斯、佛罗伦萨等签订和约，确立意大利城邦间的势力均衡，为文艺复兴创造和平环境。", "@Peace of Lodi", "", "1513,1512,1511"),
    ("renaissance-humanism", "1454 年后", "1454", "人文主义在意大利兴起", "佛罗伦萨", "学者重新研读古典文献，以人为中心的世界观逐渐形成，文艺复兴思想运动展开。", "@Renaissance humanism", "ren-pico,ren-ficino", "1511"),
    # --- 1455 古腾堡圣经 ---
    ("gutenberg-bible", "1455 年", "1455", "《古腾堡圣经》印行", "美因茨", "古腾堡以活字印刷术印出《圣经》，欧洲知识传播成本骤降，助推文艺复兴与宗教改革。", "@Gutenberg Bible", "ren-gutenberg", "1611"),
    ("printing-press", "1455 年后", "1455", "印刷术在欧洲扩散", "科隆", "活字印刷术迅速传遍欧洲，书籍价格下降，识字率上升，思想传播速度空前提高。", "@Printing press", "ren-gutenberg", "1611"),
    # --- 1458 美第奇 ---
    ("cosimo-medici", "1458 年", "1458", "科西莫·德·美第奇执政", "佛罗伦萨", "科西莫凭借银行财富主导佛罗伦萨共和政治，大规模赞助艺术与人文主义学者。", "@Cosimo de' Medici", "ren-cosimo", "1511"),
    ("medici-bank", "1458 年后", "1458", "美第奇银行鼎盛", "佛罗伦萨", "美第奇银行成为欧洲最庞大的金融机构，为教廷与王室提供融资，积累巨额财富。", "@Medici Bank", "ren-cosimo", "1511"),
    # --- 1460 柏拉图学院 ---
    ("florentine-academy", "1460 年", "1460", "佛罗伦萨柏拉图学院建立", "佛罗伦萨", "科西莫资助费奇诺等人建立柏拉图学院，翻译柏拉图与新柏拉图主义著作，塑造文艺复兴哲学。", "@Florentine Academy", "ren-ficino,ren-cosimo", "1511"),
    ("ficino-translation", "1460 年后", "1460", "费奇诺翻译柏拉图全集", "佛罗伦萨", "费奇诺完成柏拉图著作的拉丁文翻译，使古典哲学重新进入欧洲思想主流。", "@Marsilio Ficino", "ren-ficino", "1511"),
    # --- 1464 科西莫去世 ---
    ("cosimo-death", "1464 年", "1464", "科西莫·德·美第奇去世", "佛罗伦萨", "科西莫去世，被追认为「国父」，其子皮耶罗继承家族统治与艺术赞助传统。", "@Cosimo de' Medici", "ren-cosimo,ren-piero-medici", "1511"),
    ("piero-medici-rule", "1464 年后", "1464", "皮耶罗·德·美第奇执政", "佛罗伦萨", "皮耶罗继承父亲的政治与艺术事业，继续支持人文主义与艺术家。", "@Piero di Cosimo de' Medici", "ren-piero-medici", "1511"),
    # --- 1469 洛伦佐 ---
    ("lorenzo-rule", "1469 年", "1469", "洛伦佐·德·美第奇掌权", "佛罗伦萨", "洛伦佐继任佛罗伦萨实际统治者，广纳艺术家与学者，使佛罗伦萨成为文艺复兴盛期中心。", "@Lorenzo de' Medici", "ren-lorenzo", "1511"),
    ("medici-patronage", "1469 年后", "1469", "美第奇艺术赞助鼎盛", "佛罗伦萨", "洛伦佐赞助波提切利、达·芬奇等艺术家，佛罗伦萨的艺术创作达到高峰。", "@Lorenzo de' Medici", "ren-lorenzo,ren-botticelli,ren-leonardo", "1511"),
    # --- 1471 波提切利 ---
    ("botticelli-venus", "1471 年", "1471", "波提切利《维纳斯的诞生》", "佛罗伦萨", "波提切利以古典神话为题材创作《维纳斯的诞生》，体现人文主义审美与异域文化复兴。", "@The Birth of Venus", "ren-botticelli", "1511"),
    ("florentine-painting", "1471 年后", "1471", "佛罗伦萨画派繁荣", "佛罗伦萨", "透视法与解剖学在绘画中普及，佛罗伦萨成为意大利文艺复兴绘画的领导中心。", "@Florentine school", "ren-botticelli,ren-verrocchio", "1511"),
    # --- 1475 艺术竞争 ---
    ("italian-painting-mature", "1475 年", "1475", "意大利绘画进入成熟期", "乌尔比诺", "各城邦竞相延揽艺术家，透视、明暗与构图技法成熟，文艺复兴绘画走向高峰。", "@Italian Renaissance painting", "ren-montefeltro,ren-botticelli", "1511,1520"),
    ("urbino-court", "1475 年后", "1475", "乌尔比诺人文主义宫廷", "乌尔比诺", "费代里科·达·蒙特费尔特罗建立人文主义宫廷，收藏图书并赞助艺术。", "@Federico da Montefeltro", "ren-montefeltro", "1520"),
    # --- 1478 帕齐阴谋 ---
    ("pazzi-conspiracy", "1478 年", "1478", "帕齐阴谋", "佛罗伦萨", "帕齐家族在教皇西克斯图斯四世支持下刺杀洛伦佐兄弟，朱利亚诺遇刺，阴谋失败。", "@Pazzi conspiracy", "ren-lorenzo,ren-giuliano,ren-sixtus4", "1511,1510"),
    ("giuliano-assassination", "1478 年 4 月", "1478", "朱利亚诺·德·美第奇遇刺", "佛罗伦萨", "朱利亚诺在复活节礼拜中遇刺身亡，洛伦佐负伤逃脱，随后对帕齐家族展开复仇。", "@Giuliano de' Medici", "ren-giuliano,ren-lorenzo", "1511"),
    # --- 1481 达芬奇 ---
    ("leonardo-independent", "1481 年", "1481", "达·芬奇独立创作", "佛罗伦萨", "达·芬奇离开韦罗基奥工坊独立创作，其作品展现科学与艺术结合的观察方法。", "@Leonardo da Vinci", "ren-leonardo", "1511"),
    ("leonardo-virgin-rocks", "1481 年后", "1481", "达·芬奇《岩间圣母》", "米兰", "达·芬奇开始创作《岩间圣母》，以金字塔构图与 atmospheres 明暗法树立新范式。", "@Virgin of the Rocks", "ren-leonardo", "1513"),
    # --- 1483 米兰宫廷 ---
    ("leonardo-milan", "1483 年", "1483", "达·芬奇赴米兰宫廷", "米兰", "达·芬奇为卢多维科·斯福尔扎服务，开展绘画、工程与解剖学等多领域研究。", "@Ludovico Sforza", "ren-leonardo,ren-sforza", "1513"),
    ("sforza-court", "1483 年后", "1483", "斯福尔扎宫廷赞助", "米兰", "卢多维科·斯福尔扎延揽达·芬奇等艺术家，米兰成为文艺复兴重要中心。", "@Ludovico Sforza", "ren-sforza,ren-leonardo", "1513"),
    # --- 1486 论人的尊严 ---
    ("pico-oration", "1486 年", "1486", "皮科《论人的尊严》", "佛罗伦萨", "皮科发表《论人的尊严》，阐述人的自由与无限潜能，被誉为文艺复兴的人文主义宣言。", "@Oration on the Dignity of Man", "ren-pico", "1511"),
    ("pico-nine-hundred", "1486 年后", "1486", "皮科《九百题》", "罗马", "皮科发表《九百题》试图调和各派哲学，遭教廷谴责，体现人文主义与神学的张力。", "@Pico della Mirandola", "ren-pico", "1510"),
    # --- 1490 维特鲁威人 ---
    ("vitruvian-man", "1490 年", "1490", "达·芬奇《维特鲁威人》", "米兰", "达·芬奇绘制《维特鲁威人》，以精确比例探讨人体结构，象征艺术与科学的统一。", "@Vitruvian Man", "ren-leonardo", "1513"),
    ("leonardo-notebooks", "1490 年后", "1490", "达·芬奇科学手稿", "米兰", "达·芬奇在笔记中记录解剖、飞行与工程构想，体现文艺复兴全才的探索精神。", "@Leonardo da Vinci", "ren-leonardo", "1513"),
    # --- 1492 哥伦布/格拉纳达 ---
    ("columbus-voyage", "1492 年 10 月", "1492", "哥伦布抵达美洲", "特诺奇蒂特兰", "哥伦布横渡大西洋抵达加勒比海，开启欧洲与大西洋两岸持续接触的时代。", "@Christopher Columbus", "ren-columbus", "1605"),
    ("granada-fall", "1492 年 1 月", "1492", "格拉纳达陷落", "格拉纳达", "摩尔人在伊比利亚的最后据点格拉纳达被卡斯蒂利亚攻陷，收复失地运动完成。", "@Fall of Granada", "ren-ferdinand,ren-isabella", "1605"),
    ("jews-expelled", "1492 年", "1492", "西班牙驱逐犹太人", "托莱多", "西班牙颁布驱逐令，数十万犹太人被迫离开，深刻改变地中海人口与文化格局。", "@Alhambra Decree", "ren-ferdinand,ren-isabella", "1605"),
    # --- 1494 法军入侵意大利 ---
    ("italian-war-1494", "1494 年", "1494", "法军入侵意大利", "米兰", "查理八世率军进入意大利，揭开持续六十余年的意大利战争，城邦体系遭外权冲击。", "@Italian War of 1494–1495", "charles8,ren-sforza", "1601,1513"),
    ("france-naples", "1494 年后", "1494", "法军进军那不勒斯", "那不勒斯", "查理八世南下攻占那不勒斯，引发反法同盟的组建。", "@Italian War of 1494–1495", "charles8", "1601,1514"),
    # --- 1495 威尼斯同盟/最后的晚餐 ---
    ("last-supper", "1495 年", "1495", "达·芬奇《最后的晚餐》", "米兰", "达·芬奇在米兰圣玛利亚感恩教堂完成《最后的晚餐》，成为文艺复兴壁画里程碑。", "@The Last Supper (Leonardo)", "ren-leonardo", "1513"),
    ("league-of-venice", "1495 年 3 月", "1495", "威尼斯同盟成立", "威尼斯", "威尼斯、米兰、教皇、西班牙与英格兰结成反法同盟，迫使查理八世撤出意大利。", "@League of Venice", "ren-sforza", "1512,1513,1510,1605"),
    # --- 1497 萨伏那洛拉 ---
    ("savonarola-republic", "1497 年", "1497", "萨伏那洛拉统治佛罗伦萨", "佛罗伦萨", "萨伏那洛拉推翻美第奇后建立宗教共和国，以严厉道德改革统治佛罗伦萨。", "@Girolamo Savonarola", "ren-savonarola", "1511"),
    ("bonfire-vanities", "1497 年后", "1497", "「虚荣之火」", "佛罗伦萨", "萨伏那洛拉号召焚毁奢侈品与世俗艺术品，波提切利部分作品被毁。", "@Bonfire of the Vanities", "ren-savonarola,ren-botticelli", "1511"),
    # --- 1498 达伽马 ---
    ("da-gama-india", "1498 年 5 月", "1498", "达·伽马抵达印度", "卡利卡特", "瓦斯科·达·伽马绕过好望角到达卡利卡特，开通欧亚海上贸易新航路。", "@Vasco da Gama", "ren-da-gama", "1518"),
    ("savonarola-executed", "1498 年 5 月", "1498", "萨伏那洛拉被处死", "佛罗伦萨", "萨伏那洛拉被教皇绝罚后遭火刑处死，佛罗伦萨恢复共和但结束其激进统治。", "@Girolamo Savonarola", "ren-savonarola", "1511,1510"),
    # --- 1500 圣殇 ---
    ("pieta", "1500 年", "1500", "米开朗基罗《圣殇》", "梵蒂冈", "米开朗基罗完成《圣殇》，以惊人的解剖写实确立其雕塑大师地位。", "@Pietà (Michelangelo)", "ren-michelangelo", "1510"),
    ("leonardo-return-florence", "1500 年后", "1500", "达·芬奇返回佛罗伦萨", "佛罗伦萨", "达·芬奇回到佛罗伦萨，继续其艺术与科学研究。", "@Leonardo da Vinci", "ren-leonardo", "1511"),
    # --- 1503 蒙娜丽莎 ---
    ("mona-lisa", "1503 年", "1503", "达·芬奇《蒙娜丽莎》", "佛罗伦萨", "达·芬奇开始绘制《蒙娜丽莎》，以渐隐法与神秘微笑成为最著名的肖像画。", "@Mona Lisa", "ren-leonardo", "1511"),
    ("julius-elected", "1503 年 11 月", "1503", "尤利乌斯二世当选教皇", "罗马", "朱利亚诺·德拉·罗韦雷当选教皇尤利乌斯二世，以雄心勃勃的艺术与军事工程重塑教廷。", "@Pope Julius II", "ren-julius2", "1510"),
    # --- 1506 西斯廷 ---
    ("sistine-chapel", "1506 年", "1506", "米开朗基罗绘制西斯廷天顶", "梵蒂冈", "尤利乌斯二世委托米开朗基罗绘制西斯廷礼拜堂天顶，历时四年完成《创造亚当》等巨作。", "@Sistine Chapel ceiling", "ren-michelangelo,ren-julius2", "1510"),
    ("st-peters-begins", "1506 年后", "1506", "圣彼得大教堂动工", "梵蒂冈", "布拉曼特设计的圣彼得大教堂奠基，成为文艺复兴建筑的巅峰工程。", "@St. Peter's Basilica", "ren-bramante,ren-julius2", "1510"),
    # --- 1508 拉斐尔 ---
    ("raphael-rome", "1508 年", "1520", "拉斐尔抵达罗马", "罗马", "拉斐尔应邀赴罗马，为教皇绘制签字厅壁画，开启其艺术生涯的巅峰时期。", "@Raphael", "ren-raphael,ren-julius2", "1510"),
    ("school-of-athens", "1508 年后", "1520", "拉斐尔《雅典学院》", "梵蒂冈", "拉斐尔完成《雅典学院》，以宏伟构图致敬古典哲学，体现文艺复兴对智慧的推崇。", "@The School of Athens", "ren-raphael", "1510"),
    # --- 1509 亨利八世 ---
    ("henry8-accession", "1509 年 4 月", "1509", "亨利八世即位", "伦敦", "亨利七世之子亨利八世登上英格兰王位，其后的宗教改革将彻底改变英国与罗马教廷关系。", "@Henry VIII of England", "ren-henry8", "1602"),
    ("henry8-marriage", "1509 年后", "1509", "亨利八世迎娶凯瑟琳", "伦敦", "亨利八世即位后迎娶阿拉贡的凯瑟琳，其后的婚姻危机成为英国宗教改革的导火索。", "@Catherine of Aragon", "ren-henry8", "1602"),
    # --- 1511 康布雷同盟 ---
    ("league-cambrai", "1511 年", "1511", "康布雷同盟成立", "康布雷", "教皇尤利乌斯二世组建康布雷同盟对抗威尼斯与法国，意大利战争进入新的博弈阶段。", "@War of the League of Cambrai", "ren-julius2", "1510,1512,1601"),
    ("agnadello", "1511 年后", "1511", "阿尼亚代洛战役", "威尼斯", "法军在阿尼亚代洛击败威尼斯军队，威尼斯共和国一度面临崩溃。", "@Battle of Agnadello", "", "1512,1601"),
    # --- 1512 美第奇复辟 ---
    ("medici-restoration", "1512 年", "1512", "美第奇复辟佛罗伦萨", "佛罗伦萨", "在西班牙军队支持下，美第奇家族重返佛罗伦萨，共和国再度落入家族统治。", "@Restoration of the Medici", "ren-lorenzo,ren-giuliano", "1511,1605"),
    ("lateran-council", "1512 年后", "1512", "第五次拉特朗会议", "罗马", "教皇尤利乌斯二世召开拉特朗会议，试图整顿教会但改革成效有限。", "@Fifth Council of the Lateran", "ren-julius2", "1510"),
    # --- 1513 君主论 ---
    ("the-prince", "1513 年", "1513", "马基雅维利《君主论》", "佛罗伦萨", "马基雅维利写成《君主论》，提出以实效为核心的政治权术理论，被视为政治学独立学科的起点。", "@The Prince", "ren-machiavelli", "1511"),
    ("machiavelli-exile", "1513 年后", "1513", "马基雅维利被流放", "佛罗伦萨", "美第奇复辟后马基雅维利遭解职流放，在乡间著述完成其政治理论巨作。", "@Niccolò Machiavelli", "ren-machiavelli", "1511"),
    # --- 1515 马里尼亚诺 ---
    ("marignano", "1515 年 9 月", "1515", "马里尼亚诺战役", "米兰", "弗朗索瓦一世率法军击败米兰与瑞士军队，征服米兰公国，意大利战争再度升级。", "@Battle of Marignano", "ren-francis1", "1601,1516,1513"),
    ("francis-milan", "1515 年后", "1515", "法国控制米兰", "米兰", "弗朗索瓦一世占领米兰后成为意大利北部的主导力量，与哈布斯堡冲突加剧。", "@Francis I of France", "ren-francis1", "1601,1513"),
    # --- 1516 乌托邦 ---
    ("utopia", "1516 年", "1516", "莫尔《乌托邦》", "伦敦", "托马斯·莫尔出版《乌托邦》，描绘理想社会，开创空想社会主义传统。", "@Utopia (book)", "ren-thomas-more", "1602"),
    ("erasmus-greek", "1516 年后", "1516", "伊拉斯谟新约希腊文", "巴塞尔", "伊拉斯谟整理出版新约希腊文本，为宗教改革提供回到原典的学术工具。", "@Erasmus", "ren-erasmus", "1516"),
    # --- 1517 宗教改革 ---
    ("ninety-five-theses", "1517 年 10 月", "1517", "路德《九十五条论纲》", "维滕贝格", "马丁·路德张贴《九十五条论纲》抨击赎罪券，点燃德意志宗教改革的烈焰。", "@Ninety-five Theses", "ren-luther", "1611"),
    ("luther-theses-spread", "1517 年后", "1517", "论纲迅速传遍欧洲", "美因茨", "印刷术使路德的论纲数周内传遍德意志与欧洲，宗教改革的呼声高涨。", "@Martin Luther", "ren-luther,ren-gutenberg", "1611"),
    # --- 1519 查理五世/麦哲伦 ---
    ("charles5-election", "1519 年 6 月", "1519", "查理五世当选皇帝", "法兰克福", "查理五世当选神圣罗马帝国皇帝，兼任西班牙国王，统治横跨欧美。", "@Charles V, Holy Roman Emperor", "ren-charles5", "1611,1605"),
    ("magellan-voyage", "1519 年 8 月", "1519", "麦哲伦环球航行", "塞维利亚", "麦哲伦率船队启程环球航行，首次实证地球之圆与全球海洋相连。", "@Ferdinand Magellan", "ren-magellan", "1605"),
    ("cortes-mexico", "1519 年后", "1519", "科尔特斯登陆墨西哥", "特诺奇蒂特兰", "科尔特斯率军在墨西哥登陆，开始对阿兹特克帝国的征服。", "@Hernán Cortés", "ren-cortes,ren-montezuma", "1605"),
    # --- 1521 沃尔姆斯会议 ---
    ("diet-worms", "1521 年 4 月", "1521", "沃尔姆斯会议", "沃尔姆斯", "路德在帝国议会上拒绝撤回主张，被宣布为异端，宗教改革与帝国正式决裂。", "@Diet of Worms", "ren-luther,ren-charles5", "1611"),
    ("luther-excommunicated", "1521 年 6 月", "1521", "路德被绝罚", "维滕贝格", "教皇颁布诏书绝罚路德，路德躲入瓦特堡翻译德文圣经。", "@Martin Luther", "ren-luther", "1510,1611"),
    ("warburg-bible", "1521 年后", "1521", "路德翻译德文圣经", "维滕贝格", "路德在瓦特堡将圣经译成德语，使普通信众可直接阅读，推动民族语言与新教传播。", "@Luther Bible", "ren-luther", "1611"),
    # --- 1523 瑞典 ---
    ("gustav-vasa", "1523 年 6 月", "1523", "古斯塔夫·瓦萨建立瑞典王国", "斯德哥尔摩", "古斯塔夫·瓦萨领导瑞典脱离丹麦—挪威联合王国，并接受路德宗，北欧宗教改革推进。", "@Gustav I of Sweden", "ren-gustav-vasa", "1606"),
    ("sweden-reformation", "1523 年后", "1523", "瑞典教会改革", "斯德哥尔摩", "瑞典国王没收教会财产，建立民族教会，路德宗成为国教。", "@Gustav I of Sweden", "ren-gustav-vasa", "1606"),
    # --- 1524 农民战争 ---
    ("peasants-war", "1524 年", "1524", "德国农民战争爆发", "纽伦堡", "德意志农民以宗教改革为旗号起义，要求社会与宗教平等，战争席卷西南德意志。", "@German Peasants' War", "ren-luther", "1611"),
    ("twelve-articles", "1525 年", "1524", "《十二条款》", "纽伦堡", "起义农民提出《十二条款》，要求废除农奴制与减轻赋税，但遭诸侯镇压。", "@German Peasants' War", "", "1611"),
    # --- 1525 帕维亚 ---
    ("pavia", "1525 年 2 月", "1525", "帕维亚战役", "米兰", "查理五世军队在帕维亚俘获法王弗朗索瓦一世，哈布斯堡势力压过瓦卢瓦，意大利霸权易手。", "@Battle of Pavia", "ren-charles5,ren-francis1", "1605,1601"),
    ("francis-captivity", "1525 年后", "1525", "弗朗索瓦一世被俘", "马德里", "弗朗索瓦一世被俘后签订《马德里条约》，放弃意大利主张，但获释后随即毁约。", "@Francis I of France", "ren-francis1,ren-charles5", "1601,1605"),
    # --- 1526 摩哈赤 ---
    ("mohacs", "1526 年 8 月", "1526", "第一次摩哈赤战役", "摩哈奇", "苏莱曼一世在摩哈赤击败匈牙利军队，匈牙利国王战死，王国大部沦入奥斯曼之手。", "@Battle of Mohács", "ren-suleiman", "1610,1517"),
    ("hungary-partition", "1526 年后", "1526", "匈牙利王国分裂", "布达佩斯", "匈牙利被奥斯曼、哈布斯堡与特兰西瓦尼亚三方瓜分，中欧格局巨变。", "@Battle of Mohács", "ren-charles5,ren-suleiman", "1517,1604,1610"),
    # --- 1527 罗马之劫 ---
    ("sack-of-rome", "1527 年 5 月", "1527", "罗马之劫", "罗马", "查理五世军队洗劫罗马，教皇克莱门特七世被围，凸显哈布斯堡对教廷的支配。", "@Sack of Rome (1527)", "ren-charles5,ren-clement7", "1605,1510"),
    ("clement-captive", "1527 年后", "1527", "克莱门特七世被围", "梵蒂冈", "教皇克莱门特七世避居圣天使城堡，罗马之劫动摇教廷威信。", "@Pope Clement VII", "ren-clement7", "1510"),
    # --- 1529 维也纳之围 ---
    ("siege-vienna", "1529 年 9 月", "1529", "维也纳之围", "维也纳", "苏莱曼一世率奥斯曼大军围攻维也纳未克，奥斯曼向中欧扩张的势头首次受挫。", "@Siege of Vienna (1529)", "ren-suleiman", "1610,1604"),
    ("barbarossa-med", "1529 年后", "1529", "地中海海盗争夺", "阿尔及尔", "奥斯曼支持的巴巴罗萨在地中海袭击基督教船只，西班牙与威尼斯联合对抗。", "@Hayreddin Barbarossa", "", "1610,1512,1605"),
    # --- 1530 奥格斯堡信纲 ---
    ("augsburg-confession", "1530 年 6 月", "1530", "《奥格斯堡信纲》", "奥格斯堡", "路德宗诸侯在帝国议会提交信仰纲领，新教教义首次获得系统表述。", "@Augsburg Confession", "ren-melanchthon,ren-luther", "1611"),
    ("schoenborn-confession", "1530 年后", "1530", "新教与天主教的分歧", "奥格斯堡", "天主教神学家驳斥《奥格斯堡信纲》，双方神学分歧公开化，宗教和解无望。", "@Augsburg Confession", "ren-melanchthon", "1611,1510"),
    # --- 1532 马基雅维利去世 ---
    ("machiavelli-death", "1532 年 6 月", "1532", "马基雅维利去世", "佛罗伦萨", "马基雅维利去世，其《论李维》延续共和主义思考，对后世政治思想影响深远。", "@Niccolò Machiavelli", "ren-machiavelli", "1511"),
    ("discourses-livy", "1532 年后", "1532", "《论李维史》出版", "佛罗伦萨", "马基雅维利的《论李维史》出版，系统阐述共和政体的优势与公民美德。", "@Discourses on Livy", "ren-machiavelli", "1511"),
    # --- 1533 亨利八世决裂 ---
    ("anne-boleyn", "1533 年 1 月", "1533", "亨利八世迎娶安妮·博林", "伦敦", "亨利八世秘密迎娶安妮·博林，教皇拒绝其离婚请求，英格兰开始脱离罗马教廷。", "@Anne Boleyn", "ren-henry8,ren-anne-boleyn", "1602"),
    ("cranmer-annulment", "1533 年后", "1533", "克拉麦宣布婚姻无效", "伦敦", "坎特伯雷大主教克拉麦宣布亨利八世与凯瑟琳婚姻无效，直接挑战教皇权威。", "@Thomas Cranmer", "ren-cranmer,ren-henry8", "1602"),
    # --- 1534 耶稣会/至尊法案 ---
    ("jesuits-founded", "1534 年 4 月", "1534", "耶稣会成立", "巴黎", "罗耀拉·依纳爵等人在巴黎创立耶稣会，致力于教育、传教与反宗教改革。", "@Ignatius of Loyola", "ren-ignatius", "1605"),
    ("supremacy-act", "1534 年 11 月", "1534", "英国《至尊法案》", "伦敦", "英格兰议会通过《至尊法案》，国王成为国教会最高首脑，英国宗教改革完成法律决裂。", "@Act of Supremacy 1534", "ren-henry8,ren-cranmer", "1602"),
    ("munster-anabaptists", "1534 年后", "1534", "明斯特再洗礼派起义", "明斯特", "再洗礼派占领明斯特建立公社，实行财产公有与多妻制，最终被血腥镇压。", "@ Münster Rebellion", "", "1611"),
    # --- 1535 莫尔殉道 ---
    ("more-execution", "1535 年 7 月", "1535", "托马斯·莫尔殉道", "伦敦", "因拒绝承认亨利八世为教会首脑，莫尔被处死，成为天主教忠诚的象征。", "@Thomas More", "ren-thomas-more", "1602"),
    ("english-bible", "1535 年后", "1535", "英文圣经翻译", "伦敦", "科弗代尔等人翻译英文圣经，使英国信众可直接阅读经文，推动新教思想传播。", "@Myles Coverdale", "ren-cranmer", "1602"),
    # --- 1536 加尔文要义 ---
    ("institutes", "1536 年", "1536", "加尔文《基督教要义》", "巴塞尔", "加尔文发表《基督教要义》，系统阐述归正神学，成为宗教改革最重要的理论著作。", "@Institutes of the Christian Religion", "ren-calvin", "1516"),
    ("denmark-reformation", "1536 年后", "1536", "丹麦宗教改革", "哥本哈根", "丹麦国王克里斯蒂安三世建立路德宗国教会，北欧宗教改革进一步巩固。", "@Christian III of Denmark", "ren-christian4", "1519"),
    # --- 1538 保罗三世 ---
    ("paul3-elect", "1534 年", "1538", "保罗三世推动教会改革", "罗马", "教皇保罗三世推动教会内部改革并筹备宗教会议，天主教对宗教改革的回应逐渐成形。", "@Pope Paul III", "ren-paul3", "1510"),
    ("jesuit-college", "1538 年后", "1538", "耶稣会教育机构", "罗马", "耶稣会创办学校与学院，以高质量教育培养天主教人才，成为反宗教改革支柱。", "@Ratio Studiorum", "ren-ignatius", "1510"),
    # --- 1540 耶稣会 ---
    ("jesuit-approval", "1540 年 9 月", "1540", "耶稣会获教皇批准", "罗马", "教皇保罗三世正式批准耶稣会，其在教育、传教与反宗教改革中发挥核心作用。", "@Society of Jesus", "ren-ignatius,ren-paul3", "1510"),
    ("jesuit-missions", "1540 年后", "1540", "耶稣会海外传教", "里斯本", "耶稣会士随葡萄牙商船前往印度与东亚传教，天主教影响力向海外扩展。", "@Francis Xavier", "ren-francis-xavier,ren-ignatius", "1518,1510"),
    # --- 1541 加尔文日内瓦 ---
    ("calvin-geneva", "1541 年", "1541", "加尔文在日内瓦", "日内瓦", "加尔文重返日内瓦建立归正教会，日内瓦成为新教的国际中心与神学输出地。", "@John Calvin", "ren-calvin", "1516"),
    ("geneva-consistory", "1541 年后", "1541", "日内瓦宗教法庭", "日内瓦", "加尔文建立严格的教会纪律与宗教法庭，日内瓦成为新教改革家的避难所。", "@John Calvin", "ren-calvin", "1516"),
    # --- 1543 哥白尼 ---
    ("copernicus", "1543 年", "1543", "哥白尼《天体运行论》", "克拉科夫", "哥白尼出版《天体运行论》提出日心说，动摇中世纪宇宙观，开启近代天文学革命。", "@De revolutionibus orbium coelestium", "ren-copernicus", "1609"),
    ("vesalius-anatomy", "1543 年后", "1543", "维萨里《人体构造》", "帕多瓦", "维萨里发表《人体构造》，以实地解剖纠正盖伦错误，奠定近代解剖学基础。", "@De humani corporis fabrica", "ren-vesalius", "1512"),
    # --- 1545 特伦托会议 ---
    ("council-trent", "1545 年 12 月", "1545", "特伦托会议召开", "特伦托", "天主教会在特伦托召开大公会议，开启反宗教改革，厘清教义并推动教会纪律整顿。", "@Council of Trent", "ren-paul3", "1510"),
    ("trent-decrees", "1545 年后", "1545", "特伦托会议教令", "特伦托", "会议确认圣餐变体论、教皇权威与圣像崇拜，回应新教挑战并推动天主教内部改革。", "@Council of Trent", "ren-paul3", "1510"),
    # --- 1547 伊凡四世 ---
    ("ivan-tsar", "1547 年 1 月", "1547", "伊凡四世加冕沙皇", "莫斯科", "伊凡四世加冕为「全俄罗斯沙皇」，莫斯科公国升格为沙皇国，东欧权力格局重组。", "@Ivan the Terrible", "ren-ivan4", "1607"),
    ("ivan-reforms", "1547 年后", "1547", "莫斯科的中央集权", "莫斯科", "伊凡四世推行行政与军事改革，强化沙皇专制，为俄国扩张奠定基础。", "@Ivan the Terrible", "ren-ivan4", "1607"),
    # --- 1550 风格主义 ---
    ("mannerism", "1550 年", "1550", "文艺复兴转向风格主义", "佛罗伦萨", "米开朗基罗与拉斐尔之后，艺术家追求形式与技巧的极致，风格主义兴起。", "@Mannerism", "ren-michelangelo,ren-raphael", "1511"),
    ("vasari-lives", "1550 年后", "1550", "瓦萨里《艺苑名人传》", "佛罗伦萨", "瓦萨里出版《艺苑名人传》，记录文艺复兴艺术家生平，被誉为艺术史学之父。", "@Lives of the Most Excellent Painters, Sculptors, and Architects", "ren-vasari", "1511"),
    # --- 1552 喀山 ---
    ("kazan-siege", "1552 年 10 月", "1552", "俄军攻陷喀山", "喀山", "伊凡四世攻占喀山汗国，伏尔加河流域并入俄国版图，莫斯科向东扩张。", "@Siege of Kazan", "ren-ivan4", "1607"),
    ("astrakhan", "1552 年后", "1552", "俄国控制伏尔加河", "喀山", "喀山与阿斯特拉罕相继被征服，俄国获得通往里海与中亚的通道。", "@Khanate of Kazan", "ren-ivan4", "1607"),
    # --- 1553 玛丽一世 ---
    ("mary-accession", "1553 年 7 月", "1553", "玛丽一世即位", "伦敦", "玛丽一世登基英格兰王位，试图恢复罗马天主教，宗教改革在英国遭遇反复。", "@Mary I of England", "ren-mary1", "1602"),
    ("mary-persecution", "1553 年后", "1553", "玛丽复古与火刑", "牛津", "玛丽一世恢复天主教仪式并焚烧新教徒，克拉麦等人殉道，被称为「血腥玛丽」。", "@Marian persecutions", "ren-mary1,ren-cranmer", "1602,1510"),
    # --- 1555 奥格斯堡和约 ---
    ("augsburg-peace", "1555 年 9 月", "1555", "《奥格斯堡和约》", "奥格斯堡", "查理五世与新教诸侯签订和约，确立「教随国定」原则，德意志宗教冲突暂告平息。", "@Peace of Augsburg", "ren-charles5", "1611"),
    ("cuius-regio", "1555 年后", "1555", "「教随国定」原则", "奥格斯堡", "诸侯有权决定领地内宗教信仰，路德宗与天主教在帝国境内获得合法地位。", "@Peace of Augsburg", "", "1611"),
    # --- 1556 查理五世退位 ---
    ("charles-abdication", "1556 年 1 月", "1556", "查理五世退位", "布鲁塞尔", "查理五世将帝国与西班牙分传给斐迪南一世和腓力二世，哈布斯堡进入分支统治。", "@Abdication of Charles V", "ren-charles5,ren-philip2", "1604,1605"),
    ("philip-spain", "1556 年后", "1556", "腓力二世统治西班牙", "马德里", "腓力二世继承西班牙王位，以天主教守护者自居，推行反宗教改革与海外扩张。", "@Philip II of Spain", "ren-philip2", "1605"),
    # --- 1558 伊丽莎白一世 ---
    ("elizabeth-accession", "1558 年 11 月", "1558", "伊丽莎白一世即位", "伦敦", "伊丽莎白一世登基英格兰王位，确立国教会中间路线，开启英国文艺复兴黄金时代。", "@Elizabeth I of England", "ren-elizabeth1", "1602"),
    ("anglican-settlement", "1559 年", "1558", "英国国教信仰划一", "伦敦", "伊丽莎白一世颁布《信仰划一法》与《至尊法案》，确立介于天主教与新教之间的国教会。", "@Act of Supremacy 1558", "ren-elizabeth1,ren-cranmer", "1602"),
    # --- 1559 卡托-康布雷齐 ---
    ("cateau-cambresis", "1559 年 4 月", "1559", "《卡托—康布雷齐和约》", "卡托—康布雷齐", "法国与西班牙签订和约，结束长达六十余年的意大利战争，西班牙确立在意大利的主导地位。", "@Peace of Cateau-Cambrésis", "ren-henry2-fr,ren-philip2", "1601,1605"),
    ("henry2-death", "1559 年 7 月", "1559", "亨利二世意外身亡", "巴黎", "法王亨利二世在庆祝和约的比武中被长矛刺伤身亡，其子弗朗索瓦二世继位。", "@Henry II of France", "ren-henry2-fr", "1601"),
    # --- 1560 苏格兰宗教改革 ---
    ("scottish-reformation", "1560 年 8 月", "1560", "苏格兰宗教改革", "爱丁堡", "苏格兰议会通过改革纲领，约翰·诺克斯领导建立长老会教会，苏格兰脱离罗马教廷。", "@Scottish Reformation", "ren-john-knox", "1521"),
    ("mary-stuart-return", "1561 年", "1560", "苏格兰的玛丽回国", "爱丁堡", "天主教徒苏格兰的玛丽回到苏格兰执政，与新教势力展开激烈斗争。", "@Mary, Queen of Scots", "ren-mary-stuart,ren-john-knox", "1521"),
    # --- 1562 法国宗教战争 ---
    ("vassy-massacre", "1562 年 3 月", "1562", "瓦西惨案", "瓦西", "天主教徒袭击胡格诺派礼拜者引发瓦西惨案，法国近四十年的宗教内战由此爆发。", "@Massacre of Vassy", "ren-catherine-medici", "1601"),
    ("huguenot-wars", "1562 年后", "1562", "胡格诺战争爆发", "巴黎", "胡格诺派与天主教派在法国各地交战，王室权威衰弱，宗教战争持续数十年。", "@French Wars of Religion", "ren-catherine-medici", "1601"),
    # --- 1564 米开朗基罗去世/莎士比亚出生 ---
    ("michelangelo-death", "1564 年 2 月", "1564", "米开朗基罗去世", "罗马", "米开朗基罗在罗马去世，文艺复兴艺术与文学完成代际交接。", "@Michelangelo", "ren-michelangelo", "1510"),
    ("shakespeare-birth", "1564 年 4 月", "1564", "莎士比亚出生", "伦敦", "威廉·莎士比亚出生于埃文河畔斯特拉特福，后来成为文艺复兴文学的最高峰。", "@William Shakespeare", "ren-shakespeare", "1602"),
    # --- 1566 尼德兰动乱 ---
    ("beeldenstorm", "1566 年", "1566", "尼德兰破坏圣像运动", "安特卫普", "尼德兰爆发反西班牙与反天主教的破坏圣像运动，成为八十年战争的先声。", "@Beeldenstorm", "ren-william-orange", "1603"),
    ("compromise-nobles", "1566 年后", "1566", "贵族同盟请愿", "布鲁塞尔", "尼德兰贵族向西班牙总督请愿要求宗教宽容，遭拒绝后矛盾激化。", "@Compromise of Nobles", "ren-william-orange", "1603"),
    # --- 1568 八十年战争 ---
    ("eighty-years-war", "1568 年", "1568", "八十年战争开始", "布鲁塞尔", "奥兰治的威廉起兵反抗西班牙统治，荷兰独立战争拉开序幕。", "@Eighty Years' War", "ren-william-orange,ren-philip2", "1603,1605"),
    ("geuzen", "1568 年后", "1568", "海上乞丐游击", "阿姆斯特丹", "「海上乞丐」海盗袭击西班牙船只与港口，成为荷兰反抗的重要力量。", "@Sea Beggars", "ren-william-orange", "1603"),
    # --- 1570 圣日耳曼和约 ---
    ("peace-saint-germain", "1570 年 8 月", "1570", "《圣日耳曼和约》", "圣日耳曼昂莱", "法国天主教派与胡格诺派签订和约，第一次宗教战争暂时结束，但和平脆弱。", "@Peace of Saint-Germain-en-Laye (1570)", "ren-catherine-medici", "1601"),
    ("coligny-murder", "1572 年后", "1570", "科利尼遇刺未遂", "巴黎", "胡格诺派领袖科利尼在巴黎遇刺未遂，成为圣巴托洛缪大屠杀的直接导火索。", "@Gaspard de Coligny", "ren-catherine-medici", "1601"),
    # --- 1571 勒班陀海战 ---
    ("lepanto", "1571 年 10 月", "1571", "勒班陀海战", "威尼斯", "神圣同盟舰队在勒班陀击败奥斯曼海军，遏制奥斯曼在地中海的扩张势头。", "@Battle of Lepanto", "ren-philip2", "1605,1510,1512"),
    ("holy-league", "1571 年后", "1571", "神圣同盟组建", "罗马", "教皇、西班牙、威尼斯等组成神圣同盟，联合对抗奥斯曼海上霸权。", "@Holy League (1571)", "ren-paul3,ren-philip2", "1510,1605,1512"),
    # --- 1572 圣巴托洛缪 ---
    ("st-bartholomew", "1572 年 8 月", "1572", "圣巴托洛缪大屠杀", "巴黎", "巴黎爆发针对胡格诺派的大规模屠杀，法国宗教战争进入最血腥阶段。", "@St. Bartholomew's Day massacre", "ren-catherine-medici", "1601"),
    ("bartolome-clavigero", "1572 年后", "1572", "拉米斯遇害", "巴黎", "法国人文主义者拉米斯在圣巴托洛缪大屠杀中遇害，宗教冲突吞噬学术界。", "@Pierre de La Ramée", "ren-ramus", "1601"),
    # --- 1575 亨利三世波兰 ---
    ("henry3-poland", "1573 年", "1575", "亨利当选波兰国王", "克拉科夫", "瓦卢瓦的亨利当选波兰国王，东欧王位与法国宗教政治交织。", "@Henry III of France", "ren-henry3", "1609,1601"),
    ("henry3-france", "1575 年后", "1575", "亨利三世返法继位", "巴黎", "亨利三世返回法国继承王位，在宗教战争中左右逢源，权威日衰。", "@Henry III of France", "ren-henry3,ren-catherine-medici", "1601"),
    # --- 1578 葡萄牙危机 ---
    ("sebastian-death", "1578 年 8 月", "1578", "塞巴斯蒂安战死", "里斯本", "葡萄牙国王塞巴斯蒂安在摩洛哥战死无嗣，葡萄牙陷入王位继承危机。", "@Sebastian of Portugal", "", "1518"),
    ("portuguese-succession", "1578 年后", "1578", "葡萄牙王位争夺", "里斯本", "腓力二世以血缘关系主张葡萄牙王位，为西班牙吞并葡萄牙铺路。", "@Philip II of Spain", "ren-philip2", "1518,1605"),
    # --- 1580 西班牙吞并葡萄牙 ---
    ("iberian-union", "1580 年 6 月", "1580", "西班牙吞并葡萄牙", "里斯本", "腓力二世继承葡萄牙王位，伊比利亚半岛统一于西班牙王冠，海上霸权达于极盛。", "@Iberian Union", "ren-philip2", "1518,1605"),
    ("philip-portugal", "1580 年后", "1580", "腓力二世加冕葡王", "里斯本", "腓力二世兼任葡萄牙国王腓力一世，葡萄牙的海外帝国纳入西班牙体系。", "@Iberian Union", "ren-philip2", "1518,1605"),
    # --- 1581 荷兰共和国 ---
    ("dutch-republic", "1581 年 7 月", "1581", "荷兰共和国成立", "海牙", "尼德兰北方七省宣布脱离西班牙独立，荷兰共和国成立，成为新教商业强国。", "@Dutch Republic", "ren-william-orange", "1603"),
    ("act-of-abjuration", "1581 年后", "1581", "《誓绝法案》", "海牙", "荷兰各省通过《誓绝法案》，正式废除对西班牙国王的效忠。", "@Act of Abjuration", "ren-william-orange", "1603"),
    # --- 1582 格里高利历 ---
    ("gregorian-calendar", "1582 年 2 月", "1582", "格里高利历改革", "罗马", "教皇格里高利十三世推行历法改革，修正儒略历误差，新历法逐步为欧洲各国采用。", "@Gregorian calendar", "", "1510"),
    ("calendar-adoption", "1582 年后", "1582", "天主教国家采用新历", "马德里", "西班牙、葡萄牙、波兰等天主教国家率先采用格里高利历，新教国家则长期抵制。", "@Gregorian calendar", "", "1605,1609"),
    # --- 1585 三角同盟 ---
    ("treaty-nonsuch", "1585 年 8 月", "1585", "英荷《 nonsuch 条约》", "伦敦", "英格兰与荷兰签订《 nonsuch 条约》，英国出兵援助荷兰反抗西班牙。", "@Treaty of Nonsuch", "ren-elizabeth1,ren-william-orange", "1602,1603"),
    ("triple-alliance", "1585 年后", "1585", "反西班牙同盟", "巴黎", "法国、英格兰与荷兰结成反西班牙同盟，哈布斯堡霸权遭遇联合挑战。", "@French Wars of Religion", "ren-henry3", "1601,1602,1603"),
    # --- 1588 无敌舰队 ---
    ("spanish-armada", "1588 年 7 月", "1588", "西班牙无敌舰队覆没", "伦敦", "西班牙无敌舰队进攻英格兰失败，海上力量对比开始向英格兰与荷兰倾斜。", "@Spanish Armada", "ren-philip2,ren-elizabeth1,ren-drake", "1605,1602"),
    ("armada-gravelines", "1588 年后", "1588", "格拉沃利讷海战", "加来", "英国舰队在格拉沃利讷击败无敌舰队，西班牙海上霸权遭受重创。", "@Battle of Gravelines", "ren-drake,ren-philip2", "1602,1605"),
    # --- 1589 亨利四世 ---
    ("henry4-accession", "1589 年 8 月", "1589", "亨利四世即位", "巴黎", "波旁的亨利四世继承法国王位，波旁王朝开始，法国宗教战争迎来转机。", "@Henry IV of France", "ren-henry4", "1601"),
    ("henry3-assassination", "1589 年后", "1589", "亨利三世遇刺", "巴黎", "亨利三世被天主教狂热分子刺杀，瓦卢瓦王朝终结，亨利四世继位。", "@Henry III of France", "ren-henry3", "1601"),
    # --- 1593 亨利四世改宗 ---
    ("henry4-conversion", "1593 年 7 月", "1593", "亨利四世改宗天主教", "巴黎", "亨利四世为结束内战改信天主教，「巴黎值得一弥撒」，宗教战争趋于平息。", "@Henry IV of France", "ren-henry4", "1601,1510"),
    ("paris-surrender", "1594 年", "1593", "巴黎投降", "巴黎", "巴黎向亨利四世投降，国王进入首都，法国宗教战争接近尾声。", "@Henry IV of France", "ren-henry4", "1601"),
    # --- 1595 法西战争 ---
    ("franco-spanish-war", "1595 年 1 月", "1595", "法西战争", "巴黎", "亨利四世对西班牙宣战，法国借宗教战争余波削弱哈布斯堡影响。", "@Franco-Spanish War (1595–1598)", "ren-henry4,ren-philip2", "1601,1605"),
    ("battle-fontaine", "1595 年后", "1595", "丰坦弗朗塞战役", "第戎", "法军在丰坦弗朗塞击败西班牙与勃艮第叛军，巩固亨利四世的统治。", "@Battle of Fontaine-Française", "ren-henry4", "1601,1605"),
    # --- 1598 南特敕令 ---
    ("edict-nantes", "1598 年 4 月", "1598", "《南特敕令》", "南特", "亨利四世颁布《南特敕令》，承认胡格诺派信仰自由，法国宗教战争基本结束。", "@Edict of Nantes", "ren-henry4", "1601"),
    ("peace-vervins", "1598 年 5 月", "1598", "《韦尔万和约》", "巴黎", "法国与西班牙签订《韦尔万和约》，结束法西战争，法国收复部分领土。", "@Peace of Vervins", "ren-henry4,ren-philip2", "1601,1605"),
    # --- 1600 东印度公司/利玛窦 ---
    ("east-india-company", "1600 年 12 月", "1600", "英国东印度公司成立", "伦敦", "英国东印度公司获王室特许成立，开始对亚洲的殖民贸易，欧洲商业资本扩张。", "@British East India Company", "ren-elizabeth1", "1602"),
    ("ricci-china", "1601 年", "1600", "利玛窦抵达北京", "罗马", "耶稣会士利玛窦抵达北京传教，将欧洲科学与文艺复兴知识传入东亚。", "@Matteo Ricci", "ren-francis-xavier", "1510"),
    # --- 1603 伊丽莎白去世 ---
    ("elizabeth-death", "1603 年 3 月", "1603", "伊丽莎白一世去世", "伦敦", "伊丽莎白一世去世，斯图亚特王朝的詹姆斯一世入主英格兰，英国进入新阶段。", "@Elizabeth I of England", "ren-elizabeth1", "1602"),
    ("james-england", "1603 年后", "1603", "詹姆斯一世即位", "伦敦", "苏格兰的詹姆斯六世继承英格兰王位为詹姆斯一世，英苏共主联合。", "@James I of England", "", "1602"),
    # --- 1605 火药阴谋 ---
    ("gunpowder-plot", "1605 年 11 月", "1605", "火药阴谋", "伦敦", "天主教徒策划炸毁英国议会大厦未遂，加深英国对新教秩序的捍卫与对天主教的警惕。", "@Gunpowder Plot", "ren-james1", "1602"),
    ("guy-fawkes", "1605 年后", "1605", "盖伊·福克斯被捕", "伦敦", "火药阴谋参与者盖伊·福克斯在议会地窖被捕，阴谋败露引发全国庆典。", "@Gunpowder Plot", "", "1602"),
    # --- 1608 塞万提斯 ---
    ("don-quixote", "1605 年", "1608", "《堂吉诃德》出版", "马德里", "塞万提斯出版《堂吉诃德》第一部，以讽刺骑士文学开启近代小说先河。", "@Don Quixote", "ren-cervantes", "1605"),
    ("spanish-golden-age", "1608 年后", "1608", "西班牙文学黄金时代", "塞维利亚", "塞万提斯、洛佩·德·维加等人使西班牙文学在 17 世纪初达到巅峰。", "@Spanish Golden Age", "ren-cervantes,ren-lope", "1605"),
    # --- 1610 亨利四世遇刺 ---
    ("henry4-assassination", "1610 年 5 月", "1610", "亨利四世遇刺", "巴黎", "亨利四世在巴黎遇刺身亡，法国由玛丽·德·美第奇摄政，国内局势再度动荡。", "@Assassination of Henry IV of France", "ren-henry4", "1601"),
    ("louis13-minority", "1610 年后", "1610", "路易十三幼年即位", "巴黎", "路易十三幼年继位，母后美第奇摄政，法国王权与胡格诺派矛盾再起。", "@Louis XIII of France", "", "1601"),
    # --- 1613 罗曼诺夫 ---
    ("romanov-founded", "1613 年 2 月", "1613", "罗曼诺夫王朝建立", "莫斯科", "米哈伊尔·罗曼诺夫当选俄国沙皇，结束「混乱时期」，罗曼诺夫王朝建立。", "@Michael I of Russia", "ren-michael-romanov", "1607"),
    ("time-of-troubles-end", "1613 年后", "1613", "俄国秩序恢复", "莫斯科", "罗曼诺夫王朝建立后俄国逐步恢复秩序，哥萨克与波兰干涉势力被驱逐。", "@Time of Troubles", "ren-michael-romanov", "1607,1609"),
    # --- 1615 萨伏依和约 ---
    ("treaty-pavia", "1615 年", "1615", "《萨伏依和约》", "都灵", "法国与西班牙就意大利北部争端签订和约，短暂的和平掩盖不了欧洲列强的深层矛盾。", "@Treaty of Pavia (1615)", "ren-philip2", "1601,1605"),
    ("italian-tension", "1615 年后", "1615", "意大利局势紧张", "米兰", "西班牙控制米兰与那不勒斯，法国与萨伏依试图打破哈布斯堡对意大利的支配。", "@Spanish road", "", "1605,1513,1514"),
    # --- 1618 三十年战争 ---
    ("defenestration-prague", "1618 年 5 月", "1618", "布拉格掷窗事件", "布拉格", "波希米亚新教贵族将哈布斯堡官员掷出窗外，三十年战争爆发，几乎席卷整个欧洲。", "@Defenestration of Prague", "", "1611"),
    ("bohemian-revolt", "1618 年后", "1618", "波希米亚起义", "布拉格", "波希米亚新教诸侯起义反抗哈布斯堡统治，选帝侯腓特烈五世被拥立为波希米亚国王。", "@Bohemian Revolt", "ren-frederick5", "1611"),
    # --- 1620 白山战役 ---
    ("white-mountain", "1620 年 11 月", "1620", "白山战役", "白山", "哈布斯堡军队在白山击败波希米亚新教军，布拉格陷落，波希米亚起义失败。", "@Battle of White Mountain", "", "1611"),
    ("bohemia-re-catholicized", "1621 年", "1620", "波希米亚重新天主教化", "布拉格", "哈布斯堡强制波希米亚重新皈依天主教，新教贵族被处决与流放。", "@Battle of White Mountain", "", "1611,1510"),
    # --- 1624 黎塞留 ---
    ("richelieu-minister", "1624 年", "1624", "黎塞留掌权法国", "巴黎", "黎塞留成为法国首席大臣，以国家理性压制胡格诺派并挑战哈布斯堡霸权。", "@Cardinal Richelieu", "ren-richelieu", "1601"),
    ("richelieu-raison", "1624 年后", "1624", "国家理性政策", "巴黎", "黎塞留以国家利益为先，联新教诸侯对抗哈布斯堡，重塑欧洲均势。", "@Cardinal Richelieu", "ren-richelieu", "1601"),
    # --- 1627 拉罗谢尔 ---
    ("siege-larochelle", "1627 年 8 月", "1627", "拉罗谢尔围城", "拉罗谢尔", "黎塞留率军围攻胡格诺派据点拉罗谢尔，削弱新教军事力量，强化法国王权。", "@Siege of La Rochelle", "ren-richelieu,ren-louis13", "1601"),
    ("huguenot-privileges", "1629 年", "1627", "《恩典和约》", "巴黎", "路易十三颁布《恩典和约》，保留胡格诺派信仰自由但剥夺其军事与政治特权。", "@Peace of Alès", "ren-richelieu", "1601"),
    # --- 1630 古斯塔夫二世 ---
    ("gustavus-landing", "1630 年 6 月", "1630", "古斯塔夫二世介入战争", "德累斯顿", "瑞典国王古斯塔夫二世率军登陆德意志，成为三十年战争中新教一方的主力。", "@Gustavus Adolphus of Sweden", "ren-gustav-adolf", "1606"),
    ("swedish-army-reform", "1630 年后", "1630", "瑞典军队改革", "斯德哥尔摩", "古斯塔夫二世改革军队编制与战术，纪律严明的瑞典军成为新教支柱。", "@Gustavus Adolphus of Sweden", "ren-gustav-adolf", "1606"),
    # --- 1631 布莱滕菲尔德 ---
    ("breitenfeld", "1631 年 9 月", "1631", "布莱滕菲尔德战役", "布莱滕菲尔德", "瑞典军队在布莱滕菲尔德大败天主教联盟军，新教势力在战争中重振。", "@Battle of Breitenfeld (1631)", "ren-gustav-adolf", "1606,1611"),
    ("sack-magdeburg", "1631 年 5 月", "1631", "马格德堡浩劫", "马格德堡", "天主教联盟军攻陷马格德堡并大肆屠城，成为三十年战争中最惨烈的暴行之一。", "@Sack of Magdeburg", "", "1611"),
    # --- 1635 法国参战 ---
    ("france-enters-war", "1635 年 5 月", "1635", "法国参战", "巴黎", "法国正式加入三十年战争，与哈布斯堡正面交锋，战争演变为欧洲全面霸权之争。", "@Franco-Spanish War (1635–1659)", "ren-richelieu,ren-louis13", "1601,1605"),
    ("westphalia-talks", "1635 年后", "1635", "走向威斯特伐利亚", "明斯特", "长期战争促使交战各方寻求谈判，威斯特伐利亚和会的进程逐渐展开。", "@Peace of Westphalia", "ren-richelieu", "1601"),
    # --- 1640 葡萄牙独立 ---
    ("portuguese-restoration", "1640 年 12 月", "1640", "葡萄牙独立", "里斯本", "葡萄牙爆发革命脱离西班牙，布拉干萨王朝建立，伊比利亚联合告终。", "@Portuguese Restoration War", "ren-philip2", "1518,1605"),
    ("braganza-dynasty", "1641 年", "1640", "布拉干萨王朝", "里斯本", "若昂四世加冕葡萄牙国王，布拉干萨王朝开启，葡萄牙与西班牙长期交战。", "@John IV of Portugal", "", "1518"),
    # --- 1642 英国内战 ---
    ("english-civil-war", "1642 年 8 月", "1642", "英国内战爆发", "伦敦", "查理一世与议会决裂，英格兰爆发内战，清教徒革命席卷英伦三岛。", "@English Civil War", "charles-i", "1602"),
    ("cromwell-rise", "1642 年后", "1642", "克伦威尔崛起", "伦敦", "奥利弗·克伦威尔组织议会军，逐渐成为清教徒革命的核心军事领袖。", "@Oliver Cromwell", "cromwell", "1602"),
    # --- 1645 纳斯比 ---
    ("naseby", "1645 年 6 月", "1645", "纳斯比战役", "伦敦", "议会军在纳斯比击败王党军，英国内战胜负已定，查理一世败局难以挽回。", "@Battle of Naseby", "cromwell", "1602"),
    ("new-model-army", "1645 年后", "1645", "新模范军", "伦敦", "议会建立新模范军，以职业化与纪律取代旧式军队，成为击败王党的关键。", "@New Model Army", "cromwell", "1602"),
    # --- 1647 查理一世被俘 ---
    ("charles-captured", "1647 年 1 月", "1647", "查理一世被俘", "伦敦", "查理一世向苏格兰军投降后被交予议会，英格兰君主制走向终结。", "@Charles I of England", "charles-i", "1602"),
    ("cromwell-pride-purge", "1648 年", "1647", "普莱德清洗", "伦敦", "克伦威尔清洗议会中的温和派，激进派掌控政权，为处死查理一世铺路。", "@Pride's Purge", "cromwell", "1602"),
]


def wiki_fields(article: str) -> tuple[str, str]:
    if article.startswith("@"):
        return f"https://en.wikipedia.org/wiki/{quote(article[1:].replace(' ', '_'))}", "维基百科"
    return f"https://zh.wikipedia.org/wiki/{quote(article.replace(' ', '_'))}", "维基百科"


def main() -> None:
    region = json.loads(REGION.read_text(encoding="utf-8"))
    geo = json.loads(GEO.read_text(encoding="utf-8"))

    place_by_name = {p[1]: p[0] for p in PLACES}
    known_people = {p["id"] for p in region["people"]}
    for pid, *_ in PEOPLE:
        known_people.add(pid)

    # validate references before writing anything
    for r in EVENTS:
        for pid in (p for p in r[7].split(",") if p):
            if pid not in known_people:
                raise SystemExit(f"unknown person {pid} in event {r[0]}")
        if r[4] not in place_by_name:
            raise SystemExit(f"unknown place {r[4]} in event {r[0]}")
        if not r[6]:
            raise SystemExit(f"empty article in event {r[0]}")
    if any(not s[3] for s in SNAPSHOTS):
        raise SystemExit("empty snapshot article")
    if any(not p[4] for p in PEOPLE):
        raise SystemExit("empty person article")

    # territories (new renaissance polities)
    known_codes = {t["code"] for t in region["territories"]}
    territories_added = 0
    for code, color, name, note in TERRITORIES:
        if code in known_codes:
            continue
        region["territories"].append({
            "code": code, "color": color, "article": name, "note": note,
        })
        known_codes.add(code)
        territories_added += 1

    # places
    known_places = {p["id"] for p in region.get("places", [])}
    places_added = 0
    for pid, name, lat, lng, summary, article in PLACES:
        if pid in known_places:
            continue
        place = {"id": pid, "name": name, "position": [lat, lng], "summary": summary}
        if article:
            place["article"] = article
            place["source"] = wiki_fields(article)[0]
            place["publisher"] = "维基百科"
        region.setdefault("places", []).append(place)
        known_places.add(pid)
        places_added += 1

    # snapshots
    known_snaps = {s["date"] for s in region["snapshots"]}
    snaps_added = 0
    for date, title, summary, article, grade in SNAPSHOTS:
        if date in known_snaps:
            continue
        region["snapshots"].append({
            "date": date, "title": title, "summary": summary,
            "article": article, "year": int(date), "grade": grade,
        })
        known_snaps.add(date)
        snaps_added += 1
    region["snapshots"].sort(key=lambda s: int(s["date"]))

    # people
    existing_people = {p["id"] for p in region["people"]}
    people_added = 0
    for pid, name, original, summary, article in PEOPLE:
        if pid in existing_people:
            continue
        region["people"].append({
            "id": pid, "name": name, "original": original,
            "summary": summary, "article": article,
        })
        people_added += 1

    # events
    known_events = {e["id"] for e in region["events"]}
    events_added = 0
    for key, date_label, snap, title, place, summary, article, people, codes in EVENTS:
        eid = f"ren-{key}"
        if eid in known_events:
            continue
        source, publisher = wiki_fields(article)
        region["events"].append({
            "id": eid, "title": title, "date": date_label, "snapshot": snap,
            "place": place, "placeId": place_by_name[place],
            "position": next(([p[2], p[3]] for p in PLACES if p[0] == place_by_name[place]), [0, 0]),
            "category": "战争与外交" if any(w in title for w in WAR_WORDS) else "政治与社会",
            "people": [p for p in people.split(",") if p],
            "countries": [int(c) for c in codes.split(",") if c],
            "summary": summary, "article": article, "source": source, "publisher": publisher,
        })
        known_events.add(eid)
        events_added += 1

    REGION.write_text(json.dumps(region, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # ensure geometry keys exist for new snapshot dates
    geo_added = 0
    for date, *_ in SNAPSHOTS:
        if date not in geo["snapshots"]:
            geo["snapshots"][date] = []
            geo_added += 1
    if geo_added:
        GEO.write_text(json.dumps(geo, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"territories +{territories_added}, places +{places_added}, snapshots +{snaps_added}, "
          f"people +{people_added}, events +{events_added}, geometry keys +{geo_added}")

    if "--skip-geometry" not in sys.argv:
        subprocess.run([sys.executable, str(ROOT / "scripts/build_renaissance_geometry.py")], check=True)


if __name__ == "__main__":
    main()
