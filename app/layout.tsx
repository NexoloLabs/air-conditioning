import type {Metadata} from 'next';
import localFont from 'next/font/local';
import {copy} from './catalog';
import './style.css';
import './stills.css';
import './motion/scene.css';
import './motion/optics.css';
import {Motion} from './motion/runtime';

const cyr = localFont({src:'./fonts/cyrillic400.woff2',weight:'400 500',display:'swap',variable:'--font-cyr',adjustFontFallback:false});
const lat = localFont({src:'./fonts/latin400.woff2',weight:'400 500',display:'swap',variable:'--font-lat',adjustFontFallback:false});
const ext = localFont({src:'./fonts/latin-ext400.woff2',weight:'400 500',display:'swap',variable:'--font-extra',adjustFontFallback:false});
export const metadata:Metadata={title:copy.title,description:copy.description,robots:{index:false,follow:false}};
// Install the guard before the document content is painted. If the application
// bundle never arrives, the server document remains reachable (also with Esc).
const arc='M37 145C8 135 3 84 23 43S93 -8 104 46 84 145 54 149';
const boot=`(()=>{
 const cover=document.getElementById('startup');
 if(!cover)return;
 cover.setAttribute('aria-busy','true');
 const failOpen=()=>{
   if(!cover.hasAttribute('data-managed'))cover.setAttribute('aria-busy','false')
 };
 const timer=setTimeout(failOpen,12500);
 const failed=e=>{if(e.target instanceof HTMLScriptElement)failOpen()};
 const done=()=>{clearTimeout(timer);removeEventListener('error',failed,true)};
 addEventListener('error',failed,true);
 addEventListener('pagehide',done,{once:true});
 cover.addEventListener('takeover',done,{once:true});
})()`;
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="ru" className={[cyr.variable,lat.variable,ext.variable].join(' ')}><body>
  <div id="startup" role="status" aria-busy="false" suppressHydrationWarning>
   <svg viewBox="0 0 116 156" fill="none" aria-hidden="true">
    <path id="tube" pathLength="1" d={arc}/>
    <path id="pulse" pathLength="1" d={arc}/>
   </svg>
   <span className="waiting">Загрузка</span>
   <div className="failure">Не удалось загрузить страницу. <button type="button" id="restart">Повторить</button></div>
  </div>
  <script dangerouslySetInnerHTML={{__html:boot}}/>
  {children}<Motion/>
  </body></html>;
}


