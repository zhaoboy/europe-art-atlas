// Derive all runtime data and helpers from the single atlas.json bundle.
// This module has no DOM/Leaflet dependency so it can be unit-tested in Node.

const REGION_IDS = ["greece", "rome", "empire", "persia", "england", "france", "modern"];

const romanDate = (year) => {
  const digits = String(Math.abs(year)).padStart(4, "0");
  return year < 0 ? `-${digits}` : digits;
};

// Look up a declaration-style rule: first match on year/minYear/maxYear wins.
export function matchRule(rules, code, year) {
  for (const rule of rules ?? []) {
    if (rule.code !== code) continue;
    if (rule.year !== undefined && rule.year !== year) continue;
    if (rule.minYear !== undefined && year < rule.minYear) continue;
    if (rule.maxYear !== undefined && year > rule.maxYear) continue;
    return rule;
  }
  return null;
}

function toObject(list, key) {
  return Object.fromEntries(list.map((rec) => [rec[key], rec]));
}

function wikipediaUrl(article) {
  const english = article.startsWith("@");
  const title = english ? article.slice(1) : article;
  const path = encodeURIComponent(title.replaceAll(" ", "_"));
  return `https://${english ? "en" : "zh"}.wikipedia.org/wiki/${path}`;
}

export function deriveAtlas(atlas) {
  const { manifest, regions, geometry, layers, images, wikipedia } = atlas;
  const R = regions;

  // ---- snapshots: historical dates (unique, sorted) + modern ----
  const viewDates = {
    greece: new Set(R.greece.snapshots.map((s) => s.date)),
    rome: new Set([...R.rome.snapshots, ...R.empire.snapshots].map((s) => s.date)),
    persia: new Set(R.persia.snapshots.map((s) => s.date)),
  };
  const medievalDates = new Set([
    ...R.england.snapshots.map((s) => s.date),
    ...R.france.snapshots.map((s) => s.date),
  ]);
  const historicalDates = [
    ...new Set([
      ...Object.values(viewDates).flatMap((s) => [...s]),
      ...medievalDates,
    ]),
  ].sort((a, b) => Number(a) - Number(b));
  const snapshots = [
    ...historicalDates.map((date) => ({ date })),
    ...R.modern.snapshots.map((s) => ({ ...s })),
  ];
  const modernStart = historicalDates.length;

  // ---- events (preserve original assembly semantics) ----
  const regionOf = (region) => (e) => ({ ...e, region });
  const rawEvents = [
    ...[...R.rome.events, ...R.empire.events].map(regionOf("rome")),
    ...R.greece.events.map(regionOf("greece")),
    ...R.persia.events.map(regionOf("persia")),
    ...R.england.events.map((e) => ({
      ...e,
      region: "england",
      snapshot: R.england.snapshots[e.snapshot].date,
    })),
    ...R.france.events.map(regionOf("france")),
    ...R.modern.events.map((e) => ({
      ...e,
      snapshot: R.modern.snapshots[e.snapshot].date,
    })),
  ];
  const eventIndex = new Map(snapshots.map((s, i) => [s.date, i]));
  const events = rawEvents.map((e) => ({
    ...e,
    snapshot: eventIndex.get(e.snapshot) ?? -1,
  }));

  // ---- people / places / territories (merge order preserved) ----
  const people = {
    ...toObject(R.greece.people, "id"),
    ...toObject(R.rome.people, "id"),
    ...toObject(R.empire.people, "id"),
    ...toObject(R.persia.people, "id"),
    ...toObject(R.england.people, "id"),
    ...toObject(R.france.people, "id"),
    ...toObject(R.modern.people, "id"),
  };
  const battlefieldPlaces = new Set(layers.battlefieldPlaces ?? []);
  const eventSites = layers.eventSites ?? {};
  const mapPlaceId = (event) => {
    if (event.placeId && !battlefieldPlaces.has(event.placeId)) return event.placeId;
    if (Object.hasOwn(eventSites, event.id)) return `site-${event.id}`;
    return null;
  };
  const mapEventPlaces = (list) =>
    Object.fromEntries(
      list.filter(({ id }) => Object.hasOwn(eventSites, id)).map((event) => {
        const [name, summary, article] = eventSites[event.id];
        return [mapPlaceId(event), { name, summary, article, position: event.position }];
      }),
    );
  const places = {
    ...toObject(R.greece.places ?? [], "id"),
    ...toObject(R.rome.places ?? [], "id"),
    ...toObject(R.empire.places ?? [], "id"),
    ...toObject(R.persia.places ?? [], "id"),
    ...toObject(R.france.places ?? [], "id"),
    ...mapEventPlaces(events),
  };
  const ancientTerritories = {
    ...toObject(R.greece.territories ?? [], "code"),
    ...toObject(R.rome.territories ?? [], "code"),
    ...toObject(R.empire.territories ?? [], "code"),
    ...toObject(R.persia.territories ?? [], "code"),
  };

  // ---- rule-driven helpers ----
  const countryName = (code, year) =>
    matchRule(manifest.countryNameOverrides, code, year)?.name ??
    manifest.countryNames[code];
  const territoryNote = (code, year) =>
    matchRule(manifest.territoryNotes, code, year)?.note ?? "";
  const territoryArticle = (code, year) => {
    const rule = matchRule(wikipedia.territoryRules, code, year);
    if (rule) return rule.article;
    return manifest.articleFallback.territoryArticles[code] ?? "";
  };

  const militaryEvents = new Set(layers.militaryEvents ?? []);
  const diplomaticEvents = new Set(layers.diplomaticEvents ?? []);
  const eventLayer = (event) =>
    militaryEvents.has(event.id) ||
    (event.category === "战争与外交" && !diplomaticEvents.has(event.id))
      ? "military"
      : "events";

  const cultureTerritoryCodes = new Set(manifest.cultureTerritoryCodes ?? []);
  const artifactEvents = new Set(layers.artifactEvents ?? []);

  // ---- view bounds rule resolver ----
  const viewBounds = (focus, year, isAncient, isMedieval) => {
    const B = manifest.bounds;
    const rules = manifest.viewBounds;
    const resolve = (spec) => (typeof spec === "string" ? B[spec] ?? spec : spec);
    if (focus === "persia") return resolve(rules.persia);
    if (isAncient) {
      const list = rules[focus] ?? [];
      for (const rule of list) {
        if (rule.minYear !== undefined && year < rule.minYear) continue;
        if (rule.maxYear !== undefined && year > rule.maxYear) continue;
        return resolve(rule.bounds);
      }
      return resolve(B.map);
    }
    if (isMedieval) {
      for (const rule of rules.medieval ?? []) {
        if (rule.focus && rule.focus !== focus) continue;
        if (rule.minYear !== undefined && year < rule.minYear) continue;
        if (rule.maxYear !== undefined && year > rule.maxYear) continue;
        return resolve(rule.bounds);
      }
    }
    return resolve(rules.modern);
  };

  return {
    atlas,
    manifest,
    regions: R,
    geometry,
    images,
    wikipedia,
    layers,
    snapshots,
    modernStart,
    events,
    people,
    places,
    ancientTerritories,
    historyPeriods: manifest.periods,
    historyImages: images,
    historicalShapes: layers.shapes ?? [],
    personLocations: layers.personLocations ?? [],
    artifactEvents,
    cultureTerritoryCodes,
    countryName,
    territoryNote,
    territoryArticle,
    wikipediaUrl,
    eventLayer,
    mapPlaceId,
    mapEventPlaces,
    viewBounds,
    romanDate,
    viewDates,
    medievalDates,
    historicalDates,
    eventIndex,
  };
}
