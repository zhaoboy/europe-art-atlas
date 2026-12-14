// RED-first test for the atlas migration. Run before migrate_to_atlas.mjs exists.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const atlas = path.join(root, "atlas");
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const exists = (p) => fs.existsSync(p);

// Counts grow as history data is expanded, so assert structural invariants
// (every bucket populated) rather than frozen snapshot numbers.
const minimums = {
  events: 200,
  people: 100,
  places: 100,
  snapshots: 100,
  territories: 100,
  images: 500,
};

function check(cond, msg) {
  assert.ok(cond, msg);
}

// 1. All atlas files exist.
const required = [
  "manifest.json",
  "layers.json",
  "images.json",
  "wikipedia.json",
  "regions/greece.json",
  "regions/rome.json",
  "regions/empire.json",
  "regions/persia.json",
  "regions/england.json",
  "regions/france.json",
  "regions/modern.json",
];
for (const rel of required) {
  check(exists(path.join(atlas, rel)), `missing atlas/${rel}`);
}

// 2. Record counts across all regions.
const regionIds = [
  "greece",
  "rome",
  "empire",
  "persia",
  "england",
  "france",
  "modern",
];
const totals = { events: 0, people: 0, places: 0, snapshots: 0, territories: 0 };
for (const id of regionIds) {
  const r = read(path.join(atlas, `regions/${id}.json`));
  check(r.id === id, `region ${id} has wrong id`);
  check(Array.isArray(r.snapshots), `${id}: snapshots not array`);
  for (const key of ["events", "people", "places", "territories"]) {
    if (r[key]) totals[key] += Array.isArray(r[key]) ? r[key].length : Object.keys(r[key]).length;
  }
  totals.snapshots += r.snapshots.length;
}
for (const key of ["events", "people", "places", "snapshots", "territories"]) {
  check(totals[key] >= minimums[key], `record count too low for ${key}: ${totals[key]} < ${minimums[key]}`);
}

// 3. Image count.
const images = read(path.join(atlas, "images.json"));
const imageCount =
  Object.keys(images.events ?? {}).length +
  Object.keys(images.people ?? {}).length +
  Object.keys(images.snapshots ?? {}).length;
check(imageCount >= minimums.images, `image count too low: ${imageCount} < ${minimums.images}`);

// 4. Schema sanity: named object fields, no positional array records.
const greece = read(path.join(atlas, "regions/greece.json"));
const ev = greece.events.find((e) => e.id === "knossos-palace");
check(ev, "greece: knossos-palace event missing");
check(ev.placeId === "knossos", "greece: placeId not migrated");
check(Array.isArray(ev.countries) && ev.countries.includes(1200), "greece: countries not migrated");
check(!Array.isArray(ev), "greece: event is still a positional array");
const knossos = greece.places.find?.((p) => p.id === "knossos") ??
  (Array.isArray(greece.places) ? greece.places.find((p) => p.id === "knossos") : greece.places.knossos);
check(knossos, "greece: knossos place missing");
check(
  Array.isArray(knossos.position) && knossos.position[0] === 35.298,
  "greece: knossos position wrong",
);

// 5. Geometry files exist and are structurally valid.
// atlas/geometry/ is the authoritative source; snapshot files grow over time
// via the build_* scripts, so no byte-equality with legacy data/ copies.
const geometryFiles = [
  "natural-earth-land.geojson",
  "aegean-land.geojson",
  "europe-water.geojson",
  "greece-snapshots.json",
  "rome-snapshots.json",
  "persia-snapshots.json",
  "england-snapshots.json",
  "france-snapshots.json",
  "europe-snapshots.json",
];
for (const f of geometryFiles) {
  const dst = path.join(atlas, "geometry", f);
  check(exists(dst), `missing atlas/geometry/${f}`);
  const g = read(dst);
  check(g && typeof g === "object", `geometry ${f} invalid JSON object`);
  if (f.endsWith("-snapshots.json")) {
    check(Array.isArray(g.features) && g.features.length > 0, `geometry ${f}: no features`);
    check(g.snapshots && typeof g.snapshots === "object", `geometry ${f}: no snapshots map`);
  }
}

// 6. manifest essentials.
const manifest = read(path.join(atlas, "manifest.json"));
check(manifest.version === 1, "manifest version wrong");
check(manifest.bounds && manifest.bounds.map, "manifest bounds missing");
check(manifest.countryNames && manifest.countryNames[255] === "德国", "countryNames missing");
check(Array.isArray(manifest.periods) && manifest.periods.length === 8, "periods count wrong");
check(Array.isArray(manifest.replacements ? manifest.replacements["1204"] ?? [] : []), "replacements shape wrong");

console.log("MIGRATION TESTS PASSED", JSON.stringify(totals), `images=${imageCount}`);
