# 重绘欧洲

全图共有 91 个取景点。时间轴只显示所选历史阶段的取景点，并按取景点等距排列。古希腊的 25 张地图从前 3000 年到前 30 年。罗马共和国从前 280 年的皮洛士战争讲到前 27 年的元首制。罗马帝国从该取景点接续至 394 年弗里吉杜斯河之战，共 30 张地图，以 395 年东西分治为末界。波斯的 14 张地图覆盖阿契美尼德、塞琉古、帕提亚和早期萨珊的主要变化。同一取景点有多个视角时可在时间轴上方切换。40–1485 年还可查看英格兰和法国的十六个取景点。法国新增的七个取景点通常沿用最近一张英格兰快照的不列颠侧疆域，486 年的不列颠侧暂留空。1914–1993 年的六张快照继续展示波兰恢复独立、边界西移及欧洲的近现代变化。

## 本地运行

在项目目录执行：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

用浏览器打开 `http://127.0.0.1:8000/`。页面、地图引擎和数据都由本地服务器提供，运行时无需安装前端依赖。

页面会把当前取景年、视角、地图中心与缩放、图层开关、右栏折叠状态和选中项写入 URL，刷新后自动恢复，也可以直接复制地址分享当前画面。`date` 为快照日期（负数表示公元前），`view` 为 `greece`／`rome`／`persia`／`england`／`france`，`lat`／`lng`／`zoom` 为地图视野，`layers` 列出已开启的图层，`panel=collapsed` 表示右栏收起，`sel` 记录当前选中的政权、事件、人物或地点。参数不合法时回退到首个取景点。

## 内容和数据

### 标准数据格式（atlas）

所有内容数据已收敛到 `atlas/` 这一个**社区可维护的数据源**，字段采用统一的具名 JSON 写法，关联全靠稳定 ID。页面运行时只加载一个构建产物 `data/atlas.json`，不再直接 import 散落的 JS 数据模块。完整格式说明见 [`docs/atlas-design.md`](docs/atlas-design.md)，实施步骤见 [`docs/atlas-plan.md`](docs/atlas-plan.md)。

```
atlas/
  manifest.json        全局配置：视野边界、颜色、国名标注、按年改名规则、历史阶段、图层分类
  regions/*.json       七个视角的取景年、地点、人物、疆域、事件词条
  geometry/            疆域与底图 GeoJSON（由下载脚本生成，字节不改）
  layers.json          文化区、战区、路线、人物活动范围示意
  images.json          词条到配图的映射（作者、许可、原文件链接）
  wikipedia.json       词条到维基百科条目的映射与按年分支规则
```

社区维护流程：编辑 `atlas/` 下的 JSON → 运行 `python3 scripts/validate_atlas.py` 校验（schema、ID 引用、日期格式、几何索引越界）→ 运行 `python3 scripts/build_atlas.py` 生成 `data/atlas.json` → 提交 PR。构建脚本会先校验再产出，数据不合法时不会生成产物。

数据派生逻辑集中在 `src/data-helpers.js`（`deriveAtlas()`），把 atlas 转成页面需要的快照、事件、人物、地点与规则函数；`src/app.js` 只负责渲染与交互。`src/map/` 下是地形、水系、标注排版等纯渲染模块。

### 数据来源与口径

- 七个视角的词条分别见 `atlas/regions/{greece,rome,empire,persia,england,france,modern}.json`。事件发生日期与地图取景日各自保存。事件以地点编号关联坐标和地点介绍，可从地点或人物跳转到其他取景年。青铜时代色块示意考古文化，后期色块示意主要城邦与王国。
- `atlas/geometry/europe-snapshots.json` 从 [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) 按日期节选欧洲记录。原作者为 Schvitz、Rüegger、Girardin、Cederman、Weidmann 和 Gleditsch。生成数据适用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。取景点选择、来源口径和数据缺失说明见 [PLAN.md](PLAN.md) 及页面的「数据说明」。
- `atlas/geometry/natural-earth-land.geojson` 来自 [Natural Earth 5.1.2 的 1:110m 陆地数据](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson)，`aegean-land.geojson` 节选自 1:50m 陆地数据，均属[公共领域](https://www.naturalearthdata.com/about/terms-of-use/)。
- `atlas/geometry/europe-water.geojson` 节选自 Natural Earth 5.1.2 的 1:50m [河流](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_rivers_lake_centerlines.geojson)和[湖泊](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_lakes.geojson)，属于公共领域。有中文名时优先显示中文。标注随缩放和视野更新，并避让政权标注与事件标记。
- `assets/terrain/index.json` 和 `assets/terrain/{z}/{x}/{y}.webp` 按[《江山时序》的地形瓦片结构](https://github.com/DeanChensj/jiangshan-map/blob/main/scripts/build_terrain_tiles.py)组织。地图按视野加载第 4–6 级的 512 像素 WebP 瓦片。在北纬 45°，最高原生级别的高程采样间距约为 0.86 公里。
- 地图右上角的「图层」面板包含国家与帝国疆域、文明与文化区域、战争与军事行动、历史事件、历史人物、历史城市与古迹、贸易与迁徙路线七个历史图层。图层开关在切换取景年或专题时保留。
- `atlas/images.json` 记录全部 239 张事件图、153 张人物图与 114 张取景年主题图的本地路径、作者、许可与原文件链接，来自 Wikimedia Commons 的自由许可作品，页面统一施加旧纸色调滤镜。`data/history-images-sources.json` 缓存词条到文件的映射，`scripts/history-image-overrides.json` 存放少量人工选定图片，缺图清单见 `data/history-images-missing.json`。
- `vendor/leaflet/` 包含 [Leaflet 1.9.4](https://leafletjs.com/) 的发布文件及其 BSD-2-Clause 许可文本。

### 重建命令

从 CShapes 官方下载 `CShapes-2.0.geojson` 后，执行 `python3 scripts/build_snapshots.py /path/to/CShapes-2.0.geojson` 可以重建近现代快照。

重建英格兰及法国快照时，安装 Shapely 后依次执行 `python3 scripts/build_england_snapshots.py` 和 `python3 scripts/build_france_snapshots.py`。重建古希腊快照与海岸线时用 Natural Earth 5.1.2 的 `ne_50m_land.geojson` 执行 `python3 scripts/build_greece_snapshots.py /path/to/ne_50m_land.geojson`。用项目中的古希腊快照和海岸线执行 `python3 scripts/build_rome_snapshots.py` 可重建罗马共和国与帝国快照。重建波斯快照执行 `python3 scripts/build_persia_snapshots.py`。重建河湖执行 `python3 scripts/build_water.py <rivers.geojson> <lakes.geojson>`。

上述下载脚本把几何数据写入 `data/`。更新几何后，把它们复制到 `atlas/geometry/`（或由维护者同步），再执行：

```bash
python3 scripts/validate_atlas.py          # 校验 atlas
python3 scripts/build_atlas.py             # 生成 data/atlas.json
python3 scripts/build_history_images.py    # 增量补齐配图，输出到 atlas/images.json
```

重建地形时，安装 `curl` 及 Python 的 NumPy 和 Pillow，然后执行 `python3 scripts/build_relief.py`。可加 `--cache /path/to/dem`，便于续用已经下载的高程瓦片。
