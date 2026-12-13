import { Motion } from "./motion";
import { copy, places, settings } from "./content";
import { Note, Arrow } from "./icons";
import { AirSet, VentPhoto, Connection, ServicePhoto, Model } from "./objects";
import { RequestManager } from "./request";

const navigation = copy.nav.filter(x => x.id !== 'places' || places.length > 0);
const illustrations = { selection: VentPhoto, installation: Connection, service: ServicePhoto };

export default function Home() {
  return <>
    <header id="top" className="mast">
      <nav aria-label="Разделы сайта">{navigation.map(item=><a href={'#'+item.id} key={item.id}>{item.label}</a>)}</nav>
      <button type="button" className="open-note" data-request="draft" aria-label={copy.note} aria-haspopup="dialog"><Note/></button>
    </header>
    <main>
      <section id="hero" aria-labelledby="headline">
        <div className="intro">
          <h1 id="headline">{copy.opening.map((line,i)=><span key={i}>{line}{i<3?' ':''}</span>)}</h1>
          <button type="button" id="choose" className="cta" data-request="draft" aria-haspopup="dialog">{copy.choose}<Arrow/></button>
        </div>
        <AirSet/>
      </section>
      <div className="editorial">
        {copy.studies.map((item, index)=>{
          const Art=illustrations[item.id];
          return <section id={item.id} className="study" key={item.id} aria-labelledby={item.id+'-title'}>
            <Art/>
            <div className="annotation">
              <span className="serial" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
              <h2 id={item.id+'-title'}>{item.heading[0]} <br/>{item.heading[1]}</h2>
              <p>{item.text}</p>
              <button type="button" className="action" data-request={item.job} aria-haspopup="dialog">{item.label}<Arrow/></button>
            </div>
          </section>;
        })}
        {places.length>0&&<section id="places" className="locations" aria-label={copy.placesHeading}>
          {places.map(place=><button type="button" key={place.id} className="location" data-place={place.id} data-request="draft" aria-haspopup="dialog">
            <Model place={place}/>
            <span className="model-name">{place.name}</span>
            {place.detail&&<span className="model-detail">{place.detail}</span>}
          </button>)}
        </section>}
        <section id="estimate" aria-labelledby="estimate-title">
          <div className="relief" aria-hidden="true"/>
          <div><h2 id="estimate-title">{copy.end[0]}<br/>{copy.end[1]}</h2><p>{copy.endText}</p></div>
          <button type="button" data-request="draft" className="cta" aria-haspopup="dialog">{copy.request}<Arrow/></button>
        </section>
        <noscript>
          <style>{'[data-request] {display:none!important}.location[data-request]{display:flex!important;pointer-events:none}'}</style>
          <section className="manual"><h2>{copy.request}</h2><p>{copy.form.noScript}</p><p>{copy.form.noScriptText}</p></section>
        </noscript>
      </div>
    </main>
    <footer>
      <nav aria-label="Навигация в подвале">{navigation.slice(0,3).map(item=><a key={item.id} href={'#'+item.id}>{item.label}</a>)}</nav>
      <details><summary>{copy.info}</summary><p>{settings.artwork}</p></details>
      <a href="#top" className="to-top">{copy.top}<Arrow/></a>
    </footer>
    <RequestManager/>
    <Motion/>
  </>;
}
