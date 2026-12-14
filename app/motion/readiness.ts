import {all,node,readyFrame,near,notice} from './tools';

type State='pending'|'loading'|'decoded_or_ready'|'failed'|'fallback_ready';
async function limit<T>(job:Promise<T>,wait:number){
 let timer:number|undefined;
 try{return await Promise.race([job,new Promise<never>((_,reject)=>{timer=window.setTimeout(()=>reject(new Error('Ресурс не ответил')),wait)})])}
 finally{clearTimeout(timer)}
}
function decode(img:HTMLImageElement){
 if(img.decode)return img.decode().then(()=>{if(!img.naturalWidth)throw Error('Empty image')});
 if(img.complete)return img.naturalWidth?Promise.resolve():Promise.reject(Error('Empty image'));
 return new Promise<void>((ok,fail)=>{
  img.addEventListener('load',()=>ok(),{once:true});
  img.addEventListener('error',()=>fail(),{once:true});
 });
}
function sample(url:string){
 const image=new Image();
 image.src=url;
 return decode(image);
}
function cssSource(text:string){return text.trim().replace(/^url\(["']?/,'').replace(/["']?\)$/,'')}
export function createResources(signal:AbortSignal){
 const cover=node('#startup');
 const records=new Map<string,State>();
 const active=new WeakMap<HTMLImageElement,{url:string,job:Promise<boolean>}>();
 const posters=new Map<string,Promise<boolean>>();
 const state=(id:string,v:State)=>{if(!signal.aborted)records.set(id,v)};
 const finish=()=>{
  if(signal.aborted)return;
  const counts=Array.from(records.values());
  cover.dataset.ready=String(counts.filter(s=>s==='decoded_or_ready').length);
  cover.dataset.fallback=String(counts.filter(s=>s==='fallback_ready').length);
  cover.dataset.failed=String(counts.filter(s=>s==='failed').length);
 };
 cover.dataset.managed='true';
 cover.dispatchEvent(new Event('takeover'));
 function preview(img:HTMLImageElement){
  const key=img.dataset.still;
  if(!key)return Promise.resolve(false);
  const old=posters.get(key);if(old)return old;
  const url=cssSource(getComputedStyle(img).getPropertyValue('--poster'));
  if(!url)return Promise.resolve(false);
  const id='first-view:'+key;
  state(id,'loading');
  const job=limit(sample(url),2800).then(()=>{state(id,'decoded_or_ready');return true},()=>{state(id,'failed');return false});
  posters.set(key,job);return job;
 }
 function prepare(img:HTMLImageElement):Promise<boolean>{
  const url=img.currentSrc||img.src, old=active.get(img);
  if(old&&old.url===url)return old.job;
  // A second observation sees the replacement URL. It is not a new
  // full-resolution candidate, and in particular a poster cannot arm a pin.
  if(img.dataset.sourceRetry&&img.complete&&img.naturalWidth&&img.currentSrc===img.src&&
     (img.dataset.painted==='master'||img.dataset.painted==='still'))return Promise.resolve(true);
  const id='image:'+url;state(id,'loading');
  const job=(async()=>{
   try{
    if(!img.complete)img.loading='eager';
    await limit(decode(img),7400);
    if(signal.aborted)return false;
    if((img.currentSrc||img.src)!==url)return prepare(img);
    state(id,'decoded_or_ready');img.dataset.painted='full';return true;
   }catch{
    if(signal.aborted)return false;
    if((img.currentSrc||img.src)!==url&&!img.dataset.sourceRetry)return prepare(img);
    state(id,'failed');
    const master=img.dataset.master;
    if(master&&!img.dataset.sourceRetry){
     img.dataset.sourceRetry='true';
     img.removeAttribute('srcset');img.src=master;
     try{
      await limit(decode(img),3200);
      if(signal.aborted)return false;
      state(id,'fallback_ready');img.dataset.painted='master';return true;
     }catch{/* use the matching small layer only if one is actually available */}
    }
    if(await preview(img)){
     const url=cssSource(getComputedStyle(img).getPropertyValue('--poster'));
     img.removeAttribute('srcset');img.src=url;
     try{await limit(decode(img),1000)}catch{return false}
     img.dataset.painted='still';state(id,'fallback_ready');return true;
    }
    return false;
   }finally{finish()}
  })();
  active.set(img,{url,job});return job;
 }
 function scene(el:Element){
  const images=all<HTMLImageElement>('img[data-master]',el).filter(i=>i.offsetWidth>0);
  return Promise.all(images.map(prepare)).then(v=>v.every(Boolean)&&images.every(i=>i.dataset.painted!=='still'));
 }
 async function typography(){
  const family=getComputedStyle(document.documentElement);
  await Promise.all(['--font-cyr','--font-lat','--font-extra'].map(async(key,i)=>{
   const id='font:'+key, font=family.getPropertyValue(key).trim();
   const chars=['Подбор ₽ м²','ABC 0123456789','Č'][i];
   state(id,'loading');
   try{
    const faces=await limit(document.fonts.load('400 20px '+font,chars),8000);
    if(!faces.length||!document.fonts.check('400 20px '+font,chars))throw Error('Unavailable face');
    state(id,'decoded_or_ready');
   }catch{
    state(id,'failed');
    // Keep an explicit metric-adjusted local fallback, never declare the face loaded.
    const fallback=await limit(document.fonts.load('400 20px GeistFallback',chars),1500);
    if(!fallback.length||!document.fonts.check('400 20px GeistFallback',chars))throw Error('Unavailable fallback');
    state(id,'fallback_ready');
   }
  }));
  await limit(document.fonts.ready,3800);
 }
 async function first(){
  state('dom','decoded_or_ready'); state('hydration','decoded_or_ready');
  state('first-frame','pending');
  const allPhotos=all<HTMLImageElement>('img[data-master]');
  const starts=allPhotos.filter(i=>i.closest('#lead')||near(i));
  const later=allPhotos.filter(i=>!starts.includes(i)&&!i.closest('[hidden]')&&i.offsetWidth);
  await Promise.all([
   typography(),
   Promise.all(starts.map(prepare)).then(values=>{if(!values.every(Boolean))throw Error('First image unavailable')}),
   Promise.all(later.map(async i=>{
    if(!await preview(i)&&!await prepare(i))throw Error('No preview');
   }))
  ]);
  if(signal.aborted)return;
  await readyFrame();
  await Promise.all(allPhotos.filter(near).map(async i=>{
   if(!await prepare(i))throw Error('Viewport changed before decode');
  }));
  if(!node('#lead h1').offsetWidth||!node('#lead button').offsetWidth)throw Error('Layout unavailable');
  state('first-frame','decoded_or_ready');finish();notice('decoded');
 }
 function watch(){
  // Intersection sets priority only. A scene's motion is always tied to its visible coordinates.
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting)void prepare(e.target as HTMLImageElement);
  },{rootMargin:'95% 0px'});
  const bind=(root:ParentNode)=>all<HTMLImageElement>('img[data-master]',root).forEach(i=>observer.observe(i));
  bind(document);
  const additions=new MutationObserver(changes=>{for(const r of changes){
   for(const el of r.addedNodes)if(el instanceof HTMLElement)bind(el);
   for(const el of r.removedNodes)if(el instanceof HTMLElement)all<HTMLImageElement>('img',el).forEach(i=>observer.unobserve(i));
  }});
  additions.observe(document.body,{childList:true,subtree:true});
  let resize=0;
  addEventListener('resize',()=>{cancelAnimationFrame(resize);resize=requestAnimationFrame(()=>{
    for(const i of all<HTMLImageElement>('img[data-master]'))if(near(i))void prepare(i);
  })},{signal});
  signal.addEventListener('abort',()=>{additions.disconnect();observer.disconnect();cancelAnimationFrame(resize)},{once:true});
 }
 function open(){
  if(signal.aborted)return;
  cover.removeAttribute('data-error');cover.setAttribute('aria-busy','false');cover.hidden=true;
  notice('usable');
 }
 function fail(){
  if(signal.aborted)return;
  cover.hidden=false;cover.setAttribute('aria-busy','false');cover.dataset.error='true';
  node('#restart').focus();notice('error');
 }
 node('#restart').addEventListener('click',()=>location.reload(),{signal});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!cover.hidden)open()},{signal});
 return {first:()=>limit(first(),14600),watch,open,fail,scene};
}
