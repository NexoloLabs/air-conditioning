'use client';
import {useEffect} from 'react';
import {all,node,readyFrame,desktop,human,notice,type Reel} from './tools';
import {createResources} from './readiness';
import {local} from './local';
import {compose} from './composition';
import {feedback,pointer,opening} from './response';
import {navigate} from './navigation';

function studio(signal:AbortSignal){
 const host=node('.exhibit');
 const plates=all(':scope>.rail>section',host);
 const after=node('#services');
 const resources=createResources(signal);
 const stageIds=plates.map(el=>el.id);
 const onStage=()=>stageIds.includes(location.hash.slice(1));
 let reel:Reel|undefined,mouse:AbortController|undefined;
 let chapter:typeof import('./exhibit')|undefined,preparing:Promise<void>|undefined;
 let keyboard=false,started=false,queued=0,last='',pointerDevice=false;
 const nav=navigate(signal,id=>{
  if(id==='steps'&&document.querySelector('.handover[data-stack]'))
   return node('.handover').getBoundingClientRect().top+scrollY-16;
  return reel?.anchor(id);
 });
 const refreshLayers=local(signal);
 const score=compose(signal,()=>pointerDevice||keyboard);
 const refresh=()=>{refreshLayers();score.refresh()};
 const cancelUI=feedback(signal);
 let cancelOpening=()=>{};
 function eligible(){
  return desktop()&&!keyboard&&!pointerDevice&&innerHeight>=650&&
   !host.querySelector('.more [aria-expanded=true]')&&
   plates.every(el=>el.offsetHeight+88<innerHeight);
 }
 // A browser may auto-anchor before our next frame. Preserve the last logical
 // subject, not a stale absolute y-coordinate, across width/height changes.
 let W=innerWidth,H=innerHeight,reading=-1;
 const remember=()=>{
  if(W!==innerWidth||H!==innerHeight)return;
  const mid=innerHeight*.5;
  if(reel){
   const rect=host.getBoundingClientRect(),p=reel.place();
   reading=rect.top>mid||rect.bottom<mid?-1:p<.28?0:p<.70?1:2;
  }else{
   reading=plates.findIndex(el=>{const r=el.getBoundingClientRect();return r.top<=mid&&r.bottom>=mid});
  }
 };
 addEventListener('scroll',remember,{signal,passive:true});
 const signature=()=>[innerWidth,innerHeight,...plates.map(el=>el.offsetHeight)].join(':');
 // Protect the viewport when crossing a breakpoint or opening a long system list.
 function revise(){
  if(signal.aborted)return;
  const wanted=eligible()&&!!chapter;
  if(wanted&&reel&&signature()===last){reel.refresh();return}
  if(!wanted&&!reel)return;
  const before=reel?host.getBoundingClientRect():{top:plates[0].getBoundingClientRect().top,bottom:plates.at(-1)!.getBoundingClientRect().bottom};
  const atTop=before.top>=innerHeight-5;
  let keep:HTMLElement|null=null;
  if(!atTop){
   if(before.bottom<=0)keep=after;
   else if(document.activeElement instanceof HTMLElement&&host.contains(document.activeElement))keep=document.activeElement;
   else if(reel)keep=plates.find(el=>!el.inert)??plates[reel.place()<.5?0:1];
   else keep=plates.find(el=>el.getBoundingClientRect().bottom>=innerHeight*.38)??after;
  }
  const pos=keep?.getBoundingClientRect().top;
  reel?.dispose(!wanted);reel=undefined;
  if(wanted){
   reel=chapter!.createReel(host);
   last=signature();
  }
  if(keep&&pos!==undefined&&before.top<innerHeight*.56){
   const anchor=reel?.anchor(keep.closest('section')?.id||'');
   scrollTo({top:anchor??scrollY+keep.getBoundingClientRect().top-pos,behavior:'instant'});
   reel?.refresh();
  }
  refresh();
 }
 async function ensure(){
  if(!eligible()||signal.aborted)return;
  if(chapter){revise();return}
  if(preparing)return preparing;
  preparing=(async()=>{
   try{
    const [stage,ok]=await Promise.all([import('./exhibit'),resources.scene(host)]);
    if(signal.aborted||!eligible()||!ok){stage.stopStage();return}
    chapter=stage;revise();
   }catch{
    reel?.dispose();reel=undefined;chapter=undefined;
    delete host.dataset.held;
    for(const el of plates)el.inert=false;
    notice('natural-fallback');
   }
  })().finally(()=>{preparing=undefined});
  return preparing;
 }
 function device(){
  if(desktop()&&!pointerDevice){
   if(!mouse){mouse=new AbortController();pointer(mouse.signal)}
  }else if(mouse){mouse.abort();mouse=undefined}
  if(human()){cancelOpening();cancelUI()}
 }
 function calibrate(){
  if(signal.aborted||!started)return;
  cancelAnimationFrame(queued);
  queued=requestAnimationFrame(()=>{
   device();score.profile();
   const resize=(W!==innerWidth||H!==innerHeight),previous=reading;
   if(eligible())void ensure();else revise();
   W=innerWidth;H=innerHeight;
   if(resize&&previous>=0&&!document.querySelector('dialog[open]')){
    const plate=plates[previous];
    const y=reel?.anchor(plate.id)??(plate.getBoundingClientRect().top+scrollY-Math.max(12,(innerHeight-plate.offsetHeight)*.5));
    scrollTo({top:y,behavior:'instant'});
    reel?.refresh();
   }
   remember();
   refresh();
  });
 }
 // Keyboard traversal through the three plates uses the native non-layered equivalent.
 function naturalForKeyboard(event:KeyboardEvent){
  if(event.key!=='Tab'||keyboard||!desktop()||document.querySelector('dialog[open]'))return;
  const el=document.activeElement;
  // From the hero the next focusable content is now the service plate.
  // Expose the natural reading order before Tab can skip the inert plates,
  // even when the optional desktop timeline is still being prepared.
  if(el?.closest('.exhibit,#services')||(!event.shiftKey&&el?.closest('#lead,#selection'))){
   keyboard=true;revise();score.profile();
  }
 }
 document.addEventListener('keydown',naturalForKeyboard,{signal});
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.pointerType==='pen'){pointerDevice=true;device();revise();score.profile()}
  if(e.pointerType==='mouse'&&desktop()&&(keyboard||pointerDevice)&&!host.contains(e.target as Node)){
   pointerDevice=false;keyboard=false;calibrate();
  }
 },{signal,capture:true});
 const size=new ResizeObserver(calibrate);
 for(const el of [...plates,node('#lead'),node('#selection')])size.observe(el);
 for(const query of ['(prefers-reduced-motion: reduce)','(hover: hover)','(pointer: fine)','(any-pointer:coarse)','(orientation:portrait)','(forced-colors:active)']){
  matchMedia(query).addEventListener('change',calibrate,{signal});
 }
 addEventListener('resize',calibrate,{signal,passive:true});
 addEventListener('pageshow',calibrate,{signal});
 addEventListener('pagehide',()=>{cancelOpening();cancelUI();nav.stop()},{signal});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelOpening();cancelUI();nav.stop()}else calibrate();
 },{signal});
 signal.addEventListener('abort',()=>{
  mouse?.abort();size.disconnect();reel?.dispose();cancelAnimationFrame(queued);
 },{once:true});
 async function start(){
  try{
   await resources.first();
   if(signal.aborted)return;
   resources.watch();device();score.start();
   started=true;
   // An initial deep link must resolve to a prepared hold; the ordinary hero never waits for the desktop chunk.
   if(onStage()&&eligible())await ensure();
   else if(eligible())void ensure();
   if(signal.aborted)return;
   if(location.hash)nav.direct();
   refresh();await readyFrame();
   if(signal.aborted)return;
   const entry=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
   if(entry?.type==='navigate'&&entry?.transferSize!==0)cancelOpening=opening(signal);
   resources.open();score.profile();
  }catch{resources.fail()}
 }
 void start();
}
export function Motion(){
 useEffect(()=>{
  if(!document.querySelector('.exhibit'))return;
  const scope=new AbortController();
  studio(scope.signal);
  return ()=>scope.abort();
 },[]);
 return null;
}




