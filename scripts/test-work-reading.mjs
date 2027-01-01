import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chronologicalEditions } from '../src/edition.js';
import { workReading } from '../src/work-reading.js';

for(const edition of chronologicalEditions){
  test(edition.heading+'的每件作品均有正文解读，已显示的史话不重复',()=>{
    const works=JSON.parse(readFileSync(new URL('../'+edition.path,import.meta.url)));
    for(const w of works){
      const parts=workReading(w);
      assert(parts.length&&parts[0][3]!=='生平资料',w.title);
      for(const [title,text,url,source] of parts){
        assert(title&&text&&text!==w.note&&text!==w.detail,w.title);
        if(source)assert.match(url,/^https?:\/\//,w.title);
      }
      const history=edition.events.find(([id])=>id===w.id)?.[3];
      if(history){
        assert(parts.some(([,text])=>text===history),w.title);
        assert(!workReading(w,history).some(([,text])=>text===history),w.title);
      }
    }
  });
}
