import {node,desktop,human,paused,clamp,notice} from './tools';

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
 signal.addEventListener('abort',()=>onModal.disconnect(),{once:true});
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
 // Do not wait for the machinery before presenting the actual offer.
 late(node('.headline'),wide?-1.35:-.55,.91,0,wide?370:215);
 late(node('.lead-copy p'),0,.92,0,wide?260:180);
 late(node('#navigation nav'),0,.93,0,wide?235:168);
 late(node('.stage .outside'),wide?-4.6:-1.9,.8,wide?52:22,wide?470:258);
 late(node('.stage .inside'),wide?6.2:2.6,.89,wide?90:42,wide?535:280);
 notice('arrival');
 return settle;
}
export function pointer(signal:AbortSignal){
 const stage=node('.stage'),root=document.documentElement;
 let x=0,y=0,u=0,v=0,stamp=0,frame=0;
 function stop(){
  delete root.dataset.mouse;
  x=y=u=v=stamp=0;cancelAnimationFrame(frame);frame=0;
  stage.style.removeProperty('--sight');stage.style.removeProperty('--lift');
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
  stage.style.setProperty('--sight',x.toFixed(3));stage.style.setProperty('--lift',y.toFixed(3));
 }
 function wake(){if(!frame&&(x!==u||y!==v))frame=requestAnimationFrame(draw)}
 function release(){u=v=0;wake()}
 function move(e:PointerEvent){
  if(e.pointerType!=='mouse'||!desktop()||document.hidden){stop();return}
  // A modal freezes the background optics, not the controls in its own scrollport.
  if(paused()){stop();root.dataset.mouse='true';return}
  root.dataset.mouse='true';
  if(!stage.hasAttribute('data-ambient')){release();return}
  const box=stage.getBoundingClientRect();
  if(box.bottom<=0||box.top>=innerHeight){release();return}
  const dx=(box.left+box.width*.50-e.clientX)/box.width;
  const dy=(box.top+box.height*.48-e.clientY)/box.height;
  const falloff=1-clamp((Math.hypot(dx,dy)-.35)/.48);
  u=Math.tanh(5.2*dx)*falloff;v=Math.tanh(4*dy)*falloff;wake();
 }
 document.addEventListener('pointermove',move,{passive:true,signal});
 document.documentElement.addEventListener('pointerleave',release,{signal});
 addEventListener('blur',release,{signal});
 addEventListener('scroll',release,{passive:true,signal});
 document.addEventListener('visibilitychange',stop,{signal});
 document.addEventListener('pointerdown',release,{signal});
 signal.addEventListener('abort',stop,{once:true});
}
