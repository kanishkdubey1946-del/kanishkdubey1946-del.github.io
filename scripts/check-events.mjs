import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const content=JSON.parse(await readFile(new URL('content/site.json',root),'utf8'));
const manifest=JSON.parse(await readFile(new URL('.pages-manifest.json',root),'utf8'));
const diaryEvents=content.events.filter(event=>event.diaryPublished);
assert(diaryEvents.length>=6,'Expected the confirmed in-person diary inventory');
for(const event of content.events){
 assert(event.published,'Only published events belong in public JSON');
 assert(manifest.includes(`achievements/${event.slug}/index.html`),'Achievement route: '+event.slug);
 assert.equal(manifest.includes(`hacke-diaries/${event.slug}/index.html`),event.diaryPublished===true,'Diary route: '+event.slug);
 for(const media of event.media){
  assert(media.published!==false,'No unapproved media in public JSON');
  assert(media.alt?.trim(),'Media alt text: '+event.slug);
  for(const path of [media.src,media.thumbnail,media.poster].filter(Boolean))await access(new URL('public'+path,root));
 }
}
const archive=await readFile(new URL('hacke-diaries/index.html',root),'utf8');
assert(!archive.includes('Photo album coming soon'),'No repeated placeholder cards');
assert(archive.includes('HACKE DIARIES'),'Diary name preserved');
const tathya=content.events.find(event=>event.slug==='agentic-hour-2026');
assert.equal(tathya.projectSlug,'tathya');
assert(tathya.result.includes('Winner'));
const swytch=content.events.find(event=>event.slug==='build-with-swytchcode');
assert.equal(swytch.category,'Participation');
assert.equal(swytch.result,'Participant');
assert.equal(swytch.date,'09 AUG 2026');
assert(swytch.source.includes('commudle.com'));
console.log(`PASS: ${content.events.length} public events; ${diaryEvents.length} diary albums; approved media and Tathya association.`);
