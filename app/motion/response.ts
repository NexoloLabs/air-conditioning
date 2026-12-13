import {all,node,desktop,human,paused,clamp,notice} from './tools';

const gentle='cubic-bezier(.20,.72,.24,1)';
export function feedback(signal:AbortSignal){
 const active=new Set<Animation>();
 function animate(el:HTMLElement,keys:Keyframe[],time:number){
  const a=el.animate(keys,{duration:time,easing:gentle});
  active.add(a);
  a.onfinish=a.oncancel=()=>{active.delete(a)};
 }
 const cancel=()=>{active.forEach(a=>a.cancel());active.clear()};
 signal.addEventListener('abort',cancel,{once:true});
 const placement=node('#draft-free-zone');
 const positions=new Map<string,DOMRect>();
 const pieces=()=>all('.furniture',placement);
 const remember=()=>{
  positions.clear();
  if(human())return;
  for(const el of pieces())positions.set(el.dataset.object!,el.getBoundingClientRect());
 };
 placement.addEventListener('click',remember,{capture:true,signal});
 placement.addEventListener('change',remember,{capture:true,signal});
 const onMove=new MutationObserver(records=>{
  if(human()||!records.some(r=>
    [...r.addedNodes,...r.removedNodes].some(el=>el instanceof HTMLElement&&el.classList.contains('furniture'))))return;
  const next=pieces();
  for(const el of next)for(const a of el.getAnimations())a.cancel();
  const measured=next.map(el=>({el,now:el.getBoundingClientRect(),old:positions.get(el.dataset.object!)}));
  for(const {el,old,now} of measured){
   if(!now.width)continue;
   const x=old?old.x+old.width/2-now.x-now.width/2:0;
   const y=old?old.y+old.height/2-now.y-now.height/2:0;
   if(old&&Math.abs(x)+Math.abs(y)<1&&Math.abs(old.width-now.width)<1)continue;
   const scale=old?clamp(old.width/now.width,.65,1.56):.93;
   if(old&&desktop()){
    animate(el,[{transform:'translate('+x+'px,'+y+'px) scale('+scale+')'},{transform:'none'}],clamp(170+Math.hypot(x,y)*.44,220,395));
   }else animate(el,[{transform:'translateY(3%) scale(.91)',opacity:.75},{transform:'none',opacity:1}],160);
  }
  positions.clear();
 });
 onMove.observe(placement,{subtree:true,childList:true});
 const modal=node('dialog');
 const order=['','kit-dialog','inquiry-dialog','channel-dialog'];
 let old=0;
 const onModal=new MutationObserver(()=>{
  const now=order.indexOf(modal.id);
  if(!human()&&now>0&&now!==old){
   modal.getAnimations().forEach(a=>a.cancel());
   const x=desktop()?(now<old?4:-4):0;
   animate(modal,[{boxShadow:'inset '+x+'px 0 12px rgba(0,0,0,.13)'},{boxShadow:'inset 0 0 0 transparent'}],210);
  }
  old=now;
 });
 onModal.observe(modal,{attributes:true,attributeFilter:['open','id']});
 signal.addEventListener('abort',()=>{onModal.disconnect();onMove.disconnect()},{once:true});
 return cancel;
}
export function opening(signal:AbortSignal){
 const animations:Animation[]=[];
 const late=(el:HTMLElement,offset:number,opacity:number,delay:number,duration:number)=>{
  const a=el.animate([{translate:offset+'% 0',opacity},{translate:'0% 0',opacity:1}],{delay,duration,easing:gentle,fill:'backwards'});
  animations.push(a)
 };
 const settle=()=>{animations.forEach(a=>a.cancel());animations.length=0};
 signal.addEventListener('abort',settle,{once:true});
 addEventListener('scroll',settle,{signal,once:true,passive:true});
 document.addEventListener('pointerdown',settle,{signal,once:true});
 if(human()||scrollY>3||location.hash||document.hidden||paused())return settle;
 const wide=desktop();
 // These optical offsets are additive to the loop's original rotate and the pointer channel.
 late(node('.back-loop'),wide?2.8:1,.54,0,wide?430:255);
 late(node('.stage .outside'),wide?-4.6:-1.9,.8,wide?52:22,wide?470:258);
 late(node('.stage .inside'),wide?6.2:2.6,.89,wide?90:42,wide?535:280);
 notice('arrival');
 return settle;
}
export function pointer(signal:AbortSignal){
 const loop=node('.back-loop'),body=node('img',loop),root=document.documentElement;
 let x=0,y=0,u=0,v=0,stamp=0,frame=0;
 function stop(){
  delete root.dataset.mouse;
  x=y=u=v=stamp=0;cancelAnimationFrame(frame);frame=0;
  body.style.transform='';
 }
 function draw(time:number){
  frame=0;
  if(paused()||!desktop()){stop();return}
  const dt=stamp?clamp(time-stamp,1,48):16;
  stamp=time;
  const k=1-Math.exp(-dt/86);
  x+=(u-x)*k;y+=(v-y)*k;
  if(Math.abs(x-u)+Math.abs(y-v)<.025){x=u;y=v;stamp=0}
  else frame=requestAnimationFrame(draw);
  body.style.transform=x||y?'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) rotate('+(.15*x).toFixed(3)+'deg)':'';
 }
 function wake(){if(!frame&&(x!==u||y!==v))frame=requestAnimationFrame(draw)}
 function release(){u=v=0;wake()}
 function move(e:PointerEvent){
  if(e.pointerType!=='mouse'||!desktop()||paused()){stop();return}
  root.dataset.mouse='true';
  const box=loop.getBoundingClientRect();
  if(box.bottom<=0||box.top>=innerHeight){release();return}
  const s=box.width,dx=box.left+s*.5-e.clientX,dy=box.top+box.height*.38-e.clientY;
  const distance=Math.hypot(dx,dy),scale=clamp((distance/s-.02)/.12);
  const falloff=scale*clamp(1.13-distance/(s*.96))**2/Math.max(distance,1);
  u=dx*falloff*s*.032;v=dy*falloff*s*.011;wake();
 }
 document.addEventListener('pointermove',move,{passive:true,signal});
 document.documentElement.addEventListener('pointerleave',release,{signal});
 addEventListener('blur',release,{signal});
 addEventListener('scroll',release,{passive:true,signal});
 document.addEventListener('visibilitychange',stop,{signal});
 document.addEventListener('pointerdown',release,{signal});
 signal.addEventListener('abort',stop,{once:true});
}

