'use client';
import {createContext,useContext,useLayoutEffect,useRef,useState,type ReactNode,type FormEvent} from 'react';
import {addKit,captions,changePlace,chooseService,communication,compose,copy,current,furniture,getIntent,initial,
 issues,lists,objects,owner,prepare,rub,wishes,zones,type Channel,type Inquiry,type Kit,type Piece,type Trigger} from './catalog';
import {Mark,Note,Marker} from './ui';
import {Furniture,Range} from './media';

type Store={form:Inquiry;change:(f:Inquiry)=>void;trigger:(a:Trigger,from:HTMLElement)=>void};
const Context=createContext<Store|null>(null);
function useDesk(){const s=useContext(Context);if(!s)throw Error('Missing inquiry state');return s}

export function Control({target,children,variant='text-action',label}:{target:Trigger;children:ReactNode;variant?:string;label?:string}){
 const {trigger}=useDesk();
 return <button type="button" className={variant} aria-label={label} aria-haspopup="dialog"
  data-open={target.kind} data-ref={'id' in target?target.id:undefined}
  onClick={e=>trigger(target,e.currentTarget)}>{children}</button>
}
export function More({name,amount,slot,children}:{name:string;amount:number;slot:string;children:ReactNode}){
 const [open,setOpen]=useState(false);
 const id='extended-'+slot;
 return <div className="more">
  <button type="button" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)} className="text-action">
   {open?'Свернуть':name+' ('+amount+')'}<Mark name="down"/>
  </button>
  <div id={id} data-extra={slot} hidden={!open}>{children}</div>
 </div>;
}
export function FooterNotes(){
 const [info,setInfo]=useState('');
 return <div className="asides">
  {([['examples','О примерах','Комплекты, цены, отзывы и помещения показаны для примера. Это не предложение конкретной компании.'],
    ['privacy','О данных','Ответы остаются в этой вкладке до перезагрузки. Текст попадает в буфер обмена, только если вы его копируете. Мы не открываем чаты и не отправляем сообщения.']] as const).map(([id,title,body])=>
    <div key={id}><button type="button" aria-expanded={info===id} aria-controls={'foot-'+id} onClick={()=>setInfo(info===id?'':id)}>{title}</button>
    <p id={'foot-'+id} hidden={info!==id}>{body}</p></div>)}
 </div>;
}
export function Placement(){
 const {form,change}=useDesk();
 const [item,setItem]=useState<Piece>('bed');
 const {places}=form, selected=places[item], names=furniture.filter(([id])=>places[id]!==undefined);
 function place(pos:number,piece:Piece=item){ change({...form,places:changePlace(places,piece,pos)}) }
 const choose=furniture.find(([id])=>id===item)![1];
 return <section id="draft-free-zone" aria-labelledby="zone-title" data-scene="draft-free-zone" className="placement">
  <div className="plan-side">
   <fieldset className="furniture-switch"><legend className="sr">Выберите предмет</legend>
    {furniture.map(([id,text])=><label key={id}>
     <input type="radio" name="furniture" checked={id===item} onChange={()=>setItem(id)}/>{text}
    </label>)}
   </fieldset>
   <div className="map" role="group" aria-label="Положение в комнате, окно сверху">
    <span className="window" data-layer="window">Окно</span>
    <svg data-layer="zones" aria-hidden="true" viewBox="0 0 300 180" preserveAspectRatio="none">
     <path stroke="currentColor" fill="none" vectorEffect="non-scaling-stroke" d="M100 0V180M200 0V180M0 60H300M0 120H300"/>
    </svg>
    {zones.map((text,i)=>{
     const here=furniture.filter(([id])=>places[id]===i);
     return <button type="button" key={text} data-zone={i} aria-pressed={i===selected}
      aria-label={choose+' '+text+(here.length?'. Здесь: '+here.map(([,n])=>n).join(', '):'')}
      className={'zone size-'+here.length} onClick={()=>place(i===selected?-1:i)}>
      {here.map(([id],j)=><Furniture key={id} piece={id} no={j}/>)}
      {selected===i&&<Mark name="check"/>}
     </button>
    })}
   </div>
   {names.length>0&&<ol className="placed">
    {names.map(([id,name])=><li key={id}>{name+' '+zones[places[id]!]}
     <button type="button" aria-label={'Убрать: '+name} onClick={()=>place(-1,id)}><Mark name="close"/></button>
    </li>)}
   </ol>}
  </div>
  <div className="map-instructions">
   <h3 id="zone-title">Сюда не дуть</h3>
   <p>Выберите предмет и отметьте его место на плане или в списке. Можно указать несколько предметов.</p>
   <label className="field">{choose}
    <select value={selected??-1} onChange={e=>place(Number(e.target.value))}>
     <option value="-1">Не указывать</option>
     {zones.map((z,i)=><option key={z} value={i}>{z.slice(0,1).toUpperCase()+z.slice(1)}</option>)}
    </select>
   </label>
   <p className="wish" role="status">{wishes(places)||'Пожелание появится в запросе на подбор или установку.'}</p>
   {names.length>0&&<button type="button" className="text-action reset-plan" onClick={()=>change({...form,places:{}})}>Очистить план</button>}
   <Note>Условная схема комнаты. Она не рассчитывает направление воздуха.</Note>
  </div>
 </section>;
}
type View='kit'|'inquiry'|'channel';
type NoteEdit={base:string;text:string};
function KitDialog({kit,add}:{kit:Kit;add:()=>void}){
 return <div className="kit-body">
  <Range art={kit.art} full/>
  <div>
   <h2 id="modal-title">{kit.name}</h2>
   <p>{kit.parts}</p>
   <p className="sum">{rub(kit.value)} <small>без монтажа</small></p>
   <p>{kit.question}</p>
   <button id="kit-add" type="button" className="text-action" onClick={add}>Добавить в запрос <Mark name="go"/></button>
   {kit.status!=='verified'&&<Note>Пример комплекта. {copy.prices}</Note>}
  </div>
 </div>;
}
function Request({next}:{next:()=>void}){
 const {form,change}=useDesk(),mine=owner(form),{task,kit,offer,base}=current(form);
 const [errors,setErrors]=useState<ReturnType<typeof issues>>({});
 function update(delta:Partial<Inquiry>){change({...form,...delta});setErrors({})}
 function submit(e:FormEvent){
  e.preventDefault();const warnings=issues(form);setErrors(warnings);
  const first=Object.keys(warnings)[0];
  if(first)requestAnimationFrame(()=>document.getElementById('input-'+first)?.focus());else next();
 }
 return <form className="brief" onSubmit={submit} noValidate>
  <h2 id="modal-title">{captions.draft}</h2>
  <label className="field">Задача
   <select id="task" value={form.service} onChange={e=>{change(chooseService(form,e.target.value));setErrors({})}}>
    <option value="">Нужен совет</option>
    {lists.services.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
   </select>
  </label>
  {task&&<Marker item={task}/>}
  {task&&task.name.length>26&&<p className="task-full">{task.name}</p>}
  {(kit||offer||base)&&<div className="selections">
   {kit&&<p><Marker item={kit}/>{kit.name} · {rub(kit.value)} без монтажа <button type="button" aria-label="Убрать комплект" onClick={()=>update({kit:'',offer:''})}><Mark name="close"/></button></p>}
   {offer&&<p><Marker item={offer}/>{offer.unit} · {rub(offer.amount)}{kit?' · Всего '+rub(kit.value+offer.amount):''}
    <button type="button" aria-label="Убрать пример цены" onClick={()=>update({offer:''})}><Mark name="close"/></button></p>}
   {base&&<p><Marker item={base}/>{base.description} <button type="button" aria-label="Убрать пример помещения" onClick={()=>update({base:''})}><Mark name="close"/></button></p>}
  </div>}
  <label className="field">Помещение
   <select id="building" value={form.object} onChange={e=>update({object:e.target.value})}><option value="">Можно пропустить</option>
    {objects.map(([id,name])=><option key={id} value={id}>{name}</option>)}
   </select>
  </label>
  {mine?<label className="field">Модель, если знаете
   <input id="model" autoComplete="off" value={form.model} onChange={e=>update({model:e.target.value})}/>
  </label>:
  <div className="measures">{(['count','area'] as const).map(k=>{
   const empty=k==='count'?'unknownCount':'unknownArea',title=k==='count'?'Число комнат':'Площадь, м²';
   return <div key={k}>
    <label className="field">{title}<input autoComplete="off" id={'input-'+k} type="text" inputMode={k==='count'?'numeric':'decimal'}
     value={form[empty]?'':form[k]} disabled={form[empty]} aria-invalid={!!errors[k]}
     aria-describedby={errors[k]?'issue-'+k:undefined} onChange={e=>update({[k]:e.target.value})}/></label>
    {errors[k]&&<p role="alert" className="issue" id={'issue-'+k}>{errors[k]}</p>}
    <label className="unknown"><input type="checkbox" checked={form[empty]} onChange={e=>update({[empty]:e.target.checked})}/>Не знаю<span className="sr">: {title}</span></label>
   </div>
  })}</div>}
  {getIntent(form)!=='service'&&wishes(form.places)&&<p className="wish">{wishes(form.places)}</p>}
  <label className="field">{mine?'Что нужно сделать с системой?':'Пожелания'}
   <textarea id="wants" autoComplete="off" rows={2} value={form.notes} onChange={e=>update({notes:e.target.value})}/>
  </label>
  <button type="submit" className="text-action continue">Подготовить текст <Mark name="go"/></button>
  <Note>Все поля необязательны. Сведения об услугах и ценах приведены для примера. Ничего не отправляется.</Note>
 </form>
}
function Delivery({edited,save,channel,choose}:{edited:NoteEdit|null;save:(e:NoteEdit)=>void;channel:Channel['id'];choose:(id:Channel['id'])=>void}){
 const {form}=useDesk(),base=compose(form);
 const text=edited?.base===base?edited.text:base;
 const [status,setStatus]=useState('');
 const message=useRef<HTMLTextAreaElement>(null);
 async function write(){
  if(!text.trim())return;
  try{
   if(!navigator.clipboard)throw Error('manual');
   await navigator.clipboard.writeText(text);
   setStatus('Текст скопирован. Ничего не отправлено.');
  }catch{
   message.current?.focus();message.current?.select();
   setStatus('Текст выделен. Выберите «Копировать» на устройстве или нажмите Ctrl+C.');
  }
 }
 return <div className="delivery">
  <h2 id="modal-title">{captions.message}</h2>
  <label className="field">Текст запроса
   <textarea ref={message} id="message" rows={7} autoComplete="off" value={text}
    onChange={e=>{setStatus('');save({base,text:e.target.value})}}/>
  </label>
  {edited&&edited.base!==base&&edited.text.trim()&&<details className="previous"><summary>Предыдущая правка</summary><p>{edited.text}</p></details>}
  <fieldset className="choice">
   <legend>Способ связи</legend>
   {communication.channels.map(c=><label key={c.id}>
    <input type="radio" name="channel" checked={channel===c.id} onChange={()=>{choose(c.id);setStatus('')}}/>
    <Mark name="chat"/>{c.name}{channel===c.id&&<Mark name="check"/>}
   </label>)}
  </fieldset>
  <button type="button" className="text-action copier" disabled={!text.trim()} onClick={write}>Скопировать <Mark name="copy"/></button>
  <p role="status">{!text.trim()?'Добавьте текст для копирования.':status}</p>
  <Note>{copy.safe}</Note>
 </div>;
}
export function Desk({children}:{children:ReactNode}){
 const [form,change]=useState<Inquiry>(initial);
 const [view,setView]=useState<View|null>(null);
 const [kit,setKit]=useState<Kit|null>(null);
 const [edited,save]=useState<NoteEdit|null>(null);
 const [channel,choose]=useState(communication.channels[0].id);
 const ref=useRef<HTMLDialogElement>(null),origin=useRef<HTMLElement|null>(null);
 const destination=useRef('');
 function show(v:View,focus=''){destination.current=focus;setView(v)}
 useLayoutEffect(()=>{
  const el=ref.current;
  if(!el)return;
  if(view){
   if(!el.open)el.showModal();
   el.scrollTop=0;
   const control=(destination.current?document.getElementById(destination.current):el.querySelector<HTMLElement>('[data-intro]'));
   control?.focus();
  }else if(el.open){
   el.close();origin.current?.focus({preventScroll:true});
  }
 },[view]);
 function trigger(action:Trigger,from:HTMLElement){
  origin.current=from;
  if(action.kind==='system'){
   const next=lists.systems.find(s=>s.id===action.id);
   if(next){setKit(next);show('kit')}return;
  }
  setKit(null);
  if(action.kind==='channels'){
   if(action.id)choose(action.id);
   const invalid=Object.keys(issues(form))[0];
   if(invalid)show('inquiry','input-'+invalid);else show('channel');
   return;
  }
  change(prepare(form,action));show('inquiry');
 }
 function close(){setView(null);setKit(null)}
 function back(){if(view==='channel')show('inquiry','wants');else if(kit)show('kit','kit-add')}
 return <Context.Provider value={{form,change,trigger}}>
  {children}
  <dialog ref={ref} id={view?view+'-dialog':undefined} aria-labelledby={view?'modal-title':undefined}
   onCancel={e=>{e.preventDefault();close()}}>
   {view&&<>
    <div className="modal-top">
     {(view==='channel'||(view==='inquiry'&&kit))&&<button type="button" onClick={back}><Mark name="back"/>Назад</button>}
     <button type="button" className="dismiss" aria-label="Закрыть" onClick={close}><Mark name="close"/></button>
    </div>
    <div tabIndex={-1} data-intro="" className="modal-intro">
     {view==='kit'&&kit&&<KitDialog kit={kit} add={()=>{change(addKit(form,kit.id));show('inquiry')}}/>}
     {view==='inquiry'&&<Request next={()=>show('channel')}/>}
     {view==='channel'&&<Delivery edited={edited} save={save} channel={channel} choose={choose}/>}
    </div>
   </>}
  </dialog>
 </Context.Provider>
}


