// Output the full set of event/person/snapshot records with their Wikipedia
// article keys. Used by build_history_images.py; reads the canonical atlas.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const atlas = JSON.parse(fs.readFileSync(path.join(root, "data/atlas.json"), "utf8"));
const { regions, wikipedia } = atlas;

const records = [];
const seenEvents = new Set();
for (const region of Object.values(regions)) {
  for (const event of region.events ?? []) {
    if (seenEvents.has(event.id)) continue;
    seenEvents.add(event.id);
    records.push({
      kind: "event",
      key: event.id,
      label: event.title,
      article: event.article ?? wikipedia.events?.[event.id] ?? "",
    });
  }
}
const seenPeople = new Set();
for (const region of Object.values(regions)) {
  for (const person of region.people ?? []) {
    if (seenPeople.has(person.id)) continue;
    seenPeople.add(person.id);
    records.push({
      kind: "person",
      key: person.id,
      label: person.name,
      article: person.article ?? wikipedia.people?.[person.id] ?? "",
      original: person.original ?? "",
    });
  }
}
// One snapshot image per view/date (same year differs by view).
const seenSnapshots = new Set();
for (const [view, region] of Object.entries(regions)) {
  for (const snapshot of region.snapshots ?? []) {
    const key = `${view}:${snapshot.date}`;
    if (seenSnapshots.has(key)) continue;
    seenSnapshots.add(key);
    records.push({
      kind: "snapshot",
      key,
      label: snapshot.title,
      article: snapshot.article ?? wikipedia.snapshots?.[snapshot.date] ?? "",
      original: snapshot.title,
    });
  }
}
console.log(JSON.stringify(records, null, 2));
