export function createWaterLayer(map, water) {
  const geometryPane = map.createPane("water");
  geometryPane.style.zIndex = 415;
  geometryPane.style.pointerEvents = "none";
  const labelPane = map.createPane("water-labels");
  labelPane.style.zIndex = 418;
  labelPane.style.pointerEvents = "none";

  const geometry = L.geoJSON(water, {
    pane: "water",
    interactive: false,
    style: ({ properties }) => ({
      color: "var(--map-water-line)",
      opacity: 0.85,
      weight: properties.rank <= 4 ? 1.25 : 0.8,
      fillColor: "var(--map-sea)",
      fillOpacity: 0.95,
    }),
  });
  const labels = L.layerGroup();
  const layer = L.layerGroup([geometry, labels]);
  const candidates = water.features
    .filter(({ properties }) => properties.label)
    .map(({ properties, geometry }) => ({
      ...properties,
      isLake: geometry.type === "Polygon",
    }))
    .sort((a, b) => a.minZoom - b.minZoom || (a.rank ?? 0) - (b.rank ?? 0));

  function refreshLabels(occupied) {
    labels.clearLayers();
    if (!map.hasLayer(layer)) return;

    const zoom = map.getZoom();
    const { x: mapWidth, y: mapHeight } = map.getSize();
    const names = new Set();
    for (const { label, isLake, minZoom, anchors } of candidates) {
      if (minZoom > zoom) break;
      if (names.has(label)) continue;
      const width = 11 * label.length + 6;
      const height = 16;
      const gap = 3;
      for (const [longitude, latitude] of anchors) {
        const position = [latitude, longitude];
        const point = map.latLngToContainerPoint(position);
        if (
          point.x - width / 2 < 4 ||
          point.x + width / 2 > mapWidth - 4 ||
          point.y < 4 ||
          point.y > mapHeight - 4
        )
          continue;

        const anchorY = [height + gap, -gap].find((offset) => {
          const y = point.y - offset + height / 2;
          return (
            y - height / 2 >= 4 &&
            y + height / 2 <= mapHeight - 4 &&
            !occupied.some(
              (other) =>
                Math.abs(other.x - point.x) < (other.width + width) / 2 &&
                Math.abs(other.y - y) < (other.height + height) / 2,
            )
          );
        });
        if (anchorY === undefined) continue;

        const text = document.createElement("span");
        text.textContent = label;
        L.marker(position, {
          pane: "water-labels",
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            className: isLake ? "water-label water-label-lake" : "water-label",
            html: text,
            iconSize: [width, height],
            iconAnchor: [width / 2, anchorY],
          }),
        }).addTo(labels);
        occupied.push({
          x: point.x,
          y: point.y - anchorY + height / 2,
          width,
          height,
        });
        names.add(label);
        break;
      }
    }
  }

  return { layer, refreshLabels };
}
