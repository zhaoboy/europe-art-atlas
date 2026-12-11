import {
  countryName,
  events as modernEvents,
  people as modernPeople,
  snapshots as modernSnapshots,
  territoryNote,
} from "./history.js";
import {
  englandEvents,
  englandPeople,
  englandSnapshots,
  englandTerritories,
} from "./england.js";
import {
  franceEvents,
  francePeople,
  franceSnapshots,
  franceTerritories,
} from "./france.js";
import { createTerrainLayer } from "./map/terrain.js";
import { createWaterLayer } from "./map/water.js";
import { layoutPinLabels } from "./map/label-layout.js";
import {
  addHistoricalShape,
  createHistoryLayers,
  historyMarkerSize,
  renderHistoryMarkers,
} from "./map/history-layers.js";
import {
  artifactEvents,
  cultureTerritoryCodes,
  eventLayer,
  historicalShapes,
  mapEventPlaces,
  mapPlaceId,
  personLocations,
} from "./history/map-layers.js";
import {
  eventArticles,
  personArticles,
  snapshotArticles,
  territoryArticle,
  wikipediaUrl,
} from "./wikipedia.js";
import {
  greeceEvents,
  greecePeople,
  greecePlaces,
  greeceSnapshots,
  greeceTerritories,
} from "./history/greece.js";
import {
  romeEvents,
  romePeople,
  romePlaces,
  romeSnapshots,
  romeTerritories,
  sharedRomeEvents,
} from "./history/rome.js";
import {
  empireEvents,
  empirePeople,
  empirePlaces,
  empireSnapshots,
  empireTerritories,
} from "./history/roman-empire.js";
import {
  persiaEvents,
  persiaPeople,
  persiaPlaces,
  persiaSharedEvents,
  persiaSnapshots,
  persiaTerritories,
} from "./history/persia.js";
import { historyPeriods } from "./history/periods.js";
import { historyImages } from "./history-images.js";

const mapBounds = L.latLngBounds([
  [33, -25],
  [72, 61],
]);
const englandBounds = L.latLngBounds([
  [49.1, -8.6],
  [58.8, 3.1],
]);
const franceBounds = L.latLngBounds([
  [42.1, -5.6],
  [51.5, 8.7],
]);
const aegeanBounds = L.latLngBounds([
  [34.7, 20.2],
  [41.7, 29.8],
]);
const hellenisticBounds = L.latLngBounds([
  [27.8, 13.5],
  [42.5, 49],
]);
const italyBounds = L.latLngBounds([
  [34.5, 7.8],
  [44.8, 22.3],
]);
const mediterraneanBounds = L.latLngBounds([
  [27.0, -10.5],
  [51.8, 41.8],
]);
const empireBounds = L.latLngBounds([
  [23.5, -11],
  [56, 48],
]);
const persiaBounds = L.latLngBounds([
  [23, 24],
  [44, 75],
]);
const standardPanBounds = L.latLngBounds([
  [21, -42],
  [77, 81],
]);
const romanPanBounds = L.latLngBounds([
  [-12, -42],
  [77, 81],
]);
const persiaPanBounds = L.latLngBounds([
  [8, 2],
  [62, 97],
]);
const ancientByDate = {
  greece: new Map(greeceSnapshots.map((snapshot) => [snapshot.date, snapshot])),
  rome: new Map(
    [...romeSnapshots, ...empireSnapshots].map((snapshot) => [
      snapshot.date,
      snapshot,
    ]),
  ),
  persia: new Map(persiaSnapshots.map((snapshot) => [snapshot.date, snapshot])),
};
const franceByDate = new Map(
  franceSnapshots.map((snapshot) => [snapshot.date, snapshot]),
);
const englandByDate = new Map(
  englandSnapshots.map((snapshot) => [snapshot.date, snapshot]),
);
const medievalDates = new Set([
  ...englandByDate.keys(),
  ...franceByDate.keys(),
]);
const historicalDates = [
  ...new Set([
    ...Object.values(ancientByDate).flatMap((dates) => [...dates.keys()]),
    ...medievalDates,
  ]),
].sort((a, b) => Number(a) - Number(b));
const snapshots = [
  ...historicalDates.map((date) => ({ date })),
  ...modernSnapshots,
];
const modernStart = historicalDates.length;
const events = [
  ...[...romeEvents, ...empireEvents].map((event) => ({
    ...event,
    region: "rome",
  })),
  ...greeceEvents.map((event) => ({ ...event, region: "greece" })),
  ...persiaEvents.map((event) => ({ ...event, region: "persia" })),
  ...englandEvents.map((event) => ({
    ...event,
    region: "england",
    snapshot: englandSnapshots[event.snapshot].date,
  })),
  ...franceEvents.map((event) => ({ ...event, region: "france" })),
  ...modernEvents.map((event) => ({
    ...event,
    snapshot: modernSnapshots[event.snapshot].date,
  })),
].map((event) => ({
  ...event,
  snapshot: snapshots.findIndex(({ date }) => date === event.snapshot),
}));
const people = {
  ...greecePeople,
  ...romePeople,
  ...empirePeople,
  ...persiaPeople,
  ...englandPeople,
  ...francePeople,
  ...modernPeople,
};
const places = {
  ...greecePlaces,
  ...romePlaces,
  ...empirePlaces,
  ...persiaPlaces,
  ...mapEventPlaces(events),
};
const ancientTerritories = {
  ...greeceTerritories,
  ...romeTerritories,
  ...empireTerritories,
  ...persiaTerritories,
};
const map = L.map("map", {
  zoomControl: false,
  attributionControl: false,
  scrollWheelZoom: false,
  zoomSnap: 0.25,
  zoomDelta: 0.75,
  minZoom: 2,
  maxZoom: 7,
  maxBounds: standardPanBounds,
});
const element = (id) => document.getElementById(id);
const slider = element("timeline-slider");
const sliderWrap = document.querySelector(".timeline-slider-wrap");
const details = element("detail-panel");
// 右栏是信息流：取景年卡常驻，当前选中详情另起一块，两张卡各自更新。
const snapshotContext = element("snapshot-context");
const selectionDetail = element("selection-detail");
const eventList = element("event-list");
// 「+N」关联标签的浮层挂在 body 上，不受右栏 overflow 裁切。
let relatedPopover = null;
let relatedPopoverCleanup = null;
const labelPane = map.createPane("country-labels");
labelPane.style.zIndex = 420;
labelPane.style.pointerEvents = "none";
const countryLabels = L.layerGroup().addTo(map);
const historyLayers = createHistoryLayers(
  map,
  element("history-layer-controls"),
  renderMapMarkers,
);

const colors = [
  "#bd9573",
  "#829da9",
  "#b9a77a",
  "#a59bb1",
  "#90a78c",
  "#c49689",
  "#9da7bd",
  "#b3a18d",
];
const countryColors = {
  200: "#9aabb4",
  220: "#849ea9",
  255: "#a796a9",
  260: "#8d99af",
  265: "#a2859e",
  290: "#c2694e",
  300: "#c1a278",
  315: "#92a795",
  325: "#9da58b",
  365: "#a7a087",
  380: "#9aabc0",
  640: "#b6937d",
};
const labels = {
  200: [54.4, -2.4],
  205: [53.4, -8.3],
  220: [46.7, 2.3],
  230: [40.2, -3.5],
  235: [39.4, -8.1],
  255: [51.3, 11.3],
  260: [50.8, 8.9],
  265: [52.6, 11.8],
  290: [52.2, 19.3],
  300: [47.7, 20],
  310: [47, 19.6],
  315: [49.7, 16.1],
  316: [49.9, 15.5],
  317: [48.7, 19.6],
  325: [43.5, 11.7],
  345: [43.9, 20.6],
  350: [39.6, 22.1],
  360: [46, 25.4],
  365: [58, 41],
  369: [49, 31],
  370: [53.7, 28],
  375: [65, 27.2],
  380: [62.8, 16.4],
  385: [62.2, 8.7],
  395: [65.1, -18.7],
  640: [39.4, 32.4],
};
const years = snapshots.map(({ date }, i) =>
  i < modernStart ? Number(date) : Number(date.slice(0, 4)),
);
const periodSnapshots = new Map(
  historyPeriods.map((period) => [
    period,
    years.flatMap((year, i) =>
      period.start <= year && year <= period.end ? [i] : [],
    ),
  ]),
);
const snapshotViews = [
  { region: "greece", label: "希腊视角", dates: ancientByDate.greece },
  { region: "rome", label: "罗马视角", dates: ancientByDate.rome },
  { region: "persia", label: "波斯视角", dates: ancientByDate.persia },
  { region: "england", label: "英格兰视角", dates: englandByDate },
  { region: "france", label: "法国视角", dates: franceByDate },
];
const periodButtons = [];
let shortcutEntries = [];
let ancientData;
let englandData;
let franceData;
let modernData;
let index = 0;
let activePeriod;
let focus = "greece";
let medievalFocus = "england";
let selectedCountry = null;
let selectedEvent = null;
let selectedPerson = null;
let selectedPersonLocation = null;
let selectedPlace = null;
let selectedShape = null;
let historyMarkers = [];
let standardLand;
let detailedLand;
let boundaries = new Map();
// 拖动时间轴时切换更密集：文字过渡与地图飞行动画都更短，避免动画堆积。
let scrubbing = false;
// 首屏加载不播放切换动画，初始化完成后才启用。
let booted = false;
let viewPending = false;
let viewPendingTimer = 0;
// 指针压在滑块上时手柄走连续坐标；松手后才回到离散刻度。
let pointerActive = false;
let pointerFrame = 0;
let pendingPointerX = 0;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let waterOverlay;

// ---- 视图状态与 URL 同步 ----
// 刷新后回到同一取景年、视角与地图视野；链接也可以直接分享当前画面。
// 用 replaceState 而不是 pushState：连续拖动时间轴和地图时不会塞满浏览历史。
const urlLayerIds = [
  "territory",
  "culture",
  "military",
  "events",
  "people",
  "places",
  "routes",
  "terrain",
  "water",
];
const urlViews = new Set([
  "greece",
  "rome",
  "persia",
  "england",
  "france",
  "modern",
]);

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const date = params.get("date");
  const view = params.get("view");
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const zoom = Number(params.get("zoom"));
  const selection = params.get("sel")?.split(":");
  const hasView =
    params.has("lat") &&
    params.has("lng") &&
    params.has("zoom") &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Number.isFinite(zoom);
  return {
    index: snapshots.findIndex((snapshot) => String(snapshot.date) === date),
    focus: urlViews.has(view) ? view : null,
    view: hasView ? { lat, lng, zoom } : null,
    layers: params.has("layers") ? new Set(params.get("layers").split(",")) : null,
    collapsed: params.get("panel") === "collapsed",
    selection:
      ["c", "e", "p", "l"].includes(selection?.[0]) && selection[1]
        ? { type: selection[0], id: selection[1], extra: selection[2] }
        : null,
  };
}

function syncUrl() {
  const params = new URLSearchParams();
  params.set("date", String(snapshots[index].date));
  if (focus !== "modern") params.set("view", focus);
  const center = map.getCenter();
  params.set("lat", center.lat.toFixed(4));
  params.set("lng", center.lng.toFixed(4));
  params.set("zoom", map.getZoom().toFixed(2));
  params.set(
    "layers",
    urlLayerIds.filter((id) => element(`toggle-${id}`)?.checked).join(","),
  );
  if (element("atlas-grid")?.classList.contains("is-collapsed")) {
    params.set("panel", "collapsed");
  }
  const selected = selectedPerson
    ? ["p", selectedPerson, selectedEvent?.id].filter(Boolean)
    : selectedEvent?.id
      ? ["e", selectedEvent.id]
      : selectedPlace
        ? ["l", selectedPlace]
        : selectedCountry !== null
          ? ["c", selectedCountry]
          : null;
  if (selected) params.set("sel", selected.join(":"));
  const search = `?${params}`;
  if (search !== window.location.search) {
    history.replaceState(null, "", `${window.location.pathname}${search}`);
  }
}

// URL 中的图层状态在首屏渲染前应用，避免先按默认图层建好标记再重建。
function applyUrlLayers(layers) {
  if (!layers) return;
  for (const id of urlLayerIds) {
    const input = element(`toggle-${id}`);
    if (!input || input.disabled || input.checked === layers.has(id)) continue;
    input.checked = layers.has(id);
    if (id === "terrain" || id === "water") {
      // 交给 connectOverlay 注册的监听器处理，图例和标注同步更新。
      input.dispatchEvent(new Event("change"));
    } else if (input.checked) {
      historyLayers[id].group.addTo(map);
    } else {
      map.removeLayer(historyLayers[id].group);
    }
  }
}

function restorePanel(collapsed) {
  const grid = element("atlas-grid");
  grid.classList.toggle("is-collapsed", collapsed);
  const toggle = element("detail-toggle");
  toggle.textContent = collapsed ? "收起全图" : "查看全图";
  toggle.setAttribute("aria-expanded", String(!collapsed));
  map.invalidateSize();
}

function restoreSelection(selection) {
  if (!selection) return;
  const { type, id, extra } = selection;
  if (type === "c") {
    const code = Number(id);
    if (Number.isInteger(code) && boundaries.has(code)) selectedCountry = code;
  } else if (type === "e") {
    const event = events.find(({ id: eventId }) => eventId === id);
    if (event) selectedEvent = event;
  } else if (type === "p") {
    // 人物详情需要关联事件才能渲染，缺事件时退回该年份收录的第一条。
    const event =
      events.find(({ id: eventId }) => eventId === extra) ??
      events.find(
        ({ snapshot, people: peopleIds }) =>
          snapshot === index && peopleIds?.includes(id),
      );
    if (people[id] && event) {
      selectedPerson = id;
      selectedEvent = event;
    }
  } else if (type === "l") {
    if (places[id]) selectedPlace = id;
  }
  if (selectedCountry !== null || selectedEvent || selectedPerson || selectedPlace) {
    renderSelection();
  }
}

function isMedieval() {
  return focus === "england" || focus === "france";
}

function isAncient() {
  return Object.hasOwn(ancientByDate, focus);
}

function focusAt(snapshot, preferred = focus) {
  if (snapshot >= modernStart) return "modern";
  const { date } = snapshots[snapshot];
  if (ancientByDate[preferred]?.has(date)) return preferred;
  if (medievalDates.has(date) && ["england", "france"].includes(preferred))
    return preferred;
  return (
    Object.keys(ancientByDate).find((region) => ancientByDate[region].has(date)) ??
    medievalFocus
  );
}

function eventInRegion(event, region = focus) {
  return (
    event.region === region ||
    (region === "rome" && sharedRomeEvents.has(event.id)) ||
    (region === "persia" && Object.hasOwn(persiaSharedEvents, event.id))
  );
}

function eventCountries(event) {
  return (
    (focus === "persia" ? persiaSharedEvents[event.id] : null) ?? event.countries
  );
}

function eventsAtSnapshot() {
  return events.filter(
    (event) =>
      event.snapshot === index && (!isAncient() || eventInRegion(event)),
  );
}

function overview(snapshot = index, preferred = focus) {
  const base = snapshots[snapshot];
  const region = focusAt(snapshot, preferred);
  const { date } = base;
  return (
    ancientByDate[region]?.get(date) ??
    (region === "france" ? franceByDate.get(date) : null) ??
    englandByDate.get(date) ??
    franceByDate.get(date) ??
    base
  );
}

function displayDate(snapshot = index) {
  if (years[snapshot] < 0) return `公元前 ${-years[snapshot]} 年`;
  return snapshot < modernStart
    ? `${years[snapshot]} 年`
    : snapshots[snapshot].date;
}

function territoryName(code) {
  if (isAncient()) return ancientTerritories[code].name;
  return isMedieval()
    ? boundaries.get(code).feature.properties.name
    : countryName(code, years[index]);
}

function button(label, className, onClick) {
  const control = document.createElement("button");
  control.type = "button";
  control.textContent = label;
  control.className = className;
  control.addEventListener("click", onClick);
  return control;
}

// 详情里的跳转标签：胶囊外形、前置实心图标、尾部细箭头。图标沿用地图图层
// 面板的 SVG path 画法，地点用定位针、人物用半身像。
const tagIconPaths = {
  place:
    "M12 2.2c-3.9 0-7 3.08-7 6.88 0 4.92 5.9 11.35 6.38 11.85a.87.87 0 0 0 1.24 0c.48-.5 6.38-6.93 6.38-11.85 0-3.8-3.1-6.88-7-6.88Zm0 9.45a2.57 2.57 0 1 1 0-5.14 2.57 2.57 0 0 1 0 5.14Z",
  person:
    "M12 3a4.1 4.1 0 1 1 0 8.2A4.1 4.1 0 0 1 12 3Zm0 10c4.9 0 8 2.6 8 6v2H4v-2c0-3.4 3.1-6 8-6Z",
  back: "M10.4 5 3.4 12l7 7 1.4-1.4-4.6-4.6H20v-2H7.2l4.6-4.6L10.4 5Z",
};

function iconSvg(kind) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "tag-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", tagIconPaths[kind]);
  path.setAttribute("fill-rule", "evenodd");
  svg.append(path);
  return svg;
}

function chevronSvg() {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "tag-chevron");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", "m9 5 7 7-7 7");
  svg.append(path);
  return svg;
}

function action(label, kind, onClick, extraClass = "") {
  const control = document.createElement("button");
  control.type = "button";
  control.className = `detail-action detail-tag tag-${kind}${extraClass ? ` ${extraClass}` : ""}`;
  control.append(iconSvg(kind), item("span", label, "tag-label"));
  // 返回按钮的图标本身已指明动作，不再重复画右箭头。
  if (kind !== "back") control.append(chevronSvg());
  control.addEventListener("click", onClick);
  return control;
}

function tags(...buttons) {
  const row = document.createElement("div");
  row.className = "detail-tags";
  row.append(...buttons);
  return row;
}

function item(tag, content, className = "") {
  const node = document.createElement(tag);
  node.textContent = content;
  node.className = className;
  return node;
}

function wikipediaLink(article) {
  const link = item("a", "WIKI ↗", "source-link summary-source-link");
  link.href = wikipediaUrl(article);
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

// 链接接在简介文字末尾，与正文同一段落，不单独占一行。
// 不换行空格让第一个链接始终跟着简介最后一个字；后续链接之间用普通空格分隔。
function summaryParagraph(text, ...links) {
  const paragraph = item("p", text);
  if (text) paragraph.append("\u00a0");
  links.filter(Boolean).forEach((link, linkIndex) => {
    if (linkIndex > 0) paragraph.append(" ");
    paragraph.append(link);
  });
  return paragraph;
}

function viewBounds() {
  if (focus === "persia") return persiaBounds;
  if (isAncient()) {
    if (focus === "rome" && years[index] >= -9) return empireBounds;
    if (focus === "rome")
      return years[index] <= -241 ? italyBounds : mediterraneanBounds;
    return years[index] < -334 ? aegeanBounds : hellenisticBounds;
  }
  if (isMedieval()) return focus === "france" ? franceBounds : englandBounds;
  return mapBounds;
}

function resetView() {
  // 缩放动画进行中先排队，等结束再按最新的取景范围重算，避免动画互相打断。
  if (map.getPane("mapPane").classList.contains("leaflet-zoom-anim")) {
    if (!viewPending) {
      viewPending = true;
      const resume = () => {
        if (!viewPending) return;
        clearTimeout(viewPendingTimer);
        viewPending = false;
        resetView();
      };
      map.once("zoomend", resume);
      // 兜底：zoomend 万一没派发，也不能让之后的切换一直被挡住。
      viewPendingTimer = setTimeout(resume, 600);
    }
    return;
  }
  // 只有取景范围真的变了才会走到这里（同一视角内拖动不触发），
  // 所以拖动中也敢开动画：跨希腊/罗马/波斯视角时地图平滑飞过去，
  // 只是时长短一些，避免在连续切换时拖尾。缩放过渡由 Leaflet CSS 固定
  // 为 0.25s，这里的 duration 只影响平移部分，不宜设太长以免两段式。
  const animated = booted && !reducedMotion.matches;
  map.fitBounds(viewBounds(), {
    padding: [12, 14],
    animate: animated,
    duration: scrubbing ? 0.25 : 0.35,
    easeLinearity: 0.25,
  });
}

function colorFor(code) {
  return (
    ancientTerritories[code]?.color ??
    englandTerritories[code]?.color ??
    franceTerritories[code]?.[0] ??
    countryColors[code] ??
    colors[(code * 13) % colors.length]
  );
}

function countryStyle(code, hovered = false) {
  const selected = selectedCountry === code;
  const emphasized = selected || hovered;
  const className = scrubbing
    ? "history-boundary history-boundary-soft"
    : "history-boundary";
  if (cultureTerritoryCodes.has(code)) {
    return {
      className,
      color: "#726187",
      dashArray: "4 4",
      weight: emphasized ? 1 : 0.65,
      fillColor: "#89739d",
      fillOpacity: emphasized ? 0.46 : 0.28,
    };
  }
  return {
    className,
    color: selected ? "#65736e" : "#566561",
    dashArray: index < modernStart ? "4 3" : null,
    weight: emphasized ? 1 : 0.65,
    fillColor: colorFor(code),
    fillOpacity: emphasized ? 1 : 0.84,
  };
}

function historySource({ source, publisher }, inline = false) {
  const link = item(
    "a",
    `${publisher ?? "资料来源"} ↗`,
    `source-link ${inline ? "summary-source-link" : "wikipedia-link"}`,
  );
  link.href = source;
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

// 各专题的资料来源统一跟在对应简介/WIKI 后面，同段内联，不另起一行。
function sourceLink(record) {
  return record?.source ? historySource(record, true) : null;
}

// 事件与人物配图统一来自 Wikimedia Commons，页面只负责叠一层滤镜和署名。
function historyImage(kind, key, className = "", withCredit = true, label = "") {
  const record = historyImages[kind]?.[key];
  if (!record) return null;
  const frame = item("span", "", `history-image ${className}`.trim());
  const image = document.createElement("img");
  image.src = record.src;
  image.alt = label ? `${label}配图` : "历史配图";
  image.loading = "lazy";
  image.decoding = "async";
  frame.append(image);
  if (withCredit && record.fileUrl) {
    const caption = item("span", "", "history-image-credit");
    const link = item("a", "图源 ↗", "history-image-source");
    link.href = record.fileUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.title = record.credit || "Wikimedia Commons";
    caption.append(link);
    frame.append(caption);
  }
  return frame;
}

// 事件/人物详情沿用取景年卡的竖图规则：标题不动，图与描述左右并排，标签另起一行。
function appendDetailBody(container, image, record, paragraphs, tagRow) {
  const portrait = !!image && !!record && record.height > record.width * 1.05;
  container.classList.toggle("is-portrait", portrait);
  if (portrait) {
    const row = item("div", "", "detail-portrait-row");
    row.append(image, ...paragraphs);
    container.append(row);
  } else {
    if (image) container.append(image);
    container.append(...paragraphs);
  }
  if (tagRow) container.append(tagRow);
}

function renderSelectionDetail() {
  const event = selectedEvent;
  const person = people[selectedPerson];
  const place = places[selectedPlace];
  selectionDetail.replaceChildren();
  selectionDetail.classList.remove("is-portrait");
  if (selectedShape) {
    const { layer, date, title, summary, person, event: eventId } = selectedShape;
    selectionDetail.append(
      item("p", `${historyLayers[layer].name} · ${date}`, "eyebrow"),
      item("h3", title),
      summaryParagraph(summary, sourceLink(selectedShape)),
    );
    if (person) {
      const relatedEvent = eventsAtSnapshot().find(({ id }) => id === eventId);
      selectionDetail.append(
        tags(
          action(people[person].name, "person", () =>
            openPerson(person, relatedEvent),
          ),
        ),
      );
    }
    return;
  }
  if (person) {
    selectionDetail.append(
      item("p", person.original, "eyebrow"),
      item("h3", person.name),
    );
    const personImage = historyImage(
      "people",
      selectedPerson,
      "selection-image",
      true,
      person.name,
    );
    const paragraphs = [
      summaryParagraph(
        person.summary,
        wikipediaLink(person.article ?? personArticles[selectedPerson]),
        sourceLink(person),
      ),
    ];
    if (selectedPersonLocation) {
      paragraphs.push(
        summaryParagraph(
          selectedPersonLocation.label,
          sourceLink(selectedPersonLocation),
        ),
      );
    } else {
      paragraphs.push(item("p", `活动地点 · ${event.place}`));
    }
    appendDetailBody(
      selectionDetail,
      personImage,
      historyImages.people?.[selectedPerson],
      paragraphs,
      tags(
        action(event.title, "back", () => {
          selectedPerson = null;
          selectedPersonLocation = null;
          renderSelection();
          details.focus({ preventScroll: true });
        }),
      ),
    );
    return;
  }
  if (event) {
    selectionDetail.append(
      item(
        "p",
        [event.date, event.category ?? event.place].join(" · "),
        "eyebrow",
      ),
      item("h3", event.title),
    );
    const eventImage = historyImage(
      "events",
      event.id,
      "selection-image",
      true,
      event.title,
    );
    const eventParagraphs = [
      summaryParagraph(
        event.summary,
        wikipediaLink(event.article ?? eventArticles[event.id]),
        sourceLink(event),
      ),
    ];
    const eventTags = [];
    const placeId = event.placeId ?? mapPlaceId(event);
    // 图标已经表明「地点」，不再叠「地点 ·」文字前缀。
    if (placeId) {
      eventTags.push(
        action(
          places[placeId].name,
          "place",
          () => openPlace(placeId),
          "tag-primary",
        ),
      );
    }
    // 事件详情里的关联人物同样只留首个胶囊，其余收进「+N」浮层，
    // 与取景年卡的关联标签保持一致；点人物后仍回到同一事件。
    const openEventPerson = (id) => {
      selectedPerson = id;
      selectedPersonLocation = null;
      renderSelection();
      details.focus({ preventScroll: true });
    };
    const personIds = event.people ?? [];
    if (personIds.length) {
      eventTags.push(
        action(
          people[personIds[0]].name,
          "person",
          () => openEventPerson(personIds[0]),
          "tag-primary",
        ),
      );
      const otherPeople = personIds.slice(1).map((id) => ({
        name: people[id].name,
        note: people[id].original ?? "历史人物",
        open: () => openEventPerson(id),
      }));
      if (otherPeople.length) {
        eventTags.push(relatedMoreButton("person", otherPeople));
      }
    }
    appendDetailBody(
      selectionDetail,
      eventImage,
      historyImages.events?.[event.id],
      eventParagraphs,
      tags(...eventTags),
    );
    return;
  }
  if (place) {
    selectionDetail.append(
      item("p", "历史地点", "eyebrow"),
      item("h3", place.name),
      summaryParagraph(
        place.summary,
        wikipediaLink(place.article),
        sourceLink(place),
      ),
    );
    return;
  }
  const country = boundaries.get(selectedCountry);
  if (country) {
    let dateKind = index < modernStart ? "范围示意" : "地图取景日";
    if (cultureTerritoryCodes.has(selectedCountry)) dateKind = "文化范围示意";
    selectionDetail.append(
      item("p", `${displayDate()} · ${dateKind}`, "eyebrow"),
      item("h3", territoryName(selectedCountry)),
    );
    const french = franceTerritories[selectedCountry];
    const ancient = ancientTerritories[selectedCountry];
    const note =
      ancient?.note ??
      french?.[2] ??
      englandTerritories[selectedCountry]?.note ??
      territoryNote(selectedCountry, years[index]);
    selectionDetail.append(
      summaryParagraph(
        note ?? "",
        wikipediaLink(
          ancient?.article ??
            french?.[1] ??
            territoryArticle(selectedCountry, years[index]),
        ),
        sourceLink(ancient?.source ? ancient : overview()),
      ),
    );
    return;
  }
  // 没有选中项时右栏只留常驻的取景年卡，不再重复一份取景年信息。
}

// 关联地点、人物超过一个时只展示当前（或首个）胶囊，其余收进「+N」浮层。
// 浮层用固定定位挂在 body 上：右栏本身可滚动且窄于浮层，放在里面会被裁切。
function closeRelatedPopover() {
  if (!relatedPopover) return;
  relatedPopover.remove();
  relatedPopover = null;
  relatedPopoverCleanup?.();
  relatedPopoverCleanup = null;
  for (const anchor of document.querySelectorAll(
    '.tag-more[aria-expanded="true"]',
  )) {
    anchor.setAttribute("aria-expanded", "false");
  }
}

function positionRelatedPopover(popover, anchor) {
  const rect = anchor.getBoundingClientRect();
  const width = popover.offsetWidth;
  const height = popover.offsetHeight;
  const gap = 8;
  const left = Math.max(
    gap,
    Math.min(rect.left - 12, window.innerWidth - width - gap),
  );
  const below = rect.bottom + gap;
  const top =
    below + height <= window.innerHeight - gap
      ? below
      : Math.max(gap, rect.top - height - gap);
  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
  popover.style.setProperty(
    "--arrow-x",
    `${Math.max(16, Math.min(rect.left + rect.width / 2 - left, width - 16))}px`,
  );
  popover.classList.toggle("is-above", top < rect.top);
}

function openRelatedPopover(anchor, kind, entries) {
  closeRelatedPopover();
  const title = kind === "place" ? "其他相关地点" : "其他相关人物";
  const popover = document.createElement("div");
  popover.className = "related-popover";
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", title);
  popover.anchor = anchor;

  const heading = document.createElement("div");
  heading.className = "related-popover-heading";
  heading.append(iconSvg(kind), item("span", title));
  const header = document.createElement("div");
  header.className = "related-popover-header";
  header.append(heading, item("span", `共${entries.length}个`, "related-popover-count"));

  const list = document.createElement("div");
  list.className = "related-popover-list";
  for (const entry of entries) {
    const row = button("", "related-popover-item", () => {
      closeRelatedPopover();
      entry.open();
    });
    const text = document.createElement("span");
    text.className = "related-item-text";
    text.append(
      item("span", entry.name, "related-item-name"),
      item("span", entry.note, "related-item-note"),
    );
    row.append(iconSvg(kind), text, chevronSvg());
    list.append(row);
  }
  popover.append(header, list);
  document.body.append(popover);
  positionRelatedPopover(popover, anchor);
  anchor.setAttribute("aria-expanded", "true");
  relatedPopover = popover;

  const onPointerDown = (event) => {
    if (!popover.contains(event.target) && !anchor.contains(event.target)) {
      closeRelatedPopover();
    }
  };
  const onKeyDown = (event) => {
    if (event.key !== "Escape") return;
    closeRelatedPopover();
    anchor.focus({ preventScroll: true });
  };
  const onLayoutChange = () => closeRelatedPopover();
  // 切换取景年时详情栏有 0.34s 淡入位移，浮层若在动画中打开，等动画结束
  // 再按最终位置校正一次，避免小箭头偏离「+N」胶囊。
  const onDetailAnimationEnd = () => {
    if (relatedPopover === popover) positionRelatedPopover(popover, anchor);
  };
  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("resize", onLayoutChange);
  window.addEventListener("scroll", onLayoutChange, true);
  details.addEventListener("animationend", onDetailAnimationEnd);
  relatedPopoverCleanup = () => {
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("resize", onLayoutChange);
    window.removeEventListener("scroll", onLayoutChange, true);
    details.removeEventListener("animationend", onDetailAnimationEnd);
  };
  list.querySelector(".related-popover-item")?.focus({ preventScroll: true });
}

function relatedMoreButton(kind, entries) {
  const control = button(`+${entries.length}`, "detail-action detail-tag tag-more", () => {
    if (relatedPopover?.anchor === control) closeRelatedPopover();
    else openRelatedPopover(control, kind, entries);
  });
  control.setAttribute("aria-haspopup", "dialog");
  control.setAttribute("aria-expanded", "false");
  control.dataset.relatedKind = kind;
  control.append(chevronSvg());
  return control;
}

// 取景年卡固定在右栏第一条：拖动时间轴时随年份与视角刷新，点开事件、地点或
// 人物后仍留在信息流里。下面的选中详情是另一张卡，两张卡各自更新互不覆盖。
function snapshotContextTags() {
  // 汇总该取景点所有事件的地点与人物，再补上专题自带的地点。人物记下首次
  // 出现的事件，点开后人物详情里的「返回事件」才有目标。
  const placeIds = [];
  const personEvents = [];
  const placeNotes = new Map();
  const seenPlaces = new Set();
  const seenPeople = new Set();
  for (const event of eventsAtSnapshot()) {
    const placeId = event.placeId ?? mapPlaceId(event);
    if (placeId && places[placeId] && !seenPlaces.has(placeId)) {
      seenPlaces.add(placeId);
      placeIds.push(placeId);
      placeNotes.set(placeId, event.title ?? "历史地点");
    }
    for (const id of event.people ?? []) {
      if (!people[id] || seenPeople.has(id)) continue;
      seenPeople.add(id);
      personEvents.push([id, event]);
    }
  }
  for (const placeId of overview().placeIds ?? []) {
    if (placeId && places[placeId] && !seenPlaces.has(placeId)) {
      seenPlaces.add(placeId);
      placeIds.push(placeId);
      placeNotes.set(placeId, "历史地点");
    }
  }
  const controls = [];
  const currentPlace =
    selectedPlace && seenPlaces.has(selectedPlace) ? selectedPlace : placeIds[0];
  if (currentPlace) {
    const control = action(
      places[currentPlace].name,
      "place",
      () => openPlace(currentPlace),
      "tag-primary",
    );
    if (selectedPlace === currentPlace)
      control.setAttribute("aria-pressed", "true");
    controls.push(control);
  }
  const otherPlaces = placeIds
    .filter((id) => id !== currentPlace)
    .map((id) => ({
      name: places[id].name,
      note: placeNotes.get(id) ?? "历史地点",
      open: () => openPlace(id),
    }));
  if (otherPlaces.length) controls.push(relatedMoreButton("place", otherPlaces));

  const currentPerson =
    selectedPerson && seenPeople.has(selectedPerson)
      ? personEvents.find(([id]) => id === selectedPerson)
      : personEvents[0];
  if (currentPerson) {
    const [id, event] = currentPerson;
    const control = action(
      people[id].name,
      "person",
      () => openPerson(id, event),
      "tag-primary",
    );
    if (selectedPerson === id) control.setAttribute("aria-pressed", "true");
    controls.push(control);
  }
  const otherPeople = personEvents
    .filter((entry) => entry !== currentPerson)
    .map(([id, event]) => ({
      name: people[id].name,
      note: people[id].original ?? "历史人物",
      open: () => openPerson(id, event),
    }));
  if (otherPeople.length) controls.push(relatedMoreButton("person", otherPeople));
  return controls;
}

// 点击折叠后的取景年行，回到「完整取景年卡 + 当前取景相关事件」的初始状态。
function clearSelection() {
  selectedShape = null;
  selectedCountry = null;
  selectedPlace = null;
  selectedEvent = null;
  selectedPerson = null;
  selectedPersonLocation = null;
  renderSelection();
  details.focus({ preventScroll: true });
}

// 取景年配图按「视角:日期」存，同一年在希腊/罗马/波斯视角下主题可能不同；
// overview() 有跨视角回退，因此按实际命中的快照对象反查来源。
function snapshotImageKey(snapshot) {
  const date = snapshots[index].date;
  const region = focusAt(index);
  if (ancientByDate[region]?.get(date) === snapshot) return `${region}:${date}`;
  for (const [key, map] of Object.entries(ancientByDate)) {
    if (map.get(date) === snapshot) return `${key}:${date}`;
  }
  if (englandByDate.get(date) === snapshot) return `england:${date}`;
  if (franceByDate.get(date) === snapshot) return `france:${date}`;
  return `modern:${date}`;
}

function renderSnapshotContext(compact = false) {
  const snapshot = overview();
  snapshotContext.classList.remove("is-portrait");
  if (compact) {
    // 有选中项时上半部分折成一行：只留时间与取景标题，取代原来的大标题与标签。
    const control = button("", "snapshot-context-compact", clearSelection);
    control.append(
      item("span", `${displayDate()} · ${snapshot.title}`, "compact-label"),
    );
    snapshotContext.replaceChildren(control);
    return;
  }
  const contextLinks = [
    wikipediaLink(snapshot.article ?? snapshotArticles[snapshot.date]),
  ];
  // 来源链接紧跟 WIKI，同段内联，不另起一行。
  if (snapshot?.source) contextLinks.push(historySource(snapshot, true));
  const eyebrow = item(
    "p",
    `${displayDate()} · ${index < modernStart ? "地图取景年" : "地图取景日"}`,
    "eyebrow",
  );
  const heading = item("h3", snapshot.title);
  const summary = summaryParagraph(
    snapshot.summary ?? "选择一个政权查看边界，或打开下面的相关事件。",
    ...contextLinks,
  );
  const contextTags = snapshotContextTags();
  const tagRow = contextTags.length ? tags(...contextTags) : null;
  const imageKey = snapshotImageKey(snapshot);
  const imageRecord = historyImages.snapshots?.[imageKey];
  const snapshotImage = historyImage(
    "snapshots",
    imageKey,
    "snapshot-image",
    true,
    snapshot.title,
  );
  // 竖版画作/肖像在 118px 横条里会被裁成头像：标题与日期仍在顶部不动，
  // 竖图与简介左右并排，标签在下方独占一行。
  const portrait =
    !!snapshotImage &&
    !!imageRecord &&
    imageRecord.height > imageRecord.width * 1.05;
  snapshotContext.classList.toggle("is-portrait", portrait);
  const children = [eyebrow, heading];
  if (portrait) {
    const row = item("div", "", "snapshot-portrait-row");
    row.append(snapshotImage, summary);
    children.push(row);
  } else {
    if (snapshotImage) children.push(snapshotImage);
    children.push(summary);
  }
  if (tagRow) children.push(tagRow);
  snapshotContext.replaceChildren(...children);
}

function showDetails() {
  // 切换取景年或选中项后，旧的浮层锚点已经不在 DOM 里，直接关掉。
  closeRelatedPopover();
  // 先定选中详情是否为空，再决定取景年卡展开还是折叠，避免多出一层标题。
  renderSelectionDetail();
  const compact = selectionDetail.childElementCount > 0;
  selectionDetail.classList.toggle("after-compact", compact);
  renderSnapshotContext(compact);
}

function revealDetails() {
  details.focus({ preventScroll: true });
  details.scrollIntoView({ block: "nearest" });
}

function renderEvents() {
  const person = people[selectedPerson];
  const related =
    person || selectedPlace || selectedCountry
      ? events.filter((event) => {
          if (person) return event.people.includes(selectedPerson);
          if (selectedPlace) {
            return (event.placeId ?? mapPlaceId(event)) === selectedPlace;
          }
          return (
            eventCountries(event).includes(selectedCountry) &&
            (!isAncient() || eventInRegion(event))
          );
        })
      : eventsAtSnapshot();
  if (isMedieval()) {
    related.sort(
      (a, b) => Number(b.region === focus) - Number(a.region === focus),
    );
  } else {
    related.sort((a, b) => a.snapshot - b.snapshot);
  }
  eventList.replaceChildren();
  element("event-list-title").textContent = person
    ? "该人物的相关事件"
    : selectedPlace
      ? "该地点的相关事件"
      : "相关事件";
  if (!related.length) {
    eventList.append(item("p", "暂无相关事件。", "event-desc"));
    return;
  }
  for (const event of related) {
    const card = button("", "event-card", () => openEvent(event, true));
    card.setAttribute("aria-pressed", String(event === selectedEvent));
    const thumbnail = historyImage(
      "events",
      event.id,
      "event-card-image",
      false,
      event.title,
    );
    if (thumbnail) {
      card.classList.add("has-image");
      card.append(thumbnail);
    }
    card.append(
      item("span", event.date, "event-year"),
      item("span", event.title, "event-title"),
      item("span", event.place, "event-desc"),
    );
    eventList.append(card);
  }
}

function openCountry(code) {
  selectedShape = null;
  selectedCountry = code;
  selectedPlace = null;
  selectedEvent = null;
  selectedPerson = null;
  renderSelection();
  revealDetails();
}

function locate(position) {
  map.setView(position, Math.max(map.getZoom(), 4.75), { animate: false });
}

function openPlace(id) {
  selectedShape = null;
  selectedPlace = id;
  selectedCountry = null;
  selectedEvent = null;
  selectedPerson = null;
  renderSelection();
  locate(places[id].position);
  revealDetails();
}

function openEvent(event, fromList = false) {
  selectedShape = null;
  if ((event.placeId ?? mapPlaceId(event)) !== selectedPlace) {
    selectedPlace = null;
  }
  selectedEvent = event;
  selectedPerson = null;
  selectedPersonLocation = null;
  selectedCountry = eventCountries(event).includes(selectedCountry)
    ? selectedCountry
    : null;
  const region =
    ancientByDate[event.region] && !eventInRegion(event) ? event.region : focus;
  if (event.snapshot !== index || region !== focus) {
    showSnapshot(event.snapshot, true, region);
  } else renderSelection();
  locate(event.position);
  if (!fromList) revealDetails();
  else details.focus({ preventScroll: true });
}

function openPerson(id, event, location = null) {
  selectedShape = null;
  selectedCountry = null;
  selectedPlace = null;
  selectedEvent = event;
  selectedPerson = id;
  selectedPersonLocation = location;
  renderSelection();
  revealDetails();
}

function openShape(shape) {
  selectedCountry = null;
  selectedPlace = null;
  selectedEvent = null;
  selectedPerson = null;
  selectedShape = shape;
  renderSelection();
  revealDetails();
}

// 地图上的浮层控件同样占空间，点标文字和水系名称都要绕开它们。
function mapOverlayBoxes() {
  const rect = map.getContainer().getBoundingClientRect();
  const layerMenu = document.querySelector(".map-layers");
  const boxes = [];
  for (const selector of [
    ".map-caption",
    ".map-controls",
    ".map-layer-panel",
    ".map-legend",
    ".detail-toggle", // 右边缘中缝的折叠标签，同样占地图空间
  ]) {
    // 图层按钮已移入 header，不占地图空间；面板只在展开时才遮挡地图
    if (selector === ".map-layer-panel" && !layerMenu?.open) continue;
    const overlay = document.querySelector(selector);
    if (!overlay) continue;
    const area = overlay.getBoundingClientRect();
    if (!area.width) continue;
    boxes.push({
      x: area.left - rect.left + area.width / 2,
      y: area.top - rect.top + area.height / 2,
      width: area.width + 4,
      height: area.height + 4,
    });
  }
  return boxes;
}

function refreshLabels() {
  countryLabels.clearLayers();
  const zoom = map.getZoom();
  const overlayBoxes = mapOverlayBoxes();
  // 先给相邻点标的地名文字挑不互相遮挡的方向，再用摆好的真实矩形占位，
  // 国名／文化区标签与河湖名称随后按这些矩形避让。
  const occupied = layoutPinLabels(
    map,
    historyMarkers,
    overlayBoxes,
    historyMarkerSize,
  );
  if (index < modernStart) {
    for (const [code, layer] of boundaries) {
      const position = layer.feature.properties.label;
      const id = cultureTerritoryCodes.has(code) ? "culture" : "territory";
      if (position && map.hasLayer(historyLayers[id].group)) {
        positionForLabel(code, position);
      }
    }
  } else if (map.hasLayer(historyLayers.territory.group)) {
    for (const [code, position] of Object.entries(labels)) {
      const countryCode = Number(code);
      if (!boundaries.has(countryCode)) continue;
      if (countryCode === 290 && years[index] < 1940)
        positionForLabel(countryCode, [52.1, 24.7]);
      else positionForLabel(countryCode, position);
    }
  }
  if (waterOverlay && map.hasLayer(waterOverlay.layer)) {
    waterOverlay.refreshLabels([...occupied, ...overlayBoxes]);
  }

  function positionForLabel(code, position) {
    const name = territoryName(code);
    const point = map.latLngToContainerPoint(position);
    const width = name.length * 11;
    if (
      zoom < 4 &&
      [205, 235, 265, 310, 315, 316, 317, 345, 350, 370].includes(code)
    )
      return;
    if (
      occupied.some(
        (box) =>
          Math.abs(box.x - point.x) < (box.width + width) / 2 &&
          Math.abs(box.y - point.y) < 17,
      )
    )
      return;
    occupied.push({ x: point.x, y: point.y, width, height: 18 });
    L.marker(position, {
      pane: "country-labels",
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: "country-label",
        html: item("span", name),
        iconSize: [width, 16],
      }),
    }).addTo(countryLabels);
  }
}

function renderSelection() {
  for (const [code, boundary] of boundaries) {
    boundary.setStyle(countryStyle(code));
  }
  boundaries.get(selectedCountry)?.bringToFront();
  showDetails();
  renderEvents();
  renderMapMarkers();
  syncUrl();
}

function renderMapMarkers() {
  for (const { marker, group } of historyMarkers) group.removeLayer(marker);
  const entries = [];
  const snapshotEvents = eventsAtSnapshot();
  const markedPlaces = new Set();
  const personEntries = new Map();
  function addPlaceMarker(placeId) {
    if (!placeId || markedPlaces.has(placeId)) return;
    markedPlaces.add(placeId);
    const place = places[placeId];
    entries.push({
      layer: "places",
      position: place.position,
      tooltip: place.name,
      label: place.name,
      active:
        selectedPlace === placeId ||
        (selectedEvent && mapPlaceId(selectedEvent) === placeId),
      open: () => openPlace(placeId),
    });
  }
  for (const event of snapshotEvents) {
    addPlaceMarker(mapPlaceId(event));
    entries.push({
      layer: eventLayer(event),
      icon: artifactEvents.has(event.id) ? "artifact" : undefined,
      position: event.position,
      tooltip: `${event.title} · ${event.date}`,
      active: selectedEvent === event && !selectedPerson,
      open: () => openEvent(event),
    });
    for (const id of event.people) {
      const key = `${id}:${event.position.join(",")}`;
      if (personEntries.has(key) && event !== selectedEvent) continue;
      personEntries.set(key, {
        layer: "people",
        position: event.position,
        tooltip: `${people[id].name} · ${event.place}`,
        active:
          selectedPerson === id &&
          selectedEvent === event &&
          !selectedPersonLocation,
        open: () => openPerson(id, event),
      });
    }
  }
  for (const placeId of overview().placeIds ?? []) addPlaceMarker(placeId);
  entries.push(...personEntries.values());
  for (const location of personLocations) {
    const event = snapshotEvents.find(({ id }) => id === location.event);
    if (!event) continue;
    entries.push({
      layer: "people",
      position: location.position,
      tooltip: `${people[location.person].name} · ${location.label}`,
      active: selectedPerson === location.person && selectedPersonLocation === location,
      open: () => openPerson(location.person, event, location),
    });
  }
  const populated = new Set(entries.map(({ layer }) => layer));
  for (const [id, { group, status }] of Object.entries(historyLayers)) {
    status.hidden = populated.has(id) || group.getLayers().length > 0;
  }
  historyMarkers = renderHistoryMarkers(historyLayers, map, entries);
  const territoryVisible = map.hasLayer(historyLayers.territory.group);
  element("legend-england").hidden = index >= modernStart || !territoryVisible;
  element("legend-poland").hidden = index < modernStart || !territoryVisible;
  element("legend-missing").hidden = !territoryVisible;
  refreshLabels();
}

function snapshotFeatures(date) {
  const readFeatures = (data, year) =>
    data.snapshots[year].map((id) => data.features[id]);
  if (isAncient()) return readFeatures(ancientData[focus], date);
  if (!isMedieval()) return readFeatures(modernData, date);
  const englandDate = englandDateAt(date);
  const replaced =
    {
      "0486": [1010],
      1204: [1051, 1052],
      1453: [1053],
    }[date] ?? [];
  return [
    ...readFeatures(englandData, englandDate).filter(
      ({ properties }) => !replaced.includes(properties.code),
    ),
    ...readFeatures(franceData, date),
  ];
}

function englandDateAt(date) {
  return englandSnapshots.findLast((snapshot) => snapshot.date <= date).date;
}

// 主题词改造成阶段内快跳：在本阶段的取景点里，挑最接近该子阶段代表年份的一张。
// 指定了地图视角时，优先只在该视角存在的年份里挑，保证「波斯」「罗马共和国」
// 等跳过去后看到的不是同一年份的另一个专题。
function shortcutTarget(period, theme) {
  const available = periodSnapshots.get(period) ?? [];
  if (!available.length) return null;
  const matching = theme.focus
    ? available.filter(
        (snapshot) => focusAt(snapshot, theme.focus) === theme.focus,
      )
    : available;
  const pool = matching.length ? matching : available;
  return pool.reduce((best, snapshot) =>
    Math.abs(years[snapshot] - theme.at) < Math.abs(years[best] - theme.at)
      ? snapshot
      : best,
  );
}

function renderPeriodShortcuts(period) {
  const group = element("period-shortcuts");
  shortcutEntries = [];
  const controls = [];
  for (const theme of period?.themes ?? []) {
    const target = shortcutTarget(period, theme);
    const control = button(theme.name, "period-shortcut", () => {
      if (target === null) return;
      switchPeriod(period, target, theme.focus);
    });
    control.setAttribute("aria-label", `快速切换到${theme.name}`);
    if (target === null) {
      control.disabled = true;
      control.title = "该阶段暂无地图快照";
    } else {
      const view = overview(target, theme.focus ?? focus);
      control.title = [`跳至 ${displayDate(target)}`, view.title]
        .filter(Boolean)
        .join(" · ");
    }
    shortcutEntries.push({ control, target });
    controls.push(control);
  }
  group.replaceChildren(...controls);
  group.hidden = controls.length === 0;
}

// 当前位置越过某个快跳点后把该按钮标为选中；多个主题落到同一张快照时一起高亮。
function renderShortcutState() {
  const reached = shortcutEntries
    .filter(({ target }) => target !== null && target <= index)
    .map(({ target }) => target);
  const milestone = reached.length ? Math.max(...reached) : null;
  for (const { control, target } of shortcutEntries) {
    control.setAttribute(
      "aria-pressed",
      String(target !== null && target === milestone),
    );
  }
}

function switchPeriod(period, target = null, preferred = null) {
  if (period !== activePeriod) renderHistoryPeriod(period);
  const available = periodSnapshots.get(period) ?? [];
  // 点阶段卡片时（未指定 target）总是落到本阶段首个取景点。阶段范围存在重叠
  // （如 1303/1429/1453 同属中世纪与文艺复兴），若因当前年份碰巧也在新阶段内
  // 就原地不动，切换后年份与画面毫无变化，看起来像时间线没切过来。显式快跳
  // 传了 target，仍精确尊重指定年份。
  const next = target ?? available[0];
  if (next === undefined) return;
  if (preferred) showSnapshot(next, false, preferred);
  else showSnapshot(next);
}

function renderHistoryPeriod(period) {
  activePeriod = period;
  const available = periodSnapshots.get(period) ?? [];
  periodButtons.forEach((control, i) => {
    control.setAttribute("aria-pressed", String(historyPeriods[i] === period));
  });
  // 主题描述文字已移到箭头左侧的快跳按钮，这里只在无快照时留一句提示。
  const emptyNote = available.length ? "" : "该阶段暂无地图快照。";
  const summary = element("history-period-summary");
  summary.textContent = emptyNote;
  summary.hidden = !emptyNote;
  renderPeriodShortcuts(period);

  const atlas = element("atlas-grid");
  const wasEmpty = atlas.classList.contains("is-empty");
  const empty = available.length === 0;
  atlas.classList.toggle("is-empty", empty);
  if (wasEmpty && !empty) map.invalidateSize({ pan: false });

  const timeline = element("timeline-ticks");
  const intervals = Math.max(available.length - 1, 1);
  const labelStep = Math.ceil(intervals / 6);
  const compactStep = available.length <= 5 ? 1 : labelStep * 2;
  timeline.style.setProperty("--timeline-tick-width", `${100 / intervals}%`);
  slider.max = Math.max(available.length - 1, 0);
  slider.disabled = available.length <= 1;
  timeline.replaceChildren();
  for (const [position, snapshot] of available.entries()) {
    const year = years[snapshot];
    const control = button(year < 0 ? `前${-year}` : year, "timeline-tick", () =>
      showSnapshot(snapshot),
    );
    const last = position === available.length - 1;
    control.classList.toggle(
      "timeline-tick-key",
      last || position % labelStep === 0,
    );
    control.classList.toggle(
      "timeline-tick-compact",
      last || position % compactStep === 0,
    );
    control.style.left = `${(position / intervals) * 100}%`;
    timeline.append(control);
  }
}

function renderSnapshotViews(date) {
  const group = element("snapshot-views");
  const available = snapshotViews.filter(({ dates }) => dates.has(date));
  group.hidden = available.length < 2;
  group.querySelectorAll("button").forEach((control, i) => {
    const view = snapshotViews[i];
    control.hidden = !available.includes(view);
    control.setAttribute("aria-pressed", String(view.region === focus));
  });
}

// 原生 range 的 thumb 只能停在离散刻度上，位置也没法用 CSS 过渡。
// 隐藏它之后用 .timeline-thumb 显示：拖动时跟随指针的连续 x，
// 松手或点击刻度时由 CSS 平滑滑到目标刻度。
function setThumbProgress(progress) {
  sliderWrap.style.setProperty(
    "--thumb-progress",
    String(Math.min(1, Math.max(0, progress))),
  );
}

function syncThumbToValue() {
  const max = Number(slider.max);
  setThumbProgress(max > 0 ? Number(slider.value) / max : 0);
}

function followPointer(event) {
  if (!pointerActive) return;
  pendingPointerX = event.clientX;
  if (pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0;
    const bounds = slider.getBoundingClientRect();
    // thumb 中心轨迹是 [left+10, right-10]，与刻度的 10px 内缩一致。
    const travel = Math.max(bounds.width - 20, 1);
    setThumbProgress((pendingPointerX - bounds.left - 10) / travel);
  });
}

function renderTimeline(caption, snapshot) {
  const available = periodSnapshots.get(activePeriod) ?? [];
  const position = available.indexOf(index);
  slider.value = Math.max(position, 0);
  // 拖动中手柄由指针连续定位，别被离散刻度值拉回去。
  if (!pointerActive) syncThumbToValue();
  slider.setAttribute("aria-valuetext", `${caption} ${snapshot.title}`);
  const tickButtons = element("timeline-ticks").querySelectorAll("button");
  tickButtons.forEach((control, i) => {
    const tickSnapshot = available[i];
    const title = overview(tickSnapshot).title;
    control.title = title;
    control.setAttribute("aria-label", `${displayDate(tickSnapshot)} · ${title}`);
    control.setAttribute("aria-pressed", String(i === position));
  });
  element("prev-snapshot").disabled = position <= 0;
  element("next-snapshot").disabled = position >= available.length - 1;
  renderShortcutState();
}

// 切换快照后重放淡入：年份、地图题注、右栏详情与事件列表不再整块硬替换。
// 拖动时改用更短、不带位移的动画类，连续划过多个年份也不会一直闪。
let enterNodes;
function replayEnter() {
  if (!booted || reducedMotion.matches) return;
  enterNodes ??= [
    ".map-caption",
    ".timeline-date",
    "#detail-panel",
    "#event-list-title",
    "#event-list",
  ]
    .map((selector) => document.querySelector(selector))
    .filter(Boolean);
  for (const node of enterNodes)
    node.classList.remove("snapshot-enter", "snapshot-enter-soft");
  void document.body.offsetWidth; // 一次强制重排，保证动画从头重放
  for (const node of enterNodes)
    node.classList.add(scrubbing ? "snapshot-enter-soft" : "snapshot-enter");
}

function showSnapshot(next, preserveEvent = false, preferred = focus) {
  if (!periodSnapshots.get(activePeriod)?.includes(next)) {
    const period = historyPeriods.find((period) =>
      periodSnapshots.get(period).includes(next),
    );
    renderHistoryPeriod(period);
  }
  const previousBounds = viewBounds();
  index = next;
  focus = focusAt(index, preferred);
  if (isMedieval()) medievalFocus = focus;
  const snapshot = overview();
  if (!preserveEvent) {
    selectedEvent = null;
    selectedPerson = null;
    selectedPersonLocation = null;
    selectedPlace = null;
    selectedShape = null;
  }
  if (isAncient()) {
    standardLand.remove();
    if (!map.hasLayer(detailedLand)) detailedLand.addTo(map);
  } else {
    detailedLand.remove();
    if (!map.hasLayer(standardLand)) standardLand.addTo(map);
  }
  for (const { group } of Object.values(historyLayers)) group.clearLayers();
  boundaries = new Map();
  const features = snapshotFeatures(snapshot.date);
  for (const id of ["territory", "culture"]) {
    const cultural = id === "culture";
    const subset = features.filter(({ properties }) =>
      cultureTerritoryCodes.has(properties.code) === cultural,
    );
    if (!subset.length) continue;
    const geoJson = L.geoJSON(subset, {
      pane: cultural ? "history-culture" : "overlayPane",
      style: (feature) => countryStyle(feature.properties.code),
      onEachFeature(feature, layer) {
        const code = feature.properties.code;
        boundaries.set(code, layer);
        layer.bindTooltip(territoryName(code) ?? feature.properties.name, {
          sticky: true,
        });
        layer.on("mouseover", () => layer.setStyle(countryStyle(code, true)));
        layer.on("mouseout", () => layer.setStyle(countryStyle(code)));
        layer.on("click", () => openCountry(code));
      },
    });
    geoJson.addTo(historyLayers[id].group);
  }
  const snapshotEventIds = new Set(eventsAtSnapshot().map(({ id }) => id));
  for (const shape of historicalShapes) {
    const visible = shape.event
      ? snapshotEventIds.has(shape.event)
      : shape.region === focus &&
        years[index] >= shape.start &&
        years[index] <= shape.end;
    if (visible) {
      addHistoricalShape(shape, historyLayers[shape.layer].group, () => openShape(shape));
    }
  }
  if (!boundaries.has(selectedCountry)) selectedCountry = null;

  const caption = displayDate();
  element("snapshot-label").textContent = `${caption} · ${snapshot.title}`;
  if (previousBounds !== viewBounds()) {
    const panBounds =
      { rome: romanPanBounds, persia: persiaPanBounds }[focus] ?? standardPanBounds;
    if (map.options.maxBounds !== panBounds) map.setMaxBounds(panBounds);
    resetView();
  }
  renderSelection();
  if (index < modernStart) element("date-year").removeAttribute("datetime");
  else element("date-year").dateTime = snapshot.date;
  element("date-year").textContent = caption;
  element("date-name").textContent = snapshot.title;
  renderTimeline(caption, snapshot);
  renderSnapshotViews(snapshot.date);
  // 精选故事区块暂时移除，容器不存在时直接跳过（恢复区块即自动恢复高亮）。
  element("story-steps")
    ?.querySelectorAll("button")
    .forEach((control, i) =>
      control.setAttribute("aria-pressed", String(i + modernStart === index)),
    );
  replayEnter();
  syncUrl();
}

function moveSnapshot(delta) {
  const available = periodSnapshots.get(activePeriod) ?? [];
  const next = available[available.indexOf(index) + delta];
  if (next !== undefined) showSnapshot(next);
}

function focusPoland(next) {
  if (next !== index || element("atlas-grid").classList.contains("is-empty"))
    showSnapshot(next);
  selectedShape = null;
  selectedCountry = boundaries.has(290) ? 290 : null;
  selectedEvent = null;
  selectedPerson = null;
  selectedPlace = null;
  renderSelection();
  map.setView([52.2, 21], 5, { animate: false });
  element("map").scrollIntoView({ block: "center" });
}

function controls() {
  const layerMenu = document.querySelector(".map-layers");
  layerMenu.addEventListener("toggle", refreshLabels);
  layerMenu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !layerMenu.open) return;
    layerMenu.open = false;
    layerMenu.querySelector("summary").focus();
  });
  const periodControls = element("history-period-controls");
  for (const [position, period] of historyPeriods.entries()) {
    const periodId = String(position + 1).padStart(2, "0");
    const control = button("", "history-period-button", () => {
      if (period === activePeriod) return;
      switchPeriod(period);
    });
    // 每个时期一个独立类，CSS 里可在 .period-XX 块中单独调这一期
    control.classList.add(`period-${periodId}`);
    const tile = item("span", "", "period-tile");
    tile.setAttribute("aria-hidden", "true");
    // 选中态专用：卡片底边正中的小三角箭头（伪元素已被衬底／色片占用）
    const arrow = item("span", "", "period-arrow");
    arrow.setAttribute("aria-hidden", "true");
    const cutout = document.createElement("img");
    // 图片本身也带独立类，可直接写 .period-cutout-XX { ... } 覆盖单张
    cutout.className = `period-cutout period-cutout-${periodId}`;
    cutout.src = period.cutout;
    cutout.alt = "";
    cutout.decoding = "async";
    cutout.setAttribute("aria-hidden", "true");
    control.title = `${period.name} · 图版：${period.motif}`;
    const number = item(
      "span",
      String(position + 1).padStart(2, "0"),
      "history-period-number",
    );
    number.setAttribute("aria-hidden", "true");
    control.append(
      tile,
      cutout,
      arrow,
      item("span", period.name, "history-period-name"),
      item("span", period.range, "history-period-range"),
      number,
    );
    periodButtons.push(control);
    periodControls.append(control);
  }
  const viewControls = element("snapshot-views");
  for (const { region, label } of snapshotViews) {
    viewControls.append(
      button(label, "snapshot-view", () => {
        if (region !== focus) showSnapshot(index, false, region);
      }),
    );
  }
  for (const id of urlLayerIds) {
    element(`toggle-${id}`).addEventListener("change", syncUrl);
  }
  // 拖动时 input 会连续触发，一帧只切换一次快照，避免重建/重排堆在一起。
  let pendingValue = null;
  let scrubFrame = 0;
  slider.addEventListener("input", () => {
    pendingValue = Number(slider.value);
    if (scrubFrame) return;
    scrubFrame = requestAnimationFrame(() => {
      scrubFrame = 0;
      const next = periodSnapshots.get(activePeriod)?.[pendingValue];
      pendingValue = null;
      if (next !== undefined && next !== index) showSnapshot(next);
    });
  });
  // 拖动态既缩短内容/地图过渡，也让手柄跟着指针连续走；松手后归位到刻度。
  const startScrub = () => {
    scrubbing = true;
  };
  const stopScrub = () => {
    if (!scrubbing && !pointerActive) return;
    scrubbing = false;
    pointerActive = false;
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    sliderWrap.classList.remove("is-grabbing");
    // 下一帧再归位，保证 left 的过渡已经重新启用，手柄是滑回去而不是跳回去。
    requestAnimationFrame(syncThumbToValue);
  };
  slider.addEventListener("pointerdown", (event) => {
    startScrub();
    pointerActive = true;
    sliderWrap.classList.add("is-grabbing");
    followPointer(event);
  });
  window.addEventListener("pointermove", followPointer);
  window.addEventListener("pointerup", stopScrub);
  window.addEventListener("pointercancel", stopScrub);
  slider.addEventListener("change", stopScrub);
  slider.addEventListener("blur", stopScrub);
  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      moveSnapshot(event.key === "ArrowRight" ? 1 : -1);
    }
  });
  element("prev-snapshot").addEventListener("click", () => moveSnapshot(-1));
  element("next-snapshot").addEventListener("click", () => moveSnapshot(1));
  element("zoom-in").addEventListener("click", () => map.zoomIn());
  element("zoom-out").addEventListener("click", () => map.zoomOut());
  element("reset-view").addEventListener("click", resetView);
  // 精选故事区块暂时移除：按钮不存在就不注册，相关函数保留以便恢复。
  const storyFocus = element("poland-focus");
  const storySteps = element("story-steps");
  if (storyFocus) {
    storyFocus.addEventListener("click", () =>
      focusPoland(boundaries.has(290) ? index : modernStart + 1),
    );
  }
  if (storySteps) {
    for (const [i, snapshot] of modernSnapshots.slice(0, 4).entries()) {
      storySteps.append(
        button(snapshot.date.slice(0, 4), "story-step", () =>
          focusPoland(i + modernStart),
        ),
      );
    }
  }
  element("about-button").addEventListener("click", () =>
    element("about-modal").showModal(),
  );
  const detailToggle = element("detail-toggle");
  detailToggle.addEventListener("click", () => {
    closeRelatedPopover();
    const collapsed = element("atlas-grid").classList.toggle("is-collapsed");
    // 标签文字写「点击后的动作」：展开右栏时看全图，全图态时收回
    detailToggle.textContent = collapsed ? "收起全图" : "查看全图";
    detailToggle.setAttribute("aria-expanded", String(!collapsed));
    // 容器宽度变化后 Leaflet 需重算，否则瓦片/矢量层会错位或留灰边
    map?.invalidateSize?.();
    requestAnimationFrame(() => map?.invalidateSize?.());
    syncUrl();
  });
}

// 桌面全屏布局下地图高度由 flex/grid 决定：空阶段、折叠详情栏、窗口缩放
// 都会改变 #map 的尺寸，Leaflet 只监听 window.resize，需自行重算视野。
function watchMapResize() {
  if (typeof ResizeObserver === "undefined") return;
  let width = 0;
  let height = 0;
  let frame = 0;
  new ResizeObserver(([entry]) => {
    const size = entry.contentRect;
    if (size.width === width && size.height === height) return;
    width = size.width;
    height = size.height;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => map.invalidateSize({ pan: false }));
  }).observe(element("map"));
}

async function readJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

function connectOverlay(id, layer, onChange = () => {}) {
  if (!layer) return;
  const control = element(id);
  layer.addTo(map);
  control.disabled = false;
  control.checked = true;
  control.addEventListener("change", () => {
    const visible = control.checked;
    if (visible) layer.addTo(map);
    else layer.remove();
    onChange(visible);
  });
}

async function init() {
  const optional = (path) =>
    readJson(path).catch((error) => {
      console.error(error);
      return null;
    });
  const [
    land,
    aegeanLand,
    terrain,
    water,
    greece,
    rome,
    persia,
    england,
    france,
    modern,
  ] = await Promise.all([
    readJson("data/natural-earth-land.geojson"),
    readJson("data/aegean-land.geojson"),
    optional("assets/terrain/index.json"),
    optional("data/europe-water.geojson"),
    readJson("data/greece-snapshots.json"),
    readJson("data/rome-snapshots.json"),
    readJson("data/persia-snapshots.json"),
    readJson("data/england-snapshots.json"),
    readJson("data/france-snapshots.json"),
    readJson("data/europe-snapshots.json"),
  ]);
  ancientData = { greece, rome, persia };
  englandData = england;
  franceData = france;
  modernData = modern;
  resetView();
  const landPane = map.createPane("land");
  landPane.style.zIndex = 350;
  const landStyle = {
    pane: "land",
    interactive: false,
    style: { stroke: false, fillColor: "#d4d4c9", fillOpacity: 1 },
  };
  standardLand = L.geoJSON(land, landStyle);
  detailedLand = L.geoJSON(aegeanLand, landStyle);
  if (water) waterOverlay = createWaterLayer(map, water);
  connectOverlay("toggle-terrain", terrain && createTerrainLayer(map, terrain));
  const waterLegend = item("span", "河湖", "legend-item legend-water");
  waterLegend.hidden = !waterOverlay;
  const englandLegend = item("span", "范围示意", "legend-item legend-england");
  englandLegend.id = "legend-england";
  const polandLegend = item("span", "波兰", "legend-item legend-poland");
  polandLegend.id = "legend-poland";
  const missingLegend = item(
    "span",
    "边界层未覆盖",
    "legend-item legend-missing",
  );
  missingLegend.id = "legend-missing";
  element("map-legend").append(
    englandLegend,
    polandLegend,
    missingLegend,
    waterLegend,
  );
  connectOverlay("toggle-water", waterOverlay?.layer, (visible) => {
    waterLegend.hidden = !visible;
    refreshLabels();
  });
  controls();
  watchMapResize();
  const urlState = readUrlState();
  applyUrlLayers(urlState.layers);
  restorePanel(urlState.collapsed);
  // 右栏折叠会改变地图宽度，先按最终尺寸取一次景，再恢复 URL 里的精确视野。
  resetView();
  const startIndex = urlState.index >= 0 ? urlState.index : 0;
  showSnapshot(startIndex, false, urlState.focus ?? focusAt(startIndex));
  if (urlState.view) {
    // 右栏折叠等布局变化还会触发 resize，等一帧布局稳定后再落回保存的视野。
    requestAnimationFrame(() =>
      map.setView([urlState.view.lat, urlState.view.lng], urlState.view.zoom, {
        animate: false,
      }),
    );
  }
  restoreSelection(urlState.selection);
  booted = true;
  map.on("moveend", () => {
    refreshLabels();
    syncUrl();
  });
  map.on("zoomend", () => {
    renderMapMarkers();
    syncUrl();
  });
}

init().catch((error) => {
  element("load-error").hidden = false;
  console.error(error);
});
