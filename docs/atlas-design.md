# Atlas 标准数据格式设计

## 目标

把「重绘欧洲」的全部数据收敛到一个社区可维护、机器可校验的单一数据源 `atlas/`，通过构建脚本生成运行时 JSON；页面只加载生成物，不再 import 散落的 JS 数据模块。

确认的方向（2026-12-11）：构建期脚本入库 · 覆盖全部数据 · 全量迁移 · 疆域几何纳入 atlas · 运行时产物为单一 JSON。

## 目录结构

```
atlas/                          唯一数据源，社区只改这里
  manifest.json                 全局：视野边界、颜色表、国名标注、历史阶段、图层分类
  regions/
    greece.json                 取景年 + 地点/人物/事件/疆域词条
    rome.json
    empire.json
    persia.json
    england.json
    france.json
    modern.json
  geometry/
    natural-earth-land.geojson
    aegean-land.geojson
    europe-water.geojson
    {greece,rome,persia,england,france,europe}-snapshots.json
  layers.json                   文化区/战区/路线/人物活动范围（historicalShapes）
  images.json                   词条 ID → 配图元数据/署名
  wikipedia.json                词条 → 维基文章映射（含按年份分支规则）
scripts/
  validate_atlas.py             ① 校验 schema / ID 引用 / 日期格式 / 重复 ID
  build_atlas.py                ② 构建 atlas/ → data/atlas.json
data/
  atlas.json                    ③ 唯一运行时产物
src/
  app.js                        改为加载 data/atlas.json，删除全部数据 import
```

旧的 `src/history.js`、`src/england.js`、`src/france.js`、`src/history/*.js`、`src/wikipedia.js`、`src/history-images.js`、`src/history/map-layers.js` 中**纯数据**部分迁出后删除；其中保留函数逻辑的（`countryName`、`territoryNote`、`territoryArticle`、`wikipediaUrl`、`eventLayer`、`mapPlaceId`、`mapEventPlaces`、`romanDate`）改为从 `atlas.json` 的配置数据驱动，函数本体留在 `src/` 的工具模块。

## 通用约定

- **ID 稳定**：`regions` 的事件/人物/地点 `id`、`territories` 的 `code` 全局唯一；迁入时保持现有值不变。
- **日期**：取景年 `date` 用 4 位补零字符串，公元前用负号（`-3000`、`-0550`），近现代用 `YYYY-MM-DD`；`snapshots` 索引 key 必须能在对应视角的取景年列表中找到。
- **坐标**：`position` / `label` / `area` / `route` 一律 `[lat, lng]`；GeoJSON 本身仍按规范 `[lng, lat]`。
- **引用**：事件通过 `placeId` → `places`、`people[]` → `people`、`countries[]` → 疆域 `code`；校验脚本拒绝悬空引用。
- **可选字段**：没有来源/署名的记录省略 `source` / `publisher` / `article`，不用空字符串占位。

## schema 定义

### manifest.json

```json
{
  "version": 1,
  "bounds": {
    "map": [[33,-25],[72,61]],
    "england": [[49.1,-8.6],[58.8,3.1]],
    "france": [[42.1,-5.6],[51.5,8.7]],
    "aegean": [[34.7,20.2],[41.7,29.8]],
    "hellenistic": [[27.8,13.5],[42.5,49]],
    "italy": [[34.5,7.8],[44.8,22.3]],
    "mediterranean": [[27.0,-10.5],[51.8,41.8]],
    "empire": [[23.5,-11],[56,48]],
    "persia": [[23,24],[44,75]],
    "panStandard": [[21,-42],[77,81]],
    "panRoman": [[-12,-42],[77,81]],
    "panPersia": [[8,2],[62,97]]
  },
  "palette": ["#bd9573","#829da9","#b9a77a","#a59bb1","#90a78c","#c49689","#9da7bd","#b3a18d"],
  "countryColors": { "200": "#9aabb4", "290": "#c2694e" },
  "countryLabels": { "200": [54.4,-2.4] },
  "countryNames": { "255": "德国", "365": "俄罗斯" },
  "countryNameOverrides": [
    { "code": 255, "year": 1914, "name": "德意志帝国" },
    { "code": 365, "maxYear": 1990, "name": "苏联" }
  ],
  "territoryNotes": [
    { "code": 291, "note": "国际联盟保护下的自由市。" }
  ],
  "cultureTerritoryCodes": [1200,1201,1223],
  "viewBounds": {
    "persia": "persia",
    "rome": [
      { "minYear": -9, "bounds": "empire" },
      { "maxYear": -242, "bounds": "italy" },
      { "bounds": "mediterranean" }
    ],
    "greece": [
      { "maxYear": -335, "bounds": "aegean" },
      { "bounds": "hellenistic" }
    ],
    "modern": "map"
  },
  "replacements": {
    "0040": [1010], "1204": [1051,1052], "1453": [1053]
  },
  "periods": [
    {
      "name": "古典时代", "start": -800, "end": 476,
      "range": "前 800 年 — 公元 476 年",
      "motif": "帕特农神庙", "cutout": "assets/periods/cutout-02.webp",
      "themes": [
        { "name": "古希腊", "at": -776, "focus": "greece" }
      ]
    }
  ]
}
```

`viewBounds` 规则按顺序匹配第一条命中项；无 `minYear`/`maxYear` 的是兜底。`countryNameOverrides` 支持 `year`（精确）、`minYear`、`maxYear` 条件。

### regions/*.json

```json
{
  "id": "greece",
  "label": "古希腊",
  "geometry": "greece-snapshots.json",
  "snapshots": [
    { "date": "-3000", "year": -3000, "title": "爱琴海的早期青铜时代",
      "summary": "...", "article": "..." }
  ],
  "places": [
    { "id": "knossos", "name": "克诺索斯", "position": [35.298,25.163],
      "summary": "...", "article": "...", "source": "...", "publisher": "..." }
  ],
  "people": [
    { "id": "solon", "name": "梭伦", "original": "Solon",
      "summary": "...", "article": "..." }
  ],
  "territories": [
    { "code": 1200, "name": "米诺斯文明", "color": "#c39774",
      "article": "...", "note": "...", "source": "...", "publisher": "..." }
  ],
  "events": [
    { "id": "knossos-palace", "date": "前2000年左右", "snapshot": "-2000",
      "title": "克诺索斯第一批宫殿建筑", "placeId": "knossos",
      "category": "考古与遗址", "people": [], "countries": [1200],
      "summary": "...", "article": "...", "source": "...", "publisher": "..." }
  ]
}
```

各视角的差异字段：

- `modern` 无 `places`；事件自带 `position` / `place`，`snapshot` 用数组下标。
- `england` / `france` 事件 `snapshot` 用数组下标；`territories` 为 `{code,color,source,note}` 或法国 `{code,color,article,note}` 结构，统一成上面 `territories` 对象。
- `persia` 有 `sharedEvents`：`{ "event-id": [替换用的 code 数组] }`，表示该事件在波斯视角下改用不同疆域高亮。
- `rome` 有 `sharedEvents`：`["event-id", ...]`，表示罗马共和国与帝国视角共享的事件。
- `greece` 的 `snapshots` 含 `year:number`，其余视角可选；构建脚本按 `date` 派生 `year`（公元前取负）。

### layers.json

```json
{
  "artifactEvents": ["keros-deposits","hastings"],
  "militaryEvents": ["roman-invasion","hastings"],
  "diplomaticEvents": ["peace-nicias","apamea-treaty"],
  "eventSites": {
    "camulodunum": ["卡姆洛杜努姆（科尔切斯特）","说明","@Camulodunum"]
  },
  "battlefieldPlaces": ["marathon","cannae","hastings"],
  "personLocations": [
    { "person":"william", "event":"hastings", "label":"出生地 · 法莱斯",
      "position":[48.893,-0.202], "source":"...", "publisher":"..." }
  ],
  "shapes": [
    { "layer":"routes", "region":"persia", "start":-508, "end":-480,
      "title":"波斯王家大道", "date":"...", "summary":"...",
      "source":"...", "publisher":"...",
      "route":[[38.488,28.04],[39.2,31.8]] }
  ]
}
```

`shapes` 的 `area` 支持 Polygon / MultiPolygon 两种嵌套深度，按现有数据原样迁入。`eventLayer` 的分类逻辑改为读 `militaryEvents` / `diplomaticEvents`：军事集合内、或 `category === "战争与外交"` 且不在外交集合内的事件归 `military`，其余归 `events`。

### images.json

```json
{
  "events": { "actium-battle": { "article":"亚克兴海战", "credit":"...", "fileUrl":"...", "height":633, "license":"Public domain", "licenseUrl":"", "src":"assets/history-images/event/actium-battle.webp", "width":900 } },
  "people": { "...": { "...": "..." } },
  "snapshots": { "greece:-3000": { "...": "..." } }
}
```

结构沿用 `history-images.js` 的导出，原样迁入。生成脚本 `scripts/build_history_images.py` 的输出目标改为 `atlas/images.json`。

### wikipedia.json

```json
{
  "people": { "cunobelin": "庫諾貝林" },
  "events": { "hastings": "黑斯廷斯之战" },
  "snapshots": { "1086": "诺曼征服英格兰" },
  "territories": { "200": "英国" },
  "historical": {
    "germanEmpire": "德意志帝國", "sovietUnion": "苏联"
  },
  "territoryRules": [
    { "code": 255, "year": 1914, "article": "germanEmpire" },
    { "code": 365, "maxYear": 1990, "article": "sovietUnion" }
  ]
}
```

`territoryRules` 把 `territoryArticle()` 的 switch 分支改成声明式规则；无命中时回退到 `territories[code]`。`wikipediaUrl()` 的 `@` 前缀规则（英文维基）作为约定保留在工具函数里。

## 构建产物 data/atlas.json

```json
{
  "version": 1,
  "manifest": { "...": "manifest.json 原样" },
  "regions": {
    "greece": { "...": "regions/greece.json 原样，附加 geometry" },
    "rome": { "...": "..." }
  },
  "geometry": {
    "greece": { "features": [...], "snapshots": {...} },
    "rome": { "...": "..." },
    "europe": { "...": "..." },
    "land": { "...": "..." },
    "aegeanLand": { "...": "..." },
    "water": { "...": "..." }
  },
  "layers": { "...": "layers.json 原样" },
  "images": { "...": "images.json 原样" },
  "wikipedia": { "...": "wikipedia.json 原样" }
}
```

`build_atlas.py` 读取 atlas/ 全部文件，原样合并进上述结构（不重写内容），写出 `data/atlas.json`。校验脚本在构建前运行；`build_atlas.py` 内部也调用同一套校验，保证产物始终合法。

## app.js 改造清单

1. 删除 13 个数据模块的 `import`；改为 `const atlas = await loadAtlas()`，在 `init()` 中 `fetch("data/atlas.json")`。
2. 全局常量从 atlas 派生：`snapshots`（按日期排序合并）、`events`、`people`、`places`、`ancientTerritories`、视野边界、`colors`、`countryColors`、`labels`、`historyPeriods`、`historyImages`、`historicalShapes`、`personLocations` 等。
3. `countryName()`/`territoryNote()`/`territoryArticle()`/`eventLayer()` 等改为读 manifest / wikipedia 的声明式配置；工具函数移到 `src/data-helpers.js`。
4. `snapshotFeatures()` 的 `replaced` 读 `manifest.replacements`。
5. `viewBounds()` 读 `manifest.viewBounds` 规则表。
6. 地形索引与底图从 `atlas.geometry` 读取；保留 `optional()` 的容错（地形瓦片可能缺失）。
7. 数据加载失败时显示明确错误（原先 `readJson` 会 throw，main 里 catch 后显示提示——沿用现有机制）。

## 校验规则（validate_atlas.py）

- 顶层结构、必需字段、类型（`manifest.version === 1`）。
- 全局唯一 ID：事件/人物/地点 `id`、疆域 `code` 不得重复。
- 引用完整：事件 `placeId`/`people[]`/`countries[]`、`sharedEvents` 的 key、`layers` 的 `person`/`event`/`placeId`、`images` 的 key 必须能解析到实际记录；`images.snapshots` 的 `视角:日期` 中日期必须存在于对应视角。
- 日期格式：取景年 `date` 与 `snapshots` 索引 key、`countryNameOverrides`/`territoryRules` 的条件一致。
- 几何：`geometry` 文件名存在且为合法 GeoJSON FeatureCollection；`snapshots` 索引不越界。
- 输出：出错时列出 `文件:路径:原因` 并以非 0 退出；成功时打印各类记录数。

## 迁移方法

1. 新建一个一次性的 Node 脚本 `scripts/migrate_to_atlas.mjs`，import 现有 9 个 JS 模块 + 读取 `data/*.json`，按上述 schema 写出 `atlas/` 全部文件；几何文件用文件复制，不重写内容。
2. 逐项对比迁移前后的记录数（事件 239 / 人物 154 / 地点 118 / 取景年 114 / 疆域 117 / 配图 506）与抽样字段，确认无损。
3. 运行校验脚本通过 → 运行构建脚本生成 `data/atlas.json`。
4. 改造 `app.js` → 全量功能回归（时间轴、视角切换、图层、详情、配图、URL 状态）。
5. 确认无误后删除旧数据模块，更新 README 数据说明与重建命令。

## 验证方式

- `python3 scripts/validate_atlas.py` 通过（含故意注入错误的负向测试）。
- `python3 scripts/build_atlas.py` 生成产物，`data/atlas.json` 可被解析。
- 浏览器打开页面，按 README 的本地服务器方式，逐视角切换并检查：91 取景点、事件/人物/地点详情、配图、图层开关、视野边界、URL 分享恢复。
- 与迁移前截图对比关键页面（至少一个取景年卡、事件详情、人物详情、图层面板）。
