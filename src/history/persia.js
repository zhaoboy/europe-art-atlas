import { greecePlaces } from "./greece.js";
import { empirePlaces } from "./roman-empire.js";

const uchicago = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts";
const unesco = (id) => [`https://whc.unesco.org/en/list/${id}/`, "联合国教科文组织"];
const nabonidus = [
  "https://www.livius.org/sources/content/mesopotamian-chronicles-content/abc-7-nabonidus-chronicle",
  "《拿波尼度编年史》译文",
];
const cylinder = ["https://www.livius.org/sources/content/cyrus-cylinder", "居鲁士圆柱铭文译文"];
const egypt = ["https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/museo-gregoriano-egizio/sala-i--reperti-epigrafici/_naoforo-vaticano.html", "乌贾霍列斯涅特雕像铭文 · 梵蒂冈博物馆"];
const dariusInscription = ["https://www.livius.org/sources/content/achaemenid-royal-inscriptions/dna", "大流士一世墓铭文"];
const herodotus = [`${uchicago}/Herodotus/7A*.html`, "希罗多德《历史》第七卷"];
const arrian = (chapter) => [
  `https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:2008.01.0530:book=3:chapter=${chapter}`,
  "阿里安《亚历山大远征记》第三卷",
];
const diadochi = ["https://www.livius.org/sources/content/mesopotamian-chronicles-content/bchp-3-diadochi-chronicle", "《继业者编年史》"];
const parthianDiaries = ["https://repository.edition-topoi.org/collection/BDIA/single/3103/0", "巴比伦天文日记 −140 A"];
const plutarch = [`${uchicago}/Plutarch/Lives/Crassus*.html`, "普鲁塔克《克拉苏传》"];
const dio = [`${uchicago}/Cassius_Dio/68*.html`, "卡西乌斯·狄奥《罗马史》第六十八卷"];
const shapur = ["https://isac.uchicago.edu/publications/third-century-iran-sapor-and-kartir", "沙普尔一世铭文 · 芝加哥大学"];
const ammianus = [`${uchicago}/Ammian/25*.html`, "阿米阿努斯《罗马史》第二十五卷"];
const pasargadae = unesco(1106);
const bisotun = unesco(1222);
const nisa = unesco(1242);
const fars = unesco(1568);
const sardis = ["https://www.sardisexpedition.org/en/essays/r2-ch2-hanfmann-lydian-overview", "萨第斯考古项目"];
const bactria = ["https://www.bips.ac.uk/case-study/gold-coins-of-the-kings-of-bactria/", "巴克特里亚王室钱币研究"];
const nearEast = ["https://www.metmuseum.org/exhibitions/listings/2019/world-between-empires-art-and-identity-ancient-middle-east", "大都会艺术博物馆"];

function historicalDate(year) {
  return `${year < 0 ? "-" : ""}${String(Math.abs(year)).padStart(4, "0")}`;
}

export const persiaPlaces = Object.fromEntries([
  ["ecbatana", "埃克巴坦那（哈马丹）", [34.800, 48.521],
    "米底王都。拿波尼度编年史记载，阿斯提阿格斯兵败被俘后，居鲁士取得这座城市。",
    "埃克巴坦那", nabonidus],
  ["pasargadae", "帕萨尔加德", [30.194, 53.167],
    "阿契美尼德王朝早期都城，保存宫苑遗址与通常认定为居鲁士二世陵墓的建筑。",
    "帕薩爾加德", pasargadae],
  ["susa", "苏萨", [32.189, 48.255],
    "扎格罗斯山脉西麓的古城，由埃兰时代延续至波斯时期。大流士一世在此营造宫殿。",
    "苏萨", unesco(1455)],
  ["bisotun", "贝希斯敦（比索顿）", [34.391, 47.436],
    "山崖浮雕下的古波斯语、埃兰语和巴比伦语铭文，记录大流士一世对登位与平叛经过的叙述。",
    "贝希斯敦铭文", bisotun],
  ["persia-memphis", "孟斐斯", [29.850, 31.254],
    "尼罗河三角洲南端的古埃及政治中心。冈比西斯二世进军埃及时，埃及军队退守此地。",
    "孟斐斯 (埃及)", unesco(86)],
  ["hellespont", "赫勒斯滂海峡（达达尼尔海峡）", [40.196, 26.403],
    "连接爱琴海和马尔马拉海。希罗多德记载波斯军从阿拜多斯一带架设浮桥渡海。",
    "达达尼尔海峡", herodotus],
  ["nisa", "尼萨", [37.951, 58.212],
    "科佩特山北麓的早期阿尔萨息王室中心。遗址分为老尼萨与新尼萨，可见伊朗和希腊化文化的交汇。",
    "尼薩", nisa],
  ["tigris-seleucia", "底格里斯河畔塞琉西亚", [33.094, 44.522],
    "塞琉古时代兴起的都会。帕提亚取得巴比伦尼亚后，曾在此铸造带希腊铭文的王室钱币。",
    "@Seleucia", parthianDiaries],
  ["carrhae", "卡莱（哈兰）", [36.864, 39.032],
    "上美索不达米亚城镇，前 53 年战事发生在附近。地图以古城位置代表战区。",
    "哈兰", plutarch],
  ["firuzabad", "菲鲁扎巴德", [28.853, 52.532],
    "阿尔达希尔一世在法尔斯建立的早期都城，附近保存圆形城市遗址、宫殿和萨珊浮雕。",
    "菲鲁扎巴德", fars],
  ["naqsh-e-rostam", "纳克什－鲁斯塔姆", [29.988, 52.874],
    "阿契美尼德诸王陵墓与萨珊浮雕同处这片崖壁。附近的建筑上刻有沙普尔一世的铭文。",
    "納克什魯斯塔姆", shapur],
].map(([id, name, position, summary, article, [source, publisher]]) => [
  id, { name, position, summary, article, source, publisher },
]));

export const persiaPeople = Object.fromEntries([
  [
    "cyrus-ii", "居鲁士二世",
    "Cyrus II",
    "阿契美尼德帝国的建立者。击败米底统治者，随后把小亚细亚西部和巴比伦纳入统治。",
    "居鲁士二世",
    cylinder,
  ],
  [
    "cambyses-ii", "冈比西斯二世",
    "Cambyses II",
    "居鲁士二世之子。征服埃及后采用法老称号，并保留当地的部分行政与宗教制度。",
    "冈比西斯二世",
    egypt,
  ],
  [
    "arsaces-i", "阿尔萨息一世",
    "Arsaces I",
    "阿尔萨息王朝的奠基者。他领导的势力在伊朗东北部立足，逐步取得帕提亚地区。",
    "阿尔沙克一世",
    nisa,
  ],
  [
    "mithridates-i-parthia", "米特里达梯一世",
    "Mithridates I",
    "帕提亚君主。在位期间先后夺取米底和巴比伦尼亚，使王国扩展到底格里斯河与幼发拉底河流域。",
    "米特里达梯一世 (帕提亚)",
    parthianDiaries,
  ],
  [
    "surena", "苏雷纳",
    "Surena",
    "帕提亚贵族与统帅，在奥罗德斯二世统治下率军击败克拉苏。",
    "苏雷纳",
    plutarch,
  ],
  [
    "persia-crassus", "马库斯·李锡尼·克拉苏",
    "Marcus Licinius Crassus",
    "罗马共和国晚期的政治人物，出任叙利亚总督后远征帕提亚，在卡莱战败身亡。",
    "马库斯·李锡尼·克拉苏",
    plutarch,
  ],
  [
    "ardashir-i", "阿尔达希尔一世",
    "Ardashir I",
    "从波斯故地法尔斯兴起，在 224 年击败帕提亚君主阿尔塔巴努斯，建立萨珊王朝。",
    "阿尔达希尔一世",
    fars,
  ],
].map(([id, name, original, summary, article, [source, publisher]]) => [
  id, { name, original, summary, article, source, publisher },
]));

export const persiaSnapshots = [
  [
    -550, "居鲁士击败米底",
    "以居鲁士夺取米底王都后的格局示意早期阿契美尼德王朝。吕底亚与新巴比伦仍分别统治小亚细亚西部和两河流域。",
    "居鲁士二世",
    ["ecbatana", "pasargadae", "babylon", "sardis"],
    nabonidus,
  ],
  [
    -539, "居鲁士进入巴比伦",
    "巴比伦及其属地并入波斯。图上同时示意居鲁士统治下的吕底亚；吕底亚陷落的准确年份仍有争议。",
    "居鲁士二世",
    ["babylon", "susa", "pasargadae", "sardis"],
    cylinder,
  ],
  [
    -525, "冈比西斯二世征服埃及",
    "孟斐斯失守后，埃及进入第一段波斯统治时期。",
    "冈比西斯二世",
    ["persia-memphis", "babylon", "susa"],
    egypt,
  ],
  [
    -508, "大流士一世治下的波斯帝国",
    "色块综合示意大流士一世时期的帝国范围，包括埃及、安纳托利亚、两河流域和直至印度河的东方领地。依据不同年份的铭文与史料绘制。",
    "大流士一世",
    ["bisotun", "persepolis", "susa", "babylon", "sardis"],
    dariusInscription,
  ],
  [
    -480, "薛西斯一世远征希腊",
    "薛西斯从小亚细亚渡海，沿色雷斯向希腊推进。地图着色以帝国范围为主，沿途短期军事占领未着色。",
    "薛西斯一世",
    ["hellespont", "sardis", "susa", "persepolis"],
    herodotus,
  ],
  [
    -331, "高加米拉会战前夕",
    "亚历山大已经夺取安纳托利亚、黎凡特和埃及。底图取景在会战前，大流士三世尚控制巴比伦及伊朗高原。",
    "高加米拉戰役",
    ["babylon", "susa", "persepolis"],
    arrian(13),
  ],
  [
    -301, "塞琉古王国横跨西亚",
    "伊普苏斯会战后，塞琉古王国控制从两河流域到伊朗高原和巴克特里亚的广大地区。",
    "塞琉古帝国",
    ["babylon", "susa", "ecbatana"],
    diadochi,
  ],
  [
    -238, "帕提亚势力在伊朗东北立足",
    "前 247 年是常用的阿尔萨息纪年起点。地图以约前 238 年示意早期帕提亚势力及大致同时期的巴克特里亚，前后数年的疆界难以确定。",
    "安息帝國",
    ["nisa", "susa", "tigris-seleucia"],
    nisa,
  ],
  [
    -141, "帕提亚取得巴比伦尼亚",
    "米特里达梯一世已经取得米底，帕提亚军继而进入巴比伦尼亚。当地控制随后仍有反复。",
    "安息帝國",
    ["babylon", "tigris-seleucia", "susa", "ecbatana"],
    parthianDiaries,
  ],
  [
    -53, "卡莱战役与罗马东境",
    "帕提亚与罗马在幼发拉底河附近对峙。罗马在叙利亚设省后，克拉苏从这里进入上美索不达米亚。",
    "卡萊戰役",
    ["carrhae", "susa", "tigris-seleucia"],
    plutarch,
  ],
  [
    117, "图拉真东征后的短期占领",
    "罗马军于 116 年攻入泰西封。地图以 117 年初示意罗马在两河流域的部分军事占领，哈德良即位后撤出了新占地区。",
    "圖拉真",
    ["ctesiphon", "tigris-seleucia", "susa"],
    dio,
  ],
  [
    224, "阿尔达希尔一世建立萨珊王朝",
    "霍尔米兹达甘战役后，法尔斯兴起的萨珊政权逐步取代阿尔萨息王朝。色块示意早期根据地和原帕提亚疆域。",
    "阿尔达希尔一世",
    ["firuzabad", "ctesiphon", "susa"],
    fars,
  ],
  [
    260, "沙普尔一世与罗马的东部边境",
    "沙普尔俘获罗马皇帝瓦勒良。纳克什－鲁斯塔姆的三语铭文以萨珊王室视角记述此次战事。",
    "沙普爾一世",
    ["ctesiphon", "naqsh-e-rostam", "roman-edessa"],
    shapur,
  ],
  [
    363, "沙普尔二世取得尼西比斯",
    "尤利安远征失败后，约维安以交出尼西比斯等地换取撤军。色块示意和约后的边疆变化。",
    "@Treaty of 363",
    ["ctesiphon", "roman-nisibis", "firuzabad"],
    ammianus,
  ],
].map(([year, title, summary, article, placeIds, [source, publisher]]) => ({
  year, date: historicalDate(year), title, summary, article, placeIds, source, publisher,
}));

const placeRecords = { ...greecePlaces, ...empirePlaces, ...persiaPlaces };
const war = "战争与外交";
const politics = "政权与制度";
const culture = "城市与文化";

export const persiaEvents = [
  ["persia-media", -550, "约前 550 年", "居鲁士击败阿斯提阿格斯", "ecbatana", war, ["cyrus-ii"], [1500],
    "泥板编年史记载，阿斯提阿格斯的军队倒戈，交出国王，居鲁士随后进入米底的王都。", "居鲁士二世", nabonidus],
  ["persia-pasargadae", -550, "前 6 世纪中叶", "居鲁士兴建帕萨尔加德", "pasargadae", culture, ["cyrus-ii"], [1500],
    "早期王都由宫殿、园林和礼仪建筑组成。遗址体现了波斯王室对不同地区建筑传统的吸收。", "帕薩爾加德", pasargadae],
  ["persia-babylon", -539, "前 539 年", "居鲁士取得巴比伦", "babylon", war, ["cyrus-ii"], [1500, 1505],
    "新巴比伦王朝结束。居鲁士圆柱以巴比伦宗教和王权的语言描述征服后的新统治。", "居魯士文書", cylinder],
  ["persia-egypt", -525, "前 525 年", "冈比西斯二世控制孟斐斯", "persia-memphis", war, ["cambyses-ii"], [1500, 1506],
    "波斯军夺取埃及的主要行政中心。埃及官员乌贾霍列斯涅特的雕像铭文记述他在新政权下的职务。", "冈比西斯二世", egypt],
  ["persia-bisotun", -508, "前 522–520 年", "大流士一世登位并平叛", "bisotun", politics, ["darius1"], [1500],
    "大流士随后命人把其登位和平定反抗的叙述刻在山崖上。铭文反映王室对这些事件的解释。", "贝希斯敦铭文", bisotun],
  ["persia-persepolis", -508, "约前 518 年起", "波斯波利斯开始营建", "persepolis", culture, ["darius1"], [1500],
    "大流士开建宫殿台地，后继君主继续扩建。这里与苏萨等王室中心共同支撑帝国统治。", "波斯波利斯", unesco(114)],
  ["persia-xerxes", -480, "前 480 年", "薛西斯一世渡过赫勒斯滂", "hellespont", war, ["xerxes"], [1500],
    "按希罗多德记述，军队从阿拜多斯一带渡海，再沿爱琴海北岸进入希腊。", "第二次波希战争", herodotus],
  ["persia-gaugamela", -331, "前 331 年", "大流士三世在高加米拉败退", "gaugamela", war, ["darius3", "alexander"], [1500, 1210],
    "大流士退向米底，马其顿军继而进入巴比伦。会战区域以今伊拉克北部的约略地点标记。", "高加米拉戰役", arrian(13)],
  ["persia-palace-burns", -331, "前 330 年", "波斯波利斯王宫被焚", "persepolis", war, ["alexander"], [1500, 1210],
    "马其顿军进入波斯王城后，宫殿遭到焚毁。同年大流士三世在东撤途中被部下杀害，阿契美尼德统治走向终结。", "波斯波利斯", arrian(18)],
  ["persia-seleucus", -301, "前 312/311 年", "塞琉古重获巴比伦", "babylon", politics, ["seleucus1"], [1212],
    "巴比伦为塞琉古扩张到伊朗高原提供了政治和军事实力。后世的塞琉古纪年从这一时期开始。", "塞琉古一世", diadochi],
  ["persia-arsaces", -238, "约前 3 世纪中叶", "阿尔萨息王朝在帕提亚兴起", "nisa", politics, ["arsaces-i"], [1501, 1212],
    "原属塞琉古势力范围的帕提亚转入阿尔萨息王朝。尼萨标记代表早期王室据点。", "安息帝國", nisa],
  ["persia-mithridates", -141, "前 141 年", "帕提亚军取得巴比伦", "babylon", war, ["mithridates-i-parthia"], [1501, 1212],
    "巴比伦天文日记记录帕提亚军进入此地。米特里达梯一世随后派人接掌当地行政。", "米特里达梯一世 (帕提亚)", parthianDiaries],
  ["persia-carrhae", -53, "前 53 年", "苏雷纳在卡莱击败克拉苏", "carrhae", war, ["surena", "persia-crassus"], [1501, 1508],
    "罗马远征军在卡莱一带战败，克拉苏死亡。战后两国仍长期争夺两河流域及亚美尼亚的影响力。", "卡萊戰役", plutarch],
  ["persia-ardashir", 224, "224 年", "萨珊王朝取代帕提亚", "firuzabad", politics, ["ardashir-i"], [1502, 1503],
    "阿尔达希尔在霍尔米兹达甘击败阿尔塔巴努斯。标记落在他在法尔斯的根据地菲鲁扎巴德；战场具体位置有争议。", "@Battle of Hormozdgan", fars],
  ["persia-shapur-inscription", 260, "260 年后", "萨珊铭文记载沙普尔的西征", "naqsh-e-rostam", culture, ["shapur-i", "valerian"], [1502],
    "沙普尔一世在法尔斯留下中古波斯语、帕提亚语和希腊语铭文，将俘获瓦勒良写入自己的战功叙述。", "@Shapur I's inscription at the Ka'ba-ye Zartosht", shapur],
].map(([id, year, date, title, placeId, category, people, countries, summary, article, [source, publisher]]) => ({
  id, snapshot: historicalDate(year), date, title, placeId, place: placeRecords[placeId].name,
  position: placeRecords[placeId].position, category, people, countries, summary, article, source, publisher,
}));

export const persiaSharedEvents = {
  "trajan-parthia": [1501, 1508, 1509],
  "valerian-captured": [1502, 1508],
  "julian-persia": [1502, 1508],
  "nisibis-ceded": [1502, 1508],
};

export const persiaTerritories = Object.fromEntries([
  [
    1500, "阿契美尼德王朝",
    "#b28a61",
    "阿契美尼德王朝",
    "帝国从法尔斯兴起。各时期的色块示意已纳入王朝的主要地区，行省、属邦与边远地区的治理方式并不相同。",
    dariusInscription,
  ],
  [
    1501, "帕提亚（安息）",
    "#9b86a7",
    "安息帝國",
    "阿尔萨息王朝从伊朗东北部扩展到巴比伦尼亚。色块概括其势力范围，各地直属程度不同。",
    nisa,
  ],
  [
    1502, "萨珊王朝",
    "#b77862",
    "萨珊王朝",
    "阿尔达希尔一世在法尔斯兴起。王朝逐步取得伊朗高原和两河流域，并长期与罗马争夺西部边疆。",
    fars,
  ],
  [
    1503, "阿尔萨息旧领",
    "#b5a3b5",
    "安息帝國",
    "示意王朝更替时的原帕提亚范围。地方势力的归属在随后数年陆续改变。",
    nearEast,
  ],
  [
    1504, "吕底亚",
    "#88a2a5",
    "吕底亚",
    "以萨第斯为都城的王国，控制小亚细亚西部广阔地区。克罗伊斯统治时期被居鲁士征服。",
    sardis,
  ],
  [
    1505, "新巴比伦王国",
    "#9d9a72",
    "新巴比倫帝國",
    "以巴比伦为中心的王国，晚期控制两河流域南部和黎凡特的部分地区。",
    nabonidus,
  ],
  [
    1506, "埃及第二十六王朝",
    "#8d9b80",
    "古埃及第二十六王朝",
    "以尼罗河三角洲为统治中心的埃及王朝，于冈比西斯二世征服埃及后结束。",
    egypt,
  ],
  [
    1507, "希腊－巴克特里亚",
    "#a69668",
    "希臘-巴克特里亞王國",
    "从塞琉古统治下分离、以兴都库什山北麓为中心的希腊化王国。色块为早期核心区示意。",
    bactria,
  ],
  [
    1508, "罗马东方边疆",
    "#8c9faa",
    "叙利亚 (罗马行省)",
    "示意罗马在叙利亚和北美索不达米亚方向的部分边地。",
    nearEast,
  ],
  [
    1509, "罗马短期占领区",
    "#a4b7bb",
    "@Trajan's Parthian campaign",
    "取景示意图拉真东征后的部分短期占领区域。泰西封的攻克并未转化为稳定的行省统治。",
    dio,
  ],
].map(([code, name, color, article, note, [source, publisher]]) => [
  code, { name, color, article, note, source, publisher },
]));
