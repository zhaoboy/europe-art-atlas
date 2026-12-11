// Output the full set of event/person/snapshot records with their Wikipedia article keys.
// Used by build_history_images.py; not part of the browser bundle.
import { events as modernEvents, people as modernPeople, snapshots as modernSnapshots } from "../src/history.js";
import { englandEvents, englandPeople } from "../src/england.js";
import { franceEvents, francePeople } from "../src/france.js";
import { greeceEvents, greecePeople, greeceSnapshots } from "../src/history/greece.js";
import { persiaEvents, persiaPeople, persiaSnapshots } from "../src/history/persia.js";
import { romeEvents, romePeople, romeSnapshots } from "../src/history/rome.js";
import {
  empireEvents,
  empirePeople,
  empireSnapshots,
} from "../src/history/roman-empire.js";
import { englandSnapshots } from "../src/england.js";
import { franceSnapshots } from "../src/france.js";
import {
  eventArticles,
  personArticles,
  snapshotArticles,
} from "../src/wikipedia.js";

const eventGroups = [
  modernEvents,
  englandEvents,
  franceEvents,
  greeceEvents,
  persiaEvents,
  romeEvents,
  empireEvents,
];
const peopleGroups = [
  modernPeople,
  englandPeople,
  francePeople,
  greecePeople,
  persiaPeople,
  romePeople,
  empirePeople,
];

const records = [];
const seenEvents = new Set();
for (const group of eventGroups) {
  for (const event of group) {
    if (seenEvents.has(event.id)) continue;
    seenEvents.add(event.id);
    records.push({
      kind: "event",
      key: event.id,
      label: event.title,
      article: event.article ?? eventArticles[event.id] ?? "",
    });
  }
}
const seenPeople = new Set();
for (const group of peopleGroups) {
  for (const [key, person] of Object.entries(group)) {
    if (seenPeople.has(key)) continue;
    seenPeople.add(key);
    records.push({
      kind: "person",
      key,
      label: person.name,
      article: person.article ?? personArticles[key] ?? "",
      original: person.original ?? "",
    });
  }
}
// One snapshot image per region/date: the same year can have a different
// subject and article in the Greek, Roman, Persian, English and French views.
const snapshotGroups = {
  greece: greeceSnapshots,
  rome: [...romeSnapshots, ...empireSnapshots],
  persia: persiaSnapshots,
  england: englandSnapshots,
  france: franceSnapshots,
  modern: modernSnapshots,
};
const seenSnapshots = new Set();
for (const [region, group] of Object.entries(snapshotGroups)) {
  for (const snapshot of group) {
    const key = `${region}:${snapshot.date}`;
    if (seenSnapshots.has(key)) continue;
    seenSnapshots.add(key);
    records.push({
      kind: "snapshot",
      key,
      label: snapshot.title,
      article: snapshot.article ?? snapshotArticles[snapshot.date] ?? "",
      original: snapshot.title,
    });
  }
}
console.log(JSON.stringify(records, null, 2));
