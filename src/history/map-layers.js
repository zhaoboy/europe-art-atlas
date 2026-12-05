export const cultureTerritoryCodes = new Set([1200, 1201, 1223]);

const militaryEvents = new Set([
  "roman-invasion", "lindisfarne-raid", "edington", "athelstan-york",
  "hastings", "castillon", "bosworth", "soissons", "normandy-924",
  "third-crusade-france", "normandy-1204", "orleans-1429", "castillon-france",
  "poland-invasion",
]);
const diplomaticEvents = new Set([
  "peace-nicias", "kings-peace", "apamea-treaty", "punic-peace", "nisibis-ceded",
]);

// These entries are mapped at the object's documented site or findspot.
export const artifactEvents = new Set([
  "keros-deposits",
  "mycenae-shaft-graves",
  "dipylon",
  "athena-parthenos",
  "rhodes-colossus",
  "claudian-table",
  "persia-shapur-inscription",
]);

export function eventLayer(event) {
  return militaryEvents.has(event.id) ||
    (event.category === "战争与外交" && !diplomaticEvents.has(event.id))
    ? "military"
    : "events";
}

const battlefieldPlaces = new Set([
  "marathon", "thermopylae", "artemisium", "salamis", "mycale",
  "sphacteria", "aegospotami", "leuctra", "mantinea", "chaeronea", "granicus",
  "issus", "gaugamela", "hydaspes", "ipsus", "cynoscephalae", "pydna",
  "actium", "aegates", "cannae", "zama", "rubicon", "pharsalus", "philippi",
  "chalons", "frigidus",
]);

const eventSites = {
  camulodunum: ["卡姆洛杜努姆（科尔切斯特）", "铁器时代晚期的部族中心。", "@Camulodunum"],
  "hadrians-wall": ["哈德良长城", "地图标记位于豪斯泰兹罗马堡垒一带。", "哈德良長城"],
  "lindisfarne-raid": ["林迪斯法恩修道院", "位于英格兰东北海岸附近的圣岛。", "林迪斯法恩"],
  "lyon-177": ["三高卢圆形剧场", "位于今里昂的罗马时代遗址。", "@Amphitheatre of the Three Gauls"],
  "polish-independence": ["华沙", "波兰恢复独立时，毕苏斯基在这里接掌军队。", "华沙"],
  versailles: ["凡尔赛宫", "1919 年《凡尔赛条约》的签署地。", "凡尔赛宫"],
  wall: ["柏林墙 · 博恩霍尔默大街", "1989 年柏林墙开放时，这里是率先开放的边境口岸。", "@Bornholmer Straße border crossing"],
};

export function mapPlaceId(event) {
  if (event.placeId && !battlefieldPlaces.has(event.placeId)) return event.placeId;
  if (Object.hasOwn(eventSites, event.id)) return `site-${event.id}`;
  return null;
}

export function mapEventPlaces(events) {
  return Object.fromEntries(
    events.filter(({ id }) => Object.hasOwn(eventSites, id)).map((event) => {
      const [name, summary, article] = eventSites[event.id];
      return [mapPlaceId(event), { name, summary, article, position: event.position }];
    }),
  );
}

export const personLocations = [
  {
    person: "william",
    event: "hastings",
    label: "出生地 · 法莱斯",
    position: [48.893, -0.202],
    source: "https://www.chateau-guillaume-leconquerant.fr/",
    publisher: "法莱斯征服者威廉城堡",
  },
];

export const historicalShapes = [
  {
    layer: "routes",
    region: "persia",
    start: -508,
    end: -480,
    title: "波斯王家大道 · 萨第斯至苏萨",
    date: "阿契美尼德王朝时期",
    summary: "希罗多德记载了萨第斯至苏萨的驿道及沿途渡河点。折线示意这段道路经过安纳托利亚和两河流域北部的大致走向。",
    source: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Herodotus/5b*.html",
    publisher: "希罗多德《历史》第五卷",
    route: [[38.488, 28.04], [39.2, 31.8], [38.73, 35.49], [38.05, 38.1],
      [37.1, 40.8], [36.4, 43.1], [34.4, 45.7], [32.189, 48.255]],
  },
  {
    layer: "culture",
    region: "greece",
    start: -776,
    end: -480,
    title: "古风时期希腊文化区域",
    date: "约前 8 世纪至前 480 年",
    summary: "色块示意希腊本土、爱琴海诸岛和小亚细亚西岸的文化联系。希腊人的其他海外聚居区延伸到西西里、南意大利等地。",
    source: "https://www.metmuseum.org/essays/greek-art-in-the-archaic-period",
    publisher: "大都会艺术博物馆",
    area: [
      [39.9, 22.1], [40.1, 24.5], [39.3, 27.1], [37.4, 27.4],
      [35.2, 26.5], [34.8, 23.4], [36.3, 21.4], [38.5, 21],
    ],
  },
  {
    layer: "culture",
    region: "rome",
    start: -280,
    end: -52,
    title: "凯尔特文化 · 拉泰讷遗址周边",
    date: "约前 450–50 年",
    summary: "色块示意瑞士纳沙泰尔湖周边。这里的拉泰讷遗址为铁器时代拉泰讷文化命名，同类考古材料在欧洲的分布远超地图标出的范围。",
    source: "https://www.unine.ch/ia/la-tene/",
    publisher: "纳沙泰尔大学",
    area: [[47.55, 6.55], [47.47, 7.64], [46.91, 7.73], [46.53, 7.13], [46.66, 6.37]],
  },
  {
    layer: "culture",
    region: "rome",
    start: -280,
    end: -27,
    title: "北德铁器时代 · 亚斯托夫文化",
    date: "约前 650 年至公元前后",
    summary: "色块示意易北河下游及其部分邻近地区的考古材料分布。亚斯托夫文化常用于讨论早期日耳曼人。",
    source: "https://denkmalatlas.niedersachsen.de/viewer/search/-/Jastorf/1/-/",
    publisher: "下萨克森州文物地图集",
    area: [
      [54.5, 8.9], [54.6, 10.7], [54.0, 11.9],
      [52.9, 11.7], [52.5, 10.6], [52.9, 9.0],
    ],
  },
  {
    layer: "military",
    region: "rome",
    start: 180,
    end: 180,
    title: "马可曼尼战争 · 多瑙河中游战区",
    date: "约 166–180 年",
    summary: "图中示意卡农图姆与多瑙河中游两岸的部分战区。罗马军队曾越过多瑙河，与马可曼尼人和夸迪人交战。",
    source: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/72*.html",
    publisher: "卡西乌斯·狄奥《罗马史》",
    area: [
      [47.3, 14.5], [48.7, 14.6], [49.45, 16.7],
      [48.9, 19.7], [47.35, 19.5], [47, 16.2],
    ],
  },
  {
    layer: "military",
    event: "hastings",
    title: "诺曼军队横渡英吉利海峡",
    date: "1066 年 9–10 月",
    summary: "折线连接索姆河口的圣瓦莱里、佩文西登陆地、黑斯廷斯港与巴特尔战场，示意威廉的行军节点。佩文西至黑斯廷斯之间的具体路径未见于当时记载。",
    source: "https://www.english-heritage.org.uk/visit/places/1066-battle-of-hastings-abbey-and-battlefield/history-and-stories/",
    publisher: "英格兰遗产委员会",
    route: [[50.188, 1.63], [50.82, 0.34], [50.855, 0.59], [50.915, 0.487]],
  },
  {
    layer: "people",
    event: "hastings",
    person: "william",
    title: "威廉一世 · 跨海活动区域",
    date: "1066–1087 年",
    summary: "威廉夺取英格兰王位后仍往返海峡两岸。色块标出他在诺曼底与英格兰东南部的部分活动区域。",
    source: "https://www.royal.uk/william-the-conqueror",
    publisher: "英国王室",
    area: [
      [[[48.72, -0.86], [49.29, -0.8], [49.68, 0.24], [49.6, 1.39], [48.93, 0.98]]],
      [[[50.63, -0.37], [51.23, -0.49], [51.65, -0.19], [51.52, 0.29], [50.9, 0.76]]],
    ],
  },
  {
    layer: "routes",
    event: "dhaskalio-settlement",
    title: "纳克索斯至达斯卡利奥的石料海运",
    date: "约前 2500 年",
    summary: "达斯卡利奥的建筑使用了从邻近纳克索斯岛运来的石料。虚线连接来源岛与遗址，示意物资移动方向。",
    source: "https://www.arch.cam.ac.uk/research/projects/recently-completed-projects/keros-project",
    publisher: "剑桥大学凯罗斯考古项目",
    route: [[36.99, 25.51], [36.895, 25.631]],
  },
  {
    layer: "routes",
    region: "greece",
    start: -776,
    end: -600,
    title: "希腊人的西地中海移居与贸易",
    date: "约前 8–6 世纪",
    summary: "折线示意希腊本土和西西里希腊聚居地之间的海上联系。西迁带来了新的贸易网络，也传播了希腊的语言与艺术。",
    source: "https://www.metmuseum.org/essays/ancient-greek-colonization-and-trade-and-their-influence-on-greek-art",
    publisher: "大都会艺术博物馆",
    route: [
      [37.94, 22.88], [38.07, 22.44], [38.33, 21.66],
      [38.33, 21.3], [37.9, 20.78], [37.06, 15.29],
    ],
  },
  {
    layer: "routes",
    region: "rome",
    start: 378,
    end: 378,
    title: "哥特人渡过多瑙河",
    date: "376 年",
    summary: "部分哥特人在匈人压力下请求进入罗马境内，随后获准渡过多瑙河。虚线示意从下游北岸向罗马色雷斯迁移的大致方向。",
    source: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/31*.html",
    publisher: "阿米阿努斯《罗马史》",
    route: [[45.7, 28.5], [44.6, 27.6], [43.5, 27.15], [42.4, 26.35]],
  },
];
