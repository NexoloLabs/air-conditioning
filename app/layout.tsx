import type {Metadata} from 'next';
import localFont from 'next/font/local';
import {copy} from './catalog';
import './style.css';

const cyr = localFont({src:'./fonts/cyrillic400.woff2',weight:'400 500',display:'swap',variable:'--font-cyr',adjustFontFallback:false});
const lat = localFont({src:'./fonts/latin400.woff2',weight:'400 500',display:'swap',variable:'--font-lat',adjustFontFallback:false});
const ext = localFont({src:'./fonts/latin-ext400.woff2',weight:'400 500',display:'swap',variable:'--font-extra',adjustFontFallback:false});
export const metadata:Metadata={title:copy.title,description:copy.description,robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="ru" className={[cyr.variable,lat.variable,ext.variable].join(' ')}><body>{children}</body></html>;
}
