import type { Plugin } from 'vite';
import { readFile, writeFile, rename, mkdir, copyFile, access, unlink } from 'node:fs/promises';
import { resolve, dirname, basename } from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { z } from 'zod';

const short=z.string().max(1000), prose=z.string().max(20000), slug=z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const url=z.string().refine(value=>!value||/^https:\/\//.test(value),'Use an https:// URL');
const file=z.string().refine(value=>!value||/^\/(?:media|files)\/[a-zA-Z0-9_./-]+$/.test(value)&&!value.includes('..'),'Use a /media/ or /files/ path');
const project=z.object({slug,title:short.min(1),subtitle:short,category:short.min(1),year:short,status:short,published:z.boolean(),featured:z.boolean(),summary:prose,tags:z.array(short).max(20),repo:url,demo:url,image:file,imageAlt:short,visual:short,role:short,team:short,upstream:url,recognition:short,problem:prose,approach:prose,decisions:z.array(z.object({title:short,body:prose})).max(20),architecture:z.array(short).length(4),outcome:prose,limitations:prose,next:prose}).passthrough();
const note=z.object({slug,title:short.min(1),date:short,summary:prose,body:prose,published:z.boolean()}).passthrough();
const media=z.object({type:z.enum(['image','video']),src:file.refine(Boolean,'Upload a file or enter its path'),thumbnail:file.optional(),alt:short.min(1,'Add a media description'),caption:short,order:z.number().int().nonnegative().optional(),credit:short.optional(),poster:file,transcript:prose,published:z.boolean().optional()}).passthrough();
const event=z.object({slug,title:short.min(1),category:z.enum(['Award','Finalist','Selection','Participation','Community','Research']),result:short,date:short,location:short,organizer:short.optional(),summary:prose,story:prose,reflection:prose.optional(),projectSlug:z.union([slug,z.literal('')]),source:url,published:z.boolean(),diaryPublished:z.boolean().optional(),cover:file.optional(),media:z.array(media).max(100)}).passthrough();
const schema=z.object({person:z.object({name:short,intro:prose,bio:prose,location:short,email:z.string().email(),github:url,linkedin:url,resume:file}),projects:z.array(project).max(100),events:z.array(event).max(100),experience:z.array(z.object({title:short,organization:short,period:short,body:prose})),education:z.object({title:short,organization:short,period:short,details:short}),recognition:z.array(z.object({title:short,result:short,date:short,body:prose})),skills:z.array(z.object({title:short,items:z.array(short)})),writing:z.array(note).max(100)}).passthrough().superRefine((data,context)=>{
 for(const key of ['projects','writing','events'] as const){if(new Set(data[key].map(item=>item.slug)).size!==data[key].length)context.addIssue({code:'custom',path:[key],message:'Every slug must be unique'});}
 for(const item of data.events)if(item.projectSlug&&!data.projects.some(project=>project.slug===item.projectSlug))context.addIssue({code:'custom',path:['events'],message:'Related project slug must match an existing project'});
 for(const item of data.events)if(item.published&&item.cover&&!item.media.some(media=>media.src===item.cover&&media.published!==false&&media.type==='image'))context.addIssue({code:'custom',path:['events',item.slug,'cover'],message:'Cover must be an approved image in this album'});
 for(const item of data.projects)if(item.published&&item.image&&!item.imageAlt.trim())context.addIssue({code:'custom',path:['projects',item.slug,'imageAlt'],message:'Add image alt text before publication'});
});
type StudioData=z.infer<typeof schema>;
type PrivateData={projects:StudioData['projects'];events:StudioData['events'];writing:StudioData['writing'];eventMedia:Record<string,StudioData['events'][number]['media']>};
const emptyPrivate=():PrivateData=>({projects:[],events:[],writing:[],eventMedia:{}});
const readPrivate=async(path:string):Promise<PrivateData>=>{try{return {...emptyPrivate(),...JSON.parse(await readFile(path,'utf8'))};}catch{return emptyPrivate();}};
const exists=(path:string)=>access(path).then(()=>true,()=>false);
const writeAtomic=async(path:string,value:unknown)=>{await mkdir(dirname(path),{recursive:true});await writeFile(`${path}.tmp`,JSON.stringify(value,null,2)+'\n');await rename(`${path}.tmp`,path);};
const merge=(publicData:StudioData,privateData:PrivateData):StudioData=>({
 ...publicData,
 projects:[...publicData.projects,...privateData.projects],
 events:[...publicData.events.map(item=>({...item,media:[...item.media,...(privateData.eventMedia[item.slug]||[])]})),...privateData.events],
 writing:[...publicData.writing,...privateData.writing]
});

export function contentStudio():Plugin{return {name:'local-content-studio',apply:'serve',configureServer(server){server.middlewares.use('/_studio',async(req,res,next)=>{
 if(!req.url?.startsWith('/content')&&!req.url?.startsWith('/upload'))return next();
 const host=req.headers.host||'';
 if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)||req.headers.origin&&req.headers.origin!==`http://${host}`||req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403);res.end('Local access only');return;}
 const respond=(code:number,value:unknown)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
 const root=server.config.root, publicPath=resolve(root,'content/site.json'), privatePath=resolve(root,'.local/site-drafts.json'), uploadRoot=resolve(root,'.local/uploads');
 try{
  if(req.method==='GET'&&req.url==='/content'){
   const publicData=JSON.parse(await readFile(publicPath,'utf8')) as StudioData;
   respond(200,merge(publicData,await readPrivate(privatePath)));return;
  }
  if(req.method!=='POST'||req.headers['x-portfolio-studio']!=='local'){respond(405,{error:'Unsupported request'});return;}
  let size=0;const chunks:Buffer[]=[];
  for await(const chunk of req){size+=chunk.length;if(size>(req.url==='/upload'?64:8)*1024*1024){respond(413,{error:'File or content too large.'});return;}chunks.push(Buffer.from(chunk));}
  const body=Buffer.concat(chunks);
  if(req.url==='/upload'){
   const kind=String(req.headers['content-type']||'');
   const supported=['image/png','image/jpeg','image/webp','video/mp4','video/webm'];
   if(!supported.includes(kind)){respond(400,{error:'Choose a PNG, JPEG, WebP, MP4 or WebM file.'});return;}
   const valid=kind==='image/png'?body.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):kind==='image/jpeg'?body[0]===255&&body[1]===216:kind==='image/webp'?body.toString('ascii',0,4)==='RIFF'&&body.toString('ascii',8,12)==='WEBP':kind==='video/mp4'?body.length>12&&body.toString('ascii',4,8)==='ftyp':body.subarray(0,4).equals(Buffer.from([26,69,223,163]));
   if(!valid){respond(400,{error:'The file does not match its media type.'});return;}
   await mkdir(uploadRoot,{recursive:true});
   const id=randomUUID();
   if(kind.startsWith('image/')){
    const full=`upload-${id}.webp`,thumb=`upload-${id}-thumb.webp`;
    await sharp(body).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:84}).toFile(resolve(uploadRoot,full));
    await sharp(body).rotate().resize({width:720,height:720,fit:'inside',withoutEnlargement:true}).webp({quality:78}).toFile(resolve(uploadRoot,thumb));
    respond(200,{path:`/media/${full}`,thumbnail:`/media/${thumb}`});return;
   }
   const extension=kind==='video/mp4'?'mp4':'webm',name=`upload-${id}.${extension}`;
   await writeFile(resolve(uploadRoot,name),body);respond(200,{path:`/media/${name}`});return;
  }
  const data=schema.parse(JSON.parse(body.toString('utf8')));
  const previous=JSON.parse(await readFile(publicPath,'utf8')) as StudioData;
  const published:StudioData={...data,projects:data.projects.filter(item=>item.published),events:data.events.filter(item=>item.published).map(item=>({...item,media:item.media.filter(media=>media.published!==false)})),writing:data.writing.filter(item=>item.published)};
  const drafts:PrivateData={projects:data.projects.filter(item=>!item.published),events:data.events.filter(item=>!item.published),writing:data.writing.filter(item=>!item.published),eventMedia:Object.fromEntries(data.events.filter(item=>item.published).map(item=>[item.slug,item.media.filter(media=>media.published===false)]).filter(([,items])=>(items as unknown[]).length>0))};
  for(const path of [...published.projects.map(item=>item.image),...published.events.flatMap(item=>item.media.flatMap(media=>[media.src,media.thumbnail||'',media.poster]))]){
   if(!path?.startsWith('/media/upload-'))continue;
   const name=basename(path),from=resolve(uploadRoot,name),to=resolve(root,'public/media',name);
   if(await exists(from)){await mkdir(dirname(to),{recursive:true});await copyFile(from,to);}
   if(!await exists(to))throw Error('Approved media file is missing: '+path);
  }
  await writeAtomic(privatePath,drafts);
  await writeAtomic(publicPath,published);
  const paths=(value:StudioData)=>new Set([...value.projects.map(item=>item.image),...value.events.flatMap(item=>item.media.flatMap(media=>[media.src,media.thumbnail||'',media.poster]))].filter((path):path is string=>/^\/media\/(?:upload-[a-z0-9-]+\.(?:webp|mp4|webm)|hacke-diaries\/[a-z0-9-]+\/[a-zA-Z0-9._-]+)$/.test(path)));
  const active=paths(published);
  for(const path of paths(previous))if(!active.has(path)){
   const from=resolve(root,'public',path.slice(1)),backup=resolve(root,'.local/retired',path.slice(1));
   if(await exists(from)){await mkdir(dirname(backup),{recursive:true});await copyFile(from,backup);await unlink(from);}
  }
  respond(200,{saved:true,publicRecords:published.events.length+published.projects.length,pendingRecords:drafts.events.length+drafts.projects.length});
 }catch(error){respond(400,{error:error instanceof Error?error.message:'Unable to save. Check your entries.'});}
 });}};}
