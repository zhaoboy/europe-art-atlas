const heritage = "https://www.english-heritage.org.uk";
const story = `${heritage}/learn/story-of-england`;
const places = `${heritage}/visit/places`;
const early = `${story}/early-medieval/introduction/`;
const roman = `${story}/romans/introduction/`;
const medieval = `${story}/medieval/introduction/`;
const lexden = `${places}/lexden-earthworks-and-bluebottle-grove/history/`;
const henry = "https://www.royal.uk/henry-ii";
const athelstan = "https://www.royal.uk/athelstan-r924-939?page=1";
const rhuddlan = "https://cadw.gov.wales/more-about-castell-rhuddlan";

export const englandSnapshots = [
  {
    date: "0040",
    title: "罗马征服前的不列颠",
    summary:
      "不列颠岛上有多个部族。看科尔切斯特一带的部族中心，再切到罗马行省。",
  },
  {
    date: "0180",
    title: "罗马不列颠",
    summary:
      "罗马统治覆盖今英格兰和威尔士的大部分地区。哈德良长城标示行省北部的一段防线。",
  },
  {
    date: "0650",
    title: "盎格鲁-撒克逊诸王国",
    summary:
      "罗马统治结束后，岛上出现多个王国。比较诺森布里亚、麦西亚、威塞克斯与东盎格利亚的位置。",
  },
  {
    date: "0900",
    title: "维京人定居与丹麦法区",
    summary:
      "斯堪的纳维亚移民在英格兰北部和东部定居。地图把受丹麦法和统治影响的主要地区合画为丹麦法区。",
  },
  {
    date: "0927",
    title: "英格兰王国形成",
    summary:
      "埃塞尔斯坦夺取约克，把先前分属不同统治者的北部和南部纳入同一个王国。",
  },
  {
    date: "1086",
    title: "诺曼征服后的英格兰",
    summary:
      "威廉一世同时统治英格兰和诺曼底。《末日审判书》记录了英格兰许多地方的土地、资源和持有者。",
  },
  {
    date: "1189",
    title: "金雀花王室的跨海领地",
    summary:
      "亨利二世晚年，英格兰王室的领地从英格兰跨越英吉利海峡，向南延伸至阿基坦。缩小或向南平移可看全图。",
  },
  {
    date: "1303",
    title: "征服威尔士与议会发展",
    summary:
      "英格兰王室控制威尔士，议会纳入郡和城镇的代表。1303 年与法国缔约后，英格兰王室重新掌握加斯科涅的领地。",
  },
  {
    date: "1485",
    title: "玫瑰战争与都铎王朝",
    summary:
      "百年战争后，英格兰在法国仅保有加来一带。博斯沃思战役后，亨利七世开启都铎王朝。",
  },
];

export const englandPeople = {
  cunobelin: {
    name: "库诺贝林",
    original: "Cunobelin",
    summary:
      "卡图韦劳尼人的统治者，以卡姆洛杜努姆为重要据点。约在公元 40 年去世。",
  },
  claudius: {
    name: "克劳狄乌斯",
    original: "Claudius",
    summary: "罗马皇帝。公元 43 年派军征服不列颠，随后亲自来到不列颠。",
  },
  augustine: {
    name: "坎特伯雷的奥古斯丁",
    original: "Augustine of Canterbury",
    summary: "由教宗额我略一世派赴英格兰传教，后来成为首任坎特伯雷大主教。",
  },
  alfred: {
    name: "阿尔弗雷德大王",
    original: "Alfred the Great",
    summary:
      "威塞克斯国王。他在埃丁顿战役击败古斯鲁姆的军队，维持了威塞克斯的独立。",
  },
  athelstan: {
    name: "埃塞尔斯坦",
    original: "Æthelstan",
    summary:
      "阿尔弗雷德的孙子。927 年取得约克，通常被视为统一英格兰的第一位国王。",
    source: athelstan,
  },
  william: {
    name: "征服者威廉",
    original: "William the Conqueror",
    summary:
      "诺曼底公爵，1066 年在黑斯廷斯战役后成为英格兰国王，后来下令调查土地与资源。",
  },
  henry2: {
    name: "亨利二世",
    original: "Henry II",
    summary:
      "1154 年即位，开创英格兰的金雀花王朝。继承与婚姻让他的家族掌握了法国大片领地。",
    source: henry,
  },
  eleanor: {
    name: "阿基坦的埃莉诺",
    original: "Eleanor of Aquitaine",
    summary:
      "阿基坦女公爵。1152 年与亨利成婚，两人的领地由此进入同一个王朝的统治网络。",
  },
  john: {
    name: "约翰王",
    original: "King John",
    summary:
      "1204 年失去诺曼底，1215 年在贵族的压力下于兰尼米德为《大宪章》加盖王室印玺。",
  },
  edward1: {
    name: "爱德华一世",
    original: "Edward I",
    summary:
      "征服威尔士后以《里德兰法令》重组王室领地的治理。1295 年召集的议会纳入了郡和城镇的代表。",
  },
  henry7: {
    name: "亨利七世",
    original: "Henry VII",
    summary: "亨利·都铎在博斯沃思击败理查三世，取得王位，建立都铎王朝。",
  },
  richard3: {
    name: "理查三世",
    original: "Richard III",
    summary: "约克王朝的最后一位英格兰国王，1485 年在博斯沃思战役中阵亡。",
  },
};

export const englandEvents = [
  {
    id: "camulodunum",
    title: "卡姆洛杜努姆的部族中心",
    date: "约公元 40 年",
    place: "科尔切斯特",
    position: [51.889, 0.899],
    snapshot: 0,
    countries: [1001],
    people: ["cunobelin"],
    source: lexden,
    publisher: "英格兰遗产委员会",
    summary:
      "这里曾由特里诺万特人占据，约从公元 10 年开始成为库诺贝林及卡图韦劳尼人的据点。色块表示部族活动的大致范围。",
  },
  {
    id: "roman-invasion",
    title: "罗马开启对不列颠的征服",
    date: "公元 43 年",
    place: "里奇伯勒（可能的登陆点）",
    position: [51.293, 1.332],
    snapshot: 1,
    countries: [1010],
    people: ["claudius"],
    source: `${places}/richborough-roman-fort-and-amphitheatre/`,
    publisher: "英格兰遗产委员会",
    summary:
      "克劳狄乌斯派兵入侵。里奇伯勒通常被视为登陆地点之一。地图展示随后成形的行省范围。",
  },
  {
    id: "hadrians-wall",
    title: "哈德良长城开建",
    date: "公元 122 年起",
    place: "豪斯泰兹罗马堡垒一带",
    position: [55.013, -2.328],
    snapshot: 1,
    countries: [1010],
    people: [],
    source: `${places}/hadrians-wall/`,
    publisher: "英格兰遗产委员会",
    summary:
      "长城横贯不列颠北部，沿线设置堡垒、哨所和关口。罗马在此后的部分时期一度把防线推进至更北。",
  },
  {
    id: "end-roman-rule",
    title: "罗马统治结束",
    date: "5 世纪初",
    place: "伦敦（代表地点）",
    position: [51.512, -0.093],
    snapshot: 2,
    countries: [1010],
    people: [],
    source: roman,
    publisher: "英格兰遗产委员会",
    summary:
      "罗马在不列颠的统治于 5 世纪初结束。随后数代，来自欧洲大陆的移民与本地居民逐渐形成新的政治格局。",
  },
  {
    id: "augustine-mission",
    title: "奥古斯丁抵达肯特",
    date: "597 年",
    place: "坎特伯雷",
    position: [51.278, 1.087],
    snapshot: 2,
    countries: [1024],
    people: ["augustine"],
    source: `${places}/st-augustines-abbey/`,
    publisher: "英格兰遗产委员会",
    summary:
      "奥古斯丁率传教团抵达肯特。在接下来的一个多世纪，盎格鲁-撒克逊各王国陆续接受基督教。",
  },
  {
    id: "lindisfarne-raid",
    title: "维京人袭击林迪斯法恩",
    date: "793 年",
    place: "林迪斯法恩修道院",
    position: [55.669, -1.802],
    snapshot: 3,
    countries: [1020, 1030],
    people: [],
    source: `${places}/lindisfarne-priory/history/`,
    publisher: "英格兰遗产委员会",
    summary:
      "林迪斯法恩修道院遭到袭击。此后维京活动从沿海袭掠发展到夺取土地与建立定居点。",
  },
  {
    id: "edington",
    title: "埃丁顿战役",
    date: "878 年",
    place: "埃丁顿（通常认定地点）",
    position: [51.277, -2.107],
    snapshot: 3,
    countries: [1022, 1030],
    people: ["alfred"],
    source: early,
    publisher: "英格兰遗产委员会",
    summary:
      "阿尔弗雷德击败古斯鲁姆。后来订立的条约为双方在英格兰南部和中部的部分领地划出界线。",
  },
  {
    id: "athelstan-york",
    title: "埃塞尔斯坦取得约克",
    date: "927 年",
    place: "约克",
    position: [53.96, -1.081],
    snapshot: 4,
    countries: [1040, 1030],
    people: ["athelstan"],
    source: athelstan,
    publisher: "英国王室",
    summary:
      "约克的斯堪的纳维亚统治者去世后，埃塞尔斯坦取得约克，把先前分立的北方和南方纳入一个王国。",
  },
  {
    id: "hastings",
    title: "诺曼人在黑斯廷斯获胜",
    date: "1066-10-14",
    place: "巴特尔",
    position: [50.915, 0.487],
    snapshot: 5,
    countries: [1040, 1051],
    people: ["william"],
    source: `${places}/1066-battle-of-hastings-abbey-and-battlefield/history-and-stories/`,
    publisher: "英格兰遗产委员会",
    summary:
      "诺曼底公爵威廉击败哈罗德二世并取得王位。征服之后，诺曼贵族逐步接管英格兰大批土地。",
  },
  {
    id: "domesday",
    title: "《末日审判书》调查",
    date: "1086 年",
    place: "温彻斯特（文书保存地）",
    position: [51.062, -1.316],
    snapshot: 5,
    countries: [1040],
    people: ["william"],
    source: "https://www.nationalarchives.gov.uk/domesday/",
    publisher: "英国国家档案馆",
    summary:
      "威廉下令调查土地、户数与资源，查明谁占有土地、土地价值多少，以及应征多少税。",
  },
  {
    id: "plantagenet",
    title: "亨利二世加冕",
    date: "1154-12-19",
    place: "威斯敏斯特",
    position: [51.499, -0.128],
    snapshot: 6,
    countries: [1040, 1051, 1052, 1053],
    people: ["henry2", "eleanor"],
    source:
      "https://www.westminster-abbey.org/abbey-commemorations/royals/henry-ii",
    publisher: "威斯敏斯特教堂",
    summary:
      "亨利加冕为英格兰国王。他已掌握安茹和诺曼底，与阿基坦女公爵埃莉诺的婚姻进一步扩大了王朝在法国的势力。",
  },
  {
    id: "magna-carta",
    title: "约翰王接受《大宪章》",
    date: "1215-06-15",
    place: "兰尼米德",
    position: [51.442, -0.565],
    snapshot: 7,
    countries: [1040],
    people: ["john"],
    source:
      "https://www.parliament.uk/about/living-heritage/evolutionofparliament/originsofparliament/birthofparliament/keydates/1215to1399/",
    publisher: "英国议会",
    summary:
      "约翰王在贵族压力下为《大宪章》加盖王室印玺，接受若干对王权的限制。此后宪章以修订版多次颁行。",
  },
  {
    id: "rhuddlan",
    title: "《里德兰法令》颁布",
    date: "1284 年",
    place: "里德兰",
    position: [53.289, -3.464],
    snapshot: 7,
    countries: [1040, 1060],
    people: ["edward1"],
    source: rhuddlan,
    publisher: "威尔士历史环境局",
    summary:
      "爱德华一世征服威尔士后，以法令重组并管理新取得的王室领地。威尔士边区领主的领地仍有不同的法律地位。",
  },
  {
    id: "model-parliament",
    title: "1295 年议会召开",
    date: "1295 年",
    place: "威斯敏斯特",
    position: [51.5, -0.125],
    snapshot: 7,
    countries: [1040],
    people: ["edward1"],
    source:
      "https://www.parliament.uk/about/living-heritage/evolutionofparliament/originsofparliament/birthofparliament/overview/edward/",
    publisher: "英国议会",
    summary:
      "爱德华一世召集贵族、教士、郡骑士和城镇代表。后来人们常把这次会议称为「模范议会」。",
  },
  {
    id: "black-death",
    title: "黑死病传入英格兰",
    date: "1348 年",
    place: "梅尔科姆里吉斯（今韦茅斯）",
    position: [50.612, -2.455],
    snapshot: 8,
    countries: [1040],
    people: [],
    source:
      "https://www.nationalarchives.gov.uk/currency-converter/living-in-the-14th-century/",
    publisher: "英国国家档案馆",
    summary:
      "黑死病在 14 世纪中叶席卷英格兰。梅尔科姆里吉斯是一般记载的早期登陆点。",
  },
  {
    id: "castillon",
    title: "卡斯蒂永战役",
    date: "1453-07-17",
    place: "卡斯蒂永",
    position: [44.863, -0.03],
    snapshot: 8,
    countries: [1040, 1053, 1070],
    people: [],
    source: "https://www.castillonlabataille.fr/decouvrir-castillon/histoire/",
    publisher: "卡斯蒂永市政府",
    summary: "英军在卡斯蒂永战败，同年失去波尔多。英格兰在法国仅保留加来一带。",
  },
  {
    id: "bosworth",
    title: "博斯沃思战役与都铎王朝建立",
    date: "1485-08-22",
    place: "博斯沃思战场",
    position: [52.594, -1.446],
    snapshot: 8,
    countries: [1040],
    people: ["henry7", "richard3"],
    source: "https://www.bosworthbattlefield.org.uk/history/",
    publisher: "博斯沃思战场遗产中心",
    summary:
      "亨利·都铎击败理查三世，成为亨利七世。1485 年常用作英格兰中世纪结束的取景点。",
  },
];

export const englandTerritories = {
  1001: {
    color: "#c2694e",
    source: lexden,
    note: "以科尔切斯特为中心绘制的示意范围，表示库诺贝林领导下的卡图韦劳尼人势力活动。",
  },
  1002: {
    color: "#b9a77a",
    source: `${story}/prehistory/introduction/`,
    note: "表示不列颠南部部分铁器时代部族的聚居地。",
  },
  1010: {
    color: "#c2694e",
    source: roman,
    note: "用约 180 年的格局示意行省的主要范围，北部以哈德良长城一线为参照。",
  },
  1020: { color: "#829da9", source: early },
  1021: { color: "#b9a77a", source: early },
  1022: { color: "#c2694e", source: early },
  1023: { color: "#a59bb1", source: early },
  1024: { color: "#90a78c", source: early },
  1025: {
    color: "#b3a18d",
    source: early,
    note: "这一色块合画几处威尔士本地王国的范围。各王国的势力消长未逐一绘制。",
  },
  1026: { color: "#a59bb1", source: early },
  1027: { color: "#9da7bd", source: early },
  1028: { color: "#c49689", source: early },
  1030: {
    color: "#829da9",
    source: early,
    note: "示意受丹麦法律、定居和统治影响的主要地区，包括约克和英格兰东部。",
  },
  1031: {
    color: "#90a78c",
    source: early,
    note: "苏格兰王国的前身之一。盖尔人与皮克特人的政治中心位于不列颠北部。",
  },
  1032: {
    color: "#b9a77a",
    source: early,
    note: "米德兰西部留在英人统治下，与威塞克斯结盟。东部和北部的部分麦西亚旧地则在丹麦法区内。",
  },
  1040: {
    color: "#c2694e",
    source: medieval,
    note: "埃塞尔斯坦 927 年取得约克后，英格兰王国初步统一。之后北部仍经历争夺，地图仅示意各取景年的领土范围。",
  },
  1050: {
    color: "#90a78c",
    source: medieval,
    note: "中世纪的苏格兰有独立王室。版图中未细绘其西部岛屿的归属。",
  },
  1051: {
    color: "#c49689",
    source: henry,
    note: "诺曼底公爵威廉在 1066 年成为英格兰国王。诺曼底是法国境内身份独立的公国。",
  },
  1052: {
    color: "#c49689",
    source: henry,
    note: "示意安茹、曼恩和图赖讷的部分领地，是亨利二世家族势力在法国的核心。",
  },
  1053: {
    color: "#c49689",
    source:
      "https://gasconrolls.org/en/the-project/historical-introduction/index.html",
    note: "示意英格兰王室在阿基坦掌握的领地，范围随英法关系和战争变化。",
  },
  1060: {
    color: "#b3a18d",
    source: rhuddlan,
    note: "合画受英格兰王权控制的威尔士。王室直属的威尔士公国和边区领主的法律地位各有区别。",
  },
  1070: {
    color: "#c2694e",
    source: medieval,
    note: "百年战争后，英格兰继续掌握加来一带，直到 1558 年。",
  },
};
