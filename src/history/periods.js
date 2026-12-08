// cutout 为透明去背的时代主体贴纸（AI 生成的木刻／铜版画风格，已抠成 WebP 透明图），
// motif 仅用于卡片的悬停说明；两者都不参与地图数据逻辑。
//
// themes 不再是展示用的描述文字，而是时间线箭头左侧的「阶段内快速切换」按钮：
//   name  按钮文案（沿用原来的主题词）
//   at    该子阶段的代表年份（负数 = 公元前），点击时跳到本阶段内最接近它的一张快照
//   focus 跳转后优先使用的地图视角（greece / rome / persia / england / france）
// 没有收录快照的阶段，按钮会置灰；代表年份只需落在正确年代，无需与取景年完全相同。
export const historyPeriods = [
  {
    name: "史前与早期文明",
    start: -3000,
    end: -800,
    range: "前 3000 年 — 前 800 年",
    themes: [
      { name: "早期欧洲文明", at: -3000, focus: "greece" },
      { name: "青铜时代", at: -2000, focus: "greece" },
      { name: "爱琴文明", at: -1600, focus: "greece" },
    ],
    motif: "英国巨石阵",
    cutout: "assets/periods/cutout-01.webp",
  },
  {
    name: "古典时代",
    start: -800,
    end: 476,
    range: "前 800 年 — 公元 476 年",
    themes: [
      { name: "古希腊", at: -776, focus: "greece" },
      { name: "波斯", at: -550, focus: "persia" },
      { name: "希腊化时代", at: -323, focus: "greece" },
      { name: "罗马共和国", at: -280, focus: "rome" },
      { name: "罗马帝国", at: -27, focus: "rome" },
    ],
    motif: "帕特农神庙",
    cutout: "assets/periods/cutout-02.webp",
  },
  {
    name: "中世纪",
    start: 476,
    end: 1453,
    range: "476 年 — 1453 年",
    themes: [
      { name: "日耳曼诸国", at: 486, focus: "france" },
      { name: "法兰克王国", at: 843, focus: "france" },
      { name: "神圣罗马帝国", at: 962, focus: "france" },
      { name: "拜占庭", at: 1204, focus: "france" },
      { name: "封建欧洲", at: 1086, focus: "england" },
    ],
    motif: "巴黎圣母院",
    cutout: "assets/periods/cutout-03.webp",
  },
  {
    name: "文艺复兴与宗教改革",
    start: 1301,
    end: 1700,
    range: "14 世纪 — 17 世纪",
    themes: [
      { name: "文艺复兴", at: 1400, focus: "france" },
      { name: "宗教改革", at: 1517, focus: "england" },
      { name: "民族国家兴起", at: 1453, focus: "france" },
    ],
    motif: "圣母百花大教堂穹顶",
    cutout: "assets/periods/cutout-04.webp",
  },
  {
    name: "近代欧洲",
    start: 1648,
    end: 1815,
    range: "1648 年 — 1815 年",
    themes: [
      { name: "威斯特伐利亚体系", at: 1648 },
      { name: "启蒙运动", at: 1750 },
      { name: "法国大革命", at: 1789 },
      { name: "拿破仑战争", at: 1804 },
    ],
    motif: "巴黎凯旋门",
    cutout: "assets/periods/cutout-05.webp",
  },
  {
    name: "现代欧洲",
    start: 1815,
    end: 1914,
    range: "1815 年 — 1914 年",
    themes: [
      { name: "民族主义", at: 1848 },
      { name: "工业革命", at: 1850 },
      { name: "帝国主义", at: 1880 },
      { name: "国家统一", at: 1871 },
    ],
    motif: "英式特快蒸汽机车（45° 视角车头）",
    cutout: "assets/periods/cutout-06.webp",
  },
  {
    name: "世界大战时代",
    start: 1914,
    end: 1945,
    range: "1914 年 — 1945 年",
    themes: [
      { name: "一战", at: 1914 },
      { name: "战间期", at: 1923 },
      { name: "二战", at: 1939 },
    ],
    motif: "虎式坦克",
    cutout: "assets/periods/cutout-07.webp",
  },
  {
    name: "战后欧洲",
    start: 1945,
    end: 1993,
    range: "1945 年 — 1993 年",
    themes: [
      { name: "战后重组", at: 1945 },
      { name: "冷战", at: 1975 },
      { name: "欧洲一体化", at: 1957 },
      { name: "冷战后的新国家", at: 1993 },
    ],
    motif: "战后现代主义建筑",
    cutout: "assets/periods/cutout-08.webp",
  },
];
