const canvas = document.querySelector('[data-spline-scene]');
let returning=false;
try{returning=localStorage.getItem('portfolio-visited')==='1'}catch{}
if(returning&&!new URLSearchParams(location.search).has('entrance')) location.replace('/portfolio/');
document.querySelector('.entry-enter')?.addEventListener('click',()=>{try{localStorage.setItem('portfolio-visited','1')}catch{}});

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData=navigator.connection?.saveData===true;
if(!returning&&!reduced&&!saveData&&canvas instanceof HTMLCanvasElement&&canvas.dataset.splineScene){
 let started=false,app;
 const start=async()=>{
  if(started)return;started=true;
  try{
   const {Application}=await import('https://unpkg.com/@splinetool/runtime@2.0.57/build/runtime.js');
   app=new Application(canvas,{renderer:'webgl',renderMode:'auto',htmlContentMode:'none'});
   await app.load(canvas.dataset.splineScene);
   app.setBackgroundColor('#ffffff');
   document.documentElement.classList.add('entry-scene-ready');
  }catch{document.documentElement.classList.add('entry-scene-error')}
 };
 if('requestIdleCallback' in window) requestIdleCallback(start,{timeout:1800});
 else setTimeout(start,750);
 window.addEventListener('pointermove',start,{once:true,passive:true});
 window.addEventListener('pagehide',()=>app?.dispose(),{once:true});
}
