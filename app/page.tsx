import type {ReactNode} from 'react';
import {captions,capacity,communication,copy,lists,menu,priceFor,rub,type Lists,type ChosenOffer,type Row} from './catalog';
import {Control,Desk,FooterNotes,More} from './interactions';
import {ArtTitle,Context,Detail,Fold,Lead,Numeral,Range,Room,Spread} from './media';
import {hasDemo,Mark,Marker,Note} from './ui';

function Navigation(){
 return <header id="navigation">
  <a className="skip" href="#lead">К содержанию</a>
  <nav aria-label="Основное меню">{menu.map(([id,text])=><a href={'#'+id} key={id}>{text}</a>)}</nav>
  <Control variant="draft" label="Черновик" target={{kind:'draft'}}><Mark name="draft"/></Control>
 </header>
}
function DraftButton(){
 return <Control variant="capsule" target={{kind:'draft'}}><span data-layer="cap-shadow" aria-hidden="true"/>
  <span data-layer="face">{copy.action}<Mark name="go"/></span></Control>
}
function Hero(){
 return <section id="lead" aria-labelledby="main-title">
  <div className="lead-copy">
   <h1 id="main-title"><ArtTitle title={copy.hero} kind="headline"/></h1>
   <p>{copy.subtitle}</p>
   <DraftButton/>
  </div>
  <Lead/>
  <label className="studio-pause" hidden>
   <input type="checkbox" aria-label="Приостановить движение и подсветку оборудования"/>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path className="pause" d="M7 5h3v14H7zM14 5h3v14h-3z"/><path className="resume" d="M6 4l13 8-13 8z"/></svg>
  </label>
  <Note>Комплект показан для примера.</Note>
 </section>
}
function Study({number,scene,children}:{number:1|2|3;scene:'selection'|'installation'|'service';children:ReactNode}){
 const [title,text]=captions[scene];
 return <section className={'study study-'+number} id={scene} aria-labelledby={scene+'-heading'}>
  {children}
  <div className="study-caption">
   <h2 id={scene+'-heading'}><Numeral n={number}/><span className="study-title">{title}</span></h2>
   <p>{text}</p>
   {scene==='service'&&<Control target={{kind:'service'}}>Нужен сервис <Mark name="go"/></Control>}
   {scene==='installation'&&<Note>Пример деталей, не перечень поставки.</Note>}
   {scene==='service'&&<Note>Блок и пульт показаны для примера.</Note>}
   {scene==='selection'&&<Note>Иллюстрация настенного блока.</Note>}
  </div>
 </section>
}
type Kind=keyof Lists;
const moreTitles:Record<Kind,string>={systems:'Все системы',services:'Все услуги',steps:'Все этапы',quotes:'Ещё сметы',tariffs:'Все тарифы',examples:'Все примеры',reviews:'Все отзывы',questions:'Все вопросы'};
function SetOf<K extends Kind>({slot,render,ordered=false}:{slot:K;render:(row:Lists[K][number])=>ReactNode;ordered?:boolean}){
 const rows=lists[slot],limit=capacity[slot],Tag=ordered?'ol':'div';
 const group=(a:number,b?:number)=><Tag data-collection={slot} className={'list-'+slot} start={ordered?a+1:undefined}>
  {rows.slice(a,b).map(row=>ordered?<li key={row.id} data-record={row.id} data-source={row.status}>{render(row as Lists[K][number])}</li>:
    <div key={row.id} data-record={row.id} data-source={row.status}>{render(row as Lists[K][number])}</div>)}
 </Tag>;
 return <>{group(0,limit)}{rows.length>limit&&<More slot={slot} amount={rows.length} name={moreTitles[slot]}>{group(limit)}</More>}</>
}
function Systems(){
 return <section id="systems" aria-labelledby="types-title">
  <div className="range-head"><h2 id="types-title">{captions.systems}</h2>
   <Control target={{kind:'advice'}}>Пока не знаю <Mark name="go"/></Control>
  </div>
  <SetOf slot="systems" render={kit=>
   <Control target={{kind:'system',id:kit.id}} variant="type">
    <Range art={kit.art}/><span className="kit-name">{kit.name}</span>
    <span className="kit-price">{rub(kit.value)}</span><Marker item={kit}/>
   </Control>
  }/>
  {hasDemo(lists.systems)&&<Note>Примеры цен за комплект без монтажа. {copy.prices}</Note>}
 </section>
}
function Services(){
 return <section id="services" className="twin" aria-labelledby="services-title">
  <h2 id="services-title">{captions.services}</h2>
  <div>
   <SetOf slot="services" render={s=><Control variant="line" target={{kind:'task',id:s.id}}>
    <span>{s.name} {hasDemo(lists.services)&&lists.services.some(r=>r.status==='verified')&&<Marker item={s}/>}</span><Mark name="go"/></Control>}/>
   {hasDemo(lists.services)&&<Note>Примеры услуг. Состав работ нужно согласовать с исполнителем.</Note>}
  </div>
 </section>
}
function Ledger({entry}:{entry:ChosenOffer}){
 const kit=priceFor(entry), demo=entry.status!=='verified'||(kit&&kit.status!=='verified');
 return <div className="ledger">
  <dl>
   {kit&&<div><dt>{kit.name} <Marker item={kit}/></dt><dd>{rub(kit.value)}</dd></div>}
   <div><dt>{entry.unit} <Marker item={entry}/></dt><dd>{rub(entry.amount)}</dd></div>
   {kit&&<div className="total"><dt>Всего</dt><dd>{rub(kit.value+entry.amount)}</dd></div>}
  </dl>
  <Control target={{kind:entry.mode==='kit'?'quote':'tariff',id:entry.id}}>Уточнить состав <Mark name="go"/></Control>
  {demo&&<Note>{kit?'Без дополнительных работ. ':''}{copy.prices}</Note>}
 </div>
}
function Prices(){
 return <section id="prices" className="twin" aria-labelledby="cost-title">
  <h2 id="cost-title">{captions.prices}</h2>
  <div>
   <SetOf slot="quotes" render={q=><Ledger entry={q}/>}/>
   <SetOf slot="tariffs" render={t=><Ledger entry={t}/>}/>
  </div>
 </section>
}
function Steps(){
 return <section id="steps" aria-labelledby="steps-title">
  <h2 id="steps-title">{captions.steps}</h2>
  <SetOf slot="steps" ordered render={s=><><h3>{s.name}</h3><p>{s.text}</p>
   {lists.steps.some(r=>r.status==='verified')&&<Marker item={s}/>}</>}/>
  {hasDemo(lists.steps)&&<Note>Пример порядка работы. Условия и сроки зависят от исполнителя.</Note>}
 </section>
}
function Examples(){
 return <section id="examples" aria-labelledby="examples-title">
  <h2 id="examples-title">{captions.examples}</h2>
  <SetOf slot="examples" render={sample=><>
   <Room art={sample.art}/>
   {sample.status!=='verified'&&<Note>{copy.work}</Note>}
   <h3>{sample.name}</h3>
   <p className="detail-text">{sample.description}</p>
   <Control target={{kind:'example',id:sample.id}}>Взять за основу <Mark name="go"/></Control>
  </>}/>
 </section>
}
function Reviews(){
 return <section id="reviews" aria-labelledby="opinions-title">
  <h2 id="opinions-title">{captions.reviews}</h2>
  <SetOf slot="reviews" render={r=><>
   <blockquote>«{r.text}»</blockquote>
   {r.status!=='verified'&&<Note>{copy.review}</Note>}
  </>}/>
 </section>
}
function Questions(){
 return <section id="questions" aria-labelledby="ask-title" className="twin">
  <h2 id="ask-title">{captions.questions}</h2>
  <div>
   <SetOf slot="questions" render={q=><details>
    <summary><span>{q.name} {lists.questions.some(r=>r.status==='verified')&&<Marker item={q}/>}</span><Mark name="down"/></summary>
    <p>{q.text}</p>
   </details>}/>
   {hasDemo(lists.questions)&&<Note>Ответы даны для примера. Условия компании не подтверждены.</Note>}
  </div>
 </section>
}
function Invitation(){
 return <section id="invitation" aria-labelledby="close-title">
  <div className="close-copy"><h2 id="close-title"><ArtTitle title={copy.close} kind="close"/></h2>
   <p>{copy.caption}</p></div>
  <Fold/>
  <DraftButton/>
 </section>
}
function Contacts(){
 const groups=[communication.phone,communication.address,communication.hours].map(group=>group.filter(r=>r.status==='verified'));
 const prime=groups.flatMap(g=>g.slice(0,1)), extra=groups.flatMap(g=>g.slice(1));
 const display=(group:(Row&{name:string;value:string})[])=><dl data-collection="contacts">{group.map(r=><div key={r.id} data-record={r.id}><dt>{r.name}</dt><dd>{r.value}</dd></div>)}</dl>;
 return <section id="contacts" aria-labelledby="contact-title">
  <h2 id="contact-title">{captions.contacts}</h2>
  <div>
   <Control target={{kind:'channels'}}>Выбрать способ связи <Mark name="go"/></Control>
   {prime.length>0&&display(prime)}
   {extra.length>0&&<More slot="contacts" name="Все контакты" amount={prime.length+extra.length}>{display(extra)}</More>}
  </div>
  <Note>{copy.safe}</Note>
 </section>
}
function Foot(){
 return <footer id="footer">
  <nav aria-label="Дополнительные ссылки">
   <a href="#navigation">Наверх</a>
   <a href="#systems">{menu[1][1]}</a>
   <a href="#prices">{menu[3][1]}</a>
   <a href="#questions">Вопросы</a>
  </nav>
  <div className="channels">{communication.channels.map(c=><Control key={c.id} target={{kind:'channels',id:c.id}} variant="channel">
    <Mark name="chat"/>{c.name}</Control>)}</div>
  <FooterNotes/>
  <Note>{copy.safe}</Note>
 </footer>
}
export default function Home(){
 return <Desk>
  <Navigation/>
  <main>
   <Hero/>
   <div className="page">
    <div className="exhibit"><div className="page rail">
     <Study number={1} scene="selection"><Detail/></Study>
     <Study number={2} scene="installation"><Spread/></Study>
     <Study number={3} scene="service"><Context/></Study>
    </div></div>
    <Systems/>
    <Services/>
    <Prices/>
    <div className="handover"><Steps/><Examples/></div>
    <Reviews/>
    <Questions/>
    <Invitation/>
    <Contacts/>
   </div>
  </main>
  <Foot/>
 </Desk>
}


