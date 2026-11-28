
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve,dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(await readFile(resolve(root,'.pages-manifest.json'),'utf8'));
const content=JSON.parse(await readFile(resolve(root,'content/site.json'),'utf8'));
let checked=0;
for(const name of manifest){
 const html=await readFile(resolve(root,name),'utf8');
 assert(html.startsWith('<!doctype html>'),name+' document type');
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,name+' must have exactly one main heading');
 assert(html.includes('<main id="main"'),name+' skip target');
 for(const match of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
  const url=match[1].replaceAll('&amp;','&');
  if(url.startsWith('/')&&!url.startsWith('//')){
   const path=url.split(/[?#]/)[0];
   let target=path.slice(1);
   if(path.endsWith('/'))target+='index.html';
   await access(resolve(root,target)).catch(()=>{throw new Error(name+' links to missing '+url)});
   checked++;
  }
 }
}
for(const [key,base] of [['projects','projects'],['events','achievements'],['writing','writing']]){
 for(const entry of content[key]){
  assert.equal(manifest.includes(base+'/'+entry.slug+'/index.html'),entry.published,key+' publication state: '+entry.slug);
 }
}
assert(content.projects.every(item=>item.published)&&content.events.every(item=>item.published)&&content.writing.every(item=>item.published),'Public content file must not contain drafts');
assert(content.events.every(item=>item.media.every(media=>media.published!==false)),'Public content file must not contain unapproved media');
for(const event of content.events)assert.equal(manifest.includes('hacke-diaries/'+event.slug+'/index.html'),event.diaryPublished===true,'Diary publication state: '+event.slug);
const all=await Promise.all(manifest.map(p=>readFile(resolve(root,p),'utf8')));
assert(!all.some(h=>h.includes('undefined')||h.includes('[object Object]')),'No template leakage');
const entrance=await readFile(resolve(root,'index.html'),'utf8');
assert(entrance.includes('Enter portfolio')&&entrance.includes('id="entry-spline"')&&entrance.includes('/public/entry.js'),'Robot entrance is present');
assert(entrance.includes('Founder of Evrayn · Agentic AI · Design · Research'),'Entrance identity is balanced');
assert(!entrance.includes('<spline-viewer'),'Entrance uses the badge-free Spline runtime canvas');
assert(!entrance.includes('kanishk-presenting.jpg')&&!entrance.includes('entry-intro'),'Entrance stays a single static screen');
const portfolio=await readFile(resolve(root,'portfolio/index.html'),'utf8');
assert(portfolio.includes('I design digital')&&portfolio.includes('Founder of Evrayn')&&portfolio.includes('agentic AI developer'),'Professional portfolio home is present');
for(const anchor of ['id="evrayn"','id="currently-building"','id="selected-work"','id="research"','id="diaries"','id="leadership"'])assert(portfolio.includes(anchor),'Flagship section '+anchor);
for(const slug of ['evrayn-site','swastik-portfolio','tathya','esc'])assert(portfolio.includes(`/projects/${slug}/`),'Work You Can Feel card: '+slug);
assert(portfolio.includes('/media/tathya-interface.webp')&&portfolio.includes('/media/swastik-portfolio.webp'),'Approved public screenshots are shown');
assert(portfolio.includes('EXPERIENCE CONCEPT · NOT PRODUCT UI'),'MAHITI visual is identified as a concept');
assert(portfolio.includes('Founder of Evrayn, agentic AI developer and research-driven product builder'),'Balanced hero identity');
const systems=portfolio.slice(portfolio.indexOf('id="intelligent-systems"'),portfolio.indexOf('</section>',portfolio.indexOf('id="intelligent-systems"')));
assert(systems.includes('Exploring intelligent agents, research-driven products, connected hardware and collaborative engineering systems.'),'Systems introduction');
const systemSlugs=['tathya','esc','drishti','agrobot','pushpak','catalyst','comet'];
let previous=-1;
for(const slug of systemSlugs){const position=systems.indexOf(`/projects/${slug}/`);assert(position>previous,`Systems order or case-study link: ${slug}`);previous=position;}
assert((systems.match(/class="f5-row-preview"/g)||[]).length===3,'Real-image previews for Tathya, ESC and Drishti');
assert((await readFile(resolve(root,'projects/index.html'),'utf8')).includes('Explore entrepreneurship, agentic AI, research-driven products'),'Project archive identity is balanced');
assert(portfolio.includes('rel="canonical"')&&portfolio.includes('og:image'),'Portfolio SEO metadata is present');
const about=await readFile(resolve(root,'about/index.html'),'utf8');
assert(about.includes('Beyond the interface.<br><em>Driven by curiosity.</em>')&&!about.includes('Frontend first.'),'Balanced About introduction');
assert(about.includes('f5-fact-evrayn')&&about.includes('f5-fact-mechx')&&about.includes('Visit Evrayn'),'About panels and founder link');
assert((await readFile(resolve(root,'hacke-diaries/index.html'),'utf8')).includes('Behind the builds.'),'HACKE DIARIES archive is present');
assert((await readFile(resolve(root,'achievements/agentic-hour-2026/index.html'),'utf8')).includes('/hacke-diaries/agentic-hour-2026/'),'Recognition links to the diary');
console.log('PASS: '+manifest.length+' static pages; '+checked+' local links/assets; published/draft routes; complete documents.');
