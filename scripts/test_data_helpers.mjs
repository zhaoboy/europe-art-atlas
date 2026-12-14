import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { deriveAtlas, matchRule } from "../src/data-helpers.js";

const root = path.resolve(import.meta.dirname, "..");
const atlas = JSON.parse(fs.readFileSync(path.join(root, "data/atlas.json"), "utf8"));
const d = deriveAtlas(atlas);

// Record counts preserved (compare against the canonical source, not a frozen number).
const sourceEvents = Object.values(atlas.regions).reduce(
  (n, r) => n + (r.events ?? []).length, 0);
const sourceSnapshots = new Set(
  ["greece", "rome", "empire", "persia", "england", "france"].flatMap(
    (id) => atlas.regions[id].snapshots.map((s) => s.date)));
assert.equal(d.events.length, sourceEvents, "events");
assert.equal(d.snapshots.length,
  sourceSnapshots.size + atlas.regions.modern.snapshots.length, "snapshots");
assert.equal(d.modernStart, sourceSnapshots.size, "modernStart");
assert.equal(Object.keys(d.people).length >= 150, true, "people merged");

// Key samples.
assert.equal(d.people.ferdinand.name, "弗朗茨·斐迪南");
assert.equal(d.people.wellington.name, "威灵顿", "early-modern people merged");
assert.equal(d.regions.france.people.length, atlas.regions.france.people.length, "france historical people");
assert.equal(d.events.find(e => e.id === "em-waterloo").people.includes("blucher"), true);
assert.equal(d.places.knossos.position[0], 35.298);
assert.equal(d.places["em-paris"].name, "巴黎", "early-modern places merged");
assert.equal(d.regions.france.places.length, atlas.regions.france.places.length, "france historical places");
assert.equal(d.mapPlaceId({ id: "em-bastille", placeId: "em-bastille" }), "em-bastille");
assert.equal(d.ancientTerritories[1200].name, "米诺斯文明");
const ev = d.events.find((e) => e.id === "knossos-palace");
assert.equal(ev.region, "greece");
assert.ok(ev.snapshot >= 0 && ev.snapshot < d.snapshots.length, "event snapshot resolved");

// Rule-driven name/article/notes reproduce original behavior.
assert.equal(d.countryName(255, 1914), "德意志帝国");
assert.equal(d.countryName(255, 1937), "德国");
assert.equal(d.countryName(260, 1993), "德国");
assert.equal(d.countryName(365, 1914), "俄罗斯帝国");
assert.equal(d.countryName(365, 1989), "苏联");
assert.equal(d.countryName(640, 1914), "奥斯曼帝国");
assert.equal(d.territoryNote(338, 1950), "当时由英国管辖。");
assert.equal(d.territoryNote(338, 1970), "");
assert.equal(d.territoryNote(291, 1914), "国际联盟保护下的自由市。");
assert.equal(d.territoryArticle(255, 1914), "德意志帝國");
assert.equal(d.territoryArticle(290, 1945), "波兰人民共和国");
assert.equal(d.territoryArticle(345, 1993), "塞尔维亚和黑山");
assert.equal(d.territoryArticle(345, 1914), "南斯拉夫王國");
assert.equal(d.territoryArticle(200, 1993), "英国");
assert.equal(d.wikipediaUrl("@Camulodunum"), "https://en.wikipedia.org/wiki/Camulodunum");
assert.equal(d.wikipediaUrl("柏林墙"), "https://zh.wikipedia.org/wiki/%E6%9F%8F%E6%9E%97%E5%A2%99");

// eventLayer classification.
assert.equal(d.eventLayer({ id: "hastings", category: "战争与外交" }), "military");
assert.equal(d.eventLayer({ id: "peace-nicias", category: "战争与外交" }), "events");
assert.equal(d.eventLayer({ id: "solon-reform", category: "政治与制度" }), "events");

// mapPlaceId.
assert.equal(d.mapPlaceId({ id: "x", placeId: "knossos" }), "knossos");
assert.equal(d.mapPlaceId({ id: "x", placeId: "marathon" }), null);
assert.equal(d.mapPlaceId({ id: "wall", placeId: null }), "site-wall");

// view bounds.
assert.equal(d.viewBounds("persia", -550, true, false)[0][0], 23);
assert.equal(d.viewBounds("rome", 100, true, false)[0][0], 23.5, "rome->empire bounds");
assert.equal(d.viewBounds("rome", -300, true, false)[0][0], 34.5, "rome->italy bounds");
assert.equal(d.viewBounds("greece", -3000, true, false)[0][0], 35,
  "greece->prehistoric all-Europe bounds");
assert.equal(d.viewBounds("greece", "-0550", true, false)[0][0], 34.7,
  "greece->aegean bounds");
assert.equal(d.viewBounds("france", 1204, false, true)[0][0], 42.1, "medieval france bounds");
assert.equal(d.viewBounds("france", 1648, false, true)[0][0], 33,
  "early-modern Europe uses the all-Europe view");
assert.equal(d.viewBounds("modern", 1914, false, false)[0][0], 33, "modern map bounds");

// matchRule generic.
assert.equal(matchRule([{ code: 1, maxYear: 5, name: "a" }], 1, 3).name, "a");
assert.equal(matchRule([{ code: 1, maxYear: 5, name: "a" }], 1, 7), null);

console.log("DATA HELPERS TESTS PASSED");
