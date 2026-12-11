# Atlas 标准化实施计划

工作区：`/Users/zhaoboyang/Documents/dev/2026/euro-redraw-atlas`（分支 `atlas-standard-data`）
设计依据：`docs/atlas-design.md`

## 阶段一：数据迁移（TDD：先写无损校验测试）

1. 写测试 `scripts/test_migration.mjs`：断言迁移产物的记录数与字段（事件 239 / 人物 154 / 地点 118 / 取景年 114 / 疆域 117 / 配图 506），抽样比对关键记录字段与坐标。先运行，确认因缺文件而 RED。
2. 写 `scripts/migrate_to_atlas.mjs`：import 9 个 JS 数据模块（历史/en/法/greece/rome/empire/persia/periods/mapLayers/wikipedia/images），读取 data/ 下 8 个 JSON/GeoJSON，按设计文档 schema 生成：
   - `atlas/manifest.json`（视野、调色板、countryColors、countryLabels、countryNames、overrides、notes、culture codes、viewBounds、replacements、periods）
   - `atlas/regions/{greece,rome,empire,persia,england,france,modern}.json`
   - `atlas/layers.json`、`atlas/images.json`、`atlas/wikipedia.json`
   - `atlas/geometry/` 下 8 个文件（字节复制，不重写坐标）
   - 处理字段归一：france 数组结构 → 对象；modern 事件的下标 snapshot 保留；greek/rome/persia 负年 → `date` 字符串；sharedEvents 原样保留。
3. 运行迁移脚本生成 atlas/，再跑测试确认 GREEN；人工抽查 3 条代表性记录。

## 阶段二：校验与构建（TDD）

4. 写测试 `scripts/test_validate_atlas.py`：用临时目录构造合法与故意损坏的 atlas（悬空 placeId、重复 ID、错误日期格式、越界几何索引），断言校验器报错与退出码。先 RED。
5. 写 `scripts/validate_atlas.py`：按设计文档的校验规则实现，支持 `--root` 指定 atlas 根目录；输出 `文件:路径:原因`，出错非 0 退出；成功打印记录数。
6. 运行测试确认 GREEN（含负向用例）。
7. 写 `scripts/build_atlas.py`：调用校验器 → 读取 atlas 全部文件 → 合并写出 `data/atlas.json`（含 version、manifest、regions、geometry、layers、images、wikipedia）。运行后确认产物可解析、体积合理。

## 阶段三：前端改造

8. 新建 `src/data-helpers.js`：从 atlas 数据派生的纯函数与集合——`countryName`、`territoryNote`、`territoryArticle`、`wikipediaUrl`、`eventLayer`、`mapPlaceId`、`mapEventPlaces`、`romanDate` 的规则驱动版本，以及 `snapshotViews`、`viewBounds` 的规则解析。先写 `scripts/test_data_helpers.mjs` 覆盖按年分支的边界（如 code 255/1914、365/1990）。
9. 改造 `src/app.js`：
   - 删除 13 个旧数据 import，保留地图/图层/地形/标注等逻辑模块 import；
   - `init()` 中 `const atlas = await readJson("data/atlas.json")`，并解构出全局数据；
   - 派生 snapshots（按日期排序）、events、people、places、ancientTerritories、geometry 数据；
   - 常量改为读 atlas.manifest（视野、颜色、标注、阶段、replacements）；
   - `countryName()` 等改从 data-helpers 导入；
   - `snapshotFeatures()` 的 replaced 读 manifest.replacements；
   - `viewBounds()` 读 manifest.viewBounds 规则；
   - 数据加载失败沿用现有 catch 提示。
10. 修正所有引用旧模块的地方，确认无残留 import；`node --check` 通过。

## 阶段四：验收与清理

11. 启动本地服务器，用浏览器/CDP 逐视角抽查：91 取景点切换、事件/人物/地点详情、取景年卡配图（横/竖版）、图层开关、视野边界、URL 状态恢复。与迁移前关键截图对比。
12. 校验 `data/atlas.json` 无缺失引用；记录数与设计一致。
13. 删除旧数据模块：`src/history.js`、`src/england.js`、`src/france.js`、`src/history/{greece,rome,roman-empire,persia,periods,map-layers}.js`、`src/wikipedia.js`、`src/history-images.js`；保留 `src/history/rome.js` 中被其他模块 import 的 places 引用需先确认无残留（迁移完成后应无引用）。
14. 更新 `README.md` 数据说明与重建命令；在 `.gitignore` 视情况排除临时文件。
15. 全量测试通过、浏览器无报错后提交，向用户给出合并/PR/保留/丢弃选项。

## 验证命令

```
cd /Users/zhaoboyang/Documents/dev/2026/euro-redraw-atlas
node scripts/test_migration.mjs
python3 scripts/test_validate_atlas.py
python3 scripts/validate_atlas.py
python3 scripts/build_atlas.py
node --check src/app.js && node --check src/data-helpers.js
python3 -m http.server 8126 --bind 127.0.0.1   # 浏览器验收
```
