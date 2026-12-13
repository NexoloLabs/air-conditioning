import type {ReactNode} from 'react';
import {copy, type Row} from './catalog';

const strokes={
 draft:'M6 2.5h8l4.8 5V21H5.2V2.5H6Zm7.5.2V8h5.1M8.8 12H15m-6.2 4H14',
 go:'M5 19 18.5 5.5m-10 0h10v10',
 back:'M19 12H4m6.8-7L4 12l6.8 7',
 down:'m5.5 9 6.5 6.5L18.5 9',
 close:'m5 5 14 14m0-14L5 19',
 check:'m4.5 12 4.8 4.8L19.5 6.5',
 chat:'M20.5 10.5c0 4.45-3.68 7.5-8.5 7.5-1.19 0-2.6-.25-3.4-.54L4 20l1.2-5.01A6.2 6.2 0 0 1 3.5 10.5C3.5 6.22 7.1 3 12 3s8.5 3.2 8.5 7.5Z',
 copy:'M8.5 7.5h11v13h-11zM5 16.5h-.5v-13h11V4'
};
export type Icon=keyof typeof strokes;
export function Mark({name}:{name:Icon}){
 return <svg className={'icon i-'+name} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true" data-layer={'mark-'+name}><path d={strokes[name]}/></svg>;
}
export function Note({children=copy.demo}:{children?:ReactNode}){
 return <p className="disclosure" data-annotation="illustrative">{children}</p>;
}
export function Marker({item}:{item:Row}){
 return item.status!=='verified'?<small className="mark" data-annotation="illustrative">Пример</small>:null;
}
export function hasDemo(rows:Row[]){return rows.some(r=>r.status!=='verified')}

