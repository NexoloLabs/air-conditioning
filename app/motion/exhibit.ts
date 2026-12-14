import {all,node,clamp,ease,notice,type Reel} from './tools';

// The fixed sheet holds only 01, 02 and 03. The catalog belongs to the
// document below it, not to the timeline, including the expanded catalog.
export function createReel(host:HTMLElement):Reel{
 const rail=node('.rail',host);
 const plates=all(':scope>section',rail);
 const [selection,installation,service]=plates;
 const detail=node('.detail',selection),macro=node('.macro-holder',detail),blade=node('.blade',macro);
 const spread=node('.spread',installation),table=node('.tabletop',service);
 const captions=plates.map(el=>node('.study-caption',el));
 const h=innerHeight;
 const [a,b,c]=plates.map(el=>clamp(72+.64*el.offsetHeight+Math.min(50,(el.textContent?.length||0)*.14),235,460));
 const inspect=clamp(.32*h+.41*detail.offsetWidth,430,715);
 const fold=clamp(.36*h+.28*spread.offsetWidth,415,715);
 const step=a+inspect+b,travel=Math.round(step+fold+c);
 const centers=[a*.48,a+inspect+b*.5,step+fold+c*.48];
 // Reclaim blank space only. The first and last studies do not collide
 // with the hero or the naturally flowing systems header on release.
 const margin=(el:HTMLElement,fraction:number)=>Math.round(Math.max(0,h-el.offsetHeight)*.5*fraction);
 const property=(name:string,value:number)=>host.style.setProperty(name,value+'px');
 property('--view',h);property('--travel',travel);
 property('--headroom',margin(selection,.87));property('--footroom',margin(service,.54));
 host.dataset.held='true';
 const w=host.clientWidth;
 let top=0,frame=0,last=NaN;
 const placed=new Map<HTMLElement,Set<string>>();
 function set(el:HTMLElement,key:string,value:string){
  if(el.style.getPropertyValue(key)===value)return;
  if(!placed.has(el))placed.set(el,new Set());
  placed.get(el)!.add(key);
  el.style.setProperty(key,value);
 }
 const n=(v:number)=>String(Math.round(v*1000)/1000);
 const fade=(el:HTMLElement,v:number)=>set(el,'opacity',n(v));
 const slide=(el:HTMLElement,x:number,y=0)=>{set(el,'--sx',n(x)+'px');set(el,'--sy',n(y)+'px')};
 const mask=(el:HTMLElement,t:number,r:number,bottom:number,l:number)=>set(el,'clip-path',
  [t,r,bottom,l].every(v=>v===0)?'none':'inset('+[t,r,bottom,l].map(x=>n(x*100)+'%').join(' ')+' round var(--curve))');
 const edge=rail.getBoundingClientRect().left;
 const sr=spread.getBoundingClientRect(),dr=detail.getBoundingClientRect();
 const seam=clamp((dr.right-sr.left)/Math.max(1,sr.width),.12,.42);
 const hinge=sr.left+sr.width*seam;
 const sheets=all(':scope>[data-object]',spread).map(el=>{
  const box=el.getBoundingClientRect(),mid=box.left+box.width*.5;
  const at=(mid-edge)/w;
  return {el,at,delta:(.465-at)*w,from:hinge-mid,rank:Math.min(1,Math.abs(hinge-mid)/sr.width)};
 });
 const tableR=table.getBoundingClientRect();
 const clearance=(tableR.right-captions[1].getBoundingClientRect().right-.014*w)/tableR.width;
 const tabletopStart=clamp(clearance,.38,.72);
 const room=all(':scope>.item',table),locus=node('.machine',table);
 const props=room.filter(el=>el!==locus).map(el=>({
  el,remote:el.matches('.remote'),up:!el.matches('.remote,.cloth'),right:el.matches('.pouch,.remote')
 }));
 // Do not carry offsets from a prior natural-flow state into the pin.
 for(const el of room)el.style.removeProperty('translate');
 blade.style.removeProperty('transform');
 const place=()=>clamp((scrollY-top)/travel);
 const claim=(el:HTMLElement,visible:boolean)=>{if(el.inert===visible)el.inert=!visible};
 function seek(){
  frame=0;
  const distance=place()*travel;
  if(distance===last)return;
  last=distance;
  const p=clamp((distance-a)/inspect),q=clamp((distance-step)/fold);
  // 01 → 02: inspect the lip as the blade closes. Draw a seam between
  // its departing right edge and the mounting pieces, then fan from it.
  // Keep the text out of the folding surface and visible through the handoff.
  const approach=ease(p,.02,.35),retreat=ease(p,.05,.442);
  mask(detail,0,0,0,.98*retreat);
  fade(detail,1-ease(p,.32,.49));
  slide(macro,.073*w*approach);
  set(macro,'--inspect',n(1+.071*approach));
  set(blade,'--flap',n(1-.68*ease(p,.005,.27)));
  set(blade,'--flap-shade',n(.45*approach));
  fade(captions[0],1-ease(p,.35,.455));
  // The number and its text change ownership together. When 03 becomes
  // readable the 02 copy leaves in the same frame; neither is a ghost overlay.
  const tableOwns=q>=.41;
  fade(captions[1],tableOwns?0:ease(p,.27,.39));
  fade(captions[2],tableOwns?1:0);
  claim(selection,p<.385);
  claim(installation,p>=.385&&!tableOwns);
  claim(service,tableOwns);
  // 02 → 03: fold the elevations onto their mounting axis. Keep the
  // entire incoming tabletop in view, including the remote and unit, even
  // during a stop in the small preview. Its right support is registered.
  const startLeft=ease(p,.31,.69),startRight=ease(p,.40,.77);
  const close=ease(q,.055,.5);
  mask(spread,0,(1-seam)*(1-startRight)+close*.82,0,seam*(1-startLeft));
  set(spread,'--material',n(ease(p,.28,.66)*(1-ease(q,.21,.49))));
  for(const {el,at,delta,from,rank} of sheets){
   const f=ease(q,.025+.075*(1-at),.45+.09*(1-at));
   const reveal=ease(p,.325+.20*rank,.69+.16*rank);
   slide(el,from*(1-reveal)+delta*f*.88);
   set(el,'scale',n(1-.48*f)+' 1');
   fade(el,ease(p,.32+.24*rank,.52+.29*rank)*(1-ease(q,.23+.24*(1-at),.33+.25*(1-at))));
  }
  const opening=ease(q,.26,.409);
  const unfold=ease(q,.41,.81);
  fade(table,opening);
  set(table,'--table-open',n(tabletopStart+(1-tabletopStart)*unfold));
  for(const {el,remote,up,right} of props){
   const pose=ease(q,remote?.275:.25,remote?.408:.401);
   slide(el,(right?1:-1)*(1-pose)*w*(remote?.034:.02),(up?-1:1)*(1-pose)*w*(remote?.035:.028));
   fade(el,pose);
  }
  const settle=1-ease(q,.26,.408);
  slide(locus,w*.073*settle,w*.015*settle);
  // Finish on the original tabletop, not on a resized catalog thumbnail.
  set(locus,'--table-unit',n(1-.13*settle));
 }
 function queue(){if(!frame)frame=requestAnimationFrame(seek)}
 function refresh(){
  top=Math.round(host.getBoundingClientRect().top+scrollY);
  last=NaN;seek();
 }
 addEventListener('scroll',queue,{passive:true});
 refresh();notice('exhibit');
 return {place,refresh,
  anchor:(id:string)=>{const index=plates.findIndex(el=>el.id===id);if(index>=0)return Math.round(top+centers[index])},
  dispose:()=>{
   removeEventListener('scroll',queue);cancelAnimationFrame(frame);
   for(const [el,keys] of placed)for(const key of keys)el.style.removeProperty(key);
   for(const el of plates)el.inert=false;
   delete host.dataset.held;
   for(const k of ['--view','--travel','--headroom','--footroom'])host.style.removeProperty(k);
  }
 };
}
