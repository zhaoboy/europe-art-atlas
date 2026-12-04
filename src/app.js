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
const standardPanBounds = L.latLngBounds([
  [21, -42],
  [77, 81],
]);
const romanPanBounds = L.latLngBounds([
  [-12, -42],
  [77, 81],
]);
const ancientByDate = {
  greece: new Map(greeceSnapshots.map((snapshot) => [snapshot.date, snapshot])),
  rome: new Map(romeSnapshots.map((snapshot) => [snapshot.date, snapshot])),
};
const ancientDates = [
  ...new Set([...ancientByDate.greece.keys(), ...ancientByDate.rome.keys()]),
].sort((a, b) => Number(a) - Number(b));
const franceByDate = new Map(
  franceSnapshots.map((snapshot) => [snapshot.date, snapshot]),
);
const englandByDate = new Map(
  englandSnapshots.map((snapshot) => [snapshot.date, snapshot]),
);
const medievalDates = [
  ...new Set([...englandByDate.keys(), ...franceByDate.keys()]),
].sort();
const snapshots = [
  ...ancientDates.map(
    (date) => ancientByDate.greece.get(date) ?? ancientByDate.rome.get(date),
  ),
  ...medievalDates.map(
    (date) => englandByDate.get(date) ?? franceByDate.get(date),
  ),
  ...modernSnapshots,
];
const medievalStart = ancientDates.length;
const modernStart = medievalStart + medievalDates.length;
const events = [
  ...romeEvents.map((event) => ({ ...event, region: "rome" })),
  ...greeceEvents.map((event) => ({ ...event, region: "greece" })),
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
  ...englandPeople,
  ...francePeople,
  ...modernPeople,
};
const places = { ...greecePlaces, ...romePlaces };
const ancientTerritories = { ...greeceTerritories, ...romeTerritories };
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
const details = element("detail-panel");
const eventList = element("event-list");
const labelPane = map.createPane("country-labels");
labelPane.style.zIndex = 420;
labelPane.style.pointerEvents = "none";
const countryLabels = L.layerGroup().addTo(map);
const eventMarkers = L.layerGroup().addTo(map);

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
const years = snapshots.map(
  (snapshot) => snapshot.year ?? Number(snapshot.date.slice(0, 4)),
);
let greeceData;
let romeData;
let englandData;
let franceData;
let modernData;
let index = 0;
let ancientFocus = "greece";
let medievalFocus = "england";
let selectedCountry = null;
let selectedEvent = null;
let selectedPerson = null;
let selectedPlace = null;
let boundaryLayer;
let standardLand;
let detailedLand;
let boundaries = new Map();
let waterOverlay;

function isMedieval(snapshot = index) {
  return snapshot >= medievalStart && snapshot < modernStart;
}

function isAncient(snapshot = index) {
  return snapshot < medievalStart;
}

function ancientRegion(date, preferred = ancientFocus) {
  if (ancientByDate[preferred].has(date)) return preferred;
  return preferred === "greece" ? "rome" : "greece";
}

function eventInRegion(event, region = ancientFocus) {
  return (
    event.region === region ||
    (region === "rome" && sharedRomeEvents.has(event.id))
  );
}

function eventsAtSnapshot() {
  return events.filter(
    (event) =>
      event.snapshot === index && (!isAncient() || eventInRegion(event)),
  );
}

function overview(snapshot = index) {
  const base = snapshots[snapshot];
  if (isAncient(snapshot)) {
    return ancientByDate[ancientRegion(base.date)].get(base.date);
  }
  return medievalFocus === "france"
    ? (franceByDate.get(base.date) ?? base)
    : base;
}

function displayDate(snapshot = index) {
  if (isAncient(snapshot)) return `公元前 ${-years[snapshot]} 年`;
  return isMedieval(snapshot)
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

function item(tag, content, className = "") {
  const node = document.createElement(tag);
  node.textContent = content;
  node.className = className;
  return node;
}

function sourceLink(name, url) {
  const link = item("a", name, "source-link");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

function wikipediaLink(article) {
  const link = sourceLink("维基百科 ↗", wikipediaUrl(article));
  link.classList.add("wikipedia-link");
  return link;
}

function viewBounds() {
  if (isAncient()) {
    if (ancientFocus === "rome") {
      return years[index] <= -241 ? italyBounds : mediterraneanBounds;
    }
    return years[index] < -334 ? aegeanBounds : hellenisticBounds;
  }
  if (isMedieval())
    return medievalFocus === "france" ? franceBounds : englandBounds;
  return mapBounds;
}

function resetView() {
  map.off("zoomend", resetView);
  if (map.getPane("mapPane").classList.contains("leaflet-zoom-anim")) {
    map.once("zoomend", resetView);
    return;
  }
  map.fitBounds(viewBounds(), {
    padding: [12, 14],
    animate: false,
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
  return {
    color: selected ? "#65736e" : "#566561",
    dashArray: index < modernStart ? "4 3" : null,
    weight: selected || hovered ? 1 : 0.65,
    fillColor: colorFor(code),
    fillOpacity: selected || hovered ? 1 : 0.84,
  };
}

function showDetails() {
  const event = selectedEvent;
  const person = people[selectedPerson];
  const place = places[selectedPlace];
  details.replaceChildren();
  if (person) {
    details.append(
      item("p", person.original, "eyebrow"),
      item("h3", person.name),
      item("p", person.summary),
    );
    details.append(
      sourceLink(
        person.source ? "人物来源" : event.publisher,
        person.source ?? event.source,
      ),
    );
    details.append(
      button(`← ${event.title}`, "detail-action", () => {
        selectedPerson = null;
        showDetails();
        if (isAncient()) renderEvents();
        details.focus({ preventScroll: true });
      }),
      wikipediaLink(person.article ?? personArticles[selectedPerson]),
    );
    return;
  }
  if (event) {
    details.append(
      item(
        "p",
        [event.date, event.category ?? event.place].join(" · "),
        "eyebrow",
      ),
      item("h3", event.title),
      item("p", event.summary),
    );
    if (event.placeId) {
      details.append(
        button(`地点 · ${event.place}`, "detail-action", () =>
          openPlace(event.placeId),
        ),
      );
    }
    for (const id of event.people) {
      details.append(
        button(people[id].name, "detail-action", () => {
          selectedPerson = id;
          showDetails();
          if (isAncient()) renderEvents();
          details.focus({ preventScroll: true });
        }),
      );
    }
    details.append(
      button("在地图上查看", "detail-action", () => element("map").focus()),
      sourceLink(event.publisher, event.source),
      wikipediaLink(event.article ?? eventArticles[event.id]),
    );
    return;
  }
  if (place) {
    details.append(
      item("p", "历史地点", "eyebrow"),
      item("h3", place.name),
      item("p", place.summary),
      button("定位地点", "detail-action", () => {
        locate(place.position);
        element("map").focus();
      }),
      sourceLink(place.publisher, place.source),
      wikipediaLink(place.article),
    );
    return;
  }
  const country = boundaries.get(selectedCountry);
  if (country) {
    details.append(
      item(
        "p",
        `${displayDate()} · ${index < modernStart ? "范围示意" : "地图取景日"}`,
        "eyebrow",
      ),
      item("h3", territoryName(selectedCountry)),
    );
    const historical = englandTerritories[selectedCountry];
    const french = franceTerritories[selectedCountry];
    const ancient = ancientTerritories[selectedCountry];
    if (ancient) {
      details.append(
        item("p", ancient.note),
        sourceLink("历史背景来源", ancient.source),
      );
    } else if (french) {
      const [, , note, source] = french;
      details.append(item("p", note), sourceLink("历史背景来源", source));
    } else if (historical) {
      if (historical.note) details.append(item("p", historical.note));
      details.append(sourceLink("历史背景来源", historical.source));
    } else {
      const note = territoryNote(selectedCountry, years[index]);
      if (note) details.append(item("p", note));
      details.append(
        sourceLink(
          "边界来源 · CShapes 2.0",
          "https://icr.ethz.ch/data/cshapes/",
        ),
      );
    }
    details.append(
      wikipediaLink(
        ancient?.article ??
          french?.[1] ??
          territoryArticle(selectedCountry, years[index]),
      ),
    );
    return;
  }
  const snapshot = overview();
  details.append(
    item(
      "p",
      `${displayDate()} · ${index < modernStart ? "地图取景年" : "地图取景日"}`,
      "eyebrow",
    ),
    item("h3", snapshot.title),
  );
  details.append(
    item(
      "p",
      snapshot.summary ?? "选择一个政权查看边界，或打开下面的相关事件。",
    ),
    wikipediaLink(snapshot.article ?? snapshotArticles[snapshot.date]),
  );
}

function revealDetails() {
  details.focus({ preventScroll: true });
  details.scrollIntoView({ block: "nearest" });
}

function renderEvents() {
  const person = isAncient() ? people[selectedPerson] : null;
  const related =
    person || selectedPlace || selectedCountry
      ? events.filter((event) => {
          if (person)
            return event.people.includes(selectedPerson) && event.placeId;
          if (selectedPlace) return event.placeId === selectedPlace;
          return (
            event.countries.includes(selectedCountry) &&
            (!isAncient() || eventInRegion(event))
          );
        })
      : eventsAtSnapshot();
  if (isMedieval()) {
    related.sort(
      (a, b) =>
        Number(b.region === medievalFocus) - Number(a.region === medievalFocus),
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
    eventList.append(item("p", "这个政权的事件还有待补充。", "event-desc"));
    return;
  }
  for (const event of related) {
    const card = button("", "event-card", () => openEvent(event, true));
    card.setAttribute("aria-pressed", String(event === selectedEvent));
    card.append(
      item("span", event.date, "event-year"),
      item("span", event.title, "event-title"),
      item("span", event.place, "event-desc"),
    );
    eventList.append(card);
  }
}

function openCountry(code) {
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
  selectedPlace = id;
  selectedCountry = null;
  selectedEvent = null;
  selectedPerson = null;
  renderSelection();
  locate(places[id].position);
  revealDetails();
}

function openEvent(event, fromList = false) {
  if (event.placeId !== selectedPlace) selectedPlace = null;
  selectedEvent = event;
  selectedPerson = null;
  selectedCountry = event.countries.includes(selectedCountry)
    ? selectedCountry
    : null;
  const region =
    isAncient(event.snapshot) && !eventInRegion(event)
      ? event.region
      : ancientFocus;
  if (event.snapshot !== index || region !== ancientFocus) {
    showSnapshot(event.snapshot, true, region);
  } else renderSelection();
  locate(event.position);
  if (!fromList) revealDetails();
  else details.focus({ preventScroll: true });
}

function refreshLabels() {
  countryLabels.clearLayers();
  const zoom = map.getZoom();
  const occupied = [];
  if (index < modernStart) {
    for (const [code, layer] of boundaries) {
      const position = layer.feature.properties.label;
      if (position) positionForLabel(code, position);
    }
  } else {
    for (const [code, position] of Object.entries(labels)) {
      const countryCode = Number(code);
      if (!boundaries.has(countryCode)) continue;
      if (countryCode === 290 && years[index] < 1940)
        positionForLabel(countryCode, [52.1, 24.7]);
      else positionForLabel(countryCode, position);
    }
  }
  if (waterOverlay && map.hasLayer(waterOverlay.layer)) {
    eventMarkers.eachLayer((marker) => {
      const point = map.latLngToContainerPoint(marker.getLatLng());
      occupied.push({ x: point.x, y: point.y, width: 22, height: 22 });
    });
    const rect = map.getContainer().getBoundingClientRect();
    for (const selector of [
      ".map-caption",
      ".map-controls",
      ".map-layers",
      ".map-legend",
    ]) {
      const area = document.querySelector(selector).getBoundingClientRect();
      occupied.push({
        x: area.left - rect.left + area.width / 2,
        y: area.top - rect.top + area.height / 2,
        width: area.width + 4,
        height: area.height + 4,
      });
    }
    waterOverlay.refreshLabels(occupied);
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
  boundaryLayer.setStyle((feature) => countryStyle(feature.properties.code));
  boundaries.get(selectedCountry)?.bringToFront();
  showDetails();
  renderEvents();
  eventMarkers.clearLayers();
  const markedPlaces = new Set();
  for (const event of eventsAtSnapshot()) {
    if (event.placeId) {
      if (markedPlaces.has(event.placeId)) continue;
      markedPlaces.add(event.placeId);
      const place = places[event.placeId];
      const marker = L.marker(place.position, {
        title: place.name,
        alt: place.name,
        icon: L.divIcon({
          className: `history-pin place-pin${selectedPlace === event.placeId || selectedEvent?.placeId === event.placeId ? " active" : ""}`,
          iconSize: [12, 12],
        }),
      });
      marker.bindTooltip(place.name, { direction: "top", offset: [0, -9] });
      marker.on("click", () => openPlace(event.placeId));
      marker.addTo(eventMarkers);
      continue;
    }
    const marker = L.marker(event.position, {
      title: event.title,
      alt: event.title,
      icon: L.divIcon({
        className: `history-pin${selectedEvent === event ? " active" : ""}`,
        iconSize: [12, 12],
      }),
    });
    marker.bindTooltip(`${event.title} · ${event.date}`, {
      direction: "top",
      offset: [0, -9],
    });
    marker.on("click", () => openEvent(event));
    marker.addTo(eventMarkers);
  }
  refreshLabels();
}

function snapshotFeatures(date) {
  const readFeatures = (data, year) =>
    data.snapshots[year].map((id) => data.features[id]);
  if (isAncient())
    return readFeatures(ancientFocus === "rome" ? romeData : greeceData, date);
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

function showSnapshot(
  next,
  preserveEvent = false,
  preferredAncient = ancientFocus,
) {
  const previousBounds = viewBounds();
  index = next;
  if (isAncient())
    ancientFocus = ancientRegion(snapshots[index].date, preferredAncient);
  const snapshot = overview();
  if (!preserveEvent) {
    selectedEvent = null;
    selectedPerson = null;
    selectedPlace = null;
  }
  if (isAncient()) {
    standardLand.remove();
    if (!map.hasLayer(detailedLand)) detailedLand.addTo(map);
  } else {
    detailedLand.remove();
    if (!map.hasLayer(standardLand)) standardLand.addTo(map);
  }
  boundaryLayer?.remove();
  boundaries = new Map();
  const features = snapshotFeatures(snapshot.date);
  boundaryLayer = L.geoJSON(features, {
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
  }).addTo(map);
  if (!boundaries.has(selectedCountry)) selectedCountry = null;

  const caption = displayDate();
  element("snapshot-label").textContent = `${caption} · ${snapshot.title}`;
  element("date-kind").textContent =
    index < modernStart ? "地图取景年" : "地图取景日";
  element("legend-england").hidden = index >= modernStart;
  element("legend-poland").hidden = index < modernStart;
  const earlierEngland = isMedieval() && !englandByDate.has(snapshot.date);
  const timelineNote = element("timeline-note");
  if (isAncient()) {
    timelineNote.textContent =
      "每格为一个地图快照。各事件的实际日期见词条；点击地图标记可查看该地点的事件。";
  } else if (snapshot.date === "0486") {
    timelineNote.textContent = "486 年的不列颠疆域尚未绘制。";
  } else if (earlierEngland) {
    timelineNote.textContent = `不列颠侧沿用 ${Number(englandDateAt(snapshot.date))} 年快照。`;
  } else {
    timelineNote.textContent = "每格为一个快照，各快照之间的实际时间间隔不同。";
  }
  if (previousBounds !== viewBounds()) {
    const panBounds =
      isAncient() && ancientFocus === "rome"
        ? romanPanBounds
        : standardPanBounds;
    if (map.options.maxBounds !== panBounds) map.setMaxBounds(panBounds);
    resetView();
  }
  renderSelection();
  if (isAncient()) element("date-year").removeAttribute("datetime");
  else element("date-year").dateTime = snapshot.date;
  element("date-year").textContent = caption;
  element("date-name").textContent = snapshot.title;
  slider.value = index;
  slider.setAttribute("aria-valuetext", `${caption} ${snapshot.title}`);
  const timelineButtons = element("timeline-ticks").querySelectorAll("button");
  timelineButtons.forEach((control, i) => {
    const title = overview(i).title;
    const year = years[i];
    const yearLabel = year < 0 ? `公元前 ${-year} 年` : `${year} 年`;
    control.title = title;
    control.setAttribute("aria-label", `${yearLabel} · ${title}`);
    control.setAttribute("aria-pressed", String(i === index));
  });
  element("prev-snapshot").disabled = index === 0;
  element("next-snapshot").disabled = index === snapshots.length - 1;
  for (const region of ["greece", "rome"]) {
    element(`${region}-start`).setAttribute(
      "aria-pressed",
      String(isAncient() && ancientFocus === region),
    );
  }
  element("england-start").setAttribute(
    "aria-pressed",
    String(isMedieval() && medievalFocus === "england"),
  );
  element("france-start").setAttribute(
    "aria-pressed",
    String(isMedieval() && medievalFocus === "france"),
  );
  element("poland-start").setAttribute(
    "aria-pressed",
    String(index >= modernStart),
  );
  element("story-steps")
    .querySelectorAll("button")
    .forEach((control, i) =>
      control.setAttribute("aria-pressed", String(i + modernStart === index)),
    );
}

function moveSnapshot(delta) {
  const next = Math.max(0, Math.min(snapshots.length - 1, index + delta));
  if (next !== index) showSnapshot(next);
}

function focusPoland(next) {
  if (next !== index) showSnapshot(next);
  selectedCountry = boundaries.has(290) ? 290 : null;
  selectedEvent = null;
  selectedPerson = null;
  selectedPlace = null;
  renderSelection();
  map.setView([52.2, 21], 5, { animate: false });
  element("map").scrollIntoView({ block: "center" });
}

function controls() {
  const timeline = element("timeline-ticks");
  const keyYears = new Set([
    -3000, -1200, -600, -480, -338, -301, -146, -27, 843, 1204, 1485, 1993,
  ]);
  const compactYears = new Set([-3000, -600, -338, -146, -27, 1485, 1993]);
  timeline.style.setProperty(
    "--timeline-tick-width",
    `${100 / (snapshots.length - 1)}%`,
  );
  slider.max = snapshots.length - 1;
  for (const [i, year] of years.entries()) {
    const control = button(
      year < 0 ? `前${-year}` : year,
      "timeline-tick",
      () => showSnapshot(i),
    );
    control.classList.toggle("timeline-tick-key", keyYears.has(year));
    control.classList.toggle("timeline-tick-compact", compactYears.has(year));
    control.style.left = `${(i / (snapshots.length - 1)) * 100}%`;
    timeline.append(control);
  }
  slider.addEventListener("input", () => {
    const next = Number(slider.value);
    if (next !== index) showSnapshot(next);
  });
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
  for (const region of ["greece", "rome"]) {
    element(`${region}-start`).addEventListener("click", () => {
      const regionDates = ancientByDate[region];
      const first = ancientDates.findIndex((date) => regionDates.has(date));
      const previous = isAncient()
        ? ancientDates.findLastIndex(
            (date, i) => i <= index && regionDates.has(date),
          )
        : -1;
      showSnapshot(previous >= 0 ? previous : first, false, region);
      resetView();
    });
  }
  for (const region of ["england", "france"]) {
    element(`${region}-start`).addEventListener("click", () => {
      medievalFocus = region;
      showSnapshot(isMedieval() ? index : medievalStart);
      resetView();
    });
  }
  element("poland-start").addEventListener("click", () =>
    showSnapshot(modernStart),
  );
  element("poland-focus").addEventListener("click", () =>
    focusPoland(boundaries.has(290) ? index : modernStart + 1),
  );
  for (const [i, snapshot] of modernSnapshots.slice(0, 4).entries()) {
    element("story-steps").append(
      button(snapshot.date.slice(0, 4), "story-step", () =>
        focusPoland(i + modernStart),
      ),
    );
  }
  element("about-button").addEventListener("click", () =>
    element("about-modal").showModal(),
  );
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
  control.setAttribute("aria-pressed", "true");
  control.addEventListener("click", () => {
    const visible = !map.hasLayer(layer);
    if (visible) layer.addTo(map);
    else layer.remove();
    control.setAttribute("aria-pressed", String(visible));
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
    readJson("data/england-snapshots.json"),
    readJson("data/france-snapshots.json"),
    readJson("data/europe-snapshots.json"),
  ]);
  greeceData = greece;
  romeData = rome;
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
  element("map-legend").append(
    englandLegend,
    polandLegend,
    item("span", "边界层未覆盖", "legend-item legend-missing"),
    waterLegend,
  );
  connectOverlay("toggle-water", waterOverlay?.layer, (visible) => {
    waterLegend.hidden = !visible;
    refreshLabels();
  });
  controls();
  showSnapshot(0);
  map.on("moveend", refreshLabels);
}

init().catch((error) => {
  element("load-error").hidden = false;
  console.error(error);
});
