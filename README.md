# 重绘欧洲

时间轴共有 56 个取景点。古希腊的 25 张地图从前 3000 年到前 30 年。罗马共和国的 15 张地图从前 280 年的皮洛士战争到前 27 年的元首制，其中六个年份可在希腊与罗马视角间切换。40–1485 年的十六个取景点涵盖英格兰和法国，可在同一年切换地图焦点。法国新增的七个取景点通常沿用最近一张英格兰快照的不列颠侧疆域，486 年的不列颠侧暂留空。1914–1993 年的六张快照继续展示波兰恢复独立、边界西移及欧洲的近现代变化。时间轴按取景点等距排列。

## 本地运行

在项目目录执行：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

用浏览器打开 `http://127.0.0.1:8000/`。页面、地图引擎和数据都由本地服务器提供，运行时无需安装前端依赖。

## 内容和数据

- `src/history.js` 定义地图日期、事件、人物和史料链接。事件发生日期与地图取景日各自保存。
- `src/england.js` 定义英格兰段的取景年、事件、人物和史料链接。`data/england-snapshots.json` 沿用近现代快照的年份索引与 GeoJSON 要素结构，采用同一套地理底图。早期范围依据历史背景概略绘制，页上以虚线标示。灰色陆地代表该快照尚未绘制的地区。
- `src/france.js` 和 `data/france-snapshots.json` 按相同结构提供法国段。法国数据补绘了与英格兰在同一时期的大陆政权及领地。1204 年和 1453 年的地图更新了发生易手的大陆领地。
- `src/history/greece.js` 和 `data/greece-snapshots.json` 定义古希腊地图与词条。事件以地点编号关联坐标和地点介绍，可从地点或人物跳转到其他取景年。青铜时代色块示意考古文化，后期色块示意主要城邦与王国。古希腊使用 `data/aegean-land.geojson`，东地中海海岸线节选自 Natural Earth 5.1.2 的 1:50m 公共领域陆地数据。
- `src/history/rome.js` 和 `data/rome-snapshots.json` 定义罗马共和国专题。罗马使用同一套古代海岸线，部分东地中海要素沿用古希腊地图。疆域以虚线概略绘制，事件卡和政权卡附有历史来源。
- `data/europe-snapshots.json` 从 [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) 按日期节选欧洲记录。原作者为 Schvitz、Rüegger、Girardin、Cederman、Weidmann 和 Gleditsch。生成数据适用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。取景点选择、来源口径和数据缺失说明见 [PLAN.md](PLAN.md) 及页面的「数据说明」。
- `data/natural-earth-land.geojson` 来自 [Natural Earth 5.1.2 的 1:110m 陆地数据](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson)，属于[公共领域](https://www.naturalearthdata.com/about/terms-of-use/)。
- `data/europe-water.geojson` 节选自 Natural Earth 5.1.2 的 1:50m [河流](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_rivers_lake_centerlines.geojson)和[湖泊](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_lakes.geojson)，属于公共领域。六个快照共用河湖轮廓和名称，有中文名时优先显示中文。标注随缩放和视野更新，并避让政权标注与事件标记。
- `assets/terrain/index.json` 和 `assets/terrain/{z}/{x}/{y}.webp` 按[《江山时序》的地形瓦片结构](https://github.com/DeanChensj/jiangshan-map/blob/main/scripts/build_terrain_tiles.py)组织。地图按视野加载第 4–6 级的 512 像素 WebP 瓦片，每张由下一档的四张 [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) 高程瓦片生成。在北纬 45°，最高原生级别的高程采样间距约为 0.86 公里。
- `src/map/terrain.js` 和 `src/map/water.js` 分别管理地形与河湖图层。地图右上角可独立开关，关闭河湖时同时隐藏水系标注。
- `vendor/leaflet/` 包含 [Leaflet 1.9.4](https://leafletjs.com/) 的发布文件及其 BSD-2-Clause 许可文本。

从 CShapes 官方下载 `CShapes-2.0.geojson` 后，执行 `python3 scripts/build_snapshots.py /path/to/CShapes-2.0.geojson` 可以重建快照数据。增减取景点时，同步修改 `scripts/build_snapshots.py` 和 `src/history.js` 的日期。

重建英格兰及法国快照时，安装 Shapely 后依次执行 `python3 scripts/build_england_snapshots.py` 和 `python3 scripts/build_france_snapshots.py`。两个脚本均使用现有 Natural Earth 海岸线。法国脚本沿用英格兰数据中已绘制的部分大陆领地。

重建古希腊快照与海岸线时，用 Natural Earth 5.1.2 的 `ne_50m_land.geojson` 执行 `python3 scripts/build_greece_snapshots.py /path/to/ne_50m_land.geojson`。

使用项目中的古希腊快照和海岸线，执行 `python3 scripts/build_rome_snapshots.py` 可重建罗马共和国快照。

重建河湖时，下载上文两个 Natural Earth GeoJSON 源文件，执行 `python3 scripts/build_water.py /path/to/ne_50m_rivers_lake_centerlines.geojson /path/to/ne_50m_lakes.geojson`。

重建地形时，安装 `curl` 及 Python 的 NumPy 和 Pillow，然后执行 `python3 scripts/build_relief.py`。可加 `--cache /path/to/dem`，便于续用已经下载的高程瓦片。页面直接加载生成的本地瓦片。
