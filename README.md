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

- `src/history.js` 定义地图日期、事件、人物和史料链接。事件发生日期与地图取景日各自保存。
- `src/england.js` 定义英格兰段的取景年、事件、人物和史料链接。`data/england-snapshots.json` 沿用近现代快照的年份索引与 GeoJSON 要素结构，采用同一套地理底图。早期范围依据历史背景概略绘制，页上以虚线标示。灰色陆地代表该快照尚未绘制的地区。
- `src/france.js` 和 `data/france-snapshots.json` 按相同结构提供法国段。法国数据补绘了与英格兰在同一时期的大陆政权及领地。1204 年和 1453 年的地图更新了发生易手的大陆领地。
- `src/history/greece.js` 和 `data/greece-snapshots.json` 定义古希腊地图与词条。事件以地点编号关联坐标和地点介绍，可从地点或人物跳转到其他取景年。青铜时代色块示意考古文化，后期色块示意主要城邦与王国。古希腊使用 `data/aegean-land.geojson`，东地中海海岸线节选自 Natural Earth 5.1.2 的 1:50m 公共领域陆地数据。
- `src/history/rome.js` 和 `src/history/roman-empire.js` 分别记录罗马共和国与帝国专题的取景年、词条与史料。两个专题共用 `data/rome-snapshots.json` 和古代海岸线。疆域与四帝共治的军政责任区以虚线概略绘制。
- `src/history/persia.js` 记录波斯取景年、君主、地点、事件与出处。`data/persia-snapshots.json` 使用现有古代海岸线和疆域示意，可以在安装 Shapely 后执行 `python3 scripts/build_persia_snapshots.py` 重新生成。
- `data/europe-snapshots.json` 从 [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) 按日期节选欧洲记录。原作者为 Schvitz、Rüegger、Girardin、Cederman、Weidmann 和 Gleditsch。生成数据适用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。取景点选择、来源口径和数据缺失说明见 [PLAN.md](PLAN.md) 及页面的「数据说明」。
- `data/natural-earth-land.geojson` 来自 [Natural Earth 5.1.2 的 1:110m 陆地数据](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson)，属于[公共领域](https://www.naturalearthdata.com/about/terms-of-use/)。
- `data/europe-water.geojson` 节选自 Natural Earth 5.1.2 的 1:50m [河流](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_rivers_lake_centerlines.geojson)和[湖泊](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_lakes.geojson)，属于公共领域。六个快照共用河湖轮廓和名称，有中文名时优先显示中文。标注随缩放和视野更新，并避让政权标注与事件标记。
- `assets/terrain/index.json` 和 `assets/terrain/{z}/{x}/{y}.webp` 按[《江山时序》的地形瓦片结构](https://github.com/DeanChensj/jiangshan-map/blob/main/scripts/build_terrain_tiles.py)组织。地图按视野加载第 4–6 级的 512 像素 WebP 瓦片，每张由下一档的四张 [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) 高程瓦片生成。在北纬 45°，最高原生级别的高程采样间距约为 0.86 公里。
- 地图右上角的「图层」面板包含国家与帝国疆域、文明与文化区域、战争与军事行动、历史事件、历史人物、历史城市与古迹、贸易与迁徙路线七个历史图层。图层开关在切换取景年或专题时保留。战争与军事行动、历史事件、历史人物、贸易与迁徙路线默认关闭，避免点标过密；疆域、文化区、地点默认显示。
- `src/history/map-layers.js` 保存图层分类，以及文化区域、战区、路线和人物活动范围的示意数据。人物标记来自关联事件与已收录的出生地。部分取景点收录了补充数据，面板会提示当前取景无数据的图层。
- `src/history/periods.js` 定义八个历史阶段及其阶段内快跳主题。时间轴左右箭头左侧的按钮由当前阶段的 `themes` 生成，点击跳到该子阶段代表年份最接近的一张快照，并可指定优先的地图视角；悬停提示写明实际跳转的取景点。没有收录快照的阶段按钮置灰。
- `src/map/label-layout.js` 按地名文字的实际宽度为相邻点标挑选不重叠的摆放方向（右／左／上／下及斜向），文字绕开其它图标、文字与地图控件；点的经纬度不变，国名与河湖标注再按摆好后的矩形避让。视野移动、缩放和切换取景点时都会重排。
- `src/map/terrain.js` 和 `src/map/water.js` 分别管理地形与河湖底图。关闭河湖时同时隐藏水系标注。
- `vendor/leaflet/` 包含 [Leaflet 1.9.4](https://leafletjs.com/) 的发布文件及其 BSD-2-Clause 许可文本。
- `assets/history-images/` 保存全部 239 张事件图、153 张人物图与 114 张取景年主题图（按「视角:日期」区分），`src/history-images.js` 记录本地路径、作者、许可与原文件链接。取景年主题图显示在右栏顶部的取景年卡中，事件/人物详情与事件列表沿用原有配图。图片来自 Wikimedia Commons 的自由许可作品，页面统一施加旧纸色调滤镜。`data/history-images-sources.json` 缓存词条到文件的映射，`scripts/history-image-overrides.json` 存放少量人工选定图片，缺图清单见 `data/history-images-missing.json`。执行 `python3 scripts/build_history_images.py` 可增量补齐；加 `--force` 则重新抓取全部（需要 Node.js、`requests` 和 Pillow）。

从 CShapes 官方下载 `CShapes-2.0.geojson` 后，执行 `python3 scripts/build_snapshots.py /path/to/CShapes-2.0.geojson` 可以重建快照数据。增减取景点时，同步修改 `scripts/build_snapshots.py` 和 `src/history.js` 的日期。

重建英格兰及法国快照时，安装 Shapely 后依次执行 `python3 scripts/build_england_snapshots.py` 和 `python3 scripts/build_france_snapshots.py`。两个脚本均使用现有 Natural Earth 海岸线。法国脚本沿用英格兰数据中已绘制的部分大陆领地。

重建古希腊快照与海岸线时，用 Natural Earth 5.1.2 的 `ne_50m_land.geojson` 执行 `python3 scripts/build_greece_snapshots.py /path/to/ne_50m_land.geojson`。

使用项目中的古希腊快照和海岸线，执行 `python3 scripts/build_rome_snapshots.py` 可重建罗马共和国与帝国快照。

重建河湖时，下载上文两个 Natural Earth GeoJSON 源文件，执行 `python3 scripts/build_water.py /path/to/ne_50m_rivers_lake_centerlines.geojson /path/to/ne_50m_lakes.geojson`。

重建地形时，安装 `curl` 及 Python 的 NumPy 和 Pillow，然后执行 `python3 scripts/build_relief.py`。可加 `--cache /path/to/dem`，便于续用已经下载的高程瓦片。页面直接加载生成的本地瓦片。
