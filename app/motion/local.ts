import {all,node,ease,clamp,desktop,human,paused} from './tools';

type Frame={el:HTMLElement;draw:(p:number,w:number,small:boolean,pinned:boolean)=>void;pos?:number};
const pct=(n:number)=>Math.abs(n)<.001?'0%':n.toFixed(2)+'%';
const light=(el:HTMLElement,name:string,n:number)=>el.style.setProperty(name,n.toFixed(3));
const slide=(el:HTMLElement,dx:number,dy=0)=>{el.style.translate=Math.abs(dx)+Math.abs(dy)<.003?'':dx.toFixed(2)+'px '+dy.toFixed(2)+'px'};
const crop=(el:HTMLElement,val:number)=>{el.style.clipPath=val>.998?'':'inset(0 '+pct(100*(1-val))+' 0 0)'};

export function local(signal:AbortSignal){
 const frames:Frame[]=[];
 const firstNumeral=node('#selection .numeral img');
 function put(el:HTMLElement,draw:Frame['draw']){
  frames.push({el,draw});
 }
 const unit=node('.macro-holder'),blade=node('.blade',unit);
 put(node('.detail'),(p,_w,small)=>{
  const change=ease(p,.15,.57)*(1-ease(p,.67,.95));
  // The seam stays fixed. Only the foreshortened face and its local shade respond.
  blade.style.transform=change<.002?'':'scaleY('+(1-change*(small?.24:.42)).toFixed(4)+')';
  light(blade,'--shade',change*.54);
  light(unit,'--gleam',ease(p,.12,.29)*(1-ease(p,.58,.81)));
  unit.style.setProperty('--shine',pct(-90+600*ease(p,.10,.80)));
 });
 const strip=node('.spread');
 const parts=all('.spread>span img');
 put(strip,(p,w,small)=>{
  // Side elevations uncompress about the black cable. Never invent depth by rotating flat parts.
  for(const [i,el] of parts.entries()){
   const axis=(i-5)/5;
   const mix=ease(p,.055+.09*Math.abs(axis),.45+.16*Math.abs(axis));
   slide(el,-axis*w*(small?.054:.091)*(1-mix));
  }
 });
 for(const el of all('.study .numeral img')){
  put(el,(p,_w,_small,pinned)=>{
   if(pinned&&el.closest('#service')){el.style.clipPath='';return}
   crop(el,ease(p,.035,.43));
  });
 }
 const table=node('.tabletop');
 const props=all('.tabletop .item');
 put(table,(p,w,small,pinned)=>{
  const route:Record<string,[number,number,number]>={booklet:[-.03,-.02,.08],cloth:[0,.017,.19],pouch:[.012,-.018,.23],machine:[-.041,.016,.11],remote:[.03,.053,.31]};
  for(const el of props){
   const [x,y,t]=route[el.dataset.object!];
   const k=pinned?0:(small?.72:1)*(1-ease(p,t,t+.37));
   // The image and physical shadow are always carried by their common support.
   slide(el,x*w*k,y*w*k);
  }
  light(table,'--table-light',pinned?0:Math.sin(Math.PI*ease(p,.05,.80)));
 });
 for(const tray of all('.list-systems .mini')){
  const parts=all('.item',tray);
  put(tray,(p,w,small,pinned)=>{
   for(const [i,el] of parts.entries()){
    const n=pinned?0:1-ease(p,.055+i*.061,.5+i*.06);
    const v=-n*(small?.045:.062)*w*(el.matches('.inside,.multi-upper,.multi-lower')?1.13:.83);
    slide(el,v);
   }
  });
 }
 for(const room of all('.room')){
  const daylight=node('.daylight',room);
  if(room.classList.contains('bedroom')){
   const bed=node('.bed',room);
   put(room,(p,w,small)=>{
    const view=1-ease(p,.12,.86);
    slide(bed,w*(small?.017:.031)*view);
    slide(daylight,-w*.026*view);
   });
  }else{
   const [near,far]=all('.desk-set',room);
   const glass=node('.partition',room),reflection=node('[data-layer=reflection]',glass);
   put(room,(p,w,small)=>{
    const n=1-ease(p,.1,.76);
    slide(near,-w*n*(small?.013:.023));
    slide(far,-w*n*(small?.008:.015));
    slide(glass,-w*(1-ease(p,.19,.85))*(small?.021:.045));
    const highlight=1-ease(p,.32,.94);
    reflection.style.backgroundPosition=highlight>.001?pct(100*highlight)+' 50%':'';
    reflection.style.backgroundSize=highlight>.001?pct(100+highlight*40)+' 100%':'';
   });
  }
 }
 const ridge=node('.relief img');
 put(node('#invitation'),(p,w,small)=>{
  const k=ease(p,.02,.66);
  slide(ridge,w*(small?.037:.054)*(k-1));
  ridge.style.filter=k>.005&&k<.99?'brightness('+(1+.056*Math.sin(k*Math.PI)).toFixed(3)+')':'';
 });
 let frame=0;
 const host=node('.exhibit');
 const observe=new IntersectionObserver(()=>queue(),{rootMargin:'18% 0px'});
 frames.forEach(f=>observe.observe(f.el));
 const pending=new Set<Frame>();
 function clear(){
  frames.forEach(f=>{f.draw(1,f.el.offsetWidth,false,false);f.pos=undefined});
  pending.clear();
 }
 function draw(){
  frame=0;
  if(signal.aborted||human()||paused())return;
  const h=innerHeight,small=!desktop(),pinned=!!host.dataset.held;
  const work=frames.flatMap(f=>{
   const r=f.el.getBoundingClientRect();
   if(r.width===0||r.top>h*1.14||r.bottom<-.12*h)return [];
   const extent=Math.min(r.height,h*.7);
   const usable=clamp(h*.61+extent*.17,extent*.87,h*.87);
   // A tall viewport can reveal 01 at rest. Do not freeze half a glyph
   // at the initial fold; retain its independent departing stroke.
   const printed=f.el===firstNumeral&&r.top+scrollY<h-1;
   const p=printed?1:clamp((h-r.top-Math.min(h*.10,extent*.17))/usable);
   if(p===f.pos&&!pending.has(f))return [];
   return [{f,p,w:r.width}];
  });
  for(const {f,p,w} of work){
   const target=f.el;
   if(pending.has(f)||f.pos===undefined){
    const assets=target instanceof HTMLImageElement?[target]:all<HTMLImageElement>('img[data-master]',target);
    if(assets.some(img=>img.offsetWidth>0&&(!img.dataset.painted||img.dataset.painted==='still'))){
     pending.add(f);continue;
    }
    pending.delete(f);
   }
   f.draw(p,w,small,pinned);f.pos=p;
  }
 }
 function queue(){if(!frame&&!signal.aborted&&!human())frame=requestAnimationFrame(draw)}
 const refresh=()=>{
  frames.forEach(f=>{f.pos=undefined});
  if(human())clear();else queue();
 };
 const decoded=new MutationObserver(()=>queue());
 decoded.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-painted','hidden','open','data-held']});
 addEventListener('scroll',queue,{passive:true,signal});
 addEventListener('resize',refresh,{passive:true,signal});
 document.addEventListener('visibilitychange',queue,{signal});
 signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);decoded.disconnect();observe.disconnect();clear();},{once:true});
 return refresh;
}


