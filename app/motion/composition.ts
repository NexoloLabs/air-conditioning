import {all,node,clamp,ease,human,desktop,paused} from './tools';

type Cue={element:HTMLElement;code:string;y:number;height:number;rank:number;last:number};
// Text, captions and amounts are deliberately not scroll tracks.
const groups:[string,string][]=[
 ['#navigation','mast'],['#lead','handoff'],['footer','colophon'],
 ['.stage .falloff','bounce'],['.stage .cyclorama','studio'],
 ['.detail,.spread,.tabletop','frame'],['.type','plinth'],
 ['.line,.list-questions summary','rule'],['.ledger .total','total'],
 ['.bedroom,.office','room'],['.list-reviews blockquote','voice'],
 ['#invitation','band'],['main .text-action,main .capsule,footer a,footer button','action']
];
/**
 * A cue is indexed on the actual, untransformed document axis. Horizontal
 * strokes, light and shadows have no influence on the vertical measurement.
 * Do not read layout in the scroll writer, or count time since intersection.
 */
export function compose(signal:AbortSignal,suspended:()=>boolean){
 const stage=node('.stage'),lamp=node('.studio-pause');
 const pause=node<HTMLInputElement>('input',lamp);
 const cross=node('.handover'),steps=node('#steps'),rooms=node('#examples');
 const exhibit=node('.exhibit'),modal=node<HTMLDialogElement>('dialog');
 const root=document.documentElement;
 const foils=all('.foil',stage);
 let cues:Cue[]=[],running=false,visible=false,dirty=true,frame=0,small=false;
 let height=0,end=0,seam=0,paper=0,fold=0,lastEdge=NaN,boxed=false;
 const clear=(el:HTMLElement)=>{
  delete el.dataset.cue;
  el.style.removeProperty('--ink');
 };
 function unload(){
  for(const c of cues)clear(c.element);
  cues=[];
  delete root.dataset.composed;
  delete cross.dataset.stack;
  cross.style.removeProperty('--rest');
  cross.style.removeProperty('--sweep');
  lastEdge=NaN;
 }
 function ambient(){
  const moving=running&&visible&&!paused()&&!pause.checked&&!human();
  if(moving!==(stage.dataset.live==='true'))stage.dataset.live=String(moving);
 }
 const observe=new IntersectionObserver(entries=>{
  visible=entries[entries.length-1]?.isIntersecting??false;
  ambient();
 });
 function skins(){
  for(const el of foils){
   const image=el.previousElementSibling as HTMLImageElement;
   // Reuse the already decoded srcset candidate, never request a second master.
   const url=image.currentSrc;
   if(!url||!image.complete||!image.naturalWidth)continue;
   const mask='url('+JSON.stringify(url)+')';
   if(el.style.maskImage!==mask)el.style.maskImage=mask;
  }
 }
 function profile(){
  if(!running||signal.aborted)return;
  const reduce=human();
  if(lamp.hidden!==reduce)lamp.hidden=reduce;
  if(reduce){
   unload();delete stage.dataset.ambient;
  }else{
   stage.dataset.ambient='true';
   skins();
  }
  ambient();refresh();
 }
 function measure(){
  dirty=false;
  if(human()){unload();return}
  root.dataset.composed='true';
  const desktopMode=desktop();
  small=!desktopMode;
  height=innerHeight;
  const eligible=desktopMode&&!suspended()&&height>=650&&
   !steps.querySelector('button,a,input,select,[tabindex="0"]')&&
   !cross.querySelector('[aria-expanded=true]')&&
   !steps.contains(document.activeElement)&&location.hash!=='#steps'&&
   steps.offsetHeight<=height*.51&&rooms.offsetHeight<=height*.95&&
   !rooms.querySelector('img[data-painted="still"]');
  const rest=Math.round(clamp((height-steps.offsetHeight)*.28,52,.21*height));
  if(eligible){
   cross.dataset.stack='true';cross.style.setProperty('--rest',rest+'px');
  }else{delete cross.dataset.stack;cross.style.removeProperty('--rest')}
  const y=scrollY,held=!!exhibit.dataset.held;
  end=Math.max(0,document.documentElement.scrollHeight-height);
  const a=cross.getBoundingClientRect(),b=steps.getBoundingClientRect(),r=rooms.getBoundingClientRect();
  boxed=eligible;seam=a.top+y-rest;paper=b.height;fold=r.top-a.top;
  const next:Cue[]=[],retired=new Set(cues.map(c=>c.element));
  const reads=groups.flatMap(([query,code])=>all(query).map(element=>({element,code})));
  for(const {element,code} of reads){
   if(held&&exhibit.contains(element))continue;
   const box=element.getBoundingClientRect();
   if(box.width===0||box.height===0)continue;
   const record=element.closest<HTMLElement>('[data-record]')||element;
   const rank=record.parentElement?Array.prototype.indexOf.call(record.parentElement.children,record)%4:0;
   // Sticky steps are measured from their normal-flow placeholder, including
   // after a backwards jump, preference change or an expansion above them.
   const top=(steps.contains(element)&&boxed?a.top+box.top-b.top:box.top)+y;
   next.push({element,code,y:top,height:box.height,rank,last:NaN});
   retired.delete(element);
  }
  for(const el of retired)clear(el);
  for(const c of next)if(c.element.dataset.cue!==c.code)c.element.dataset.cue=c.code;
  cues=next;lastEdge=NaN;
 }
 function paint(){
  frame=0;
  if(!running||signal.aborted||paused())return;
  if(dirty)measure();
  if(!cues.length)return;
  const y=scrollY,h=height;
  const focused=document.activeElement;
  const overlap=boxed?ease(y,seam+fold-paper-45,seam+fold+140):0;
  if(overlap!==lastEdge){
   if(overlap&&overlap<1)cross.style.setProperty('--sweep',Math.sin(overlap*Math.PI).toFixed(3));
   else cross.style.removeProperty('--sweep');
   lastEdge=overlap;
  }
  for(const c of cues){
   const {element,code,rank}=c;
   const isPageTop=c.y<h*.9;
   const extent=Math.min(c.height,h*.55);
   const still=element.contains(focused)&&focused?.matches(':focus-visible');
   const south=h-(c.y-y);
   const span=code==='rule'?Math.min(extent*2.35,h*.23):
    code==='total'?Math.min(135,h*.23):
    code==='band'?Math.min(h*.50,extent*1.6):
    code==='voice'?Math.min(h*.36,extent*1.75):
    code==='room'||code==='frame'?Math.min(h*.46,extent*.87):
    Math.min(h*(small?.18:.22)+extent*.20,h*.38);
   const origin=c.y-h;
   const length=Math.max(1,Math.min(span,end-origin));
   const phase=rank*.043+(code==='rule'?.06:0);
   let ink=0;
   if(code==='handoff'){
    // The local reflection reaches the outlet just as the real close-up
    // becomes legible. The lamp's animation and the mouse retain their clocks.
    ink=ease(y,Math.max(0,c.y+c.height-h*.91),Math.max(c.height*.52,c.y+c.height-h*.37));
   }else if(!still&&!isPageTop&&south<length){
    ink=ease(south,length*phase,length)-1;
   }else if(!still&&['mast','bounce','studio'].includes(code)&&c.y+extent-y<h*.22){
    ink=ease(y,c.y+extent-h*.22,c.y+extent+h*.015);
   }
   if(c.last===ink)continue;
   c.last=ink;
   if(ink===0)element.style.removeProperty('--ink');
   else element.style.setProperty('--ink',ink.toFixed(4));
  }
 }
 function queue(){if(running&&!signal.aborted&&!frame)frame=requestAnimationFrame(paint)}
 function refresh(){dirty=true;queue()}
 const changed=new MutationObserver(()=>{
  ambient();refresh();
 });
 const resize=new ResizeObserver(refresh);
 function start(){
  if(running||signal.aborted)return;
  running=true;
  for(const el of [cross,steps,rooms,exhibit,node('main'),node('footer'),node('header')])resize.observe(el);
  for(const el of [node('main'),node('footer'),modal])changed.observe(el,{
   subtree:true,childList:true,attributes:true,attributeFilter:['aria-expanded','data-held','open','hidden','data-painted']
  });
  for(const el of foils)el.previousElementSibling?.addEventListener('load',skins,{signal});
  observe.observe(stage);
  pause.addEventListener('change',ambient,{signal});
  addEventListener('scroll',queue,{signal,passive:true});
  addEventListener('hashchange',refresh,{signal});
  addEventListener('pagehide',()=>{visible=false;ambient()},{signal});
  addEventListener('pageshow',()=>{const r=stage.getBoundingClientRect();visible=r.top<innerHeight&&r.bottom>0;profile()},{signal});
  document.addEventListener('visibilitychange',()=>{ambient();refresh()},{signal});
  for(const name of ['focusin','focusout'])document.addEventListener(name,refresh,{signal});
  profile();
 }
 signal.addEventListener('abort',()=>{
  running=false;cancelAnimationFrame(frame);
  observe.disconnect();resize.disconnect();changed.disconnect();
  unload();delete stage.dataset.live;delete stage.dataset.ambient;
  for(const el of foils)el.style.removeProperty('mask-image');
  lamp.hidden=true;
 },{once:true});
 return {refresh,start,profile};
}

