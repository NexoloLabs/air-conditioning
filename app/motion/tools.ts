export const all=<T extends HTMLElement=HTMLElement>(selector:string,root:ParentNode=document)=>Array.from(root.querySelectorAll<T>(selector));
export const node=<T extends HTMLElement=HTMLElement>(selector:string,root:ParentNode=document)=>root.querySelector<T>(selector)!;
export const clamp=(n:number,min=0,max=1)=>Math.max(min,Math.min(max,n));
export function ease(n:number,from=0,to=1){
 const p=clamp((n-from)/(to-from));
 return p*p*(3-2*p);
}
export function readyFrame(){return new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))}
export function near(el:HTMLElement){const r=el.getBoundingClientRect();return r.width>0&&r.top<innerHeight&&r.bottom>0}
export function human(){
 return matchMedia('(prefers-reduced-motion: reduce)').matches||matchMedia('(forced-colors: active)').matches;
}
export function desktop(){
 return !human()&&navigator.maxTouchPoints===0&&
  matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine)').matches;
}
export function paused(){return document.hidden||document.querySelector('dialog[open]')!==null}
export function notice(mark:string){try{performance.mark('air:'+mark)}catch{/* optional diagnostic */}}
export type Reel={dispose:(retire?:boolean)=>void; anchor:(id:string)=>number|undefined; refresh:()=>void; place:()=>number};


