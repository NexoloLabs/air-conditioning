import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {all,node,clamp,notice,type Reel} from './tools';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({autoRefreshEvents:'none'});
// The plug-in registers document-wide orientation listeners on every global
// enable. Retire that driver permanently on a profile change; the same GSAP
// score can then be sought by the native scroll frame without duplicate globals.
let retired=false;
type Spot={el:HTMLElement; seen:number; away:number; x:number; y:number};
const poses:Record<string,[number,number,number,number]>={
 'left-end':[.06,.33,-2.8,0],bracket1:[.12,.38,-1.7,-.3],bracket2:[.15,.41,-1.4,.4],
 supply1:[.19,.46,-.94,.5],supply2:[.23,.51,-.6,.2],wire:[.31,.565,0,-.8],
 drain:[.18,.46,.82,-.5],plate:[.11,.37,1.3,-.6],'right-end':[.03,.29,2.5,0]
};
const props:Record<string,[number,number,number,number,number,number]>={
 booklet:[.29,.53,-4,-1,.09,.28],pouch:[.37,.63,2,-2.3,.14,.34],cloth:[.40,.67,0,2.3,.17,.40],
 machine:[.30,.65,-4.7,1.9,.23,.55],remote:[.55,.80,2.4,6,.02,.22]
};
const products:Record<string,[number,number,number,number]>={
 duct:[.234,.485,-1.7,0],cassette:[.335,.61,0,-1.2],outside2:[.54,.74,-1.3,0],
 'multi-upper':[.58,.80,-1.5,-.7],'multi-lower':[.61,.85,-2.7,.3],
 outside:[.65,.84,-1.8,0],inside:[.70,.91,-2.6,0]
};
export function stopStage(){
 if(!retired)ScrollTrigger.disable(false);
 retired=true;
}
export function createReel(host:HTMLElement):Reel{

 const plates=all(':scope>.rail>section',host);
 const [build,care,options]=plates;
 const H=innerHeight;
 const [a,b,c]=plates.map(el=>clamp(70+.63*el.offsetHeight,220,395));
 const short=H*.49,long=H*.53;
 const t1=a, t2=a+short+b, travel=Math.round(t2+long+c);
 const centers=[a*.5,a+short+b*.5,t2+long+c*.5];
 host.style.setProperty('--view',H+'px');
 host.style.setProperty('--travel',travel+'px');
 host.dataset.held='true';
 let state=-2,trigger:ScrollTrigger|undefined;
 let seek=()=>{};
 let frame=0;
 function onScroll(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;seek()});
 }
 const origin=()=>Math.round(host.getBoundingClientRect().top+scrollY);
 const place=()=>clamp((scrollY-origin())/travel);
 const accessible=(p:number)=>{
  const which=p<=a+.23*short?0:p>=a+.78*short&&p<=t2+.15*long?1:p>=t2+.82*long?2:-1;
  if(which===state)return;
  state=which;
  for(const [index,el] of plates.entries()){
   if(el.inert!==(index!==which))el.inert=index!==which;
  }
 };
 const context=gsap.context(()=>{
  const tl=gsap.timeline({paused:true,defaults:{ease:'power1.inOut'}});
  // True scroll distances include three completely static reading intervals.
  tl.to({progress:0},{progress:1,duration:travel,ease:'none'},0);
  function paint(el:HTMLElement,round:number,inward:boolean,start:number,end:number,x=0,y=0,mode='part'){
   const distance=round===1?short:long;
   const time=distance*(end-start);
   const shift=mode==='aperture'?{'--material':0}:mode==='number'?{clipPath:'inset(0% 100% 0% 0%)'}:
    {opacity:0,'--sx':x.toFixed(2)+'px','--sy':y.toFixed(2)+'px'};
   const rest=mode==='aperture'?{'--material':1}:mode==='number'?{clipPath:'inset(0% 0% 0% 0%)'}:
    {opacity:1,'--sx':'0px','--sy':'0px'};
   const show=inward?rest:shift;
   tl.fromTo(el,inward?shift:rest,{...show,duration:time,immediateRender:inward||round===1},(round===1?t1:t2)+distance*start);
  }
  const go=(el:HTMLElement,s:number,e:number,x=0,y=0,mode='part')=>paint(el,1,false,s,e,x,y,mode);
  const stay=(el:HTMLElement,s:number,e:number,x:number,y:number,u:number,v:number,mode='part')=>{
   paint(el,1,true,s,e,x,y,mode);paint(el,2,false,u,v,x*.73,y*.73,mode);
  };
  const enter=(el:HTMLElement,s:number,e:number,x=0,y=0,mode='part')=>paint(el,2,true,s,e,x,y,mode);
  const w=host.clientWidth/100;
  // 02. End caps part first. The dark coil stays until the new table has a surface.
  go(node('.numeral',build),0,.16,0,0,'number');
  go(node('.study-title',build),.04,.22,-w);
  go(node('.study-caption>p',build),.08,.28,-1.55*w);
  go(node('.disclosure',build),.06,.24,-.68*w);
  go(node('.spread',build),.13,.62,0,0,'aperture');
  const spread=all('.spread>[data-object]',build).map(el=>{
   const [seen,away,x,y]=poses[el.dataset.object!.slice(7)];
   return {el,seen,away,x:x*w,y:y*w};
  });
  spread.forEach(({el,seen,away,x,y}:Spot)=>go(el,seen,away,x,y));
  // 03. The printed table texture is an independent track, not a panel dissolve.
  stay(node('.place',care),.23,.58,0,0,.14,.59);
  for(const el of all('.tabletop .item',care)){
   const [s,e,x,y,u,v]=props[el.dataset.object!];
   stay(el,s,e,x*w,y*w,u,v);
  }
  stay(node('.numeral',care),.55,.69,0,0,0,.14,'number');
  stay(node('.study-title',care),.60,.79,-1.2*w,0,.04,.21);
  stay(node('.study-caption>p',care),.67,.87,.83*w,0,.07,.24);
  stay(node('.disclosure',care),.73,.90,.48*w,0,.03,.20);
  stay(node('.text-action',care),.77,.97,0,0,0,.17);
  // Range. Resolve by the actual kit art and record, not four hard-coded DOM indices.
  enter(node('.range-head h2',options),.55,.71,0,-.54*w);
  enter(node('.range-head button',options),.29,.50);
  const cards=all(':scope>.list-systems>[data-record]',options);
  const rect=options.getBoundingClientRect();
  const nominal=cards.length===4;
  const labels=all(':scope>.disclosure,:scope>.more',options);
  labels.forEach(el=>enter(el,el.classList.contains('more')?.85:.585,el.classList.contains('more')?.98:.78));
  for(const card of cards){
   const tile=node('.type',card), box=card.getBoundingClientRect();
   const right=clamp((rect.right-box.right)/Math.max(1,rect.width-box.width));
   const delay=right*.24;
   enter(tile,.188+delay,.407+delay,0,0,'aperture');
   for(const el of all('.mini>.item',card)){
    const [s,e,x,y]=products[el.dataset.object!];
    const factor=nominal?s:clamp(.3+right*.35+(s-.45)*.15,.28,.7);
    enter(el,factor,nominal?e:Math.min(.91,factor+.28),x*w,y*w);
   }
   for(const el of all('.kit-name,.kit-price,.mark',card)){
    const delta=el.classList.contains('kit-price')?.025:0;
    enter(el,.68+right*.095+delta,.851+right*.10+delta);
   }
  }
  if(retired){
   seek=()=>{const p=place();tl.progress(p);accessible(p*travel)};
   addEventListener('scroll',onScroll,{passive:true});
   seek();return;
  }
  trigger=ScrollTrigger.create({
   trigger:host,start:'top top',end:()=>'+='+travel,animation:tl,scrub:true,
   onUpdate:self=>accessible(self.progress*travel),
   onRefresh:self=>accessible(self.progress*travel)
  });
  accessible(trigger.progress*travel);
 },host);
 notice('exhibit');
 return {
  place,
  anchor:(id:string)=>{const index=plates.findIndex(el=>el.id===id);if(index>=0)return Math.round(origin()+centers[index])},
  refresh:()=>{if(trigger){trigger.refresh();ScrollTrigger.update()}else seek()},
  dispose:(retire=true)=>{
   removeEventListener('scroll',onScroll);cancelAnimationFrame(frame);
   context.revert();
   for(const el of plates)el.inert=false;
   delete host.dataset.held;host.style.removeProperty('--view');host.style.removeProperty('--travel');
   if(retire)stopStage();
  }
 };
}



