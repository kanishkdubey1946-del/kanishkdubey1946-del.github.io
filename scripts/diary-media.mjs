import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, readdir, copyFile, access, unlink } from 'node:fs/promises';
import { resolve, dirname, extname, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const local=resolve(root,'.local/diaries');
const sitePath=resolve(root,'content/site.json');
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const [action,slug,title]=process.argv.slice(2);
if(!['init','import','preview','publish'].includes(action)||!slugPattern.test(slug||'')){
 console.error('Usage: node scripts/diary-media.mjs <init|import|preview|publish> <event-slug> [title]');process.exit(1);
}
const albumRoot=resolve(local,slug), originalRoot=resolve(albumRoot,'originals'), processedRoot=resolve(albumRoot,'processed'), manifestPath=resolve(albumRoot,'manifest.json');
const site=JSON.parse(await readFile(sitePath,'utf8'));
const existing=site.events.find(event=>event.slug===slug);
const readManifest=async()=>JSON.parse(await readFile(manifestPath,'utf8'));
const saveManifest=async manifest=>writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
const exists=async path=>access(path).then(()=>true,()=>false);
const safeFile=name=>/^[a-zA-Z0-9._-]+$/.test(name)&&!name.includes('..');

if(action==='init'){
 if(await exists(manifestPath)) throw Error('Album already exists: '+manifestPath);
 await mkdir(originalRoot,{recursive:true});await mkdir(processedRoot,{recursive:true});
 const event=existing?structuredClone(existing):{slug,title:title||'Untitled event',category:'Participation',result:'Participant',date:'',location:'',organizer:'',summary:'',story:'',reflection:'',projectSlug:'',source:'',published:false,diaryPublished:false,cover:'',media:[]};
 event.media=(event.media||[]).map(media=>({...media,published:true}));
 await saveManifest({event});
 console.log('Created '+manifestPath+'\nAdd originals to '+originalRoot+'\nEdit the manifest before publishing.');
 process.exit(0);
}

if(action==='import'){
 const manifest=await readManifest();
 await mkdir(originalRoot,{recursive:true});await mkdir(processedRoot,{recursive:true});
 const files=(await readdir(originalRoot)).filter(safeFile).sort((a,b)=>a.localeCompare(b,'en'));
 const known=new Set(manifest.event.media.map(media=>media.sourceHash).filter(Boolean));
 let added=0;
 for(const filename of files){
  const extension=extname(filename).toLowerCase();
  if(!['.jpg','.jpeg','.png','.webp','.heic','.avif','.mp4','.webm'].includes(extension)) continue;
  const source=resolve(originalRoot,filename);
  const body=await readFile(source);
  const hash=createHash('sha256').update(body).digest('hex');
  if(known.has(hash)) continue;
  const stem=basename(filename,extension).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'media';
  const name=stem+'-'+hash.slice(0,8);
  const video=['.mp4','.webm'].includes(extension);
  const fullName=name+(video?extension:'.webp');
  const thumbnail=video?'':name+'-thumb.webp';
  if(video) await copyFile(source,resolve(processedRoot,fullName));
  else {
   await sharp(body).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:84,effort:5}).toFile(resolve(processedRoot,fullName));
   await sharp(body).rotate().resize({width:720,height:720,fit:'inside',withoutEnlargement:true}).webp({quality:78,effort:5}).toFile(resolve(processedRoot,thumbnail));
  }
  manifest.event.media.push({type:video?'video':'image',src:`/media/hacke-diaries/${slug}/${fullName}`,thumbnail:thumbnail?`/media/hacke-diaries/${slug}/${thumbnail}`:'',alt:'',caption:'',order:manifest.event.media.length+1,credit:'',poster:'',transcript:'',published:false,sourceFile:filename,sourceHash:hash});
  known.add(hash);added++;
 }
 await saveManifest(manifest);
 console.log(`Imported ${added} new files. Review alt text, captions, order, cover and publication flags in ${manifestPath}.`);
 process.exit(0);
}

if(action==='preview'){
 const manifest=await readManifest();
 const event=manifest.event;
 const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const ordered=[...event.media].sort((a,b)=>(a.order||0)-(b.order||0));
 const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Album review — ${escape(event.title)}</title><style>body{font:16px/1.6 system-ui;margin:0;background:#f5f3f0;color:#25242c}main{max-width:1100px;margin:auto;padding:40px 20px}h1{font-size:clamp(40px,7vw,80px);line-height:1;margin:.4em 0}header{border-bottom:1px solid #bbb;padding-bottom:25px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:22px;margin-top:30px}figure{margin:0;background:white;padding:12px}img,video{max-width:100%;width:100%;height:280px;object-fit:contain;background:#ddd}figcaption{font-size:14px;padding:10px 0}.draft{color:#9a4c41}small{display:block;color:#666}</style><main><header><small>PRIVATE LOCAL PREVIEW · NOT PUBLISHED</small><h1>${escape(event.title)}</h1><p>${escape(event.date)} · ${escape(event.location)} · ${escape(event.result)}</p><p>${escape(event.summary)}</p><p>${escape(event.story)}</p><small>Event published: ${event.published} · Diary published: ${event.diaryPublished} · Cover: ${escape(event.cover||'none')}</small></header><div class="grid">${ordered.map(media=>`<figure>${media.type==='video'?`<video controls src="/file/${escape(basename(media.src))}"></video>`:`<img src="/file/${escape(basename(media.thumbnail||media.src))}" alt="${escape(media.alt)}">`}<figcaption>${escape(media.caption||media.alt||'Alt text needed')}</figcaption><small class="${media.published?'':'draft'}">${media.published?'READY':'DRAFT'} · order ${media.order} · ${escape(media.sourceFile||'existing media')}</small></figure>`).join('')}</div></main></html>`;
 createServer(async(req,res)=>{
  const path=new URL(req.url||'/', 'http://127.0.0.1').pathname;
  if(path==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(html);return}
  const name=path.startsWith('/file/')?path.slice(6):'';
  if(!safeFile(name)){res.writeHead(404);res.end();return}
  const processed=resolve(processedRoot,name);
  const publicFile=resolve(root,'public/media/hacke-diaries',slug,name);
  const file=await exists(processed)?processed:publicFile;
  if(!file.startsWith(processedRoot+sep)&&!file.startsWith(resolve(root,'public/media/hacke-diaries',slug)+sep)){res.writeHead(404);res.end();return}
  try{const body=await readFile(file);res.writeHead(200,{'Content-Type':extname(file)==='.webp'?'image/webp':extname(file)==='.mp4'?'video/mp4':'video/webm','Cache-Control':'no-store'});res.end(body)}catch{res.writeHead(404);res.end()}
 }).listen(5181,'127.0.0.1',()=>console.log('Private album preview: http://127.0.0.1:5181/'));
}

if(action==='publish'){
 const manifest=await readManifest();const event=manifest.event;
 if(event.slug!==slug) throw Error('Manifest slug does not match directory');
 if(event.published!==true||event.diaryPublished!==true) throw Error('Set event.published and event.diaryPublished to true after review');
 for(const key of ['title','date','location','summary','story']) if(!String(event[key]||'').trim()) throw Error('Add event '+key);
 if(!['Award','Finalist','Selection','Participation','Community','Research'].includes(event.category)) throw Error('Invalid event category');
 if(event.projectSlug&&!site.projects.some(project=>project.slug===event.projectSlug&&project.published)) throw Error('Related project must already be public');
 const approved=event.media.filter(media=>media.published===true).sort((a,b)=>(a.order||0)-(b.order||0));
 const srcs=new Set();
 for(const media of approved){
  if(!media.alt?.trim()) throw Error('Every approved image or video needs alt text: '+media.src);
  if(!media.src.startsWith(`/media/hacke-diaries/${slug}/`)) throw Error('Media path must remain inside its album: '+media.src);
  if(srcs.has(media.src)) throw Error('Duplicate media path: '+media.src);
  srcs.add(media.src);
  for(const path of [media.src,media.thumbnail,media.poster].filter(Boolean)){
   if(!path.startsWith(`/media/hacke-diaries/${slug}/`)) throw Error('Unexpected media path: '+path);
   const name=basename(path);if(!safeFile(name)) throw Error('Invalid media filename');
   const destination=resolve(root,'public',path.slice(1));
   if(await exists(resolve(processedRoot,name))){await mkdir(dirname(destination),{recursive:true});await copyFile(resolve(processedRoot,name),destination)}
   if(!await exists(destination)) throw Error('Missing approved media: '+path);
  }
 }
 if(event.cover&&!approved.some(media=>media.src===event.cover&&media.type==='image')) throw Error('Cover must be an approved image');
 const clean={...event,media:approved.map(media=>{const entry={...media};delete entry.sourceFile;delete entry.sourceHash;return entry;})};
 const index=site.events.findIndex(item=>item.slug===slug);
 const priorMedia=index>=0?site.events[index].media:[];
 if(index>=0)site.events[index]=clean;else site.events.push(clean);
 await writeFile(sitePath,JSON.stringify(site,null,2)+'\n');
 const keep=new Set(approved.flatMap(media=>[media.src,media.thumbnail,media.poster].filter(Boolean)));
 for(const path of priorMedia.flatMap(media=>[media.src,media.thumbnail,media.poster].filter(Boolean))){
  if(keep.has(path)||!path.startsWith(`/media/hacke-diaries/${slug}/`))continue;
  const name=basename(path);if(!safeFile(name))continue;
  const from=resolve(root,'public',path.slice(1)),backup=resolve(root,'.local/retired',path.slice(1));
  if(await exists(from)){await mkdir(dirname(backup),{recursive:true});await copyFile(from,backup);await unlink(from);}
 }
 console.log(`Published ${slug} locally with ${approved.length} reviewed media items. Run npm run build and npm run check:pages before pushing.`);
}
