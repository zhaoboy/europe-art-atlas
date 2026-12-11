// ONE-TIME migration: legacy JS modules + data/*.json -> atlas/ canonical source.
// This script depends on the OLD modules which are deleted after migration.
// It is kept only as a historical record of the initial conversion; do not
// re-run it on the current tree. For validation/build use validate_atlas.py
// and build_atlas.py instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const atlasDir = path.join(root, "atlas");
const regionsDir = path.join(atlasDir, "regions");
const geometryDir = path.join(atlasDir, "geometry");
for (const d of [atlasDir, regionsDir, geometryDir]) fs.mkdirSync(d, { recursive: true });

const write = (rel, obj) => {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n");
  console.log("wrote", rel);
};

const history = await import(path.join(root, "src/history.js"));
const england = await import(path.join(root, "src/england.js"));
const france = await import(path.join(root, "src/france.js"));
const greece = await import(path.join(root, "src/history/greece.js"));
const rome = await import(path.join(root, "src/history/rome.js"));
const empire = await import(path.join(root, "src/history/roman-empire.js"));
const persia = await import(path.join(root, "src/history/persia.js"));
const periods = await import(path.join(root, "src/history/periods.js"));
const mapLayers = await import(path.join(root, "src/history/map-layers.js"));
const wikipedia = await import(path.join(root, "src/wikipedia.js"));
const images = await import(path.join(root, "src/history-images.js"));

// ---------- helpers ----------
const clone = (v) => JSON.parse(JSON.stringify(v));
const omit = (obj, ...keys) => {
  const out = clone(obj);
  for (const k of keys) delete out[k];
  return out;
};
// Normalize a territory value into the canonical object form.
function normalizeTerritory(code, value, kind) {
  if (Array.isArray(value)) {
    // france: [color, article, note, source]
    const [color, article, note, source] = value;
    const out = { code, color };
    if (article) out.article = article;
    if (note) out.note = note;
    if (source) out.source = source;
    return out;
  }
  const out = { code };
  for (const k of ["name", "color", "article", "note", "source", "publisher"]) {
    if (value[k] !== undefined && value[k] !== "") out[k] = clone(value[k]);
  }
  return out;
}
// Normalize an event. Keep place/position if present (derived or native).
function normalizeEvent(e) {
  const out = clone(e);
  // remove nothing: keep id/snapshot/date/title/placeId/place/position/category/
  // people/countries/summary/article/source/publisher as present
  return out;
}

// Common snapshot normalizer: derive year from date when absent.
function normalizeSnapshot(s) {
  const out = clone(s);
  if (out.year === undefined && typeof out.date === "string") {
    const m = /^(-)?(\d{4})$/.exec(out.date);
    if (m) out.year = (m[1] ? -1 : 1) * Number(m[2]);
  }
  return out;
}

// ---------- regions ----------
function buildRegion({ id, label, geometry, snapshots, people, places, territories, events, extras = {} }) {
  const region = {
    id,
    label,
    geometry,
    snapshots: snapshots.map(normalizeSnapshot),
  };
  if (places) region.places = Array.isArray(places) ? places : Object.entries(places).map(([pid, v]) => ({ id: pid, ...clone(v) }));
  if (people) region.people = Array.isArray(people) ? people : Object.entries(people).map(([pid, v]) => ({ id: pid, ...clone(v) }));
  if (territories) {
    region.territories = Object.entries(territories).map(([code, v]) =>
      normalizeTerritory(Number(code), v, id),
    );
  }
  region.events = events.map(normalizeEvent);
  Object.assign(region, extras);
  return region;
}

write(
  "atlas/regions/greece.json",
  buildRegion({
    id: "greece",
    label: "古希腊",
    geometry: "greece-snapshots.json",
    snapshots: greece.greeceSnapshots,
    places: greece.greecePlaces,
    people: greece.greecePeople,
    territories: greece.greeceTerritories,
    events: greece.greeceEvents,
  }),
);

write(
  "atlas/regions/rome.json",
  buildRegion({
    id: "rome",
    label: "罗马共和国",
    geometry: "rome-snapshots.json",
    snapshots: rome.romeSnapshots,
    places: rome.romePlaces,
    people: rome.romePeople,
    territories: rome.romeTerritories,
    events: rome.romeEvents,
    extras: { sharedEvents: [...rome.sharedRomeEvents] },
  }),
);

write(
  "atlas/regions/empire.json",
  buildRegion({
    id: "empire",
    label: "罗马帝国",
    geometry: "rome-snapshots.json",
    snapshots: empire.empireSnapshots,
    places: empire.empirePlaces,
    people: empire.empirePeople,
    territories: empire.empireTerritories,
    events: empire.empireEvents,
  }),
);

write(
  "atlas/regions/persia.json",
  buildRegion({
    id: "persia",
    label: "波斯",
    geometry: "persia-snapshots.json",
    snapshots: persia.persiaSnapshots,
    places: persia.persiaPlaces,
    people: persia.persiaPeople,
    territories: persia.persiaTerritories,
    events: persia.persiaEvents,
    extras: { sharedEvents: clone(persia.persiaSharedEvents) },
  }),
);

write(
  "atlas/regions/england.json",
  buildRegion({
    id: "england",
    label: "英格兰",
    geometry: "england-snapshots.json",
    snapshots: england.englandSnapshots,
    people: england.englandPeople,
    territories: england.englandTerritories,
    events: england.englandEvents,
  }),
);

write(
  "atlas/regions/france.json",
  buildRegion({
    id: "france",
    label: "法国",
    geometry: "france-snapshots.json",
    snapshots: france.franceSnapshots,
    people: france.francePeople,
    territories: france.franceTerritories,
    events: france.franceEvents,
  }),
);

write(
  "atlas/regions/modern.json",
  buildRegion({
    id: "modern",
    label: "近现代欧洲",
    geometry: "europe-snapshots.json",
    snapshots: history.snapshots,
    people: history.people,
    events: history.events,
  }),
);

// ---------- manifest ----------
const countryNamesSource = fs.readFileSync(path.join(root, "src/history.js"), "utf8");
const namesMatch = countryNamesSource.match(/const countryNames = (\{[\s\S]*?\n\});/);
if (!namesMatch) throw new Error("could not extract countryNames from history.js");
const countryNames = Function(`"use strict"; return (${namesMatch[1]});`)();

// wikipedia.js internal maps for territory article fallback
const wikiSource = fs.readFileSync(path.join(root, "src/wikipedia.js"), "utf8");
const terrArticlesMatch = wikiSource.match(/const territoryArticles = (\{[\s\S]*?\n\});/);
const histArticlesMatch = wikiSource.match(/const historicalArticles = (\{[\s\S]*?\n\});/);
if (!terrArticlesMatch || !histArticlesMatch) throw new Error("could not extract article maps from wikipedia.js");
const territoryArticles = Function(`"use strict"; return (${terrArticlesMatch[1]});`)();
const historicalArticles = Function(`"use strict"; return (${histArticlesMatch[1]});`)();

// Extract top-level const literals from app.js by brace matching (no hand-copying).
const appSource = fs.readFileSync(path.join(root, "src/app.js"), "utf8");
function extractLiteral(name) {
  const needle = `const ${name} = `;
  const i = appSource.indexOf(needle);
  if (i < 0) throw new Error(`could not find ${name} in app.js`);
  const start = i + needle.length;
  const open = appSource[start];
  const close = open === "[" ? "]" : "}";
  let depth = 0, started = false;
  for (let j = start; j < appSource.length; j++) {
    if (appSource[j] === open) { depth++; started = true; }
    else if (appSource[j] === close) {
      depth--;
      if (started && depth === 0) {
        return Function(`"use strict"; return (${appSource.slice(start, j + 1)});`)();
      }
    }
  }
  throw new Error(`could not extract ${name}`);
}
// bounds are declared as `const X = L.latLngBounds([...]);` — grab the inner array.
function extractBounds(name) {
  const needle = `const ${name} = L.latLngBounds(`;
  const i = appSource.indexOf(needle);
  if (i < 0) throw new Error(`could not find ${name} in app.js`);
  const start = i + needle.length; // points at '['
  let depth = 0;
  for (let j = start; j < appSource.length; j++) {
    if (appSource[j] === "[") depth++;
    else if (appSource[j] === "]") {
      depth--;
      if (depth === 0) {
        return Function(`"use strict"; return (${appSource.slice(start, j + 1)});`)();
      }
    }
  }
  throw new Error(`could not extract ${name}`);
}
const palette = extractLiteral("colors");
const countryColors = extractLiteral("countryColors");
const countryLabels = extractLiteral("labels");

const manifest = {
  version: 1,
  bounds: {
    map: extractBounds("mapBounds"),
    england: extractBounds("englandBounds"),
    france: extractBounds("franceBounds"),
    aegean: extractBounds("aegeanBounds"),
    hellenistic: extractBounds("hellenisticBounds"),
    italy: extractBounds("italyBounds"),
    mediterranean: extractBounds("mediterraneanBounds"),
    empire: extractBounds("empireBounds"),
    persia: extractBounds("persiaBounds"),
    panStandard: extractBounds("standardPanBounds"),
    panRoman: extractBounds("romanPanBounds"),
    panPersia: extractBounds("persiaPanBounds"),
  },
  palette,
  countryColors,
  countryLabels: Object.fromEntries(
    Object.entries(countryLabels).map(([k, v]) => [k, v]),
  ),
  countryNames,
  countryNameOverrides: [
    { code: 255, year: 1914, name: "德意志帝国" },
    { code: 260, minYear: 1990, name: "德国" },
    { code: 345, maxYear: 1923, name: "塞尔维亚人、克罗地亚人和斯洛文尼亚人王国" },
    { code: 365, year: 1914, name: "俄罗斯帝国" },
    { code: 365, maxYear: 1990, name: "苏联" },
    { code: 640, maxYear: 1922, name: "奥斯曼帝国" },
  ],
  territoryNotes: [
    { code: 338, maxYear: 1963, note: "当时由英国管辖。" },
    { code: 352, maxYear: 1959, note: "当时由英国管辖。" },
    { code: 395, year: 1914, note: "当时属丹麦，已实行内部自治。" },
    { code: 395, maxYear: 1943, note: "当时是与丹麦共主的冰岛王国。" },
    { code: 291, note: "国际联盟保护下的自由市。" },
  ],
  cultureTerritoryCodes: [1200, 1201, 1223],
  viewBounds: {
    persia: "persia",
    rome: [{ minYear: -9, bounds: "empire" }, { maxYear: -242, bounds: "italy" }, { bounds: "mediterranean" }],
    greece: [{ maxYear: -335, bounds: "aegean" }, { bounds: "hellenistic" }],
    medieval: [{ focus: "france", bounds: "france" }, { bounds: "england" }],
    modern: "map",
  },
  replacements: { "0040": [1010], 1204: [1051, 1052], 1453: [1053] },
  periods: periods.historyPeriods.map(clone),
  articleFallback: { territoryArticles, historicalArticles },
};
write("atlas/manifest.json", manifest);

// ---------- layers ----------
// Extract internal (non-exported) sets from source so migration cannot drift.
const mapLayersSource = fs.readFileSync(path.join(root, "src/history/map-layers.js"), "utf8");
const extractSet = (name) => {
  const m = mapLayersSource.match(new RegExp(`const ${name} = new Set\\(\\[([\\s\\S]*?)\\]\\);`));
  if (!m) throw new Error(`could not extract ${name} from map-layers.js`);
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
};
const layers = {
  artifactEvents: [...mapLayers.artifactEvents],
  militaryEvents: extractSet("militaryEvents"),
  diplomaticEvents: extractSet("diplomaticEvents"),
  battlefieldPlaces: extractSet("battlefieldPlaces"),
  eventSites: {
    camulodunum: ["卡姆洛杜努姆（科尔切斯特）", "铁器时代晚期的部族中心。", "@Camulodunum"],
    "hadrians-wall": ["哈德良长城", "地图标记位于豪斯泰兹罗马堡垒一带。", "哈德良長城"],
    "lindisfarne-raid": ["林迪斯法恩修道院", "位于英格兰东北海岸附近的圣岛。", "林迪斯法恩"],
    "lyon-177": ["三高卢圆形剧场", "位于今里昂的罗马时代遗址。", "@Amphitheatre of the Three Gauls"],
    "polish-independence": ["华沙", "波兰恢复独立时，毕苏斯基在这里接掌军队。", "华沙"],
    versailles: ["凡尔赛宫", "1919 年《凡尔赛条约》的签署地。", "凡尔赛宫"],
    wall: ["柏林墙 · 博恩霍尔默大街", "1989 年柏林墙开放时，这里是率先开放的边境口岸。", "@Bornholmer Straße border crossing"],
  },
  personLocations: mapLayers.personLocations.map(clone),
  shapes: mapLayers.historicalShapes.map(clone),
};
write("atlas/layers.json", layers);

// ---------- images ----------
write("atlas/images.json", clone(images.historyImages));

// ---------- wikipedia ----------
const wiki = {
  people: clone(wikipedia.personArticles),
  events: clone(wikipedia.eventArticles),
  snapshots: clone(wikipedia.snapshotArticles),
  territoryRules: [
    { code: 200, year: 1914, article: historicalArticles.ukIreland },
    { code: 205, maxYear: 1937, article: historicalArticles.irishFreeState },
    { code: 255, year: 1914, article: historicalArticles.germanEmpire },
    { code: 255, year: 1923, article: historicalArticles.weimar },
    { code: 255, year: 1937, article: historicalArticles.naziGermany },
    { code: 260, minYear: 1990, article: territoryArticles[255] },
    { code: 290, maxYear: 1938, article: historicalArticles.secondPolishRepublic },
    { code: 290, minYear: 1939, maxYear: 1989, article: historicalArticles.polishPeopleRepublic },
    { code: 325, maxYear: 1945, article: historicalArticles.kingdomOfItaly },
    { code: 338, maxYear: 1963, article: historicalArticles.colonialMalta },
    { code: 340, year: 1914, article: historicalArticles.kingdomOfSerbia },
    { code: 341, year: 1914, article: historicalArticles.kingdomOfMontenegro },
    { code: 345, maxYear: 1944, article: historicalArticles.kingdomOfYugoslavia },
    { code: 345, minYear: 1945, maxYear: 1991, article: historicalArticles.socialistYugoslavia },
    { code: 345, minYear: 1992, article: historicalArticles.federalYugoslavia },
    { code: 352, maxYear: 1959, article: historicalArticles.britishCyprus },
    { code: 365, year: 1914, article: historicalArticles.russianEmpire },
    { code: 365, minYear: 1915, maxYear: 1990, article: historicalArticles.sovietUnion },
    { code: 395, minYear: 1918, maxYear: 1943, article: historicalArticles.kingdomOfIceland },
    { code: 640, maxYear: 1922, article: historicalArticles.ottomanEmpire },
  ],
};
write("atlas/wikipedia.json", wiki);

// ---------- geometry (byte copy) ----------
const geoFiles = [
  "natural-earth-land.geojson", "aegean-land.geojson", "europe-water.geojson",
  "greece-snapshots.json", "rome-snapshots.json", "persia-snapshots.json",
  "england-snapshots.json", "france-snapshots.json", "europe-snapshots.json",
];
for (const f of geoFiles) {
  fs.copyFileSync(path.join(dataDir, f), path.join(geometryDir, f));
  console.log("copied geometry", f);
}

console.log("MIGRATION DONE");
