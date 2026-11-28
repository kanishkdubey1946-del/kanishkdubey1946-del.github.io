import assert from 'node:assert/strict';
import { readFile, writeFile, unlink, access } from 'node:fs/promises';

const root=new URL('../',import.meta.url),publicPath=new URL('content/site.json',root),privatePath=new URL('.local/site-drafts.json',root);
const originalPublic=await readFile(publicPath,'utf8');
const originalPrivate=await readFile(privatePath,'utf8').catch(()=>null);
const base='http://localhost:5173';
const post=data=>fetch(base+'/_studio/content',{method:'POST',headers:{'content-type':'application/json','x-portfolio-studio':'local'},body:JSON.stringify(data)});
const original=JSON.parse(originalPublic);
let uploaded;

try{
 assert.equal((await fetch(base+'/_studio/content')).status,200);
 assert.equal((await fetch(base+'/_studio/content',{method:'POST',headers:{'content-type':'application/json','x-portfolio-studio':'local',origin:'https://untrusted.example'},body:originalPublic})).status,403);
 const invalid=structuredClone(original);invalid.projects[0].repo='javascript:alert(1)';
 assert.equal((await post(invalid)).status,400,'Unsafe URLs must not be saved');
 const duplicate=structuredClone(original);duplicate.projects.push(duplicate.projects[0]);
 assert.equal((await post(duplicate)).status,400,'Duplicate slugs must be rejected');
 const draft=structuredClone(original);
 draft.events.push({...draft.events[0],slug:'qa-private-draft',title:'QA_PRIVATE_DRAFT_SENTINEL',published:false,diaryPublished:false,media:[]});
 assert.equal((await post(draft)).status,200);
 assert(!((await readFile(publicPath,'utf8')).includes('QA_PRIVATE_DRAFT_SENTINEL')),'Draft must not enter public content file');
 assert((await readFile(privatePath,'utf8')).includes('QA_PRIVATE_DRAFT_SENTINEL'),'Draft persists locally');
 assert.equal((await fetch(base+'/hacke-diaries/qa-private-draft')).status,404);
 const bytes=await readFile(new URL('public/favicon-32.png',root));
 const mediaUpload=await fetch(base+'/_studio/upload',{method:'POST',headers:{'content-type':'image/png','x-portfolio-studio':'local'},body:bytes});
 assert.equal(mediaUpload.status,200);
 uploaded=await mediaUpload.json();
 assert(uploaded.path.endsWith('.webp')&&uploaded.thumbnail.endsWith('-thumb.webp'));
 const localImage=await fetch(base+uploaded.thumbnail);
 assert.equal(localImage.status,200,'Private optimized image must be previewable locally');
 assert.equal(Buffer.from(await localImage.arrayBuffer()).toString('ascii',0,4),'RIFF');
 const sample={type:'image',src:uploaded.path,thumbnail:uploaded.thumbnail,alt:'QA test image',caption:'QA caption',order:1,credit:'',poster:'',transcript:'',published:false};
 const withMedia=structuredClone(original);withMedia.events[0].media.push(sample);
 assert.equal((await post(withMedia)).status,200);
 assert(!((await readFile(publicPath,'utf8')).includes(uploaded.path)),'Unapproved media must stay out of public JSON');
 assert((await readFile(privatePath,'utf8')).includes(uploaded.path),'Unapproved media metadata persists locally');
 sample.published=true;
 assert.equal((await post(withMedia)).status,200);
 assert((await readFile(publicPath,'utf8')).includes(uploaded.path),'Approved media appears in public JSON');
 await access(new URL('public'+uploaded.path,root));
 await access(new URL('public'+uploaded.thumbnail,root));
 assert.equal((await post(original)).status,200);
 assert(!((await readFile(publicPath,'utf8')).includes(uploaded.path)),'Removed media leaves public JSON');
 assert.equal(await access(new URL('public'+uploaded.path,root)).then(()=>true,()=>false),false,'Removed media leaves public assets');
 const upload=await fetch(base+'/_studio/upload',{method:'POST',headers:{'content-type':'image/png','x-portfolio-studio':'local'},body:'not-an-image'});
 assert.equal(upload.status,400,'Image signatures must be validated');
 console.log('PASS: studio validation, private drafts and media, optimized upload, approval, retirement and unpublished routes.');
}finally{
 await writeFile(publicPath,originalPublic);
 if(originalPrivate===null)await unlink(privatePath).catch(()=>{});else await writeFile(privatePath,originalPrivate);
 if(uploaded)for(const path of [uploaded.path,uploaded.thumbnail]){
  await unlink(new URL('.local/uploads/'+path.split('/').at(-1),root)).catch(()=>{});
  await unlink(new URL('.local/retired'+path,root)).catch(()=>{});
 }
}
