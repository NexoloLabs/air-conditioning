import Image from 'next/image';
import type {CSSProperties} from 'react';
import {type AssetId, type Case, type Piece} from './catalog';
import media from './media.json';

type Part=keyof typeof media;
type Slot={part:Part; sizes:string; layer?:string; early?:boolean; top?:boolean; ink?:boolean};
const mobile='(max-width: 700px) ';
function Photo({part,layer=part,sizes,early,top,ink}:Slot){
 const [w,h]=media[part];
 return <Image alt="" aria-hidden="true" data-layer={layer} data-still={top||early?undefined:part} data-master={'/assets/'+part+'.webp'} src={'/assets/'+part+'.webp'} width={w} height={h}
  sizes={sizes} quality={ink?96:88} preload={top} fetchPriority={top?'high':undefined}
  loading={top?undefined:early?'eager':'lazy'} draggable={false}/>;
}
function Product({part,layer,sizes,early,top,design=''}:Slot&{design?:string}){
 return <span data-object={layer||part} className={'item '+part+' '+design}>
  <span data-layer="cast" className="cast"/>
  <span data-layer="contact" className="contact"/>
  {part.startsWith('outside')&&<><span data-layer="foot-near" className="foot near"/><span data-layer="foot-far" className="foot far"/></>}
  <Photo part={part} sizes={sizes} early={early} top={top}/>
 </span>
}
const leadSizes='(max-width: 700px) 56vw, 33vw';
const loopSizes='(max-width: 700px) 49vw, (min-width: 1550px) 434px, 28vw';
const fanSizes='(max-width: 700px) 47vw, (min-width: 1700px) 457px, 27.5vw';
export function Lead(){
 return <div className="stage" data-scene="lead" role="img" aria-label="Бухта трубки, наружный и внутренний блоки настенной сплит-системы">
  <span className="cyclorama" data-layer="studio"/>
  <span className="falloff" data-layer="bounce"/>
  <span className="back-loop" data-object="lead-loop"><Photo part="arch" sizes={loopSizes} top/></span>
  <Product part="outside" layer="lead-condenser" sizes={fanSizes} early/>
  <Product part="inside" layer="lead-unit" sizes={leadSizes} early/>
 </div>;
}
export function ArtTitle({title,kind}:{title:string;kind:'headline'|'close'}){
 const closing=kind==='close', sizes=closing?mobile+'75vw, (max-width:1160px) 45vw, 32vw':mobile+'58vw, (max-width:900px) 31vw, 28vw';
 return <><span className="sr">{title}</span>
  <span className={'letterpress '+kind} aria-hidden="true" data-object={'lettering-'+kind}>
   <Photo part={kind} sizes={sizes} early={!closing} ink/>
  </span></>;
}
export function Numeral({n}:{n:1|2|3}){
 const part=(['num01','num02','num03'] as const)[n-1];
 return <span className="numeral" data-object={part}><span className="sr">0{n}. </span>
  <Photo part={part} sizes="(max-width:700px) 38px, 5vw" ink/>
 </span>
}
const row=['left-end','bracket1','bracket2','supply1','supply2','wire','drain','plate','right-end'] as const;
export function Detail(){
 return <div className="aperture detail" role="img" aria-label="Край панели, мелкая решётка и поворотная створка настенного блока" data-scene="selection">
  <span className="macro-holder" data-object="selection-lip">
   <span className="macro-shadow" data-layer="cast"/>
   <Photo part="macro" sizes={mobile+'108vw, (max-width:900px) 56vw, 47vw'}/>
   <span className="blade" data-object="selection-blade"><Photo part="blade" sizes={mobile+'72vw, (max-width:900px) 38vw, 31vw'}/></span>
  </span>
 </div>
}
export function Spread(){
 return <div className="aperture spread" role="img" aria-label="Блоки, кронштейны, трубки, кабель, отвод конденсата и пластина показаны отдельно" data-scene="installation">
  {row.map(part=><span key={part} data-object={'spread-'+part} className={part}><Photo part={part} sizes={part==='left-end'||part==='right-end'?mobile+'12vw, 7vw':mobile+'8vw, 5vw'}/></span>)}
 </div>
}
export function Context(){
 return <div className="aperture tabletop" data-scene="service" role="img" aria-label="Внутренний блок и пульт на светлом столе">
  <div className="place" data-layer="table"/>
  <Product part="booklet" sizes="15vw" design="prop"/>
  <Product part="pouch" sizes="11vw" design="prop"/>
  <Product part="cloth" sizes="10vw" design="prop"/>
  <Product part="machine" sizes={mobile+'68vw, 32vw'}/>
  <Product part="remote" sizes={mobile+'19vw, 8vw'}/>
 </div>
}
export function Range({art,full=false}:{art:AssetId;full?:boolean}){
 const sizes=full?'(max-width:700px) 62vw, 310px':art==='wall'||art==='multi'?mobile+'25vw, 12vw':mobile+'33vw, 16vw';
 return <span className={'mini '+art} aria-hidden="true" data-scene={full?'kit':'range'}>
  {art==='wall'&&<><Product part="outside" sizes={sizes}/><Product part="inside" sizes={sizes}/></>}
  {art==='multi'&&<><Product part="outside2" sizes={sizes}/><Product part="inside2" layer="multi-upper" sizes={sizes} design="multi-upper"/><Product part="inside2" layer="multi-lower" sizes={sizes} design="multi-lower"/></>}
  {(art==='cassette'||art==='duct')&&<Product part={art} sizes={sizes}/>}
 </span>
}
export function Room({art}:{art:Case['art']}){
 const bedroom=art==='bedroom';
 return <div className={'room '+art} data-scene={art} role="img" aria-label={bedroom?'Спальня с кроватью у окна и светлым блоком на стене':'Два рабочих места со стеклянной перегородкой'}>
  <Photo part={art} sizes={mobile+'110vw, '+(bedroom?'53vw':'39vw')}/>
  <div className="daylight" data-layer="window-light"/>
  {bedroom?<><Product part="inside" sizes={mobile+'32vw, 16vw'}/><Product part="bed" sizes={mobile+'74vw, 32vw'}/></>:
  <>
   {[0,1].map(n=><div key={n} className={'desk-set desk-set-'+n} data-object={'furnishings-'+n}>
    <Product part="desk" sizes={mobile+'35vw, 14vw'}/>
    <Product part="monitor" sizes={mobile+'13vw, 6vw'}/>
    <Product part="chair" sizes={mobile+'20vw, 8vw'}/>
   </div>)}
   <div className="partition" data-object="partition"><div className="glass" data-layer="glazing"/><span data-layer="edge"/><span data-layer="reflection"/></div>
  </>}
 </div>
}
export function Fold(){
 return <span className="relief" data-object="relief" aria-hidden="true"><Photo part="relief" sizes={mobile+'90vw, (max-width:900px) 50vw, 47vw'}/></span>
}
export function Furniture({piece,no}:{piece:Piece;no:number}){
 return <span className="furniture" style={{'--rank':no} as CSSProperties} data-object={'position-'+piece}><span data-layer="contact"/><Photo part={('map-'+piece) as Part} sizes="(max-width:700px) min(19vw, 118px), 118px"/></span>
}



