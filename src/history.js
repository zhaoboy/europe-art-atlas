export const snapshots = [
  { date: "1914-06-01", title: "一战前夕" },
  { date: "1923-12-31", title: "一战后的新边界" },
  { date: "1937-12-31", title: "战间期的欧洲" },
  { date: "1949-12-31", title: "战后重组与德国分裂" },
  { date: "1989-12-31", title: "冷战末期" },
  { date: "1993-12-31", title: "冷战后的新国家" },
];

const paris = "https://history.state.gov/milestones/1914-1920/paris-peace";
const independence =
  "https://www.gov.pl/web/diplomacy/national-independence-day";
const potsdam = "https://history.state.gov/milestones/1937-1945/potsdam-conf";
const wall =
  "https://www.berlin.de/en/history/8482274-8619314-opening-and-fall-of-the-berlin-wall.en.html";
const europeanTreaties =
  "https://european-union.europa.eu/principles-countries-history/principles-and-values/founding-agreements_en";
const spaak =
  "https://european-union.europa.eu/principles-countries-history/history-eu/eu-pioneers/paul-henri-spaak_en";
const unity =
  "https://www.bundesarchiv.de/themen-entdecken/online-entdecken/dokumente-zur-zeitgeschichte/die-deutsche-einheit/";

export const people = {
  ferdinand: {
    name: "弗朗茨·斐迪南",
    original: "Franz Ferdinand",
    summary:
      "奥匈帝国的皇位继承人。他在萨拉热窝遇刺，此后数周欧洲列强相继卷入战争。",
  },
  pilsudski: {
    name: "约瑟夫·毕苏斯基",
    original: "Józef Piłsudski",
    summary:
      "波兰独立运动领导人。1918 年 11 月 11 日，波兰摄政委员会将军事指挥权交给他。",
  },
  wilson: {
    name: "伍德罗·威尔逊",
    original: "Woodrow Wilson",
    summary: "巴黎和会期间的美国总统。他提出的十四点原则包括建立独立的波兰。",
  },
  truman: {
    name: "哈里·杜鲁门",
    original: "Harry S. Truman",
    summary: "在波茨坦代表美国，与英国和苏联领导人商议战后德国及欧洲安排。",
  },
  spaak: {
    name: "保罗-亨利·斯巴克",
    original: "Paul-Henri Spaak",
    summary:
      "比利时政治家，领导委员会起草共同市场方案，并参与签署《罗马条约》。",
    source: spaak,
  },
  schabowski: {
    name: "京特·沙博夫斯基",
    original: "Günter Schabowski",
    summary:
      "东德官员。他在 1989 年 11 月 9 日的记者会上宣布出境新规，随后大批市民走向关卡。",
  },
};

// Positions use latitude, longitude. The snapshot index determines the comparison map.
export const events = [
  {
    id: "sarajevo",
    title: "萨拉热窝事件",
    date: "1914-06-28",
    place: "萨拉热窝",
    position: [43.8577, 18.4288],
    snapshot: 0,
    countries: [300],
    people: ["ferdinand"],
    source:
      "https://www.iwm.org.uk/sites/default/files/press-release/4_August_1914_Factsheet.pdf",
    publisher: "帝国战争博物馆",
    summary:
      "奥匈帝国皇储弗朗茨·斐迪南在萨拉热窝遭刺杀。事件引发七月危机，随后奥匈帝国向塞尔维亚宣战。",
  },
  {
    id: "polish-independence",
    title: "波兰恢复独立",
    date: "1918-11-11",
    place: "华沙",
    position: [52.23, 21.01],
    snapshot: 1,
    countries: [290],
    people: ["pilsudski"],
    source: independence,
    publisher: "波兰外交部",
    summary:
      "第一次世界大战结束之际，波兰恢复独立。毕苏斯基在华沙接掌军队。1923 年快照展示新国家边界逐步确立后的格局。",
  },
  {
    id: "versailles",
    title: "《凡尔赛条约》签署",
    date: "1919-06-28",
    place: "凡尔赛宫",
    position: [48.8049, 2.1167],
    snapshot: 1,
    countries: [220, 255, 290, 291],
    people: ["wilson"],
    source: paris,
    publisher: "美国国务院历史办公室",
    summary:
      "协约国与德国签署和平条约。部分德国领土划入波兰，但泽被规定为自由市。",
  },
  {
    id: "munich",
    title: "《慕尼黑协定》签署",
    date: "1938-09-30",
    place: "慕尼黑",
    position: [48.145, 11.567],
    snapshot: 2,
    countries: [200, 220, 255, 315, 325],
    people: [],
    source:
      "https://encyclopedia.ushmm.org/content/en/article/german-prewar-expansion",
    publisher: "美国大屠杀纪念馆",
    summary:
      "英国、法国、意大利和德国在慕尼黑达成协定，同意德国吞并捷克斯洛伐克的苏台德地区。",
  },
  {
    id: "poland-invasion",
    title: "德国入侵波兰",
    date: "1939-09-01",
    place: "韦斯特普拉特（今天的格但斯克）",
    position: [54.406, 18.668],
    snapshot: 2,
    countries: [255, 290, 291],
    people: [],
    source:
      "https://encyclopedia.ushmm.org/content/en/article/invasion-of-poland-fall-1939",
    publisher: "美国大屠杀纪念馆",
    summary:
      "纳粹德国入侵波兰，欧洲的第二次世界大战爆发。地图采用较早的 1937 年末快照，便于和战后波兰的版图比较。",
  },
  {
    id: "yalta",
    title: "雅尔塔会议",
    date: "1945-02-04—11",
    place: "利瓦季亚宫",
    position: [44.467, 34.143],
    snapshot: 3,
    countries: [365, 290],
    people: [],
    source: "https://history.state.gov/milestones/1937-1945/yalta-conf",
    publisher: "美国国务院历史办公室",
    summary:
      "美国、英国和苏联领导人在克里米亚会面，讨论德国战后安排及波兰边界与政府问题。",
  },
  {
    id: "potsdam",
    title: "波茨坦会议",
    date: "1945-07-17—08-02",
    place: "波茨坦",
    position: [52.42, 13.07],
    snapshot: 3,
    countries: [290, 260, 265],
    people: ["truman"],
    source: potsdam,
    publisher: "美国国务院历史办公室",
    summary:
      "会议安排波兰管理奥得河—尼斯河线以东的部分原德国领土。对照战前快照，可以看到波兰疆域东西两端的变化。",
  },
  {
    id: "rome",
    title: "《罗马条约》签署",
    date: "1957-03-25",
    place: "罗马",
    position: [41.893, 12.483],
    snapshot: 3,
    countries: [210, 211, 212, 220, 260, 325],
    people: ["spaak"],
    source: europeanTreaties,
    publisher: "欧洲联盟",
    summary: "六国在罗马签署条约，建立欧洲经济共同体及欧洲原子能共同体。",
  },
  {
    id: "wall",
    title: "柏林墙开放",
    date: "1989-11-09",
    place: "柏林",
    position: [52.555, 13.399],
    snapshot: 4,
    countries: [265, 260],
    people: ["schabowski"],
    source: wall,
    publisher: "柏林市政府",
    summary:
      "东德公布新旅行规定后，大批东柏林居民来到关卡。博恩霍尔默大街关卡于当晚开放。",
  },
  {
    id: "unity",
    title: "德国统一",
    date: "1990-10-03",
    place: "柏林",
    position: [52.517, 13.377],
    snapshot: 5,
    countries: [260, 265],
    people: [],
    source: unity,
    publisher: "德国联邦档案馆",
    summary:
      "德意志民主共和国加入德意志联邦共和国。切到 1989 年快照，可以和统一前的格局比较。",
  },
  {
    id: "ussr",
    title: "苏联解体",
    date: "1991-12",
    place: "莫斯科",
    position: [55.752, 37.617],
    snapshot: 5,
    countries: [365, 369, 370, 366, 367, 368],
    people: [],
    source:
      "https://history.state.gov/milestones/1989-1992/collapse-soviet-union",
    publisher: "美国国务院历史办公室",
    summary:
      "苏联于 1991 年 12 月解体。1993 年快照显示分立后的俄罗斯、乌克兰、白俄罗斯等国家。",
  },
  {
    id: "czechoslovakia",
    title: "捷克和斯洛伐克分立",
    date: "1993-01-01",
    place: "布拉格",
    position: [50.087, 14.421],
    snapshot: 5,
    countries: [315, 316, 317],
    people: [],
    source: "https://www.un.org/en/about-us/member-states/czechia",
    publisher: "联合国",
    summary: "捷克斯洛伐克解体，捷克共和国和斯洛伐克成为两个独立国家。",
  },
];

const countryNames = {
  200: "英国",
  205: "爱尔兰",
  210: "荷兰",
  211: "比利时",
  212: "卢森堡",
  220: "法国",
  225: "瑞士",
  230: "西班牙",
  235: "葡萄牙",
  255: "德国",
  260: "西德",
  265: "东德",
  290: "波兰",
  291: "但泽自由市",
  300: "奥匈帝国",
  305: "奥地利",
  310: "匈牙利",
  315: "捷克斯洛伐克",
  316: "捷克共和国",
  317: "斯洛伐克",
  325: "意大利",
  338: "马耳他",
  339: "阿尔巴尼亚",
  340: "塞尔维亚",
  341: "黑山",
  343: "马其顿",
  344: "克罗地亚",
  345: "南斯拉夫",
  346: "波斯尼亚和黑塞哥维那",
  349: "斯洛文尼亚",
  350: "希腊",
  352: "塞浦路斯",
  355: "保加利亚",
  359: "摩尔多瓦",
  360: "罗马尼亚",
  365: "俄罗斯",
  366: "爱沙尼亚",
  367: "拉脱维亚",
  368: "立陶宛",
  369: "乌克兰",
  370: "白俄罗斯",
  371: "亚美尼亚",
  372: "格鲁吉亚",
  373: "阿塞拜疆",
  375: "芬兰",
  380: "瑞典",
  385: "挪威",
  390: "丹麦",
  395: "冰岛",
  640: "土耳其",
};

export function countryName(code, year) {
  if (code === 255 && year === 1914) return "德意志帝国";
  if (code === 260 && year >= 1990) return "德国";
  if (code === 345 && year <= 1923)
    return "塞尔维亚人、克罗地亚人和斯洛文尼亚人王国";
  if (code === 365 && year === 1914) return "俄罗斯帝国";
  if (code === 365 && year < 1991) return "苏联";
  if (code === 640 && year < 1923) return "奥斯曼帝国";
  return countryNames[code];
}

export function territoryNote(code, year) {
  if (code === 338 && year < 1964) return "当时由英国管辖。";
  if (code === 352 && year < 1960) return "当时由英国管辖。";
  if (code === 395 && year === 1914) return "当时属丹麦，已实行内部自治。";
  if (code === 395 && year < 1944) return "当时是与丹麦共主的冰岛王国。";
  if (code === 291) return "国际联盟保护下的自由市。";
  return "";
}
