// A reset starts a fresh document/session. Old browser entries may remain in
// browser history, but cannot resurrect the prototype path from before reset.
export function installPrototypeReset(win) {
 // randomUUID requires HTTPS (localhost is exempt); Wi-Fi previews use HTTP.
 const newEpoch=()=>typeof win.crypto.randomUUID==='function'
  ?win.crypto.randomUUID()
  :Array.from(win.crypto.getRandomValues(new Uint32Array(4)),value=>value.toString(16).padStart(8,'0')).join('');
 const key='prototype-session:'+win.location.pathname;
 const read=()=>{try{return JSON.parse(win.sessionStorage.getItem(key));}catch{return null;}};
 const write=value=>{try{win.sessionStorage.setItem(key,JSON.stringify(value));}catch{}};
 let session=read()||{epoch:newEpoch(),url:win.location.href,reset:false};
 const pageEpoch=session.epoch;
 const replace=win.history.replaceState.bind(win.history);
 const push=win.history.pushState.bind(win.history);
 const stamp=state=>({...state,prototypeEpoch:session.epoch});
 const restart=boundary=>{
  replace({prototypeEpoch:boundary.epoch},'',boundary.url);
  win.location.reload();
 };
 // Also covers a non-BFCache document restored from an older browser entry.
 if(session.reset&&win.performance?.getEntriesByType('navigation')[0]?.type==='back_forward'&&win.history.state?.prototypeEpoch!==session.epoch)restart(session);
 write(session);
 win.history.replaceState=(state,...args)=>replace(stamp(state),...args);
 win.history.pushState=(state,...args)=>push(stamp(state),...args);
 replace(stamp(win.history.state),'',win.location.href);
 win.addEventListener('popstate',event=>{
  const boundary=read()||session;
  if(boundary.reset&&event.state?.prototypeEpoch!==boundary.epoch){
   event.stopImmediatePropagation();restart(boundary);
  }
 },{capture:true});
 win.addEventListener('pageshow',event=>{
  const boundary=read();
  if(event.persisted&&boundary?.reset&&boundary.epoch!==pageEpoch)restart(boundary);
 });
 return {
  reset(storeID,storeIDs=[]) {
   // Only this prototype's search history, never unrelated origin storage.
   for(const id of new Set([storeID,...storeIDs])){
    try{win.localStorage.removeItem('shop-suggest:'+id);}catch{}
   }
   const url=new URL(win.location.href);url.hash=storeID+'/catalog';
   for(const param of ['q','tab','ads','glass','bottom-close','ad-navigation'])url.searchParams.delete(param);
   session={epoch:newEpoch(),url:url.href,reset:true};
   write(session);restart(session);
  }
 };
}

export const prototypeSession=typeof window==='undefined'?null:installPrototypeReset(window);
