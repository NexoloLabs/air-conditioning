import {clamp,human,node} from './tools';
export function navigate(signal:AbortSignal,position:(id:string)=>number|undefined,arrive:()=>void){
 let frame=0,generation=0;
 const stop=()=>{generation++;cancelAnimationFrame(frame);frame=0};
 function move(id:string,animated:boolean,focus:boolean){
  if(!id)return;
  const el=document.getElementById(id);
  if(!el)return;
  stop();
  const version=generation;
  const distance=()=>clamp(position(id)??(el.getBoundingClientRect().top+scrollY-
    (parseFloat(getComputedStyle(el).scrollMarginTop)||0)),0,document.documentElement.scrollHeight-innerHeight);
  const from=scrollY,begin=performance.now();
  const duration=animated&&!human()?clamp(210+Math.sqrt(Math.abs(distance()-from))*5.4,220,650):0;
  const step=(now:number)=>{
   if(version!==generation||signal.aborted||node<HTMLDialogElement>('dialog')?.open)return;
   const t=duration&&!human()?clamp((now-begin)/duration):1;
   const eased=.5-.5*Math.cos(t*Math.PI);
   scrollTo({top:from+(distance()-from)*eased,behavior:'instant'});
   if(t<1){frame=requestAnimationFrame(step);return}
   frame=0;
   // The UA may coalesce restoration and our move to the same y. Commit
   // the active plate now, so a hidden predecessor never takes the focus.
   arrive();
   if(focus){
    if(!el.hasAttribute('tabindex')){
     el.setAttribute('tabindex','-1');
     el.addEventListener('blur',()=>el.removeAttribute('tabindex'),{once:true,signal});
    }
    el.focus({preventScroll:true});
   }
  }
  if(duration)frame=requestAnimationFrame(step);else step(begin);
 }
 function restore(){
  stop();
  if(!location.hash)return;
  const id=location.hash.slice(1);
  frame=requestAnimationFrame(()=>move(id,false,false));
 }
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href^="#"]'):null;
  if(!link||!document.getElementById(link.hash.slice(1)))return;
  event.preventDefault();
  if(link.hash!==location.hash)history.pushState(null,'',link.hash);
  move(link.hash.slice(1),true,true);
 },{signal});
 for(const type of ['wheel','touchstart','pointerdown','pagehide'] as const)addEventListener(type,stop,{signal,passive:true});
 addEventListener('keydown',e=>{if(['Escape','ArrowUp','ArrowDown','Home','End',' ','PageDown','PageUp','Tab'].includes(e.key))stop()},{signal});
 addEventListener('popstate',restore,{signal});
 addEventListener('hashchange',restore,{signal});
 signal.addEventListener('abort',stop,{once:true});
 return {direct:()=>move(location.hash.slice(1),false,false),stop};
}
