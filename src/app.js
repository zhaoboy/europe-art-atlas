import {
  countryName,
  events,
  people,
  snapshots,
  territoryNote,
} from "./history.js";

const mapBounds = L.latLngBounds([
  [33, -25],
  [72, 61],
]);
const map = L.map("map", {
  zoomControl: false,
  attributionControl: false,
  scrollWheelZoom: false,
  zoomSnap: 0.25,
  zoomDelta: 0.75,
  minZoom: 2,
  maxZoom: 7,
  maxBounds: [
    [28, -42],
    [77, 81],
  ],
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
const years = snapshots.map((snapshot) => Number(snapshot.date.slice(0, 4)));
let dataset;
let index = 0;
let selectedCountry = null;
let selectedEvent = null;
let selectedPerson = null;
let boundaryLayer;
let boundaries = new Map();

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

function resetView() {
  map.fitBounds(mapBounds, { padding: [12, 14], animate: false });
}

function colorFor(code) {
  return countryColors[code] ?? colors[(code * 13) % colors.length];
}

function countryStyle(code) {
  const selected = selectedCountry === code;
  return {
    color: selected ? "#2d302e" : "#566561",
    weight: selected ? 2 : 0.65,
    fillColor: colorFor(code),
    fillOpacity: selected ? 1 : 0.84,
  };
}

function showDetails() {
  const event = selectedEvent;
  const person = people[selectedPerson];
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
        details.focus({ preventScroll: true });
      }),
    );
    return;
  }
  if (event) {
    details.append(
      item("p", `${event.date} · ${event.place}`, "eyebrow"),
      item("h3", event.title),
      item("p", event.summary),
    );
    for (const id of event.people) {
      details.append(
        button(people[id].name, "detail-action", () => {
          selectedPerson = id;
          showDetails();
          details.focus({ preventScroll: true });
        }),
      );
    }
    details.append(
      button("在地图上查看", "detail-action", () => element("map").focus()),
      sourceLink(event.publisher, event.source),
    );
    return;
  }
  const country = boundaries.get(selectedCountry);
  if (country) {
    details.append(
      item("p", `${snapshots[index].date} · 地图取景日`, "eyebrow"),
      item("h3", countryName(selectedCountry, years[index])),
    );
    const note = territoryNote(selectedCountry, years[index]);
    if (note) details.append(item("p", note));
    details.append(
      sourceLink("边界来源 · CShapes 2.0", "https://icr.ethz.ch/data/cshapes/"),
    );
    return;
  }
  details.append(
    item("p", `${snapshots[index].date} · 地图取景日`, "eyebrow"),
    item("h3", snapshots[index].title),
  );
  details.append(item("p", "选择一个政权查看边界，或打开下面的相关事件。"));
}

function revealDetails() {
  details.focus({ preventScroll: true });
  details.scrollIntoView({ block: "nearest" });
}

function renderEvents() {
  const related = selectedCountry
    ? events.filter((event) => event.countries.includes(selectedCountry))
    : events.filter((event) => event.snapshot === index);
  eventList.replaceChildren();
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
  selectedEvent = null;
  selectedPerson = null;
  renderSelection();
  revealDetails();
}

function openEvent(event, fromList = false) {
  selectedEvent = event;
  selectedPerson = null;
  selectedCountry = event.countries.includes(selectedCountry)
    ? selectedCountry
    : null;
  if (event.snapshot !== index) showSnapshot(event.snapshot, true);
  else renderSelection();
  map.setView(event.position, Math.max(map.getZoom(), 4.75));
  if (!fromList) revealDetails();
  else details.focus({ preventScroll: true });
}

function refreshLabels() {
  countryLabels.clearLayers();
  const zoom = map.getZoom();
  const occupied = [];
  for (const [code, position] of Object.entries(labels)) {
    const countryCode = Number(code);
    if (!boundaries.has(countryCode)) continue;
    if (countryCode === 290 && years[index] < 1940)
      positionForLabel(countryCode, [52.1, 24.7]);
    else positionForLabel(countryCode, position);
  }

  function positionForLabel(code, position) {
    const name = countryName(code, years[index]);
    const point = map.latLngToLayerPoint(position);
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
    occupied.push({ x: point.x, y: point.y, width });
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
  for (const event of events.filter((entry) => entry.snapshot === index)) {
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
}

function showSnapshot(next, preserveEvent = false, moveSlider = true) {
  index = next;
  const snapshot = snapshots[index];
  if (!preserveEvent) {
    selectedEvent = null;
    selectedPerson = null;
  }
  boundaryLayer?.remove();
  boundaries = new Map();
  const features = dataset.snapshots[snapshot.date].map(
    (id) => dataset.features[id],
  );
  boundaryLayer = L.geoJSON(features, {
    style: (feature) => countryStyle(feature.properties.code),
    onEachFeature(feature, layer) {
      const code = feature.properties.code;
      boundaries.set(code, layer);
      layer.bindTooltip(
        countryName(code, years[index]) ?? feature.properties.name,
        { sticky: true },
      );
      layer.on("mouseover", () =>
        layer.setStyle({ weight: 1.8, fillOpacity: 1 }),
      );
      layer.on("mouseout", () => layer.setStyle(countryStyle(code)));
      layer.on("click", () => openCountry(code));
    },
  }).addTo(map);
  if (!boundaries.has(selectedCountry)) selectedCountry = null;
  refreshLabels();
  renderSelection();

  element("snapshot-label").textContent =
    `${snapshot.date} · ${snapshot.title}`;
  element("date-year").dateTime = snapshot.date;
  element("date-year").textContent = snapshot.date;
  element("date-name").textContent = snapshot.title;
  if (moveSlider) slider.value = years[index];
  slider.setAttribute("aria-valuetext", `${snapshot.date} ${snapshot.title}`);
  const timelineButtons = element("timeline-ticks").querySelectorAll("button");
  timelineButtons.forEach((control, i) =>
    control.setAttribute("aria-pressed", String(i === index)),
  );
  element("prev-snapshot").disabled = index === 0;
  element("next-snapshot").disabled = index === snapshots.length - 1;
  element("story-steps")
    .querySelectorAll("button")
    .forEach((control, i) =>
      control.setAttribute("aria-pressed", String(i === index)),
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
  renderSelection();
  map.setView([52.2, 21], 5);
  element("map").scrollIntoView({ block: "center" });
}

function controls() {
  const timeline = element("timeline-ticks");
  for (const [i, year] of years.entries()) {
    const control = button(year, "timeline-tick", () => showSnapshot(i));
    control.style.left = `${((year - years[0]) / (years.at(-1) - years[0])) * 100}%`;
    control.title = snapshots[i].title;
    timeline.append(control);
  }
  slider.addEventListener("input", () => {
    const year = Number(slider.value);
    const closest = years.reduce(
      (best, candidate, i) =>
        Math.abs(candidate - year) < Math.abs(years[best] - year) ? i : best,
      0,
    );
    if (closest !== index) showSnapshot(closest, false, false);
  });
  slider.addEventListener("change", () => {
    slider.value = years[index];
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
  element("poland-focus").addEventListener("click", () =>
    focusPoland(boundaries.has(290) ? index : 1),
  );
  for (const [i, year] of years.slice(0, 4).entries()) {
    element("story-steps").append(
      button(year, "story-step", () => focusPoland(i)),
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

async function init() {
  const [land, snapshotsData] = await Promise.all([
    readJson("data/natural-earth-land.geojson"),
    readJson("data/europe-snapshots.json"),
  ]);
  dataset = snapshotsData;
  resetView();
  L.geoJSON(land, {
    interactive: false,
    style: { stroke: false, fillColor: "#d4d4c9", fillOpacity: 1 },
  }).addTo(map);
  element("map-legend").append(
    item("span", "波兰", "legend-item legend-poland"),
    item("span", "边界层未覆盖", "legend-item legend-missing"),
  );
  controls();
  showSnapshot(0);
  map.on("zoomend", refreshLabels);
}

init().catch((error) => {
  element("load-error").hidden = false;
  console.error(error);
});
