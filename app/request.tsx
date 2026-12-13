"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { copy, jobs, places, validArea, buildInquiry, type Job } from "./content";
import { Arrow, Close } from "./icons";

const t = copy.form;
type Stage = "config" | "review";
type Feedback = "copied" | "manual" | "blank";

export function RequestManager(){
  const dialog = useRef<HTMLDialogElement>(null);
  const review = useRef<HTMLTextAreaElement>(null);
  const first = useRef<HTMLSelectElement>(null);
  const opening = useRef<HTMLElement|null>(null);
  const areaRef = useRef<HTMLInputElement>(null);
  const attempt = useRef(0);
  const activation = useRef({ x:0, y:0, time:-Infinity });
  const [values, update] = useState<{ task:Job; place:string; area:string; notes:Record<Job,string> }>({
    task:'select', place:'', area:'', notes:{select:'',install:'',service:''}
  });
  const [step, move] = useState<Stage>('config');
  const [badArea, setBadArea] = useState(false);
  const [feedback, show] = useState<Feedback|null>(null);
  const [drafts,setDrafts] = useState<Record<string,string>>({});
  const { task, place, area, notes }=values;
  const draft=buildInquiry({task,place,area,details:notes[task]});
  const text=drafts[draft] ?? draft;

  useEffect(()=>{
    const modal=dialog.current;
    if (!modal) return;
    function open(event: MouseEvent) {
      const hit = event.target instanceof Element ? event.target.closest<HTMLElement>('button[data-request]') : null;
      if (!hit || !modal || modal.open) return;
      opening.current = hit;
      activation.current = { x:event.clientX, y:event.clientY, time:event.detail ? performance.now() : -Infinity };
      const job = jobs.find(option=>option.id===hit.dataset.request)?.id;
      const choice = places.find(x=>x.id===hit.dataset.place)?.id;
      if (job || choice) {
        move('config');
        update(v=>({...v, task:job??v.task,place:choice??v.place}));
      }
      show(null);
      modal.showModal();
      modal.scrollTop = 0;
      requestAnimationFrame(()=> (first.current ?? review.current)?.focus({preventScroll:true}));
    }
    function close(){
      attempt.current++;
      opening.current?.focus({preventScroll:true});
      opening.current=null;
    }
    function handleImage(event: Event) {
      const photo = event.target;
      if (!(photo instanceof HTMLImageElement) || !photo.dataset.object) return;
      photo.closest<HTMLElement>('[data-piece]')?.toggleAttribute('data-missing',event.type==='error');
    }
    for (const photo of document.querySelectorAll<HTMLImageElement>('img[data-object]')) {
      if (photo.complete && !photo.naturalWidth) photo.closest('[data-piece]')?.setAttribute('data-missing','');
    }
    document.addEventListener('load',handleImage,true);
    document.addEventListener('error',handleImage,true);
    document.addEventListener('click', open);
    modal.addEventListener('close', close);
    return ()=>{
      document.removeEventListener('load',handleImage,true);
      document.removeEventListener('error',handleImage,true);
      document.removeEventListener('click',open);
      modal.removeEventListener('close',close);
    };
  },[]);
  const focusStep=(stage:Stage)=>{
    move(stage); show(null); attempt.current++;
    requestAnimationFrame(()=>{
      if (dialog.current) dialog.current.scrollTop=0;
      (stage==='review' ? review.current : first.current)?.focus({preventScroll:true});
    });
  };
  function compose(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const wrong=!validArea(area);
    setBadArea(wrong);
    if(wrong){ areaRef.current?.focus(); return; }
    focusStep("review");
  }
  async function copyDraft() {
    const id=++attempt.current;
    if (!text.trim()){ show('blank');review.current?.focus();return; }
    try{
      await navigator.clipboard.writeText(text);
      if(id===attempt.current) show('copied');
    }catch{
      if(id!==attempt.current)return;
      review.current?.focus(); review.current?.select(); show('manual');
    }
  }
  return <dialog id="request" aria-labelledby="request-title" ref={dialog} onClick={(event)=>{
    if (event.target!==event.currentTarget) return;
    // A rapid second click on the same trigger can land on the newly opened backdrop.
    const { x, y, time }=activation.current;
    if (performance.now()-time<380 && Math.hypot(event.clientX-x,event.clientY-y)<10) return;
    const rect=event.currentTarget.getBoundingClientRect();
    if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
  }}>
    <div className="dialog-heading">
      <h2 id="request-title">{t.title}</h2>
      <button type="button" className="dismiss" aria-label={t.close} onClick={()=>dialog.current?.close()}><Close/></button>
    </div>
    {step==='config'?<form onSubmit={compose} noValidate>
      <p>{t.help}</p>
      <label>{t.task}
        <select ref={first} value={task} name="task" onChange={e=>update({...values,task:e.currentTarget.value as Job})}>
          {jobs.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
        </select>
      </label>
      <div className="fields">
        <label>{t.place}
          <select value={place} name="place" onChange={e=>update({...values,place:e.currentTarget.value})}>
            <option value="">{t.unknown}</option>
            {places.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
            <option value="other">{t.other}</option>
          </select>
        </label>
        <label>{t.area}
          <input ref={areaRef} name="area" value={area} inputMode="decimal" maxLength={14}
            placeholder={t.example} aria-invalid={badArea} aria-describedby={badArea?'error':undefined}
            onChange={e=>{update({...values,area:e.currentTarget.value});setBadArea(false)}}/>
        </label>
      </div>
      {badArea&&<p id="error" role="alert">{t.issue}</p>}
      <label>{t.details}
        <textarea value={notes[task]} name="details" rows={3}
          placeholder={task==='service'?t.serviceHint:task==='install'?t.unitHint:t.detailsHint}
          onChange={e=>update({...values,notes:{...notes,[task]:e.currentTarget.value}})}/>
      </label>
      <button type="submit" className="cta submit">{t.compose}<Arrow/></button>
    </form>:<div className="review">
      <label>{t.summary}
        <textarea ref={review} value={text} name="message" rows={8} onChange={(e)=>{
          setDrafts({...drafts,[draft]:e.currentTarget.value});attempt.current++;show(null);
        }}/>
      </label>
      <p role="status">{feedback?t[feedback]:t.notSent}</p>
      <div className="review-actions">
        <button type="button" className="action" onClick={()=>focusStep('config')}>{t.back}</button>
        <button type="button" className="cta submit" onClick={copyDraft}>{t.copy}<Arrow/></button>
      </div>
    </div>}
  </dialog>
}
