import {createPhonePageScroll} from './phone-page-scroll.js';
import {enterPage,runNavigationMotion,cancelNavigationMotion} from './navigation-motion.js?v=20261130-3';
import {createShopCartPreview} from './shop-cart-preview.js';
import {createShopSuggest} from './shop-suggest.js?v=20261126-2';
import {smoothRectPath} from './smooth-logo-path.js?v=20261117-7';
import {createShopFilterSheet} from './shop-filter-sheet.js';
import {emptyShopFilters,applyShopFilters,hasShopFilters} from './shop-filter-model.js';
import {shopAds,promotedProducts} from './shop-ads.js';
import {isShopTabAvailable,isShopCollectionTab} from './prototype-features.js';
import {shopLogo} from './shop-logo.js?v=20261117-7';
import {STORE_PROFILES} from './store-profiles.js?v=20261118-1';
import {cartView} from './cart-view.js?v=20261126-5';
import {createDeliveryMeter} from './delivery-meter.js?v=20261126-5';
import {createCart,money} from './model.js?v=30';
import {createProductSheet} from './product-sheet.js?v=20261123-1';
import {syncSnippetFavorite} from './shared/market-snippets/snippet-favorite.js';
import {renderFavoriteMeta} from './shared/market-snippets/favorite-meta.js';
import {patchMarkup} from './dom-patch.js';
import {setupPrototypeKeyboard} from './prototype-keyboard.js';
import {createStoreReviews} from './store-reviews.js?v=20261126-10';
import {shopCloseAction,shopNavbarBackAction,isPromotedShopVisit,searchSuggestions,createShopTabState,shopSearchPage,shopSearchTab,shopRouteHash,parseShopRoute,shopSearchPlaceholder,searchScopeProducts,searchShopProducts} from './shop-flow.js?v=20261126-2';
import {shareShop} from './shop-share.js';
import {bindFabrikaScroll} from './fabrika-scroll.js?v=20261126-2';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=(file,size=20)=>`<img src="assets/fabrika/${file}" width="${size}" height="${size}" alt="">`;
const icon=(file,size=16)=>`<img src="assets/navigation/home-${file}" width="${size}" height="${size}" alt="">`;
const filters=()=>`<div class="fb-filters" data-native-scroll data-scroll-axis="x"><button type="button" data-fb-sort aria-pressed="false" aria-label="Сортировка"><img class="fb-listing-filter-icon" src="assets/listing-2026-11-24/sort.svg" width="16" height="16" alt=""><span class="sort-icon">${icon('555d0.svg',12)}${icon('86bdb.svg',12)}</span><img class="fb-ad-filter-icon" src="assets/ad-toolbar-2026-11-20/sort.svg" width="16" height="16" alt=""></button><button type="button" data-fb-filter aria-pressed="false" aria-label="Фильтры">${icon('20933.svg')}<img class="fb-listing-filter-icon" src="assets/listing-2026-11-24/filter.svg" width="16" height="16" alt=""><img class="fb-ad-filter-icon" src="assets/ad-toolbar-2026-11-20/filter.svg" width="16" height="16" alt=""></button><button type="button" data-fb-sort>Подешевле</button><button type="button" data-fb-filter>Категория</button><button type="button" data-fb-filter>Цена</button><button type="button" disabled class="fb-filter-placeholder">Text</button></div>`;
const amount=value=>new Intl.NumberFormat('ru-RU').format(value).replace(/\s/g,'\u2006');
export function createFabrika({exit,navigate,getPage,openPromotion,returnFromPromotion,profile=STORE_PROFILES.fabrika}){
 const {id:storeId,name:storeName,products,details}=profile;
 const visibleStats=(profile.stats||[]).map(([value,label],index)=>({value,label,index})).filter(({value,label})=>parseFloat(value.replace(',','.'))>0&&!(profile.deliveryTrustTime&&label==='на Маркете'));
 const shop=compact=>`<section class="fb-shop ${compact?'fb-shop-compact':''} ${visibleStats.length?'':'fb-shop-no-stats'}"><div class="fb-shop-slot" data-node-id="2399:17093"><div class="fb-shop-identity">${profile.deliveryMeter&&!compact?`<span class="fb-lavka-home-logo" style="clip-path:path('${smoothRectPath(48,48,10,.6)}')" data-node-id="2509:86909"><img src="assets/lavka-header-2026-11-26/logo.png" width="48" height="48" alt="" style="clip-path:path('${smoothRectPath(48,48,8,.6)}')"></span>`:shopLogo(profile.logo,48,8,'',1,0,'inside',true)}<div class="fb-shop-body"><h1>${esc(storeName)}</h1><p>${esc(profile.subtitle)}</p></div></div><div class="fb-shop-actions"><button type="button" class="fb-follow" style="--cta-clip:path('${smoothRectPath(95,24,8)}')" data-fb-follow aria-pressed="false"><span>Подписаться</span>${profile.deliveryMeter&&!compact?'<i class="fb-lavka-heart-slot" aria-hidden="true"><img src="assets/lavka-header-2026-11-26/follow-heart.svg" alt=""></i>':'<img src="assets/shop-header-2026-11-17/follow-heart.svg" width="12" height="12" alt="">'}</button><button type="button" class="fb-shop-share" style="--cta-clip:path('${smoothRectPath(24,24,8)}')" data-fb-share aria-label="Поделиться магазином"><img src="assets/shop-header-2026-11-17/share.svg" width="12" height="12" alt=""></button></div></div>${!compact&&visibleStats.length?`<div class="fb-stats" aria-label="Информация о магазине">${(profile.deliveryTrustTime||profile.deliveryTime)?`<span class="fb-delivery-trust"><b>${esc(profile.deliveryTrustTime||profile.deliveryTime)}</b><small>доставка</small></span>`:""}${visibleStats.map(({value,label,index})=>`<span data-stat-index="${index}"><b>${index===0&&value!=='—'?(profile.deliveryMeter?'<i class="fb-lavka-star-slot" aria-hidden="true"><img src="assets/lavka-header-2026-11-26/star.svg" alt=""></i>':image('ca28f.svg',12)):''}${esc(value)}</b><small>${esc(label)}</small></span>`).join('')}</div>`:''}</section>`;
 setupPrototypeKeyboard();
 const phone=document.querySelector('#phone'),root=document.createElement('section'),modal=document.createElement('div');
 root.id=storeId+'-app';root.className='fabrika-app';root.dataset.store=storeId;root.dataset.lavka=String(!!profile.deliveryMeter);root.hidden=true;root.setAttribute('aria-label',storeName);modal.id=storeId+'-modal-root';modal.className='fabrika-modal-root';modal.hidden=true;phone.append(root,modal);
 const reviewProducts=new Map(),productById=id=>products.find(p=>p.id===id)||reviewProducts.get(id);
 const $=s=>root.querySelector(s),cart=createCart(productById),favorites=new Set([...products.slice(0,4).map(p=>p.id),...(profile.favorites||[])]),cardCache=new Map();if(!profile.deliveryMeter)cart.setDeliveryMode(0);
 let bannersInitialized=false,bannersPending=false;
 let searchTab='catalog';
 const activeTab=()=>shopSearchTab(view,searchTab);
 const scrollKey=()=>view+':'+activeTab()+':'+query;
 let cartMeter=null,cartMeterRoot=null,suspendedScroll=0;
 const ads=shopAds(storeId),adNodes=new Map();
 function adCard(ad){if(!adNodes.has(ad.id)){const node=document.createElement('div');node.className='fb-ad-slot';const button=document.createElement('button');button.type='button';button.className='fb-ad';button.dataset.fbAd=ad.id;button.setAttribute('aria-label',ad.label);button.textContent='реклама';node.append(button);adNodes.set(ad.id,node);}return adNodes.get(ad.id);}
 let enabled=false,initialized=false,newNavigation=true,view='catalog',query='',sorted=false,market=false,legacyHash=location.hash,legacyState=history.state,fabrikaHash='#'+storeId+'/catalog',fabrikaState=null;
 const trail=[],scrolls=new Map(),tabState=createShopTabState();
 root.innerHTML=`<div class="fb-chrome" aria-hidden="true"></div><div class="fb-status" aria-hidden="true"><img src="assets/figma/catalog-imgTime.svg" width="138" height="54" alt=""><span class="dynamic-island"></span><img src="assets/figma/catalog-imgLevels.svg" width="143" height="54" alt=""></div><header class="fb-header"><div class="fb-toolbar"><button type="button" class="fb-toolbar-button" data-fb-back aria-label="Выйти на главную Маркета"><img src="assets/secondary-toolbar/back.svg" width="20" height="20" alt=""><img class="fb-navbar-source-icon fb-navbar-back-icon" src="assets/navbar-exit-2026-11-26/back.svg" width="24" height="24" alt=""></button><form class="fb-search" role="search"><img src="assets/secondary-toolbar/search.svg" width="16" height="16" alt=""><input type="search" aria-label="Поиск в ${esc(storeName)}" placeholder="Найти в магазине" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="search" enterkeyhint="search"><button class="fb-search-clear" type="button" data-fb-clear aria-label="Очистить поиск" hidden><img src="assets/filter-sheet-2026-11-20/search-clear.svg" width="20" height="20" alt=""></button></form><button type="button" class="fb-toolbar-button" data-fb-header-action="close" aria-label="В ленту Маркета"><img class="fb-share-cross" src="assets/close-exit/cross.svg" width="20" height="20" alt=""><img class="fb-share-icon" src="assets/secondary-toolbar/share.svg" width="20" height="20" alt=""><img class="fb-navbar-source-icon fb-navbar-share-icon" src="assets/navbar-exit-2026-11-26/share-button.svg" width="40" height="40" alt=""></button></div><h2 class="fb-view-title" hidden></h2><div class="fb-favorites-heading"><strong>Избранное в магазине</strong><span>${esc(storeName)}</span></div><div class="fb-floating-nav" aria-hidden="true" inert><button type="button" data-fb-back aria-label="Назад в магазин"><img src="assets/flow-2026-10-23/065cb.svg" width="20" height="20" alt=""></button><button type="button" class="fb-shop-pill" data-fb-home aria-label="В начало страницы">${shopLogo(profile.logo,20,10)}${esc(storeName)}</button><button type="button" class="fb-compact-search" data-fb-search-focus aria-label="Открыть поиск"><img src="assets/kirill/f0fcd.svg" width="16" height="16" alt=""><span>Найти в магазине</span></button><button type="button" class="fb-default-search" data-fb-header-action="share" aria-label="Поделиться"><img class="fb-share-icon" src="assets/kirill/74cd5.svg" width="20" height="20" alt=""><img class="fb-share-cross" src="assets/close-exit/cross.svg" width="20" height="20" alt=""></button><button type="button" class="fb-kirill-share" data-fb-header-action="share" aria-label="Поделиться"><img class="fb-share-icon" src="assets/kirill/74cd5.svg" width="20" height="20" alt=""><img class="fb-share-cross" src="assets/close-exit/cross.svg" width="20" height="20" alt=""></button></div><div class="fb-reverse-filters">${filters()}</div></header><section class="fb-suggest" aria-label="Подсказки поиска" hidden></section><div class="fb-scroll" data-native-scroll tabindex="-1"><div class="fb-section-surface"><div class="fb-section-content-head" hidden><h2></h2><span>${esc(storeName)}</span></div><div class="fb-discount-offers" hidden></div><div class="fb-listing-head" hidden>${shop(true)}</div><div class="fb-listing-filters" hidden>${filters()}</div><div class="fb-home"><div class="fb-home-cap"><div class="store-address fb-legacy-address" hidden><span>Новинский бульвар, 8</span><button type="button" data-fb-page="favorites" aria-label="Избранное магазина">${icon('78ad7.svg',24)}</button><button type="button" data-fb-share aria-label="Поделиться"><img src="assets/kirill/74cd5.svg" width="20" height="20" alt=""></button><button type="button" class="fb-legacy-exit" data-fb-exit aria-label="Выйти на главную Маркета"><img src="assets/navigation/close.svg" width="12" height="12" alt=""></button></div>${shop(false)}${profile.deliveryMeter?'<div class="fb-lavka-segments" role="group" aria-label="Формат Лавки" data-node-id="8150:8454"><span class="fb-lavka-segment is-selected" aria-current="true"><span class="fb-lavka-segment-title">Лавка у дома</span><span class="fb-lavka-segment-count">5 000 товаров</span></span><span class="fb-lavka-segment"><span class="fb-lavka-segment-title">Большая Лавка</span><span class="fb-lavka-segment-count">10 000 товаров</span></span></div>':''}<div class="fb-legacy-search" hidden></div><nav class="fb-store-tabs" aria-label="Разделы магазина">${['Главное','Новинки','Скидки','Уже покупали'].map((t,i)=>`<button type="button" data-fb-store-tab="${i}" ${i?'':'aria-current="page"'}>${t}</button>`).join('')}</nav></div><section class="fb-promos" data-native-scroll data-scroll-axis="x" aria-label="Предложения магазина" data-node-id="2315:99753">${(profile.promos||[]).map(([discount,title,subtitle])=>`<div class="fb-promo"><span class="fb-promo-value"><b>${discount}</b><small>%</small></span><span class="fb-promo-label"><strong>${title}</strong><small>${subtitle}</small></span><span class="fb-promo-arrow" aria-hidden="true"><img src="assets/flow-2026-10-27/promo-chevron.svg" width="16" height="16" alt=""></span></div>`).join('')}</section>${profile.serviceTiles?.length?`<section class="fb-service-tiles" aria-label="Сервисы Лавки" data-node-id="2364:90550">${profile.serviceTiles.map(t=>{const content=`<img src="${t.image}" alt="" width="115" height="115"><span>${esc(t.title)}</span>`;return t.query?`<button type="button" data-fb-collection="${esc(t.query)}">${content}</button>`:`<div>${content}</div>`}).join('')}</section>`:''}<div class="fb-banners" data-native-scroll data-scroll-axis="x" aria-label="Подборки магазина">${profile.banners.map(b=>b.aspectRatio?`<button type="button" class="fb-source-banner" data-fb-collection="${esc(b.query)}" style="aspect-ratio:${b.aspectRatio}"><img src="${b.image}" alt="${esc(b.title)}" loading="lazy"></button>`:`<img src="${b.image}" width="361" height="153" alt="${esc(b.title)}" loading="lazy">`).join('')}</div>${(profile.storefrontSections||[]).map(section=>`<section class="fb-source-section"><h2>${esc(section.title)}</h2><div class="fb-source-rail" data-native-scroll data-scroll-axis="x">${section.tiles.map(t=>`<button type="button" data-fb-collection="${esc(t.query)}" class="${section.tiles.length===1?'is-wide':''}" style="aspect-ratio:${t.aspectRatio}"><img src="${t.image}" alt="${esc(t.title)}" loading="lazy"></button>`).join('')}</div></section>`).join('')}${filters()}</div><div class="fb-favorite-filters" hidden><button type="button" disabled>В наличии</button><button type="button" disabled>${esc(profile.category)}</button></div><div class="fb-grid"></div><div class="fb-empty" hidden></div><div class="fb-cart" hidden></div></div></div><div class="fb-bottom">${profile.deliveryMeter?'<button type="button" class="fb-delivery delivery-progress" data-fb-delivery></button>':''}<nav aria-label="Разделы ${esc(storeName)}">${[['catalog','Магазин','29991.svg'],['reviews','Обзоры','2e795.svg'],['discounts','Скидки','../kirill/e514d.svg'],['favorites','Избранное','2b8ae.svg'],['cart','Корзина','7e494.svg']].filter(([tab])=>tab!=='discounts').map(([v,n,f])=>`<button type="button" class="${v==='discounts'?'fb-discounts-tab':''}" data-fb-page="${v}" aria-label="${n}" ${v==='catalog'?'':'disabled'}><span class="tab-icon"><span class="fb-tab-glyph" style="--tab-glyph:url('assets/${v==='catalog'?'flow-2026-10-27/tab-shop-active.svg':'fabrika/'+f}')">${v==='catalog'?'<img src="assets/flow-2026-10-27/tab-shop-active.svg" width="24" height="24" alt="">':image(f,24)}</span>${v==='catalog'?`${shopLogo(profile.logo,22,5,'kirill-store-icon',0.5,0,'outside')}`:''}${v==='cart'?'<span class="fb-cart-badge count-badge" hidden></span>':''}</span><small class="fb-tab-label">${n}</small></button>`).join('')}</nav><button type="button" class="fb-bottom-close" data-fb-bottom-close aria-label="В ленту Маркета"><img src="assets/close-exit/cross.svg" width="24" height="24" alt=""></button><div class="fb-home-indicator" aria-hidden="true"><span></span></div></div><div class="fb-filter-menu" hidden role="dialog" aria-label="Категории"><button type="button" data-fb-filter-close aria-label="Закрыть категории">Готово</button><h2>Категории</h2>${['Все товары','Чехлы','Tuvio','Commo'].map(t=>`<button type="button" data-fb-category="${t}">${t}</button>`).join('')}</div><div class="fb-toast" role="status" hidden></div>`;
 const scroll=$('.fb-scroll'),bar=$('.fb-bottom'),input=$('.fb-search input'),grid=$('.fb-grid');
 const pageScroll=createPhonePageScroll(root,scroll);
 const suggestContent=createShopSuggest({root,profile,getTab:activeTab,refresh:()=>renderSuggestions()});
 const cartPreview=createShopCartPreview({bar,scroller:pageScroll,cart,productById,getContext:()=>({key:scrollKey(),enabled:phone.dataset.glassTabbar==='true'&&root.dataset.adModal!=='true'&&['catalog','listing','favorites','discounts'].includes(view)}),onChange:sync,onBuy:()=>toast('Оформление заказа не входит в прототип')});
 new MutationObserver(()=>cartPreview.sync()).observe(phone,{attributes:true,attributeFilter:['data-glass-tabbar']});
 const reviews=createStoreReviews({phone,surface:root,profile,
  onClose:()=>back(),
  onProducts:items=>{for(const p of items)if(!products.some(x=>x.id===p.id))reviewProducts.set(p.id,{...p,name:p.title||p.model,brand:'Pragma',stock:99,image:new URL(p.productImage,new URL('market-feed/',location.href)).href});reviews.syncState({cart:Object.fromEntries(cart.snapshot().items.map(p=>[p.id,p.quantity])),favorites:[...favorites]});},
  onCart:(id,quantity)=>{if(productById(id)){cart.setQuantity(id,Math.min(99,quantity));sync();}},
  onFavorite:(id,selected)=>{selected?favorites.add(id):favorites.delete(id);if(view==='favorites')renderGrid();sync();}
 });
 const shopMeter=profile.deliveryMeter?createDeliveryMeter($('.fb-delivery'),{deliveryTime:profile.deliveryTime}):null;
 const sheet=createProductSheet({root:modal,surface:root,cart,getScale:()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--device-scale'))||1,onChange:sync,onNavigate:v=>show(v),catalog:{storeName,storeLogo:profile.logo,products,productById,favorites,details,routePrefix:storeId+'/product',deliveryTitle:profile.deliveryMeter?'Доставка Лавки':'Доставка Маркета',deliveryCTA:profile.deliveryTime?`Доставим за ${profile.deliveryTime}`:null,isActive:()=>enabled}});
 function toast(text){const t=$('.fb-toast');t.textContent=text;t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,2400);}
 function card(p,key){let c=cardCache.get(key);if(c)return c;const t=document.createElement('template');t.innerHTML=`<article class="fb-card" data-fb-product="${p.id}" tabindex="-1"><div class="fb-gallery"><div class="fb-photo"><img src="${p.image}" loading="lazy" decoding="async" width="174" height="232" alt="${esc(p.name)}"><button type="button" class="fb-heart" data-fb-like="${p.id}" aria-pressed="false" aria-label="В избранное: ${esc(p.name)}"><img src="shared/market-snippets/assets/heart-default.svg" width="24" height="24" alt=""></button><button type="button" class="fb-add add-button" data-fb-add="${p.id}" aria-label="Добавить: ${esc(p.name)}"><img src="shared/market-snippets/assets/9137c.svg" width="24" height="24" alt=""><span class="count-badge" hidden></span></button></div><div class="fb-dots" aria-hidden="true">${image('067fc.svg',5)}${image('df431.svg',3)}${image('fabad.svg',3)}${image('fabad.svg',3)}</div></div><div class="fb-card-copy"><div class="fb-price ${p.hasPay===false?'fb-price-regular':''}"><span class="fb-price-value"><b>${amount(p.price)}</b><strong>₽</strong></span><span class="fb-price-space" aria-hidden="true"> </span><span class="fb-pay">${image('692eb.svg',12)}<span class="fb-price-space" aria-hidden="true"> </span><small>Пэй</small></span></div><div class="fb-favorite-split"><b>4×${amount(p.price/4)} ₽</b> <span>в сплит</span></div><p><button type="button" class="fb-product-title" data-fb-open="${esc(p.id)}" aria-haspopup="dialog" aria-label="Открыть карточку: ${esc(p.name)}">${esc(p.name)}</button></p>${renderFavoriteMeta(p)}</div></article>`;c=t.content.firstElementChild;cardCache.set(key,c);return c;}
 function scopedProducts(){
  const all=[...new Map([...products,...reviewProducts.values()].map(p=>[p.id,p])).values()];
  return searchScopeProducts(activeTab(),all,{favorites,cartIDs:new Set(cart.snapshot().items.map(p=>p.id)),reviewIDs:new Set(reviewProducts.keys())});
 }
 function unfilteredProducts(){
  const campaign=view==='listing'&&activeTab()==='catalog'?promotedProducts(storeId,query,products):null;
  let scope=scopedProducts();
  if(view==='listing'&&activeTab()==='catalog'&&storeId==='fabrika'&&/чехл/.test(query.toLowerCase()))scope=scope.filter(p=>p.brand==='Commo'&&p.category==='cases');
  return campaign||searchShopProducts(query,scope);
 }
 const filterStates=new Map();
 const filterSheet=createShopFilterSheet({phone,surface:root,storeID:storeId,onApply:value=>{filterStates.set(scrollKey(),value);renderGrid();sync();}});
 function visibleProducts(){
  const list=applyShopFilters(unfilteredProducts(),filterStates.get(scrollKey()));
  return sorted?[...list].sort((a,b)=>a.price-b.price):list;
 }
 function submitSearch(value){suggestContent.record(value.trim());show(shopSearchPage(view),{q:value.trim(),tab:activeTab()});}

 function renderGrid(){const shown=visibleProducts();const nodes=shown.flatMap((p,i)=>[card(p,`${view}:${p.id}:${i}`),...shopAds(storeId,view).filter(ad=>ad.afterProducts===i+1).map(adCard)]);for(const n of [...grid.children])if(!nodes.includes(n))n.remove();nodes.forEach((n,i)=>{if(grid.children[i]!==n)grid.insertBefore(n,grid.children[i]||null);});grid.hidden=['cart','reviews'].includes(view);$('.fb-empty').hidden=view==='cart'||view!=='reviews'&&shown.length>0||view==='discounts'&&!query&&!!profile.promos?.length;$('.fb-empty').textContent=query?'Ничего не нашли. Попробуйте другое название':view==='reviews'?'Обзоры этого магазина появятся здесь':view==='favorites'?'Добавляйте товары в избранное':view==='discounts'?'Пока нет скидок':'Ничего не нашли. Попробуйте другое название';}
 function renderCart(){
  const markup=cartView(cart.snapshot(),{shopProductLinks:true,showUnavailable:false,storeName,storeLogo:profile.logo,lavka:!!profile.deliveryMeter,favorites,stepper:(p,count)=>`<div class="stepper"><button type="button" data-fb-minus="${p.id}" aria-label="Убрать одну: ${esc(p.name)}">${profile.deliveryMeter?'<img src="assets/lavka-cart-2026-11-26/minus.svg" width="16" height="16" alt="">':'−'}</button><span>${count}</span><button type="button" data-fb-add="${p.id}" aria-label="Добавить: ${esc(p.name)}" ${count>=p.stock?'disabled':''}>${profile.deliveryMeter?'<img src="assets/lavka-cart-2026-11-26/plus.svg" width="16" height="16" alt="">':'+'}</button></div>`})
   .replace(/(\s)id="([^"]*)"/g,(_,space,id)=>`${space}data-cart-action="${id}"`).replace(/data-page="catalog"/g,'data-fb-page="catalog"');
  patchMarkup($('.fb-cart'),markup);
  const visibleIDs=new Set(visibleProducts().map(p=>p.id));
  for(const row of root.querySelectorAll('[data-cart-product]'))row.hidden=!visibleIDs.has(row.dataset.cartProduct);
  let empty=$('.fb-cart-search-empty');
  if(!empty){empty=document.createElement('p');empty.className='fb-cart-search-empty fb-empty';empty.textContent='Ничего не нашли. Попробуйте другое название';$('.fb-cart .cart-scroll')?.prepend(empty);}
  empty.hidden=!query||visibleIDs.size>0;
  $('.fb-cart .cart-scroll').toggleAttribute('data-native-scroll',root.dataset.sectionHeader!=='true');
  for(const button of root.querySelectorAll('[data-cart-like]'))syncSnippetFavorite(button,favorites.has(button.dataset.cartLike));
  const meter=$('.cart-delivery');if(meter&&meter!==cartMeterRoot){cartMeterRoot=meter;cartMeter=createDeliveryMeter(meter,{surface:'cart'});}if(meter)cartMeter.update(cart.snapshot(),{immediate:!meter.dataset.ready});
 }
 function sync(){cartPreview.sync();root.querySelectorAll('[data-fb-filter]').forEach(button=>button.setAttribute('aria-pressed',String(hasShopFilters(filterStates.get(scrollKey())||emptyShopFilters()))));for(const b of root.querySelectorAll('[data-fb-like]')){syncSnippetFavorite(b,favorites.has(b.dataset.fbLike),{removable:view==='favorites'});b.setAttribute('aria-label',(view==='favorites'?'Убрать из избранного: ':'В избранное: ')+productById(b.dataset.fbLike).name);}for(const b of root.querySelectorAll('.fb-add')){const count=cart.quantity(b.dataset.fbAdd),s=b.querySelector('span');s.hidden=!count;s.textContent=count;}const badge=$('.fb-cart-badge'),count=cart.snapshot().count;badge.textContent=count;badge.hidden=!count;if(view==='cart')renderCart();if(shopMeter){shopMeter.update(cart.snapshot(),{immediate:!$('.fb-delivery').dataset.ready});const showMeter=view==='catalog'||view==='listing';$('.fb-delivery').hidden=!showMeter;bar.classList.toggle('has-delivery',showMeter);}reviews.syncState({cart:Object.fromEntries(cart.snapshot().items.map(p=>[p.id,p.quantity])),favorites:[...favorites]});}
 function renderSuggestions(){
  const adModal=root.dataset.adModal==='true';
  const campaign=adModal?promotedProducts(storeId,input.value,products):null;
  const items=campaign?searchSuggestions('',campaign):searchSuggestions(input.value,scopedProducts(),activeTab()!=='catalog'?[]:profile.categories);
   const chips=activeTab()!=='catalog'?[]:(profile.categories.length?profile.categories.slice(0,4).map(c=>c.query):[...new Set(products.map(p=>p.brand).filter(Boolean))].slice(0,4));
   $('.fb-suggest').innerHTML=suggestContent.markup({value:input.value,items,chips,adModal});
  $('[data-fb-clear]').hidden=!input.value;
 }

 function openSuggest(){
  if(root.dataset.searching==='true')return;
   input.value=query;
   suggestContent.open();root.dataset.suggestOrigin=view==='listing'||root.dataset.adModal==='true'?'listing':'home';
  root.dataset.searching='true';$('.fb-suggest').hidden=false;scroll.inert=true;bar.inert=true;
  renderSuggestions();syncBackLabel();syncScroll();void enterPage($('.fb-suggest'),{kind:'search'});
 }
 function closeSuggest(restore=true){
  if(root.dataset.searching!=='true')return;
  root.dataset.searching='false';$('.fb-suggest').hidden=true;scroll.inert=false;bar.inert=false;
  if(restore)input.value=query;
  input.blur();$('[data-fb-clear]').hidden=!input.value;syncBackLabel();syncScroll();
  cancelNavigationMotion($('.fb-suggest'));if(restore)void enterPage(scroll,{back:true});
 }
 input.addEventListener('focus',openSuggest);
 input.addEventListener('click',openSuggest);
 input.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeSuggest();}});
 root.addEventListener('click',event=>{if(event.target.closest('[data-fb-search-focus]')){openSuggest();input.focus({preventScroll:true});}});
 root.addEventListener('pointerdown',event=>{if(event.target.closest('.fb-suggest button,.fb-search-clear'))event.preventDefault();});
 const scrollMotion=bindFabrikaScroll({root,scroller:pageScroll,getView:()=>view});
 const syncScroll=()=>scrollMotion.update();
 function initializeBanners(){
  if(bannersInitialized||bannersPending||view!=='catalog'||root.hidden)return;
  const rail=$('.fb-banners');if(!rail.clientWidth)return;
  bannersPending=true;
  // Let WebKit establish the rail's initial snap position before centering it.
  // Otherwise the first layout can overwrite scrollLeft with the first banner.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   bannersPending=false;
   if(view!=='catalog'||root.hidden||!rail.clientWidth)return;
   const initial=rail.children[profile.initialBanner||0];
   if(initial)rail.scrollLeft=initial.offsetLeft-rail.offsetLeft-(rail.clientWidth-initial.offsetWidth)/2;
   bannersInitialized=true;
  }));
 }
 function revealTabbar(){bar.dataset.visible='true';bar.inert=false;bar.setAttribute('aria-hidden','false');}
 function render(){syncBranch();$('.fb-compact-search span').textContent=query||shopSearchPlaceholder(view);root.dataset.view=view;root.dataset.searchTab=activeTab();syncNavigation();$('.fb-home').hidden=view!=='catalog';$('.fb-listing-head').hidden=true;$('.fb-listing-filters').hidden=view!=='listing';$('.fb-cart').hidden=view!=='cart';$('.fb-view-title').hidden=view!=='reviews';$('.fb-favorite-filters').hidden=view!=='favorites';input.placeholder=shopSearchPlaceholder(view);input.setAttribute('aria-label',isShopCollectionTab(view)?shopSearchPlaceholder(view):'Поиск в '+storeName);$('.fb-view-title').textContent=view==='favorites'?'Избранное в магазине':'Обзоры';if(root.dataset.searching!=='true')input.value=query;syncBackLabel(); for(const b of bar.querySelectorAll('[data-fb-page]')){const active=b.dataset.fbPage===activeTab();b.toggleAttribute('data-active',active);b.setAttribute('aria-current',active?'page':'false');}renderGrid();sync();syncScroll();revealTabbar();requestAnimationFrame(initializeBanners);}
 function tabAvailable(tab){return isShopTabAvailable(tab,{storeID:storeId,arrowExit:phone.dataset.shopDesign==='kirill',closeExit:phone.dataset.closeExit==='true',darkSections:phone.dataset.darkSections==='true'});}
 function syncBranch(){
  for(const b of bar.querySelectorAll('[data-fb-page]'))b.disabled=!tabAvailable(b.dataset.fbPage);
 }
 function refreshBranch(){
  if(!enabled)return;
  if(root.dataset.sectionHeader==='true'&&phone.dataset.darkSections!=='true')closeSuggest();
  if(isShopCollectionTab(view)&&!tabAvailable(view)){
   show('catalog',{push:false});
   history.replaceState(history.state,'',routeHash());
  }else if(isShopCollectionTab(view)){
   render();
  }else {syncBranch();syncNavigation();syncBackLabel();syncScroll();}
 }
 new MutationObserver(refreshBranch).observe(phone,{attributes:true,attributeFilter:['data-close-exit','data-shop-design','data-dark-sections','data-navbar-exit']});
 function syncNavigation(){
  const legacyHome=!newNavigation&&view==='catalog';
  root.dataset.navigation=newNavigation?'new':'legacy';
  const sectionHeader=isShopCollectionTab(view);
  root.dataset.sectionHeader=String(sectionHeader);
  $('.fb-header').hidden=(sectionHeader&&view!=='favorites'&&!(view==='cart'&&phone.dataset.navbarExit==='true'))||legacyHome;
  const heading=$('.fb-section-content-head');
  heading.hidden=!sectionHeader||view==='cart';
  if(!heading.hidden)heading.querySelector('h2').textContent=view==='discounts'?'Скидки':'Избранное в магазине';
  const offers=$('.fb-discount-offers'),promos=$('.fb-promos');
  offers.hidden=view!=='discounts'||!!query||!profile.promos?.length;
  if(view==='discounts'){
   if(promos.parentNode!==offers)offers.append(promos);
  }else if(promos.parentNode===offers)$('.fb-home-cap').after(promos);
  $('.fb-legacy-address').hidden=!legacyHome;$('.fb-legacy-search').hidden=!legacyHome;
  const search=input.closest('form'),destination=legacyHome?$('.fb-legacy-search'):$('.fb-toolbar');
  if(search.parentElement!==destination){if(legacyHome)destination.append(search);else destination.insertBefore(search,destination.querySelector('[data-fb-header-action]'));}
 }
 function setNavigationMode(value){newNavigation=!!value;syncNavigation();scrollMotion.update({immediate:true});}
 function routeHash(){return shopRouteHash(storeId,view,query,activeTab());}
 function pushShopPage(hash){
  const state={...history.state,fabrika:true};
  if(state.promotionSource && Number.isInteger(state.promotionDepth))state.promotionDepth++;
  delete state.shopScrollTop;
  state.shopCanGoBack=true;
  history.pushState(state,'',hash);
  syncBackLabel();
 }
 function selectTab(tab){
  // The advertised shop owns its Home tab; it must leave the campaign listing.
  if(tab==='catalog'&&isPromotedShopVisit(history.state,storeId)&&view!=='catalog'){show('catalog');return;}
  if(tab===activeTab()){
   if(view==='catalog')pageScroll.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   return;
  }
  const saved=tabState.read(tab);
  show(saved.view,{q:saved.query,tab:saved.tab,sort:saved.sorted});
 }
 function show(next,{q='',tab='catalog',sort=sorted,push=true}={}){
  const previousView=view,previousQuery=query,previousTab=activeTab(),wasSearching=root.dataset.searching==='true';
  void filterSheet.close({immediate:true,focus:false});
  tabState.save({view,query,tab:activeTab(),sorted});
  if(['reviews','favorites','cart','discounts'].includes(next)&&!tabAvailable(next))next='catalog';
  closeSuggest(false);
  if(next==='reviews'){document.activeElement?.blur();if(push)pushShopPage('#'+storeId+'/reviews');fabrikaHash='#'+storeId+'/reviews';reviews.open(bar.querySelector('[data-fb-page=reviews]')).catch(error=>toast(error.message));return;}
  if(reviews.active)reviews.close({notify:false,instant:true});
  if(!['catalog','listing','favorites','cart','discounts'].includes(next))next='catalog';
  const nextQuery=next==='listing'?q:'';
  const nextTab=shopSearchTab(next,tab);
  scrolls.set(scrollKey(),pageScroll.scrollTop);
  if(push&&(next!==view||nextQuery!==query||nextTab!==activeTab()))trail.push({view,query,tab:activeTab()});
  view=next;query=nextQuery;searchTab=nextTab;sorted=sort;
  document.activeElement?.blur();$('.fb-filter-menu').hidden=true;render();
  pageScroll.scrollTop=scrolls.get(scrollKey())||0;scrollMotion.reset();revealTabbar();
  if(push)pushShopPage(routeHash());fabrikaHash=routeHash();syncScroll();
  if(initialized&&!root.hidden&&(view!==previousView||query!==previousQuery||wasSearching))void enterPage(scroll,{kind:activeTab()!==previousTab?'tab':'page',back:!push});
 }
 function resetNavigation(){
  void filterSheet.close({immediate:true,focus:false});filterStates.clear();
  void sheet.close({immediate:true,fromHistory:true});
  if(reviews.active)reviews.close({notify:false,instant:true});
  closeSuggest(false);trail.length=0;scrolls.clear();sorted=false;market=false;
  root.hidden=false;modal.hidden=false;root.inert=false;
  show('catalog',{push:false});trail.length=0;scrolls.clear();tabState.clear();
  root.querySelectorAll('[data-fb-store-tab]').forEach((button,index)=>{if(index===0)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
  pageScroll.scrollTop=0;suspendedScroll=0;scrollMotion.reset();
  fabrikaState={fabrika:true,standResetID:history.state?.standResetID};
  history.replaceState(fabrikaState,'',routeHash());
  syncBackLabel();
 }
 // Back consumes one entry. Close treats tab roots as the first shop level.
 function backDestination(){
  if(root.dataset.searching==='true')return 'search';
  if(history.state?.shopCanGoBack||history.state?.promotionDepth>0)return 'history';
  return view!=='catalog'||trail.length?'previous':'market';
 }
 function closeShop(){
  void filterSheet.close({immediate:true,focus:false});
  void sheet.close({immediate:true,fromHistory:true});
  closeSuggest(false);trail.length=0;
  if(returnFromPromotion?.())return;
  exit();
 }
 function share(){
  shareShop(profile,location.href).then(result=>{if(result==='copied')toast('Ссылка скопирована');}).catch(()=>toast('Не удалось поделиться ссылкой'));
 }
 function bottomCloseAction(){
  return shopCloseAction(view,{searching:root.dataset.searching==='true',layerOpen:sheet.isOpen||filterSheet.isOpen||reviews.active||!$('.fb-filter-menu').hidden,promoted:isPromotedShopVisit(history.state,storeId)});
 }
 function navbarBackAction(){
  const promoted=isPromotedShopVisit(history.state,storeId);
  return shopNavbarBackAction(view,{
   searching:root.dataset.searching==='true',
   layerOpen:sheet.isOpen||filterSheet.isOpen||reviews.active||!$('.fb-filter-menu').hidden,
   promoted,promotionLanding:promoted&&history.state?.promotionDepth===1&&view==='listing'
  });
 }
 function syncBackLabel(){
  const label={search:root.dataset.suggestOrigin==='listing'?'Назад к выдаче':'Назад в магазин',market:'В ленту Маркета',history:'Назад',previous:'Назад'}[backDestination()];
  const navbarLabel=phone.dataset.navbarExit==='true'?{'previous-shop':'В предыдущий магазин',market:'В ленту Маркета',back:label}[navbarBackAction()]:label;
  for(const button of root.querySelectorAll('[data-fb-back]'))button.setAttribute('aria-label',navbarLabel);
  $('[data-fb-bottom-close]').setAttribute('aria-label',{'previous-shop':'В предыдущий магазин',market:'В ленту Маркета',back:label}[bottomCloseAction()]);
 }
 function back(){
  if(sheet.isOpen){void sheet.close();return;}
  if(filterSheet.isOpen){filterSheet.dismiss();return;}
  if(reviews.active){reviews.close();return;}
  if(!$('.fb-filter-menu').hidden){$('.fb-filter-menu').hidden=true;return;}
  switch(backDestination()){
   case 'search':closeSuggest();return;
   case 'history':trail.pop();history.back();return;
   case 'market':trail.length=0;exit();return;
   default:{
    const prev=trail.pop();show(prev?.view||(view==='listing'?activeTab():'catalog'),{q:prev?.query||'',tab:prev?.tab||'catalog',push:false});
    history.replaceState({...history.state,fabrika:true},'',routeHash());
   }
  }
 }
 root.addEventListener('submit',e=>{if(e.target.matches('.promo-field')){e.preventDefault();e.stopPropagation();toast('Промокод не применяется в прототипе');return;}if(!e.target.matches('.fb-search'))return;e.preventDefault();submitSearch(input.value);});
 root.addEventListener('input',e=>{if(e.target===input&&root.dataset.searching==='true')renderSuggestions();});
 root.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b){if(b.dataset.fbAd){const ad=ads.find(ad=>ad.id===b.dataset.fbAd);if(ad)openPromotion?.(ad);}else if(b.dataset.select){cart.toggleSelected(b.dataset.select);sync();}else if(b.dataset.cartAction){const action=b.dataset.cartAction;if(action==='select-all')cart.selectAll(!cart.snapshot().items.every(p=>p.selected));else if(action==='clear-cart')cart.clear();else if(action==='checkout')toast('Оформление заказа не входит в прототип');else if(action==='share-cart')share();else if(action==='charity-promo')toast('Округление покупок');sync();}else if(b.hasAttribute('data-delivery')||b.hasAttribute('data-fb-delivery'))toast('Доставка Лавки: 299 → 199 → 99 → 0 ₽');else if(b.hasAttribute('data-fb-exit')){exit();}else if(b.hasAttribute('data-fb-bottom-close')){bottomCloseAction()==='back'?back():closeShop();}else if(b.hasAttribute('data-fb-back')){phone.dataset.navbarExit==='true'&&navbarBackAction()!=='back'?closeShop():back();}else if(b.hasAttribute('data-fb-home'))pageScroll.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});else if(b.hasAttribute('data-fb-clear')){input.value='';renderSuggestions();input.focus();}else if(b.dataset.fbCollection)show('listing',{q:b.dataset.fbCollection==='Продукты'?'':b.dataset.fbCollection});else if(b.dataset.fbSuggest)submitSearch(b.dataset.fbSuggest);else if(b.hasAttribute('data-fb-follow')){const selected=b.getAttribute('aria-pressed')!=='true';root.querySelectorAll('[data-fb-follow]').forEach(x=>{x.setAttribute('aria-pressed',String(selected));x.firstChild.textContent=selected?'Вы подписаны':'Подписаться';});}else if(b.dataset.fbPage){selectTab(b.dataset.fbPage);}else if(b.dataset.fbLike||b.dataset.cartLike){const id=b.dataset.fbLike||b.dataset.cartLike;favorites.has(id)?favorites.delete(id):favorites.add(id);if(view==='favorites')renderGrid();sync();sheet.sync();}else if(b.dataset.fbAdd||b.dataset.fbMinus){const id=b.dataset.fbAdd||b.dataset.fbMinus;cart.setQuantity(id,Math.max(0,Math.min(productById(id).stock,cart.quantity(id)+(b.dataset.fbAdd?1:-1))));sync();if(b.dataset.fbAdd){cartPreview.show(id,b);revealTabbar();}}else if(b.dataset.fbOpen)sheet.open(b.dataset.fbOpen,b);else if(b.dataset.fbBrand)show('listing',{q:b.dataset.fbBrand});else if(b.hasAttribute('data-fb-sort')){sorted=!sorted;root.querySelectorAll('[data-fb-sort]').forEach(n=>n.setAttribute('aria-pressed',String(sorted)));renderGrid();sync();}else if(b.hasAttribute('data-fb-filter'))filterSheet.open({items:unfilteredProducts(),value:filterStates.get(scrollKey()),trigger:b});else if(b.hasAttribute('data-fb-filter-close'))$('.fb-filter-menu').hidden=true;else if(b.dataset.fbCategory)submitSearch(b.dataset.fbCategory==='Все товары'?'':b.dataset.fbCategory);else if(b.hasAttribute('data-fb-header-action')){b.dataset.fbHeaderAction==='dismiss-search'?closeSuggest():b.dataset.fbHeaderAction==='close'?closeShop():share();}else if(b.hasAttribute('data-fb-share'))share();else if(b.hasAttribute('data-fb-store-tab')){root.querySelectorAll('[data-fb-store-tab]').forEach(n=>n.removeAttribute('aria-current'));b.setAttribute('aria-current','page');if(b.dataset.fbStoreTab==='2'){sorted=true;renderGrid();sync();}else if(b.dataset.fbStoreTab==='3'){show('cart');}else{sorted=false;renderGrid();sync();}}else if(b.classList.contains('fb-checkout'))toast('Оформление заказа не входит в прототип');return;}const c=e.target.closest('[data-fb-product]');if(c)sheet.open(c.dataset.fbProduct,c.querySelector('[data-fb-open]'));else if(e.target.closest('.cart-image')){const row=e.target.closest('[data-cart-product]');if(row)sheet.open(row.dataset.cartProduct,row.querySelector('[data-fb-open]'));}});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){input.blur();back();}});
 modal.addEventListener('click',()=>{queueMicrotask(()=>{if(view==='favorites')renderGrid();sync();});});
 function readRoute(){const productRoute=location.hash.match(new RegExp('^#'+storeId+'/product/([^/]+)'));
  if(productRoute){
    if(initialized&&!sheet.isOpen&&productById(productRoute[1]))sheet.open(productRoute[1],null,{restoreEntry:true});
    return;
  }
  const route=parseShopRoute(location.hash,storeId);
  if(route&&(route.view!==view||route.query!==query||route.tab!==activeTab()||reviews.active&&route.view!=='reviews'))show(route.view,{q:route.query,tab:route.tab,push:false});
 }
 addEventListener('hashchange',()=>{if(!enabled||!location.hash.startsWith('#'+storeId+'/')&&location.hash!=='#market')return;if(location.hash==='#market'){onLegacyPage('market');return;}market=false;root.hidden=false;modal.hidden=false;readRoute();syncBackLabel();});
 function onLegacyPage(page){
  if(!enabled)return;
  const wasMarket=market;market=page==='market';modal.hidden=market;
  if(market){
   if(wasMarket)return;
   root.inert=true;
   void runNavigationMotion(root,[{transform:'none',opacity:1},{transform:'translateY(100%)',opacity:1}],{duration:440}).then(finished=>{if(finished&&market)root.hidden=true;});
  }else{
   cancelNavigationMotion(root);root.hidden=false;root.inert=false;
   show(page,{push:false});history.replaceState({...history.state,fabrika:true},'',routeHash());
   if(wasMarket)void runNavigationMotion(root,[{transform:'translateY(100%)',opacity:1},{transform:'none',opacity:1}],{duration:520});
  }
 }
 async function setEnabled(value,{preserveLocation=false}={}){const replaceState=(...args)=>{if(!preserveLocation)history.replaceState(...args);};const wasInitialized=initialized;if(!value)void filterSheet.close({immediate:true,focus:false});if(value===enabled&&initialized)return;document.activeElement?.blur();document.querySelector('.device').setAttribute('aria-label',value?'Прототип '+storeName:'Прототип Яндекс Лавки');if(value){legacyHash=location.hash.startsWith('#'+storeId+'/')?'#'+getPage():location.hash;legacyState=location.hash.startsWith('#'+storeId+'/')?null:history.state;enabled=true;market=location.hash==='#market';if(!initialized){const supplied=location.hash.startsWith('#'+storeId+'/');const deepProduct=location.hash.match(new RegExp('^#'+storeId+'/product/([^/]+)'))?.[1];view=['cart','favorites'].includes(getPage())?getPage():'catalog';render();if(supplied)readRoute();fabrikaHash=reviews.active?'#'+storeId+'/reviews':routeHash();initialized=true;if(deepProduct&&productById(deepProduct)){replaceState({...history.state,fabrika:true},'',fabrikaHash);sheet.open(deepProduct);fabrikaHash=location.hash;fabrikaState=history.state;}}else{replaceState(fabrikaState,'',fabrikaHash);}root.hidden=market;modal.hidden=market;if(wasInitialized){refreshBranch();pageScroll.scrollTop=suspendedScroll;}if(!market){revealTabbar();initializeBanners();}reviews.resume();root.inert=sheet.isOpen||reviews.active;document.querySelector('#app-surface').inert=true;document.querySelector('#product-modal-root').inert=true;phone.classList.toggle('km-open',sheet.isOpen);if(!market)replaceState(fabrikaState,'',fabrikaHash);const bounds=root.getBoundingClientRect();const images=[...root.querySelectorAll('img')].filter(n=>{const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>bounds.top&&r.top<Math.min(bounds.bottom,document.documentElement.classList.contains('phone-preview')?innerHeight:bounds.bottom)&&r.right>bounds.left&&r.left<bounds.right;});await Promise.all(images.map(img=>{img.loading='eager';return Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Image timeout')),8000))]).catch(()=>{});}));}else{suspendedScroll=pageScroll.scrollTop;fabrikaHash=location.hash.startsWith('#'+storeId+'/')?location.hash:fabrikaHash;fabrikaState=history.state;enabled=false;reviews.suspend();root.hidden=true;modal.hidden=true;root.inert=true;document.querySelector('#product-modal-root').inert=false;const oldOpen=!!document.querySelector('#product-modal-root .km-overlay');document.querySelector('#app-surface').inert=oldOpen||getPage()==='market';phone.classList.toggle('km-open',oldOpen);if(initialized)replaceState(legacyState,'',getPage()==='market'?'#market':legacyHash||'#catalog');}}
 return {setEnabled,readRoute,resetNavigation,setAdModal(value){root.dataset.adModal=String(value);syncNavigation();syncScroll();},get scrollTop(){return pageScroll.scrollTop;},restoreScroll(top){pageScroll.scrollTop=top;syncScroll();},openPromotedListing:q=>{show('listing',{q,push:false});trail.length=0;pageScroll.scrollTop=0;},setNavigationMode,setReviewHypothesis:value=>reviews.setHypothesis?.(value),onLegacyPage,get enabled(){return enabled;},cart,searchProducts:q=>products.filter(p=>p.name.toLowerCase().includes((q||'').toLowerCase())),navigate:v=>show(v),setSearch:q=>submitSearch(q),sync,getPage:()=>view,openDelivery:()=>toast('Доставка Маркета: завтра, в пункт выдачи'),closeDelivery:()=>{$('.fb-filter-menu').hidden=true;}};
}
