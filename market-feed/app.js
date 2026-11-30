import {enterPage} from '../navigation-motion.js';
import {STORE_PROFILES} from '../store-profiles.js';
import {createReviewHandoff} from './review-handoff.js';
import {renderHomeHeader,renderHomeBanners,bindHomeBanners,renderHomeProducts,renderHomeStickyNav} from './home-feed.js?v=20261130-2';
import {screenFromSearch,homeHeaderProgress} from './model.js';
import {renderListAppNight} from '../shared/market-snippets/list-app-night.js?v=20261130-2';
import {bindViewerControls} from '../shared/prototype/viewer-controls.js';
import {bindScrollTabbar} from '../shared/prototype/scroll-tabbar.js';
import {renderAppTabbar} from '../shared/prototype/app-tabbar.js?v=20261130-2';
import {updateCartBadge} from '../shared/market-snippets/cart-badge.js';
import {setupPrototypeAnnotations,bindAnnotationSwitch} from '../shared/prototype/prototype-annotations.js';
import {createPreviewPlayback} from './preview-playback.js';
import {renderGridAppK} from '../shared/market-snippets/grid-app-k.js?v=20261130-2';
import {smoothCorners} from '../shared/prototype/smooth-corners.js';
import {setupMobilePreview} from '../mobile-preview.js?v=20261130-1';
import {fitPresentationDevice} from '../shared/lavka/presentation.js';
import {createTransition,SCREEN_MOTION} from '../shared/prototype/screen-transition.js';
import {revealPrototype} from '../shared/prototype/prototype-loading.js';
import {DEFAULT_QUERY,INITIAL_SHELF_Y,reviewIndex,searchState,matchesProduct} from './model.js';
const storeViewer=new URLSearchParams(location.search).get('collection')==='pragma';
let hostActive=!storeViewer,reviewHypothesis=false,handoff=null;
let reviewCollection='store';
const $=s=>document.querySelector(s);
const icon=(name,size=24)=>`<img src="assets/figma/${name}.svg" width="${size}" height="${size}" alt="">`;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scroller=$('#serp-scroll'), strip=$('#shelf-strip'), viewer=$('#viewer'), feed=$('#review-feed'), toolbar=$('#search-toolbar'),input=$('#query');
let homeProducts=[],products=[],reviews=[],active=0,returnTrigger=null,returnPosition=null,toastTimer,muted=true,ready=false;
let previewPlayback,homePreviewPlayback,scrollTabbar,homeScrollTabbar,switchingPreviews=false;
let activeScreenName="serp",homeStrip;
const reviewSets={},viewerPages=new Map();
let viewerScreen='serp';
const home=$("#home"),homeScroller=$("#home-scroll");
const pagePositions=new Map();
const currentSurface=()=>activeScreenName==='home'?{screen:home,scroller:homeScroller,strip:homeStrip,tabbar:homeScrollTabbar}:{screen:serp,scroller,strip,tabbar:scrollTabbar};
const syncPreviews=()=>{previewPlayback?.sync();homePreviewPlayback?.sync();};
const pausePreviews=()=>{previewPlayback?.pause();homePreviewPlayback?.pause();};
const cart=new Map(),favorites=new Set();
const events=[]; // Local test observations only; no analytics requests.
function record(type,detail={}) {events.push({type,...detail,at:new Date().toISOString()});if(events.length>100)events.shift();}
function notify(message) {clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,2200);}
function renderProducts(){
 $('#before-shelf').innerHTML=products.slice(0,4).map(renderGridAppK).join('');
 $('#after-shelf').innerHTML=products.slice(4,12).map((p,i)=>renderGridAppK(p,i+4)).join('');
 smoothCorners($('#serp'));
 for(const b of document.querySelectorAll('.product-card [data-add]')){const count=cart.get(b.dataset.add);if(count)updateCartBadge(b,count);}
 for(const b of document.querySelectorAll('.product-card [data-favorite]'))b.setAttribute('aria-pressed',favorites.has(b.dataset.favorite));
}
function renderShelf(target=strip,items=reviews){target.innerHTML=items.map((r,i)=>`<button type="button" class="review-preview" data-corner-radius="16" data-review="${i}" aria-label="Открыть обзор ${r.model} — ${escape(r.author)}"><img class="review-poster" src="${r.poster}" width="132" height="176" alt="Кадр обзора ${r.model}"><span class="preview-author"><img class="preview-avatar" src="${r.avatar}" width="20" height="20" alt=""><span class="preview-author-name"><span>${escape(r.author)}</span></span><img class="preview-play" src="assets/figma/shelf-play.svg" width="16" height="16" alt="" data-node-id="8045:12163"></span></button>`).join('');}
function reviewMedia(r,i){return r.mediaType==='photo'?`<img class="review-photo" src="${r.poster}" alt="${escape(r.caption)}" draggable="false">`:`<video class="review-video" data-src="${r.src}" data-clip-end="${r.clipEnd||0}" poster="${r.poster}" preload="none" playsinline muted loop></video>`;}
function renderReviewMarkup(r,i){return `<section class="review-slide ${r.mediaType==='photo'?'review-photo-slide':''}" data-review-slide="${i}" aria-label="${r.model} — ${escape(r.author)}"><div class="review-visual">${reviewMedia(r,i)}<button type="button" class="video-tap" data-play="${i}" aria-label="Приостановить видео"></button><div class="playback-controls"><button class="sound-toggle" data-sound type="button" aria-label="Включить звук"><img src="assets/figma/speaker-muted-white.svg" width="16" height="16" alt=""></button><button class="play-toggle" data-play="${i}" type="button" aria-label="Воспроизвести видео"><img src="assets/figma/746ff.svg" width="24" height="32" alt="" data-node-id="6027:14150"></button></div><div class="review-panel"><div class="review-description"><div class="review-author">${r.avatar?`<img src="${r.avatar}" width="32" height="32" alt="">`:`<span class="review-initial" aria-hidden="true">${escape(r.author[0])}</span>`}<span>${escape(r.author)}</span><button class="follow" type="button" aria-pressed="false">Подписаться</button></div><button class="review-caption" type="button" aria-expanded="false">${escape(r.caption)}</button></div><div class="review-actions"><button type="button" class="review-like" aria-label="Нравится обзор" aria-pressed="false">${icon('38059')}</button><button type="button" data-comments aria-label="Комментарии">${icon('d9c49')}</button><button type="button" data-more="${i}" aria-label="Ещё">${icon('50392')}</button></div></div><div class="review-progress" role="progressbar" aria-label="Время текущего видео" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div><footer class="review-footer">${renderListAppNight(r,{favoriteKey:`review-${r.id}`,cartKey:`review-${r.id}`})}</footer></section>`;}
function renderViewer(){
 feed.innerHTML=reviews.map(renderReviewMarkup).join('')+'<div class="viewer-footer-spacer" aria-hidden="true"></div>';
 for(const video of feed.querySelectorAll('video')){
  const slide=video.closest('.review-slide'),i=Number(slide.dataset.reviewSlide),clip=reviews[i]?.clipEnd;
  bindViewerControls({video,slide,controls:slide.querySelector('.playback-controls'),tap:slide.querySelector('.video-tap'),sound:slide.querySelector('[data-sound]'),soundIcons:{muted:'assets/figma/speaker-muted-white.svg',audible:'assets/figma/speaker-white.svg'}});
  video.addEventListener('play',()=>{if(i===active)tickProgress();});
  video.addEventListener('pause',()=>{if(i===active){cancelAnimationFrame(progressFrame);updateProgress(i);}});
  video.addEventListener('timeupdate',()=>{if(clip&&video.currentTime>=clip)video.currentTime=0;updateProgress(i);});
  video.addEventListener('error',()=>{notify('Не удалось загрузить видео. Нажми воспроизведение ещё раз.');});
 }
}
// Cache mounted slides per surface: switching collections keeps likes, follows and video DOM.
function useViewerCollection(screen){
 if(viewerScreen===screen)return;
 feed.querySelectorAll('video').forEach(video=>video.pause());cancelAnimationFrame(progressFrame);
 const saved=document.createDocumentFragment();saved.append(...feed.childNodes);viewerPages.set(viewerScreen,saved);
 viewerScreen=screen;reviews=reviewSets[screen];active=0;viewer.setAttribute('aria-label',screen==='home'?'Осенние новинки — видеообзоры':'Видеообзоры Nike');
 if(viewerPages.has(screen))feed.append(viewerPages.get(screen));else renderViewer();
 for(const button of feed.querySelectorAll('[data-add]'))updateCartBadge(button,cart.get(button.dataset.add)||0);
 for(const button of feed.querySelectorAll('[data-favorite]'))button.setAttribute('aria-pressed',favorites.has(button.dataset.favorite));
 smoothCorners(feed);
}
function syncHomeChrome(){
 const statusHeight=home.querySelector('.home-status').offsetHeight;
 const progress=homeHeaderProgress(homeScroller.scrollTop,home.querySelector('.home-feed-content').offsetTop,statusHeight);
 const shownProgress=motionPreference.matches||forceReduced?Number(progress===1):progress;
 home.style.setProperty('--home-nav-progress',shownProgress);
 const nav=$('#home-sticky-nav');nav.style.visibility=shownProgress>0?'visible':'hidden';nav.inert=progress<1;nav.setAttribute('aria-hidden',String(progress<1));
 home.dataset.navProgress=progress.toFixed(3);
}
function syncSearch(){
 const c=document.createElement('canvas').getContext('2d');c.font='13px "YS Text"';
 const width=c.measureText(input.value).width;
 const state=searchState({scrollTop:scroller.scrollTop,query:input.value,focused:document.activeElement===input,navigationVisible:scrollTabbar?.visible,measuredWidth:width,availableWidth:toolbar.clientWidth-128});
 toolbar.dataset.scroll=state.scrolled?'yes':'no';toolbar.dataset.long=state.long?'yes':'no';
 $('#search-header').dataset.presentation=state.scrolled?'compact':'expanded';
 $('#search-header').dataset.atTop=scroller.scrollTop<=8?'yes':'no';
 $('#search-verticals').inert=state.scrolled;$('#search-verticals').setAttribute('aria-hidden',String(state.scrolled));
 toolbar.style.setProperty('--query-width',Math.ceil(width+44)+'px');
 toolbar.dataset.figmaVariant=state.scrolled?(state.long?'8002:18096':'8002:18092'):'Q3bZNF7A9XljuewurbQZsW/9940:31177';
}
function updateProgress(i=active){
 const slide=feed.querySelector(`[data-review-slide="${i}"]`),video=slide?.querySelector('video'),bar=slide?.querySelector('.review-progress');if(!video||!bar)return;
 const duration=Math.min(Number(video.dataset.clipEnd)||Infinity,video.duration);
 const fraction=Number.isFinite(duration)&&duration>0?Math.max(0,Math.min(1,video.currentTime/duration)):0;
 bar.style.setProperty('--progress',fraction);
 bar.setAttribute('aria-valuenow',Math.round(fraction*100));
 bar.setAttribute('aria-valuetext',`${Math.floor(video.currentTime)} из ${Math.floor(duration)||0} секунд`);
}
let progressFrame;
function tickProgress(){
 cancelAnimationFrame(progressFrame);updateProgress();
 const video=feed.querySelector(`[data-review-slide="${active}"] video`);if(!video)return;
 if(!viewer.hidden&&!viewer.inert&&!document.hidden&&!video.paused)progressFrame=requestAnimationFrame(tickProgress);
}
function syncVideos(play=true){
 feed.querySelectorAll('video').forEach(video=>{
  const i=Number(video.closest('.review-slide').dataset.reviewSlide);
  if(!hostActive||viewer.hidden||viewer.inert||document.hidden||i!==active){video.pause();return;}
  if(!video.getAttribute('src'))video.src=video.dataset.src;
  video.muted=muted;
  if(play)video.play().catch(error=>{if(error.name!=='AbortError')video.closest('.review-slide').classList.remove('is-playing');});
 });
}
function selectReview(index,scroll=true){
 active=reviewIndex(index,reviews.length);
 if(scroll){const slide=feed.querySelector(`[data-review-slide="${active}"]`);feed.scrollTo({top:slide.offsetTop,behavior:'instant'});}
 updateProgress();syncVideos();record('review_open',{reviewId:reviews[active].id});handoff?.sync();
}
async function setReviewHypothesis(value){
 if(!storeViewer)return;reviewHypothesis=!!value;
 if(reviewHypothesis&&!reviewSets.general){
  [reviewSets.general,reviewSets.buyers]=await Promise.all(['home-reviews.json','buyer-reviews.json'].map(path=>fetch(path).then(r=>{if(!r.ok)throw Error('Review collection unavailable');return r.json();})));
  const img=new Image();img.src=reviewSets.general[0].poster;await img.decode();parent.postMessage({type:'store-reviews-ready',products:reviewSets.buyers},location.origin);
 }
 viewer.toggleAttribute('data-review-hypothesis',reviewHypothesis);
 if(!viewer.querySelector('.review-tabs')){
  const nav=document.createElement('nav');nav.className='review-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Источники обзоров');
  nav.innerHTML='<button type="button" role="tab" data-review-collection="store" aria-selected="true">От магазина</button><button type="button" role="tab" data-review-collection="buyers" aria-selected="false">От покупателей</button>';
  nav.addEventListener('click',e=>{const b=e.target.closest('[data-review-collection]');if(b&&!handoff?.busy)changeReviewCollection(b.dataset.reviewCollection);});
  nav.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const buttons=[...nav.querySelectorAll('button')],b=buttons.find(b=>b!==document.activeElement)||buttons[0];b.click();b.focus();}});
  viewer.append(nav);
 }
 if(!handoff)handoff=createReviewHandoff({viewer,feed,getState:()=>({enabled:reviewHypothesis,collection:reviewCollection,index:active,count:reviews.length}),getNext:()=>reviewSets.general?.[0],getPreview:()=>renderReviewMarkup(reviewSets.general[0],0),commit:()=>changeReviewCollection('general'),previous:index=>selectReview(Math.max(0,index-1))});
 if(!reviewHypothesis&&reviewCollection!=='store')changeReviewCollection('store');
 syncReviewChrome();handoff.reset();
}
function syncReviewChrome(){
 viewer.dataset.reviewCollection=reviewCollection;
 const tabs=viewer.querySelector('.review-tabs');if(tabs){tabs.hidden=!reviewHypothesis||reviewCollection==='general';for(const b of tabs.querySelectorAll('button')){b.setAttribute('aria-selected',String(b.dataset.reviewCollection===reviewCollection));b.tabIndex=b.dataset.reviewCollection===reviewCollection?0:-1;}}
 viewer.setAttribute('aria-label',reviewCollection==='general'?'Общая лента обзоров Маркета':reviewCollection==='buyers'?'Отзывы покупателей Яндекс Фабрики':'Видеообзоры Яндекс Фабрики');
}
function changeReviewCollection(collection){
 reviewCollection=collection;useViewerCollection(collection==='store'?'serp':collection);selectReview(0);syncReviewChrome();handoff?.sync();
 record('review_collection',{collection});
}
// The same screen push and reversible clock as “Переход в Лавку”.
const serp=$('#serp'),phone=$('#phone');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const forceReduced=new URLSearchParams(location.search).get('motion')==='reduce';
const viewerMotion=createTransition({
 duration:SCREEN_MOTION.duration,reduced:motionPreference.matches||forceReduced,
 render(progress){
  phone.dataset.viewerProgress=progress.toFixed(4);
  viewer.hidden=progress===0;
  const moving=progress>0&&progress<1;
  viewer.style.transform=progress<1?`translateX(${(1-progress)*phone.clientWidth}px)`:'';
  const surface=currentSurface().screen;
  surface.style.transform=moving?`translateX(${-progress*phone.clientWidth*SCREEN_MOTION.parallax}px)`:'';
  surface.style.filter=moving?`brightness(${1-.12*progress})`:'';
  viewer.style.boxShadow=moving?'-10px 0 26px #00000014':'';
  viewer.style.willChange=surface.style.willChange=moving?'transform':'';
 },
 onStatus(status,destination){
  phone.dataset.viewerMotion=status==='idle'?(destination?'open':'closed'):(destination?'opening':'closing');
  if(destination===1)viewer.hidden=false;
  currentSurface().screen.inert=destination===1;viewer.inert=destination===0;
  if(status==='idle'&&destination===0&&ready){
   const surface=currentSurface();
   if(returnPosition){surface.scroller.scrollTop=returnPosition.top;surface.strip.scrollLeft=returnPosition.left;}
   surface.tabbar?.reset(returnPosition?.tabbarVisible);returnTrigger?.focus({preventScroll:true});syncPreviews();
  }
 }
});
motionPreference.addEventListener('change',()=>viewerMotion.setReduced(motionPreference.matches||forceReduced));
function openReview(index,trigger){
 if(viewerMotion.destination===1)return;
 pausePreviews();useViewerCollection(activeScreenName);
 const surface=currentSurface();
 returnTrigger=trigger;returnPosition={top:surface.scroller.scrollTop,left:surface.strip.scrollLeft,tabbarVisible:surface.tabbar.visible};viewer.hidden=false;muted=true;
 // Establish the target slide before starting the screen movement.
 active=reviewIndex(index,reviews.length);feed.scrollTop=feed.querySelector(`[data-review-slide="${active}"]`).offsetTop;
 feed.querySelectorAll('[data-sound]').forEach(b=>{b.setAttribute('aria-label','Включить звук');b.querySelector('img').src='assets/figma/speaker-muted-white.svg';});
 viewerMotion.to(1);syncVideos();updateProgress();record('review_open',{reviewId:reviews[active].id});
 $('#close-review').focus({preventScroll:true});
}
function closeReview(){
 if(storeViewer){handoff?.reset();parent.postMessage({type:'store-reviews-close'},location.origin);return;}
 if(viewerMotion.destination===0)return;
 viewerMotion.to(0);syncVideos(false);record('review_close');
}
function bindShelf(shelf){
 shelf.querySelector('.shelf-all').addEventListener('click',event=>{record('shelf_arrow',{screen:activeScreenName});openReview(0,event.currentTarget);});
 shelf.querySelector('.shelf-strip').addEventListener('click',event=>{const b=event.target.closest('[data-review]');if(b){record('shelf_preview',{screen:activeScreenName,index:Number(b.dataset.review)});openReview(b.dataset.review,b);}});
}
function navigateScreen(name,{historyMode='push'}={}){
 if(viewerMotion.destination===1){viewerMotion.to(0,{instant:true});syncVideos(false);}
 const previous=currentSurface();
 pagePositions.set(activeScreenName,{top:previous.scroller.scrollTop,left:previous.strip?.scrollLeft||0,tabbar:previous.tabbar?.visible});
 pausePreviews();activeScreenName=name==='home'?'home':'serp';
 home.hidden=home.inert=activeScreenName!=='home';serp.hidden=serp.inert=activeScreenName!=='serp';
 const target=currentSurface(),position=pagePositions.get(activeScreenName);
 target.scroller.scrollTop=position?.top||0;target.strip.scrollLeft=position?.left||0;
 target.tabbar?.reset(position?.tabbar??true);smoothCorners(target.screen);syncSearch();syncHomeChrome();syncPreviews();
 $('#close-review').setAttribute('aria-label',activeScreenName==='home'?'Назад к главной':'Назад к выдаче');
 if(historyMode!=='none'){
  const url=new URL(location.href);url.searchParams.delete('review');
  activeScreenName==='home'?url.searchParams.set('screen','home'):url.searchParams.delete('screen');
  history[historyMode==='replace'?'replaceState':'pushState']({screen:activeScreenName},'',url);
 }
 if(ready&&previous.screen!==target.screen)void enterPage(target.screen,{back:activeScreenName==='home'});
 record('screen_open',{screen:activeScreenName});
}
addEventListener('popstate',()=>{if(ready)navigateScreen(screenFromSearch(location.search),{historyMode:'none'});});
$('#close-review').addEventListener('click',closeReview);
$('#back-to-top').setAttribute('aria-label','Вернуться на главную');
$('#back-to-top').addEventListener('click',()=>navigateScreen('home'));
$('#share').setAttribute('aria-label','Поделиться');
$('#share').addEventListener('click',()=>{
 const data={title:'Яндекс Маркет',url:location.href};
 if(navigator.share)void navigator.share(data).catch(()=>{});
 else void navigator.clipboard?.writeText(data.url).catch(()=>{});
});
$('#new-review').addEventListener('click',()=>notify('Загрузка обзора не входит в этот сценарий'));
function applyQuery(){
 let found=0;for(const card of serp.querySelectorAll('.product-card')){const p=products.find(p=>p.id===card.dataset.product);card.hidden=!matchesProduct(p,input.value);if(!card.hidden)found++;}
 $('#shelf').hidden=!found||!/(nike|найк)/i.test(input.value);
 $('#empty-search').hidden=found>0;$('#query-heading').textContent=input.value||'Кроссовки Nike';
}
$('#search-toolbar').addEventListener('submit',event=>{event.preventDefault();applyQuery();input.blur();scroller.scrollTop=0;syncSearch();});
input.addEventListener('input',syncSearch);input.addEventListener('focus',syncSearch);input.addEventListener('blur',syncSearch);scroller.addEventListener('scroll',syncSearch,{passive:true});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();if(!viewer.hidden)closeReview();else{input.blur();syncSearch();}}
 if(!viewer.hidden&&!viewer.inert&&['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();selectReview(Math.max(0,Math.min(reviews.length-1,active+(event.key==='ArrowDown'?1:-1))));}
});
document.addEventListener('visibilitychange',()=>{syncVideos(false);syncPreviews();});
document.addEventListener('click',event=>{
 if(event.target.closest('[data-tab=home]')){if(activeScreenName!=='home')navigateScreen('home');return;}
 const add=event.target.closest('[data-add]');if(add){const id=add.dataset.add;cart.set(id,(cart.get(id)||0)+1);document.querySelectorAll(`[data-add="${id}"]`).forEach(b=>updateCartBadge(b,cart.get(id)));record('add_to_cart',{id});const total=[...cart.values()].reduce((a,b)=>a+b,0);document.querySelectorAll('.tab-cart-count').forEach(b=>{b.textContent=total;b.hidden=total===0;});}
 const fav=event.target.closest('[data-favorite]');if(fav){const id=fav.dataset.favorite;favorites.has(id)?favorites.delete(id):favorites.add(id);document.querySelectorAll(`[data-favorite="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',favorites.has(id)));}
 const follow=event.target.closest('.follow');if(follow){const isOn=follow.getAttribute('aria-pressed')!=='true';follow.setAttribute('aria-pressed',isOn);follow.textContent=isOn?'Вы подписаны':'Подписаться';}
 const like=event.target.closest('.review-like');if(like)like.setAttribute('aria-pressed',like.getAttribute('aria-pressed')!=='true');
 const play=event.target.closest('[data-play]');if(play){const v=feed.querySelector(`[data-review-slide="${Number(play.dataset.play)}"] video`);if(!v)return;if(v.paused)v.play().catch(()=>notify('Видео пока недоступно'));else v.pause();}
 if(event.target.closest('[data-sound]')){muted=!muted;feed.querySelectorAll('video').forEach(v=>v.muted=muted);feed.querySelectorAll('[data-sound]').forEach(b=>{b.setAttribute('aria-label',muted?'Включить звук':'Выключить звук');b.querySelector('img').src=`assets/figma/speaker-${muted?'muted-white':'white'}.svg`;});}
 const caption=event.target.closest('.review-caption');if(caption){caption.classList.toggle('expanded');caption.setAttribute('aria-expanded',caption.classList.contains('expanded'));}
 if(event.target.closest('[data-comments]'))notify('Комментариев пока нет');
 const more=event.target.closest('[data-more]');if(more){const r=reviews[Number(more.dataset.more)];window.open(r.sourceUrl,'_blank','noopener');}
 const chip=event.target.closest('.filter-chips [data-sort]');if(chip){const ascending=chip.getAttribute('aria-pressed')!=='true';document.querySelectorAll('.filter-chips [data-sort]').forEach(b=>b.setAttribute('aria-pressed',ascending));products.sort((a,b)=>ascending?a.price-b.price:a.initialIndex-b.initialIndex);renderProducts();}
});
// Mouse axis lock complements native touch scrolling. Vertical drag over the shelf scrolls the feed.
function bindShelfDrag(strip,scroller,{snap=false,keyboard=true}={}){
let drag=null,suppress=false;
strip.addEventListener('pointerdown',event=>{if(event.pointerType!=='mouse'||event.button!==0)return;suppress=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:strip.scrollLeft,top:scroller.scrollTop,axis:null,scale:$('#phone').getBoundingClientRect().width/$('#phone').offsetWidth};});
strip.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const dx=(event.clientX-drag.x)/drag.scale,dy=(event.clientY-drag.y)/drag.scale;if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>6){drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';if(snap&&drag.axis==='x')strip.style.scrollSnapType='none';strip.setPointerCapture(event.pointerId);}if(!drag.axis)return;event.preventDefault();suppress=true;if(drag.axis==='x')strip.scrollLeft=drag.left-dx;else scroller.scrollTop=drag.top-dy;});
const finish=event=>{if(drag?.id===event.pointerId){const settle=snap&&drag.axis==='x';if(strip.hasPointerCapture(event.pointerId))strip.releasePointerCapture(event.pointerId);drag=null;if(settle){const offsets=[...strip.children].map(item=>item.offsetLeft-strip.firstElementChild.offsetLeft),left=offsets.reduce((a,b)=>Math.abs(b-strip.scrollLeft)<Math.abs(a-strip.scrollLeft)?b:a);strip.style.removeProperty('scroll-snap-type');strip.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}}};
strip.addEventListener('pointerup',finish);strip.addEventListener('pointercancel',finish);
strip.addEventListener('click',event=>{if(suppress){event.preventDefault();event.stopImmediatePropagation();suppress=false;}},true);
if(keyboard)strip.addEventListener('keydown',event=>{if(['ArrowRight','ArrowLeft'].includes(event.key)){event.preventDefault();strip.scrollBy({left:event.key==='ArrowRight'?136:-136,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}});
}

function fitPrototype(){
 fitPresentationDevice();
 // Fit the entire scene, including the external panel, even in short desktop windows.
 if(!document.documentElement.classList.contains('phone-preview')){
  const style=getComputedStyle($('.workspace')),device=$('.device');
  const width=innerWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  const height=innerHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
  document.documentElement.style.setProperty('--device-scale',Math.max(0,Math.min(1,width/device.offsetWidth,height/device.offsetHeight)));
 }
}
async function init(){
 [products,reviews,homeProducts,reviewSets.home]=await Promise.all([fetch('data.json').then(r=>{if(!r.ok)throw new Error('Products unavailable');return r.json();}).then(d=>d.products),fetch(storeViewer?'pragma-reviews.json':'reviews.json').then(r=>{if(!r.ok)throw new Error('Reviews unavailable');return r.json();}),fetch('home-data.json').then(r=>{if(!r.ok)throw new Error('Home products unavailable');return r.json();}).then(d=>d.products),fetch(storeViewer?'pragma-reviews.json':'home-reviews.json').then(r=>{if(!r.ok)throw new Error('Home reviews unavailable');return r.json();})]);
 const selectedStore=STORE_PROFILES[new URLSearchParams(location.search).get('store')];
 if(storeViewer&&selectedStore){
  viewer.setAttribute('data-store-products','');
  const asset=path=>new URL(path,new URL('../',location.href)).href;
  reviews=selectedStore.products.slice(0,8).map(p=>({id:p.id,model:p.name,title:p.name,price:p.price,caption:p.name,author:selectedStore.name,avatar:asset(selectedStore.logo),poster:asset(p.image),productImage:asset(p.image),delivery:p.delivery,mediaType:'photo'}));
  reviewSets.home=reviews;
 }
 reviewSets.serp=reviews;
 products.forEach((p,i)=>p.initialIndex=i);
 renderProducts();renderShelf();renderViewer();smoothCorners(strip);smoothCorners(viewer);
 serp.insertAdjacentHTML('beforeend',renderAppTabbar(undefined,{current:null}));
 $('#home-header').innerHTML=renderHomeHeader();home.insertAdjacentHTML('beforeend',renderHomeStickyNav());
 home.querySelector('.home-status').insertAdjacentHTML('beforeend','<div class="home-status-day"><img class="status-time" src="assets/figma/home/sticky-9.svg" width="138" height="54" alt=""><img class="market-logo" src="assets/figma/home/sticky-0.svg" width="85.7338" height="14.5547" alt=""><img class="status-levels" src="assets/figma/home/sticky-6.svg" width="143" height="54" alt=""></div>');$('#home-banner-slot').innerHTML=renderHomeBanners();renderHomeProducts(homeProducts);
 bindHomeBanners($('#home-banner-slot'));
 bindShelfDrag($('.home-banner-track'),homeScroller,{snap:true,keyboard:false});
 $('#home-shelf-slot').outerHTML=$('#shelf').outerHTML.replaceAll('id="shelf','id="home-shelf');
 homeStrip=$('#home-shelf-strip');renderShelf(homeStrip,reviewSets.home);
 $('#home-shelf').setAttribute('aria-label','Осенние новинки — видеообзоры');$('#home-shelf h2').textContent='Осенние новинки';
 home.insertAdjacentHTML('beforeend',renderAppTabbar('assets/figma/home/tabbar',{bank:true,marketStyle:true}));
 for(const [shelf,scroll] of [[$('#shelf'),scroller],[$('#home-shelf'),homeScroller]]){bindShelf(shelf);bindShelfDrag(shelf.querySelector('.shelf-strip'),scroll);}
 smoothCorners(home);
 for(const form of [$('#home-search'),$('#home-sticky-search')]){
  const query=form.querySelector('input');
  query.addEventListener('input',()=>{for(const field of home.querySelectorAll('input[type=search]'))if(field!==query)field.value=query.value;});
  form.addEventListener('submit',event=>{event.preventDefault();input.value=query.value.trim()||DEFAULT_QUERY;query.blur();navigateScreen('serp');applyQuery();scroller.scrollTop=0;scrollTabbar.reset(true);syncSearch();});
 }
 setupMobilePreview();fitPrototype();setupPrototypeAnnotations();addEventListener('resize',()=>{fitPrototype();syncSearch();syncHomeChrome();},{passive:true});
 previewPlayback=createPreviewPlayback({root:scroller,cards:[...strip.querySelectorAll('.review-preview')],reviews,canPlay:()=>activeScreenName==='serp'&&ready&&!switchingPreviews&&viewerMotion.destination===0&&viewer.hidden&&!document.hidden});
 homePreviewPlayback=createPreviewPlayback({root:homeScroller,cards:[...homeStrip.querySelectorAll('.review-preview')],reviews:reviewSets.home,canPlay:()=>activeScreenName==='home'&&ready&&!switchingPreviews&&viewerMotion.destination===0&&viewer.hidden&&!document.hidden});
 homeScroller.addEventListener('scroll',syncHomeChrome,{passive:true});
 motionPreference.addEventListener('change',syncHomeChrome);
 const animationSwitch=$('#background-animation');
 const annotation=bindAnnotationSwitch(animationSwitch,async enabled=>{
  switchingPreviews=ready;
  await Promise.all([previewPlayback.setEnabled(enabled),homePreviewPlayback.setEnabled(enabled)]);
  phone.dataset.previewVariant=enabled?'animated':'static';
 },{defaultChecked:true});
 animationSwitch.addEventListener('annotationsettled',()=>{switchingPreviews=false;syncPreviews();});
 await annotation.ready;
 await document.fonts.load('italic 400 11px "YS Text"');
 await document.fonts.load('740 20px "YS Compressed Var"');
 await Promise.all(['400','500','700'].map(weight=>document.fonts.load(`${weight} 13px "YS Text"`)));
 scroller.scrollTop=$('#shelf').offsetTop-INITIAL_SHELF_Y;syncSearch();
 scrollTabbar=bindScrollTabbar({scroller,bar:serp.querySelector('.app-tabbar'),initialVisible:false,onVisibilityChange:syncSearch});
 homeScrollTabbar=bindScrollTabbar({scroller:homeScroller,bar:home.querySelector('.app-tabbar'),initialVisible:true,alwaysVisible:true});
 navigateScreen(screenFromSearch(location.search),{historyMode:'none'});
 let scrollTimer;feed.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{if(viewer.hidden||viewer.inert)return;const slides=[...feed.querySelectorAll('.review-slide')];const closest=slides.reduce((a,b)=>Math.abs(b.offsetTop-feed.scrollTop)<Math.abs(a.offsetTop-feed.scrollTop)?b:a);const next=Number(closest.dataset.reviewSlide);if(next!==active)selectReview(next,false);},70);},{passive:true});
 const direct=new URLSearchParams(location.search).get('review');if(direct!==null){openReview(direct,null);viewerMotion.to(1,{instant:true});}
 ready=await revealPrototype({fonts:['400 13px "YS Text"','500 13px "YS Text"','700 13px "YS Text"'],imageUrls:document.documentElement.classList.contains('phone-preview')?[]:['../shared/lavka/assets/device/iphone-16-black-3x.png']});
 if(storeViewer){viewer.setAttribute('aria-label',selectedStore?'Обзоры '+selectedStore.name:'Видеообзоры Pragma');$('#close-review').setAttribute('aria-label','Назад в магазин');parent.postMessage({type:'store-reviews-ready',products:reviews},location.origin);}
 if(ready&&!viewer.hidden)syncVideos();
 if(ready)syncPreviews();
}
init().catch(error=>{window.prototypeBoot.fail();console.error('Prototype initialization failed',error);});

// Host integration for the unchanged viewer, enabled only for the Pragma collection.
if(storeViewer)addEventListener('message',event=>{
 if(event.origin!==location.origin||event.source!==parent)return;
 const data=event.data;
 if(data?.type==='store-reviews-hypothesis'){void setReviewHypothesis(data.enabled).then(()=>parent.postMessage({type:'store-reviews-hypothesis-ready',enabled:reviewHypothesis,requestId:data.requestId},location.origin)).catch(()=>parent.postMessage({type:'store-reviews-hypothesis-error',requestId:data.requestId},location.origin));}
 if(data?.type==='store-reviews-open'&&ready){if(reviewHypothesis&&reviewCollection==='general')changeReviewCollection('store');hostActive=true;if(viewerMotion.destination===0){openReview(active,null);viewerMotion.to(1,{instant:true});}syncVideos();}
 if(data?.type==='store-reviews-pause'){handoff?.reset();hostActive=false;syncVideos(false);}
 if(data?.type==='store-reviews-state'){
  cart.clear();
  for(const [id,count] of Object.entries(data.cart||{}))cart.set('review-'+id,count);
  favorites.clear();for(const id of data.favorites||[])favorites.add('review-'+id);
  for(const b of feed.querySelectorAll('[data-add]'))updateCartBadge(b,cart.get(b.dataset.add)||0);
  for(const b of feed.querySelectorAll('[data-favorite]'))b.setAttribute('aria-pressed',favorites.has(b.dataset.favorite));
 }
});
if(storeViewer)document.addEventListener('click',event=>{
 if(reviewCollection==='general')return;
 const add=event.target.closest('[data-add]'),fav=event.target.closest('[data-favorite]');
 if(add)parent.postMessage({type:'store-reviews-cart',id:add.dataset.add.replace(/^review-/,''),quantity:cart.get(add.dataset.add)||0},location.origin);
 if(fav)parent.postMessage({type:'store-reviews-favorite',id:fav.dataset.favorite.replace(/^review-/,''),selected:favorites.has(fav.dataset.favorite)},location.origin);
});
