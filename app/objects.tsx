import Image from "next/image";
import { copy, type Place } from "./content";

const sizes: Record<string, [number, number]> = {
  head: [1032,400], outside: [990,770], vent: [1192,650], filter: [857,497], remote: [365,557],
  wall: [288, 1260], flat:[515,570], house:[530,546], office:[689,379], shop:[450,492]
};
function ObjectImage({id, file, first=false}: {id:string; file:string; first?: boolean}) {
  const size = sizes[file] ?? [500,500];
  const image = <Image alt="" width={size[0]} height={size[1]} src={'/media/'+file+'.webp'} data-object={id}
     loading={first?'eager':'lazy'} fetchPriority={first?'high':'auto'} unoptimized/>;
  if (file!=='head' && file!=='outside') return image;
  const narrowWidth = file==='head'?640:576;
  const responsiveSize = file==='head'?'(max-width:534px) 73vw, 390px':'(max-width:534px) 62.1vw, 332px';
  return <picture>
    <source media="(max-width:760px)" sizes={responsiveSize}
      srcSet={'/media/'+file+'-compact.webp '+narrowWidth+'w, /media/'+file+'.webp '+size[0]+'w'}/>
    {image}
  </picture>;
}

function Vane() {
  return <span data-part="vane" data-waiting="" className="vane"><svg aria-hidden="true" viewBox="0 0 870 53" preserveAspectRatio="none">
    <defs>
      <linearGradient id="top-light" x1="0" x2="0.05" y1="0" y2="1">
        <stop stopColor="#989797"/><stop offset=".14" stopColor="#c5c5c7"/><stop offset=".73" stopColor="#f3f3f4"/><stop offset=".89" stopColor="#ececed"/><stop offset="1" stopColor="#858587"/>
      </linearGradient>
      <linearGradient id="end-light" x1="0" x2="1"><stop stopOpacity=".14"/><stop offset=".16" stopOpacity="0"/><stop offset=".8" stopOpacity="0"/><stop offset="1" stopOpacity=".24"/></linearGradient>
    </defs>
    <path d="M2 3Q2 1 8 1H827Q841 1 844 7L867 50H37Q29 50 24 44Z" fill="url(#top-light)" stroke="#bdbdbd" strokeWidth="1.3"/>
    <path d="M2 3H840L867 50H37Q29 50 24 44Z" fill="url(#end-light)"/>
    <path d="M33 46H862" stroke="white" opacity=".8" strokeWidth="2"/>
  </svg></span>
}

export function AirSet() {
  return <figure className="air-set" role="img" aria-label={copy.alt.split}>
    <div className="indoor" data-piece="head">
      <i className="wall-shadow" data-pass="wall-shadow"/>
      <ObjectImage id="indoor" file="head" first/>
      <Vane/>
    </div>
    <div className="outdoor" data-piece="outside">
      <i className="floor-shadow" data-pass="floor-shadow"/>
      <i className="foot left" data-pass="left-foot"/><i className="foot right" data-pass="right-foot"/>
      <ObjectImage id="outdoor" file="outside" first/>
    </div>
  </figure>;
}

export function VentPhoto(){
  return <figure className="plate macro" role="img" aria-label={copy.alt.macro}>
    <span className="vent" data-piece="vent"><ObjectImage file="vent" id="macro-slat"/></span>
  </figure>;
}

export function Connection(){
  return <figure className="plate cutaway" role="img" aria-label={copy.alt.wall}>
    <div className="diagram-wall" data-piece="wall"><ObjectImage file="wall" id="wall-slab"/></div>
    <svg className="route" viewBox="0 0 800 360" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="pipe" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#5e5e5c"/><stop offset=".25" stopColor="#999994"/><stop offset=".49" stopColor="#393939"/><stop offset=".58" stopColor="#636360"/><stop offset=".85" stopColor="#9b9b99"/><stop offset="1" stopColor="#585857"/>
        </linearGradient>
        <path id="connection" d="M236 162H298Q319 162 319 182V196Q319 215 337 215H484Q502 215 502 233V256Q502 272 519 272H586" pathLength="1"/>
      </defs>
      <use href="#connection" fill="none" stroke="#bababa" strokeWidth="4" strokeDasharray=".012 .02" />
      <g className="draw" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <use href="#connection" stroke="#fff" strokeWidth="12" opacity=".6"/>
        <use href="#connection" stroke="url(#pipe)" strokeWidth="7"/>
        <use href="#connection" stroke="#eee" strokeWidth="1.5" transform="translate(0,-1.5)"/>
      </g>
    </svg>
    <div className="diagram-in" data-piece="diagram-head"><ObjectImage file="head" id="assembly-indoor"/></div>
    <div className="diagram-out" data-piece="diagram-out"><ObjectImage file="outside" id="assembly-outdoor"/></div>
  </figure>;
}
export function ServicePhoto() {
  return <figure className="plate service" role="img" aria-label={copy.alt.kit}>
    <div className="filter" data-piece="filter"><ObjectImage file="filter" id="service-filter"/></div>
    <div className="remote" data-piece="remote"><ObjectImage file="remote" id="service-remote"/></div>
  </figure>;
}
export function Model({place}: {place:Place}) {
  return <span className="model-art" data-piece={'mini-'+place.id} aria-hidden="true">
    {place.image ? <span className="model-set" data-aspect={place.aspect && place.aspect > 1.4 ? 'wide' : 'regular'}>
      <i className="ground" data-pass={place.id+'-base'}/><ObjectImage file={place.image} id={'model-'+place.id}/>
    </span> : <span className="initial">{place.name.slice(0,1)}</span>}
  </span>;
}
