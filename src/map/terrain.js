export function createTerrainLayer(map, index) {
  const pane = map.createPane("terrain");
  pane.style.zIndex = 410;
  pane.style.pointerEvents = "none";

  const levels = new Map(
    Object.entries(index.levels).map(([zoom, tiles]) => [
      Number(zoom),
      new Set(tiles),
    ]),
  );
  const layer = L.tileLayer("", {
    pane: "terrain",
    tileSize: index.tileSize / 2,
    minZoom: 0,
    maxZoom: map.getMaxZoom(),
    minNativeZoom: Math.min(...levels.keys()),
    maxNativeZoom: Math.max(...levels.keys()),
    noWrap: true,
    keepBuffer: 1,
  });
  layer.getTileUrl = ({ x, y, z }) =>
    levels.get(z)?.has(`${x}_${y}`)
      ? `assets/terrain/${z}/${x}/${y}.webp`
      : L.Util.emptyImageUrl;

  return layer;
}
