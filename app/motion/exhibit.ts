import {all,node,clamp,ease,notice,type Reel} from './tools';

// Native sticky is the only pin. This score is a pure function of document
// position: even a multi-screen jump paints one final state, without a tween
// queue, a catch-up period or a second scroll listener on preference changes.
export function createReel(host:HTMLElement):Reel{
 const rail=node('.rail',host);
 const plates=all(':scope>section',rail);
 const [build,care,options]=plates;
 const spread=node('.spread',build),table=node('.tabletop',care);
 const left=node('.study-caption',build),right=node('.study-caption',care);
 const head=node('.range-head h2',options),advice=node('.range-head button',options);
 const rangeNotes=all(':scope>.disclosure,:scope>.more',options);
 const h=innerHeight;
 const holds=plates.map(el=>clamp(72+.64*el.offsetHeight+Math.min(50,(el.textContent?.length||0)*.14),235,460));
 const [a,b,c]=holds;
 const fold=clamp(.36*h+.28*spread.offsetWidth,415,715);
 const focus=clamp(.35*h+.31*table.offsetWidth,430,730);
 const step=a+fold+b,travel=Math.round(step+focus+c);
 const centers=[a*.48,a+fold+b*.5,step+focus+c*.48];
 // Reclaim the blank part of the full-height sheet, not content height.
 const margin=(el:HTMLElement,fraction:number)=>Math.round(Math.max(0,h-el.offsetHeight)*.5*fraction);
 const property=(name:string,value:number)=>host.style.setProperty(name,value+'px');
 property('--view',h);property('--travel',travel);
 property('--headroom',margin(build,.77));property('--footroom',margin(options,.50));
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
 const slide=(el:HTMLElement,x:number,y:number)=>{set(el,'--sx',n(x)+'px');set(el,'--sy',n(y)+'px')};
 const size=(el:HTMLElement,v:number)=>set(el,'--match',n(v));
 const mask=(el:HTMLElement,t:number,r:number,b:number,l:number)=>set(el,'clip-path',
  [t,r,b,l].every(v=>v===0)?'none':'inset('+[t,r,b,l].map(x=>n(x*100)+'%').join(' ')+' round var(--curve))');
 const edge=rail.getBoundingClientRect().left;
 const sheets=all(':scope>[data-object]',spread).map(el=>{
  const box=el.getBoundingClientRect(),at=(box.left+box.width*.5-edge)/w;
  return {el,at,delta:(.465-at)*w};
 });
 const room=all(':scope>.item',table);
 const locus=node('.machine',table);
 const props=room.filter(el=>el!==locus).map(el=>({
  el,remote:el.matches('.remote'),up:!el.matches('.remote,.cloth'),right:el.matches('.pouch,.remote')
 }));
 const mini=options.querySelector<HTMLElement>('.mini.wall .inside')||options.querySelector<HTMLElement>('.mini');
 // Measurement must not inherit a previously revealed local-flow offset.
 for(const el of [...room,...all('.mini>.item',options)])el.style.removeProperty('translate');
 const rect=locus.getBoundingClientRect(),dest=mini?.getBoundingClientRect()??rect;
 const match={x:dest.left-rect.left+(dest.width-rect.width)/2,y:dest.top-rect.top+(dest.height-rect.height)/2,
  scale:clamp(dest.width/Math.max(rect.width,1),.23,.54)};
 const kits=all(':scope>.list-systems>[data-record]',options).map(card=>{
  const tile=node('.type',card),box=card.getBoundingClientRect();
  const axis=clamp((box.left-edge)/Math.max(1,w-box.width));
  const parts=all('.mini>.item',tile).map(el=>({
   el,lead:el===mini,near:el.matches('.inside,.multi-lower'),top:el.matches('.multi-upper,.cassette')
  }));
  return {tile,parts,axis};
 });
 const surface=node('.place',table);
 const place=()=>clamp((scrollY-top)/travel);
 const claim=(el:HTMLElement,visible:boolean)=>{if(el.inert===visible)el.inert=!visible};
 function seek(){
  frame=0;
  const distance=place()*travel;
  if(distance===last)return;
  last=distance;
  const p=clamp((distance-a)/fold),q=clamp((distance-step)/focus);
  // 02 → 03: fold the nine elevations onto a common axis. As the right
  // column clears, 03 can already be read; 02 remains until the desk opens.
  const out=ease(p,.405,.49),arrive=ease(p,.30,.40);
  fade(left,1-out);fade(right,arrive*(1-ease(q,.346,.413)));
  claim(build,p<.41);claim(care,p>=.41&&q<.415);claim(options,q>=.415);
  const close=ease(p,.055,.5);
  mask(spread,0,close*.82,0,0);
  set(spread,'--material',n(1-ease(p,.21,.49)));
  for(const {el,at,delta} of sheets){
   const f=ease(p,.025+.075*(1-at),.45+.09*(1-at));
   slide(el,delta*f*.88,0);
   set(el,'scale',n(1-.48*f)+' 1');
   fade(el,1-ease(p,.23+.24*(1-at),.33+.25*(1-at)));
  }
  const unfurl=ease(p,.32,.78);
  mask(table,0,0,0,1-unfurl);
  fade(surface,1-ease(q,.15,.525));
  const sink=ease(q,.065,.51);
  mask(surface,.48*sink,.68*sink,.10*sink,0);
  for(const {el,remote,up,right} of props){
   const pose=ease(p,remote?.36:.46,remote?.81:.91);
   const clear=ease(q,remote?.01:.045,remote?.25:.30);
   const amount=(1-pose)+clear;
   slide(el,(right?1:-1)*amount*w*(remote?.06:.025),(up?-1:1)*amount*w*(remote?.053:.035));
   fade(el,pose*(1-clear));
  }
  // 03 → collection: one macro unit lands in its own miniature. Read the
  // target from the actual card geometry, never a nominal four-column slot.
  const settle=1-ease(p,.33,.79),pull=ease(q,.08,.546);
  slide(locus,w*.14*settle+match.x*pull,w*.018*settle+match.y*pull);
  size(locus,1-(1-match.scale)*pull);
  fade(locus,1-ease(q,.47,.54));
  fade(head,ease(q,.205,.30));fade(advice,ease(q,.378,.451));
  const credit=ease(q,.382,.461);
  for(const el of rangeNotes)fade(el,credit);
  for(const {tile,parts,axis} of kits){
   const shelf=ease(q,.374+.008*(1-axis),.448+.008*(1-axis));
   set(tile,'--material',n(shelf));fade(tile,shelf);
   for(const {el,lead,near,top} of parts){
    const show=lead?ease(q,.49,.55):ease(q,.35+.025*(1-axis),.46+.039*(1-axis));
    const k=lead?0:1-ease(q,.38,.665+.11*(1-axis)+(near?.03:0));
    fade(el,show);
    slide(el,w*(near?.021:-.017)*k,w*(top?-.020:near?.013:.006)*k);
   }
  }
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
