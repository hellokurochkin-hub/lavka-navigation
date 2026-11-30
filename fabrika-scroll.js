import {isPromotedShopVisit,shopHeaderActions} from './shop-flow.js?v=20261126-2';
// Store-specific scroll behavior. The bottom navigation remains visible.
// Catalog switches when the 60px dark toolbar has scrolled away. Never pin an
// interpolated gray toolbar at the current scroll offset.
export const navigationProgress=(top,previous=0)=>Math.max(0,top)>(previous?48:60)?1:0;
export function nextHeaderMode(previous,{top,view,searching=false,filtersVisible=false,adModal=false,navbarExit=false}){
  if(searching)return 'full';
  if(adModal)return navigationProgress(top,previous!=='full')?'compact':'full';
  if(['catalog','favorites'].includes(view)||(navbarExit&&view==='cart'))return navigationProgress(top,previous!=='full')?'compact':'full';
  if(view!=='listing')return 'full';
  const compact=top>(previous==='full'?132:116);
  return compact?(filtersVisible?'reverse':'compact'):'full';
}
export function nextFilterScroll(state,top){
  top=Math.max(0,top);
  const delta=top-state.top,direction=Math.sign(delta);
  const travel=direction===state.direction?state.travel+Math.abs(delta):Math.abs(delta);
  return {top,direction:direction||state.direction,travel:delta?travel:state.travel,visible:top<=48?true:travel>=6?direction<0:state.visible};
}
export function bindFabrikaScroll({root,scroller,getView}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let headerMode='full';
  let filters={top:0,direction:0,travel:0,visible:true};
  function update(){
    const top=Math.min(Math.max(0,scroller.scrollTop),Math.max(0,scroller.scrollHeight-scroller.clientHeight));
    filters=nextFilterScroll(filters,top);
    const phone=root.closest('#phone'),navbarExit=phone?.dataset.navbarExit==='true';
    const adModal=root.dataset.adModal==='true';
    headerMode=nextHeaderMode(headerMode,{top,view:getView(),searching:root.dataset.searching==='true',filtersVisible:filters.visible,adModal,navbarExit});
    const compact=headerMode!=='full',reverse=headerMode==='reverse';
    const dark=!adModal&&(['catalog','favorites'].includes(getView())||(navbarExit&&getView()==='cart')) && root.dataset.searching!=='true';
    root.style.setProperty('--fb-nav-bg',dark?'#191817':'#fff');
    root.style.setProperty('--fb-search-bg',dark?'#343332':'#f0eeeb');
    root.style.setProperty('--fb-nav-fg',dark?'#f8f7f5':'#191817');
    root.style.setProperty('--fb-nav-muted',dark?'#91908f':'#8c8a87');
    root.style.setProperty('--fb-nav-invert',dark?'1':'0');
    root.classList.toggle('fb-dark',dark&&!compact);
    const promotionLanding=isPromotedShopVisit(history.state,root.dataset.store)&&history.state?.promotionDepth===1&&getView()==='listing';
    const policy=shopHeaderActions(dark,{listing:getView()==='listing',promotionLanding,navbarExit,glass:phone?.dataset.glassTabbar==='true',bottomClose:phone?.dataset.bottomClose==='true',adModal,searching:root.dataset.searching==='true'});
    for(const button of root.querySelectorAll('[data-fb-back]'))button.hidden=!policy.back;
    root.dataset.headerBack=String(policy.back);
    const searchIcon=root.querySelector('.fb-search>img'),searchSrc=adModal?'assets/kirill/f0fcd.svg':'assets/secondary-toolbar/search.svg';
    if(searchIcon&&searchIcon.getAttribute('src')!==searchSrc)searchIcon.setAttribute('src',searchSrc);
    root.dataset.shopRootHeader=String(dark);
    const searching=root.dataset.searching==='true',plainListing=!adModal&&getView()==='listing';
    const setIcon=(icon,src,size)=>{if(icon&&icon.getAttribute('src')!==src){icon.setAttribute('src',src);icon.width=size;icon.height=size;}};
    for(const [selector,name] of [['.fb-toolbar>[data-fb-back] img','back'],['.fb-toolbar .fb-share-icon','share']]){
      const icon=root.querySelector(selector),src=searching?`assets/flow-2026-10-23/${name==='back'?'065cb':'74cd5'}.svg`:`assets/${plainListing?'listing-2026-11-24':'secondary-toolbar'}/${name}.svg`;
      setIcon(icon,src,20);
    }
    setIcon(root.querySelector('.fb-floating-nav>.fb-compact-search img'),plainListing?'assets/listing-2026-11-24/search.svg':'assets/kirill/f0fcd.svg',16);
    setIcon(root.querySelector('.fb-floating-nav>[data-fb-back] img'),plainListing?'assets/listing-2026-11-24/floating-back.svg':'assets/flow-2026-10-23/065cb.svg',20);
    for(const icon of root.querySelectorAll('.fb-floating-nav .fb-share-icon'))setIcon(icon,plainListing?'assets/listing-2026-11-24/share.svg':'assets/kirill/74cd5.svg',20);
    setIcon(root.querySelector('.fb-search-clear img'),searching?'assets/search-2026-11-25/suggest-cross.svg':'assets/filter-sheet-2026-11-20/search-clear.svg',20);
    for(const button of root.querySelectorAll('[data-fb-header-action]')) {
      button.dataset.fbHeaderAction=policy.action;
      button.setAttribute('aria-label',policy.action==='dismiss-search'?'Закрыть поиск':policy.action==='close'?(adModal?'Закрыть рекламу':history.state?.promotionSource?'В предыдущий магазин':'В ленту Маркета'):'Поделиться');
    }
    root.classList.toggle('fb-scrolled',(['catalog','favorites'].includes(getView())||(navbarExit&&getView()==='cart'))&&compact);
    root.dataset.header=headerMode;
    const toolbar=root.querySelector('.fb-toolbar'),floating=root.querySelector('.fb-floating-nav');
    if(toolbar){toolbar.inert=compact&&!reverse;toolbar.setAttribute('aria-hidden',String(toolbar.inert));}
    if(floating){floating.inert=!compact||reverse;floating.setAttribute('aria-hidden',String(floating.inert));}
    const sticky=root.querySelector('.fb-reverse-filters');if(sticky)sticky.inert=!reverse;
    root.dataset.filtersRevealed=String(getView()==='listing'&&filters.visible);
  }
  function reset(){headerMode='full';filters={top:Math.max(0,scroller.scrollTop),direction:0,travel:0,visible:scroller.scrollTop<=48};update({immediate:true});}
  scroller.addEventListener('scroll',()=>update(),{passive:true});
  const phone=root.closest('#phone');
  if(phone)new MutationObserver(update).observe(phone,{attributes:true,attributeFilter:['data-glass-tabbar','data-bottom-close','data-navbar-exit']});
  reduced.addEventListener('change',()=>update({immediate:true}));
  reset();
  return {update,reset};
}
