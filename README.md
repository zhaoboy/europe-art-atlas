# 欧洲时序

在时间轴上切换六张欧洲历史地图，点击政权、事件和人物。初版选用波兰作为比较故事，展示它在一战后恢复独立，以及二战后的边界西移。

## 本地运行

在项目目录执行：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

用浏览器打开 `http://127.0.0.1:8000/`。页面、地图引擎和数据都由本地服务器提供，运行时无需安装前端依赖。

## 内容和数据

- `src/history.js` 定义地图日期、事件、人物和史料链接。事件发生日期与地图取景日各自保存。
- `data/europe-snapshots.json` 从 [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) 按日期节选欧洲记录。原作者为 Schvitz、Rüegger、Girardin、Cederman、Weidmann 和 Gleditsch。生成数据适用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。取景点选择、来源口径和数据缺失说明见 [PLAN.md](PLAN.md) 及页面的「数据说明」。
- `data/natural-earth-land.geojson` 来自 [Natural Earth 5.1.2 的 1:110m 陆地数据](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson)，属于[公共领域](https://www.naturalearthdata.com/about/terms-of-use/)。
- `vendor/leaflet/` 包含 [Leaflet 1.9.4](https://leafletjs.com/) 的发布文件及其 BSD-2-Clause 许可文本。

从 CShapes 官方下载 `CShapes-2.0.geojson` 后，执行 `python3 scripts/build_snapshots.py /path/to/CShapes-2.0.geojson` 可以重建快照数据。增减取景点时，同步修改 `scripts/build_snapshots.py` 和 `src/history.js` 的日期。
