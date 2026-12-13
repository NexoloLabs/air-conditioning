export function Arrow({className = ""}: {className?: string}) {
  return <svg className={'arrow ' + className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 19 19 5M6.5 5H19v12.5"/>
  </svg>;
}
export function Note() {
  return <svg viewBox="0 0 26 26" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M9 5H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M9 11h8m-8 4h6"/><rect x="9" y="2.5" width="8" height="5" rx="1.6"/>
  </svg>;
}
export function Close() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" width="24" height="24" aria-hidden="true"><path d="m5 5 14 14m0-14L5 19"/></svg>;
}
