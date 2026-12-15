// 第三项是复选框的初始状态：默认只亮疆域、文化区、地点三层，避免点标过密；
// 战争、事件、人物、路线由用户在「图层」面板里按需打开。
const definitions = {
  territory: ["国家与帝国疆域", "国家边界、帝国控制区域", true],
  culture: ["文明与文化区域", "希腊文明、凯尔特文化、日耳曼文化等", true],
  military: ["战争与军事行动", "战役、战争范围、军事推进路线", false],
  events: ["历史事件", "革命、条约、政变、文物条目", false],
  people: ["历史人物", "出生地、活动区域、重要地点", false],
  places: ["历史城市与古迹", "城市、遗址、历史建筑", true],
  routes: ["贸易、迁徙与人物行动路线", "商路、民族迁徙、文化传播", false],
};

const iconPaths = {
  places: "M12 4.8 19.2 12 12 19.2 4.8 12Z",
  events: "M7 3h2v2h6V3h2v2h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2V3ZM5 10v9h14v-9H5Zm5 2h4v4h-4v-4Z",
  artifact: "M8 3h8v2h-1v3h2a3.5 3.5 0 0 1 1.3 6.7c-.5 2-2 3.7-4 4.5V21H9.7v-1.8a6.7 6.7 0 0 1-4-4.5A3.5 3.5 0 0 1 7 8h2V5H8V3ZM7.6 10H7a1.5 1.5 0 0 0-1.3 2.3c.4-.9 1-1.7 1.9-2.3ZM17 10h-.6c.9.6 1.5 1.4 1.9 2.3A1.5 1.5 0 0 0 17 10Z",
  military: "m3 3 5.3 1.5 4.3 4.3-3 3-5.1-3.5L3 3Zm18 0-1.5 5.3-9.1 9.1 1.3 1.3-1.5 1.5-1.3-1.3L6 21l-2-2 2.1-2.9-1.3-1.3 1.5-1.5 1.3 1.3L16 4.5 21 3Zm-5.8 10.8 1.2 1.2 1.3-1.3 1.5 1.5-1.3 1.3 2.1 2.9-2 2-2.9-2.1-1.3 1.3-1.5-1.5 1.3-1.3-1.2-1.2 2.8-2.8Z",
  people: "M12 3a4.1 4.1 0 1 1 0 8.2A4.1 4.1 0 0 1 12 3Zm0 10c4.9 0 8 2.6 8 6v2H4v-2c0-3.4 3.1-6 8-6Z",
};
const layerIcons = {
  military: ["military"],
  events: ["events", "artifact"],
  people: ["people"],
  places: ["places"],
};
export const historyMarkerSize = 24;
const markerSpacing = historyMarkerSize + 3;

function historyIcon(kind) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", `history-icon history-icon-${kind}`);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", iconPaths[kind]);
  path.setAttribute("fill-rule", "evenodd");
  svg.append(path);
  return svg;
}

export function createHistoryLayers(map, controls, onChange) {
  const layers = {};
  for (const [id, [name, description, checked]] of Object.entries(definitions)) {
    const group = L.layerGroup();
    const label = document.createElement("label");
    label.className = `history-layer-option layer-${id}`;
    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = `toggle-${id}`;
    input.checked = checked;
    input.setAttribute("aria-labelledby", `name-${id}`);
    input.setAttribute("aria-describedby", `description-${id}`);
    const title = document.createElement("span");
    title.className = "history-layer-name";
    title.id = `name-${id}`;
    title.textContent = name;
    if (layerIcons[id]) {
      const icons = document.createElement("span");
      icons.className = "history-layer-icons";
      icons.append(...layerIcons[id].map(historyIcon));
      title.append(icons);
    }
    const note = document.createElement("small");
    note.id = `description-${id}`;
    note.textContent = description;
    const status = document.createElement("span");
    status.textContent = "当前取景无数据";
    note.append(status);
    label.append(input, title, note);
    controls.append(label);

    if (checked) group.addTo(map);
    input.addEventListener("change", () => {
      if (input.checked) group.addTo(map);
      else group.remove();
      onChange();
    });
    layers[id] = { group, name, status };
  }
  for (const [name, order] of [
    ["culture", 405],
    ["military", 416],
    ["routes", 425],
    ["people", 426],
  ]) {
    map.createPane(`history-${name}`).style.zIndex = order;
  }
  return layers;
}

export function renderHistoryMarkers(layers, map, entries) {
  const points = [];
  for (const entry of entries) {
    if (!map.hasLayer(layers[entry.layer].group)) continue;
    const point = map.project(entry.position);
    const nearby = points.find(
      ({ center }) => center.distanceTo(point) < markerSpacing,
    );
    if (nearby) nearby.entries.push({ entry, point });
    else points.push({ center: point, entries: [{ entry, point }] });
  }

  const markers = [];
  const occupied = [];
  for (const { center, entries: group } of points) {
    // 带地名的地点标记排在每组的最后一列：文字向右展开，不会压住
    // 同一取景点上的事件、人物等其它图标。
    const ordered = [
      ...group.filter(({ entry }) => !entry.label),
      ...group.filter(({ entry }) => entry.label),
    ];
    ordered.forEach(({ entry, point }, i) => {
      const column = i % 4;
      const rowSize = Math.min(ordered.length - (i - column), 4);
      const x = center.x + (column - (rowSize - 1) / 2) * markerSpacing;
      let y = center.y - Math.floor(i / 4) * markerSpacing;
      while (
        occupied.some(
          (other) =>
            Math.abs(other.x - x) < historyMarkerSize &&
            Math.abs(other.y - y) < historyMarkerSize,
        )
      ) {
        y -= markerSpacing;
      }
      occupied.push({ x, y });
      const dx = x - point.x;
      const dy = y - point.y;
      const { group: layerGroup } = layers[entry.layer];
      const tooltip = document.createElement("span");
      tooltip.textContent = entry.tooltip;
      let html = historyIcon(entry.icon ?? entry.layer);
      if (entry.label) {
        const content = document.createElement("div");
        content.className = "pin-content";
        const label = document.createElement("span");
        label.className = "pin-label";
        label.textContent = entry.label;
        content.append(html, label);
        html = content;
      }
      const marker = L.marker(entry.position, {
        title: entry.tooltip,
        icon: L.divIcon({
          className: `history-pin layer-${entry.layer}${entry.active ? " active" : ""}${entry.label ? " has-label" : ""}`,
          html,
          iconSize: [historyMarkerSize, historyMarkerSize],
          iconAnchor: [historyMarkerSize / 2 - dx, historyMarkerSize / 2 - dy],
          tooltipAnchor: [dx, dy - historyMarkerSize / 2],
        }),
      })
        .bindTooltip(tooltip, { direction: "top" })
        .on("click", entry.open)
        .on("add", ({ target }) =>
          target.getElement().setAttribute("aria-label", entry.tooltip),
        )
        .addTo(layerGroup);
      markers.push({ marker, group: layerGroup, dx, dy });
    });
  }
  return markers;
}

function addRouteEndpoint(position, kind, title, pane, group) {
  const label = kind === "start" ? "起点" : "终点";
  const marker = L.marker(position, {
    pane,
    interactive: false,
    keyboard: false,
    icon: L.divIcon({
      className: `history-route-endpoint history-route-${kind}`,
      html: `<span aria-hidden="true"></span>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    }),
    title: `${label} · ${title}`,
  });
  marker.addTo(group);
}

export function addHistoricalShape(shape, group, open) {
  const isRoute = !!shape.route;
  const routeStyle = isRoute && shape.layer === "routes";
  const style = {
    pane: `history-${shape.layer}`,
    className: `history-shape layer-${shape.layer}${routeStyle ? " history-route-line" : ""}`,
    color: routeStyle ? "#b9362b" : "currentColor",
    fillColor: "currentColor",
    dashArray: isRoute && !routeStyle ? "7 5" : shape.area ? "4 4" : null,
    weight: routeStyle ? 4 : isRoute ? 2.5 : 1.4,
    opacity: routeStyle ? 1 : 0.9,
    fillOpacity: shape.layer === "culture" ? 0.22 : 0.12,
    ...(routeStyle ? {
      // SVG paint-order keeps the white casing beneath the red route stroke.
      className: "history-shape layer-routes history-route-line",
    } : {}),
  };
  const geometry = shape.area
    ? L.polygon(shape.area, style)
    : L.polyline(shape.route, style);
  geometry
    .bindTooltip(shape.title, { sticky: true })
    .on("click", open)
    .on("add", () => {
      const path = geometry.getElement();
      if (!path) return;
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");
      path.setAttribute("aria-label", shape.title);
      path.onkeydown = (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
      };
    })
    .addTo(group);
  if (!shape.route) return;

  if (routeStyle && shape.route.length > 1) {
    addRouteEndpoint(shape.route[0], "start", shape.title, style.pane, group);
    addRouteEndpoint(
      shape.route[shape.route.length - 1],
      "end",
      shape.title,
      style.pane,
      group,
    );
  }

  const positions = shape.route.map((point) =>
    L.CRS.EPSG3857.project(L.latLng(point)),
  );
  let longest = 0;
  let end = 1;
  for (let i = 1; i < positions.length; i++) {
    const length = positions[i - 1].distanceTo(positions[i]);
    if (length <= longest) continue;
    longest = length;
    end = i;
  }
  const from = positions[end - 1];
  const to = positions[end];
  const arrow = document.createElement("span");
  arrow.style.transform = `rotate(${Math.atan2(from.y - to.y, to.x - from.x)}rad)`;
  arrow.setAttribute("aria-hidden", "true");
  L.marker(L.CRS.EPSG3857.unproject(from.add(to).divideBy(2)), {
    pane: style.pane,
    interactive: false,
    keyboard: false,
    icon: L.divIcon({
      className: `history-route-arrow layer-${shape.layer}`,
      html: arrow,
      iconSize: [12, 12],
    }),
  }).addTo(group);
}
