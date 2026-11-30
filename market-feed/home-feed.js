import {renderGridAppK} from '../shared/market-snippets/grid-app-k.js?v=20261130-2';
import {HOME_ROWS,HOME_COLUMNS,HOME_ROWS_BEFORE_SHELF} from './model.js';
import {MARKET_PROMOTIONS} from './promotion.js';
const asset=(name,width,height=width)=>`<img src="assets/figma/home/${name}" width="${width}" height="${height}" alt="">`;

export function renderHomeHeader(){
 return `<header class="home-hero" data-node-id="8002:20576">
  <div class="home-address" data-node-id="8002:20595"><button type="button">Дом: Сколковская улица, 5Б ${asset('address-chevron.svg',12)}</button><button type="button" class="home-points" aria-label="550 баллов Плюса"><b>550</b>${asset('address-de07e.png',26)}</button></div>
  <nav class="home-shortcuts" aria-label="Сервисы Маркета" data-node-id="8002:20766">${[['31fc4','Пэй'],['91b1a','Ultima'],['19c31','Лавка'],['c338a','Еда'],['55277','Обзоры']].map(([id,label])=>`<button type="button">${asset('quick-'+id+'.svg',32)}<span>${label}</span></button>`).join('')}</nav>
  ${renderHomeSearch()}
  <div class="home-promo" data-node-id="8002:20580"><div class="home-promo-copy"><h2>ВМЕСТЕ<br>ВЫГОДНЕЕ</h2><p>Успейте купить ${asset('head-1c670.svg',12,13)}</p></div><div class="home-promo-products">${[['1e64f','120'],['c5937','600'],['decd6','220']].map(([id,price])=>`<div><span>${asset('head-'+id+'.png',64)}</span><b>${price} ₽</b></div>`).join('')}</div></div>
  <div class="home-promo-pagination">${asset('head-bee74.svg',12,5)}</div>
 </header>`;
}
export function renderHomeBanners(){
 return `<section class="home-banners" aria-label="Реклама" aria-roledescription="карусель"><div class="home-banner-track" data-native-scroll data-scroll-axis="x" tabindex="0" aria-label="Рекламные баннеры">${MARKET_PROMOTIONS.map((promo,i)=>`<div class="home-banner" role="group" aria-roledescription="слайд" aria-label="${i+1} из ${MARKET_PROMOTIONS.length}" style="aspect-ratio:${promo.aspectRatio}"><img class="home-banner-art" src="${promo.image}" alt="${promo.title}" draggable="false"><span class="home-ad-label">РЕКЛАМА${asset('banner-963fe.svg',8)}</span></div>`).join('')}</div><div class="home-banner-dots" aria-label="Выбор рекламного баннера">${MARKET_PROMOTIONS.map((_,i)=>`<button type="button" data-banner-index="${i}" aria-label="Баннер ${i+1} из ${MARKET_PROMOTIONS.length}" aria-current="${i===0?'true':'false'}"><span></span></button>`).join('')}</div></section>`;
}
export function bindHomeBanners(root){
 const track=root.querySelector('.home-banner-track'),slides=[...track.children],dots=[...root.querySelectorAll('[data-banner-index]')];
 const select=index=>track.scrollTo({left:slides[index].offsetLeft-slides[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 const sync=()=>{let active=0,distance=Infinity;slides.forEach((slide,i)=>{const delta=Math.abs(slide.offsetLeft-slides[0].offsetLeft-track.scrollLeft);if(delta<distance){active=i;distance=delta;}});dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));};
 track.addEventListener('scroll',sync,{passive:true});
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>select(i)));
 track.addEventListener('keydown',event=>{if(event.key!=='ArrowRight'&&event.key!=='ArrowLeft')return;event.preventDefault();const active=dots.findIndex(dot=>dot.getAttribute('aria-current')==='true');select(Math.max(0,Math.min(slides.length-1,active+(event.key==='ArrowRight'?1:-1))));});
 sync();
}
export function renderHomeProducts(products){
 if(products.length!==HOME_ROWS*HOME_COLUMNS||new Set(products.map(p=>p.id)).size!==products.length)throw new Error('Home feed requires 40 unique products');
 const split=HOME_ROWS_BEFORE_SHELF*HOME_COLUMNS;
 const render=(p,i)=>renderGridAppK(p,i,{variant:'grid_feed'});
 document.querySelector('#home-before-shelf').innerHTML=products.slice(0,split).map(render).join('');
 document.querySelector('#home-after-shelf').innerHTML=products.slice(split).map((p,i)=>render(p,i+split)).join('');
}

export function renderHomeSearch({sticky=false}={}){
 const prefix=sticky?'home-sticky':'home';
 const graphic=(name,normal,width=20,height=width)=>sticky?`<span class="home-search-icon">${asset(name,width,height)}</span>`:asset(normal,20);
 return `<form id="${prefix}-search" class="home-search${sticky?' home-search-sticky':''}" role="search" data-node-id="${sticky?'8070:12608':'8002:20593'}"><button type="button" class="home-search-circle" aria-label="Каталог">${graphic('sticky-2.svg','head-94d3f.svg',18)}</button><label class="home-search-field">${graphic('sticky-4.svg','head-604bc.svg',18.9998)}<input id="${prefix}-query" type="search" aria-label="${sticky?'Поиск товаров в закреплённой панели':'Поиск товаров на главной'}" placeholder="Найти товары" autocomplete="off"><button type="button" aria-label="Поиск по фото">${graphic('sticky-1.svg','head-e7d3f.svg',20,19)}</button></label><button type="button" class="home-search-circle" aria-label="Алиса">${graphic('sticky-3.svg','head-5942d.svg',19.9999,19.627)}</button></form>`;
}
export function renderHomeStickyNav(){
 return `<div id="home-sticky-nav" class="home-sticky-nav" data-node-id="8070:12606" inert aria-hidden="true">${renderHomeSearch({sticky:true})}</div>`;
}
