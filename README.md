# 重绘欧洲

在一条时间轴上切换十五张历史地图，点击政权、事件和人物。40–1485 年的九张快照以英格兰为主，从罗马征服前的不列颠讲到都铎王朝建立。1914–1993 年的六张快照继续展示波兰恢复独立、边界西移及欧洲的近现代变化。时间轴按快照等距排列，拖动、按方向键或点击专题按钮均可切换。

## 本地运行

在项目目录执行：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

用浏览器打开 `http://127.0.0.1:8000/`。页面、地图引擎和数据都由本地服务器提供，运行时无需安装前端依赖。

## 内容和数据

- `src/history.js` 定义地图日期、事件、人物和史料链接。事件发生日期与地图取景日各自保存。
- `src/england.js` 定义英格兰段的取景年、事件、人物和史料链接。`data/england-snapshots.json` 沿用近现代快照的年份索引与 GeoJSON 要素结构，采用同一套地理底图。早期范围依据历史背景概略绘制，页上以虚线标示。灰色陆地代表该快照尚未绘制的地区。
- `data/europe-snapshots.json` 从 [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) 按日期节选欧洲记录。原作者为 Schvitz、Rüegger、Girardin、Cederman、Weidmann 和 Gleditsch。生成数据适用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。取景点选择、来源口径和数据缺失说明见 [PLAN.md](PLAN.md) 及页面的「数据说明」。
- `data/natural-earth-land.geojson` 来自 [Natural Earth 5.1.2 的 1:110m 陆地数据](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson)，属于[公共领域](https://www.naturalearthdata.com/about/terms-of-use/)。
- `data/europe-water.geojson` 节选自 Natural Earth 5.1.2 的 1:50m [河流](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_rivers_lake_centerlines.geojson)和[湖泊](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_lakes.geojson)，属于公共领域。六个快照共用河湖轮廓和名称，有中文名时优先显示中文。标注随缩放和视野更新，并避让政权标注与事件标记。
- `assets/terrain/index.json` 和 `assets/terrain/{z}/{x}/{y}.webp` 按[《江山时序》的地形瓦片结构](https://github.com/DeanChensj/jiangshan-map/blob/main/scripts/build_terrain_tiles.py)组织。地图按视野加载第 4–6 级的 512 像素 WebP 瓦片，每张由下一档的四张 [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) 高程瓦片生成。在北纬 45°，最高原生级别的高程采样间距约为 0.86 公里。
- `src/map/terrain.js` 和 `src/map/water.js` 分别管理地形与河湖图层。地图右上角可独立开关，关闭河湖时同时隐藏水系标注。
- `vendor/leaflet/` 包含 [Leaflet 1.9.4](https://leafletjs.com/) 的发布文件及其 BSD-2-Clause 许可文本。

从 CShapes 官方下载 `CShapes-2.0.geojson` 后，执行 `python3 scripts/build_snapshots.py /path/to/CShapes-2.0.geojson` 可以重建快照数据。增减取景点时，同步修改 `scripts/build_snapshots.py` 和 `src/history.js` 的日期。

重建英格兰快照时，安装 Shapely 后执行 `python3 scripts/build_england_snapshots.py`。脚本将示意范围沿现有 Natural Earth 海岸线裁切。

重建河湖时，下载上文两个 Natural Earth GeoJSON 源文件，执行 `python3 scripts/build_water.py /path/to/ne_50m_rivers_lake_centerlines.geojson /path/to/ne_50m_lakes.geojson`。

重建地形时，安装 `curl` 及 Python 的 NumPy 和 Pillow，然后执行 `python3 scripts/build_relief.py`。可加 `--cache /path/to/dem`，便于续用已经下载的高程瓦片。页面直接加载生成的本地瓦片。
