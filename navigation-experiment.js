import {renderPrototypeHistory} from './prototype-history.js?v=20261130-3';
import {prototypeSession} from './prototype-reset.js';
import {runNavigationMotion,cancelNavigationMotion} from './navigation-motion.js';
import {fitPresentationDevice} from './presentation.js';
import {createFabrika} from './fabrika.js?v=20261130-3';
import {STORE_PROFILES,STAND_STORE_IDS,STAND_STORE_GROUPS} from './store-profiles.js?v=20261118-1';
import {setupPrototypeAnnotations,bindAnnotationSwitch} from './prototype-annotations.js';
import {createPromotionSheet} from './promotion-sheet.js?v=20261125-4';
import {setupStorePicker} from './store-picker.js';
export function setupNavigationExperiment({exit,navigate,getPage,showShop}) {
 const phone=document.querySelector('#phone');
 phone.setAttribute('data-new-navigation','');phone.setAttribute('data-store-active','');
 const url=new URL(location.href);
 // One approved presentation, including links saved with retired experiment flags.
 for(const key of ['navigation','review-transition','design','exit','section-nav','lavka-dock','ad-navigation','glass','bottom-close','ads'])url.searchParams.delete(key);
 const adsEnabled=false; // Retired modal-ad hypothesis; regular shop visits stay enabled.
 const glassEnabled=true;
 const bottomCloseEnabled=true;
 const navbarExitEnabled=url.searchParams.get('nav-exit')==='1';
 let selected=STAND_STORE_IDS.find(id=>url.hash.startsWith('#'+id+'/'))||'market-163880634';
 if(!new RegExp('^#'+selected+'/(catalog|listing|favorites|cart|discounts|reviews|product/)').test(url.hash))url.hash=selected+'/catalog';
 history.replaceState(history.state,'',url);
 const panel=document.createElement('aside');panel.className='scenario-panel';panel.setAttribute('aria-label','Стенд');
 panel.innerHTML=`<label class="scenario-control scenario-navbar-exit"><input type="checkbox" role="switch" id="navbar-exit"><span class="scenario-switch" aria-hidden="true"></span><span>Выход в навбаре</span></label><div class="scenario-store"><select id="stand-store" hidden aria-label="Магазин">${STAND_STORE_GROUPS.map(group=>`<optgroup label="${group.title}">${group.storeIDs.map(id=>`<option value="${id}">${STORE_PROFILES[id].name}</option>`).join('')}</optgroup>`).join('')}</select><button type="button" class="scenario-store-trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="stand-store-options"><span></span><img src="assets/flow-2026-10-23/fd8d5.svg" width="12" height="12" alt=""></button><div class="scenario-store-menu" id="stand-store-options" role="listbox" aria-label="Магазины" hidden></div></div>`;
 document.querySelector('.workspace').before(panel);
 const promotionSheet=createPromotionSheet({phone,onDismiss:()=>returnFromPromotion()});
 const instances=new Map();
 const instance=id=>{if(!instances.has(id)){const store=createFabrika({exit,navigate,getPage,openPromotion,returnFromPromotion,profile:STORE_PROFILES[id]});store.setNavigationMode(true);instances.set(id,store);}return instances.get(id);};
 // Final presentation: Glass and the separate bottom Close island are always on.
 Object.assign(phone.dataset,{
  closeExit:'false',shopDesign:'kirill',shopCollections:'true',darkSections:'true',
  navbarExit:String(navbarExitEnabled),tabbarLabels:'false',glassTabbar:String(glassEnabled),bottomClose:String(glassEnabled&&bottomCloseEnabled),unifiedLavkaDock:'false'
 });
 let current=instance(selected);
 const ready=(async()=>{
  const state=history.state,href=location.href,source=state?.promotionSource;
  // Reloading an open campaign must retain its modal context and return target.
  if(adsEnabled&&state?.promotionModal&&STORE_PROFILES[source?.storeID]&&source.storeID!==selected){
   const background=instance(source.storeID);
   history.replaceState(source.state||{fabrika:true},'',source.url);
   await background.setEnabled(true,{preserveLocation:true});
   background.restoreScroll(source.scrollTop||0);
   await background.setEnabled(false,{preserveLocation:true});
   history.replaceState(state,'',href);
  }
  await current.setEnabled(true,{preserveLocation:true});
 })();
 setupPrototypeAnnotations();
 const sendGlass=()=>document.querySelector('#market-frame')?.contentWindow?.postMessage({type:'prototype-glass',enabled:glassEnabled},location.origin);
 document.querySelector('#market-frame')?.addEventListener('load',sendGlass);
 addEventListener('message',event=>{if(event.origin===location.origin&&event.source===document.querySelector('#market-frame')?.contentWindow&&event.data?.type==='market-ready')sendGlass();});
 let switching=false,pendingRoute=null;
 async function switchRoute(id,url,state,{push=false,promotionQuery,presentAbove=false}={}){
  if(switching){if(!push)pendingRoute={id,url,state};return;}switching=true;
  const previous=current,previousID=selected,previousURL=location.href,previousState=history.state;
  const previousPage=document.getElementById(previousID+'-app'),opener=document.activeElement;let nextPage,returnFocus;
  url=new URL(url,location.href);
  url.searchParams.delete('ad-navigation');
  if(phone.dataset.navbarExit==='true')url.searchParams.set('nav-exit','1');else url.searchParams.delete('nav-exit');
  if(adsEnabled)url.searchParams.set('ads','modal');else url.searchParams.delete('ads');
  const modalVisit=adsEnabled&&state?.promotionModal===true&&!!state?.promotionSource;
  const animated=!modalVisit&&id!==previousID&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animateAbove=animated&&(presentAbove||state?.promotionSource?.storeID===previousID);
  const animateBack=animated&&!animateAbove;
  try{
   if(promotionSheet.active&&!modalVisit){returnFocus=await promotionSheet.hide();previous.setAdModal(false);}
   const next=instance(id);nextPage=document.getElementById(id+'-app');
   cancelNavigationMotion(previousPage);cancelNavigationMotion(nextPage);
   if(animated)nextPage.style.visibility='hidden';
   if(id!==selected)await previous.setEnabled(false,{preserveLocation:true});
   if(modalVisit){
    const source=document.getElementById(state.promotionSource.storeID+'-app');
    if(source&&source!==nextPage){promotionSheet.mount(nextPage,source,{opener});next.setAdModal(true);}
   }
   if(animated){previousPage.hidden=false;previousPage.inert=true;previousPage.style.zIndex=animateBack?'22':'20';}
   history[push?'pushState':'replaceState'](state,'',url);
   if(id!==selected)await next.setEnabled(true,{preserveLocation:true});
   if(promotionQuery!==undefined)next.openPromotedListing(promotionQuery);
   else{
    next.readRoute();
    if(Number.isFinite(state?.shopScrollTop))next.restoreScroll(state.shopScrollTop);
   }
   selected=id;current=next;select.value=id;select.dispatchEvent(new Event('annotationsettled'));
   if(modalVisit&&presentAbove)await promotionSheet.reveal();
   if(!modalVisit&&id!==previousID){if(!animated)previousPage.hidden=true;if(returnFocus?.isConnected&&nextPage.contains(returnFocus))returnFocus.focus({preventScroll:true});}
   if(animated){
    nextPage.style.visibility='';nextPage.style.zIndex='21';nextPage.inert=true;
    await runNavigationMotion(animateBack?previousPage:nextPage,animateBack?[{transform:'none',opacity:1},{transform:'translateY(100%)',opacity:1}]:[{transform:'translateY(100%)',opacity:1},{transform:'none',opacity:1}],{duration:animateBack?480:640});
   }
  }catch(error){promotionSheet.clear();instances.get(id)?.setAdModal(false);history.replaceState(previousState,'',previousURL);selected=previousID;current=previous;await previous.setEnabled(true,{preserveLocation:true});throw error;}
  finally{if(animated){previousPage.hidden=selected!==previousID;previousPage.inert=false;previousPage.style.zIndex='';if(nextPage){nextPage.inert=false;nextPage.style.zIndex='';nextPage.style.visibility='';}}switching=false;if(pendingRoute){const pending=pendingRoute;pendingRoute=null;void switchRoute(pending.id,pending.url,pending.state).catch(console.error);}}
 }
 function openPromotion(ad){
  if(switching)return;
  const source={storeID:selected,url:location.href,scrollTop:current.scrollTop,state:history.state};
  history.replaceState({...history.state,shopScrollTop:current.scrollTop},'',location.href);
  const target=new URL(location.href);target.hash=ad.targetStoreID+'/listing?q='+encodeURIComponent(ad.query);
  switchRoute(ad.targetStoreID,target,{fabrika:true,standResetID:history.state?.standResetID,promotionSource:source,promotionDepth:1,promotionModal:adsEnabled},{push:true,promotionQuery:ad.query,presentAbove:true}).catch(console.error);
 }
 function returnFromPromotion(){
  if(switching)return true;
  const source=history.state?.promotionSource;if(!source||source.storeID===selected)return false;
  // Pop the ad visit, including pages opened inside the promoted shop.
  const depth=history.state.promotionDepth;
  if(Number.isInteger(depth)&&depth>0){history.go(-depth);return true;}
  switchRoute(source.storeID,source.url,{...source.state,fabrika:true,shopScrollTop:source.scrollTop||0}).catch(console.error);return true;
 }
 addEventListener('popstate',()=>{
  syncNavbarExitURL();
  const id=STAND_STORE_IDS.find(id=>location.hash.startsWith('#'+id+'/'));
  if(id&&id!==selected)switchRoute(id,location.href,history.state).catch(console.error);
 });
 const select=panel.querySelector('#stand-store');
 // Legacy routes remain valid after their duplicate entries leave the visible menu.
 if(![...select.options].some(option=>option.value===selected)){
  const option=document.createElement('option');option.value=selected;option.textContent=STORE_PROFILES[selected].name;option.hidden=true;select.append(option);
 }
 bindAnnotationSwitch(select,async id=>{
  await ready;if(id===selected)return;
  const previous=current;promotionSheet.clear();previous.setAdModal(false);await previous.setEnabled(false);
  try{if(location.hash==='#market')history.replaceState(history.state,'','#'+id+'/catalog');const next=instance(id);await next.setEnabled(true);selected=id;current=next;}
  catch(error){await previous.setEnabled(true);throw error;}
 },{defaultChecked:selected});
 setupStorePicker(select);
 function syncNavbarExitURL(){
  const next=new URL(location.href);
  if(phone.dataset.navbarExit==='true')next.searchParams.set('nav-exit','1');else next.searchParams.delete('nav-exit');
  history.replaceState(history.state,'',next);
 }
 bindAnnotationSwitch(panel.querySelector('#navbar-exit'),async value=>{
  await ready;phone.dataset.navbarExit=String(value);syncNavbarExitURL();
 },{defaultChecked:navbarExitEnabled});
 const controls=document.createElement('div');controls.className='scenario-store-row';
 const storeControl=panel.querySelector('.scenario-store');storeControl.before(controls);controls.append(storeControl);
 const reset=document.createElement('button');reset.type='button';reset.className='scenario-reset';reset.textContent='Сбросить';
 reset.title='Начать заново: сбросить переходы, корзину и поиск';controls.append(reset);
 const versionHistory=document.createElement('section');versionHistory.className='prototype-history';versionHistory.setAttribute('aria-label','История версий прототипа');
 panel.append(versionHistory);renderPrototypeHistory(versionHistory);
 // Measure the actual controls, including Reset, so the
 // narrow-screen presentation starts below them rather than behind them.
 new ResizeObserver(()=>{
  const height=Math.ceil(panel.offsetHeight),style=document.documentElement.style;
  style.setProperty('--scenario-panel-height',height+'px');
  style.setProperty('--scenario-control-height',(height+(document.documentElement.classList.contains('phone-preview')?0:24))+'px');
 }).observe(panel);
 reset.addEventListener('click',async()=>{
  if(switching)return;reset.disabled=true;
  try{
   await ready;
   prototypeSession.reset(selected,Object.keys(STORE_PROFILES));
  }finally{reset.disabled=false;}
 });
 fitPresentationDevice();
 return {ready,onLegacyPage:page=>current.onLegacyPage(page),get fabrika(){return current;}};
}
