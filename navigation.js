import {shareShop} from './shop-share.js';
import {syncSnippetFavorite} from './shared/market-snippets/snippet-favorite.js';
import {productById} from './model.js?v=30';
import {favorites} from './favorites.js';
export {favorites};
const image=(name,width,height=width)=>`<img loading="lazy" src="assets/navigation/home-${name}" width="${width}" height="${height}" alt="">`;
export function setupNavigation({cart,navigate,productSheet,productCard,renderCatalog,returnToSelectedShop}) {
 const $=s=>document.querySelector(s),scroller=$('#catalog-page'),phone=$('#phone');
 let active='catalog',sortByPrice=false;
 $('#storefront').innerHTML=`<div class="store-address"><span>Новинский бульвар, 8</span><button type="button" data-page="favorites" aria-label="Избранное магазина">${image('78ad7.svg',24)}</button><button type="button" id="share-store" aria-label="Поделиться магазином">${image('958b8.svg',24)}</button><button type="button" id="exit-lavka" aria-label="Выйти из Лавки на главную Маркета"><img src="assets/navigation/close.svg" width="12" height="12" alt=""></button></div><section class="shop-profile"><img loading="lazy" class="shop-avatar" src="assets/navigation/home-0a28c.png" width="80" height="80" alt="Яндекс Лавка"><div><h1>Яндекс Лавка</h1><div class="shop-stats" data-native-scroll data-scroll-axis="x" tabindex="0" role="region" aria-label="Информация о магазине"><span><b>40–60 мин</b><small>доставка</small></span><span><b class="shop-rating"><img src="assets/navigation/home-9ba94.svg" width="12" height="12" alt="">4.9</b><small> 120К отзывов</small></span><span><b>1.9М</b><small>заказов</small></span><span><b>329</b><small>подписчиков</small></span></div></div></section><button type="button" class="store-search" id="open-store-search">${image('e91bc.svg',16)}<span>Найти в магазине</span></button><nav class="store-tabs" aria-label="Разделы магазина"><button type="button" class="active" data-store-tab="main" aria-current="page">Главное</button><button type="button" data-store-tab="reviews">Обзоры</button><button type="button" data-store-tab="new">Новинки</button></nav><div class="store-categories">${[['c0974.png','Продукты<br>и не только'],['08861.png','Готовая еда'],['277f9.png','Доставка<br>из магазинов']].map(([src,label])=>`<button type="button" data-category><img src="assets/navigation/home-${src}" width="115" height="115" alt=""><span>${label}</span></button>`).join('')}</div><div class="store-filters" data-native-scroll><button type="button" id="sort-products" aria-label="Сортировка" aria-pressed="false"><span class="sort-icon">${image('555d0.svg',7.5,12.06)}${image('86bdb.svg',7.5,12.06)}</span></button><button type="button" id="filter-products" aria-label="Фильтры">${image('20933.svg',16)}</button><button type="button" id="cheap-products" aria-pressed="false">Подешевле</button><button type="button" data-category>Категория</button><button type="button" id="price-filter">Цена</button></div>`;
 function syncScroll(){phone.classList.toggle('store-scrolled',scroller.scrollTop>=394);}
 scroller.addEventListener('scroll',syncScroll,{passive:true});syncScroll();
 function openSearch(){phone.classList.add('search-open');$('#search-form').hidden=false;$('#search').focus();}
 $('#open-store-search').addEventListener('click',openSearch);$('#search-icon').addEventListener('click',openSearch);
 $('#exit-lavka').addEventListener('click',()=>navigate('market'));
 $('#share-store').addEventListener('click',()=>{void shareShop({id:'lavka',name:'Яндекс Лавка'},location.href).catch(()=>{});});
 const favorGrid=$('#favorites-grid');
 function sync(){
  for(const b of document.querySelectorAll('[data-favorite]'))syncSnippetFavorite(b,favorites.has(b.dataset.favorite),{removable:!!b.closest('#favorites-grid')});
  const ids=[...favorites];
  // Keep favorite cards stable while quantities change; retain scroll and focus.
  for(const c of [...favorGrid.children])if(!favorites.has(c.dataset.product))c.remove();
  for(const id of ids){const p=productById(id);if(!p)continue;let c=favorGrid.querySelector(`[data-product="${id}"]`);if(!c){const t=document.createElement('template');t.innerHTML=productCard(p,0);c=t.content.firstElementChild;c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Открыть карточку: '+p.name);const asset=(name,size)=>`<img src="assets/navigation/favorites-${name}.svg" width="${size}" height="${size}" alt="">`;
   const heart=c.querySelector('[data-favorite]');heart.innerHTML=asset('32d0c',24);heart.setAttribute('aria-label','Убрать из избранного: '+p.name);
   c.querySelector('.add-button>img').src='shared/market-snippets/assets/9137c.svg';c.querySelector('.add-button>img').classList.remove('dark-icon');
   c.querySelector('.pagination').innerHTML=asset('067fc',5)+asset('df431',3)+asset('fabad',3)+asset('fabad',3);
   c.querySelector('.product-price>span>img').src='assets/navigation/favorites-692eb.svg';
   const title={yogurt:'Йогурт греческий "Савушкин" Teos, натуральный, 2%',oil:'Масло подсолнечное Слобода, рафинированное'}[id];if(title)c.querySelector('.product-name').textContent=title;
   c.querySelector('.product-text').insertAdjacentHTML('beforeend',`<p class="favorite-meta">${asset('37131',12)}<b>4.5</b><span>(56K) · 10K купили</span></p><p class="favorite-delivery">${asset('74405',12)}<span><b>Завтра</b><span>, по клику · ПВЗ</span></span></p>`);favorGrid.append(c);}const badge=c.querySelector('.count-badge');badge.textContent=cart.quantity(id);badge.hidden=!cart.quantity(id);syncSnippetFavorite(c.querySelector('[data-favorite]'),true,{removable:true});}
  $('#empty-favorites').hidden=!!ids.length;
 }
 document.addEventListener('favoriteschange',sync);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-favorite]');if(b){const id=b.dataset.favorite;favorites.has(id)?favorites.delete(id):favorites.add(id);sync();productSheet.sync();return;}const c=e.target.closest('#favorites-grid [data-product]');if(c&&!e.target.closest('button'))productSheet.open(c.dataset.product,c);});
 favorGrid.addEventListener('keydown',e=>{if(e.target.matches('[data-product]')&&['Enter',' '].includes(e.key)){e.preventDefault();productSheet.open(e.target.dataset.product,e.target);}});
 function sort(){sortByPrice=!sortByPrice;const grid=$('#product-grid');if(sortByPrice)[...grid.children].sort((a,b)=>productById(a.dataset.product).price-productById(b.dataset.product).price).forEach(c=>grid.append(c));else renderCatalog();$('#cheap-products').setAttribute('aria-pressed',String(sortByPrice));$('#sort-products').setAttribute('aria-pressed',String(sortByPrice));}
 $('#cheap-products').addEventListener('click',sort);$('#sort-products').addEventListener('click',sort);
 function baselineNotice(){const toast=$('#toast');toast.textContent='Этот раздел пока не входит в базовый сценарий';toast.hidden=false;setTimeout(()=>toast.hidden=true,2400);}
 for(const b of document.querySelectorAll('[data-category],#filter-products,#price-filter'))b.addEventListener('click',baselineNotice);
 for(const b of document.querySelectorAll('[data-store-tab]'))b.addEventListener('click',()=>{if(b.dataset.storeTab==='main')scroller.scrollTo({top:0,behavior:'smooth'});else baselineNotice();});
 for(const b of document.querySelectorAll('.favorites-filters button'))b.addEventListener('click',()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')));
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==$('#market-frame').contentWindow)return;if(['open-selected-shop','open-lavka'].includes(e.data?.type)){returnToSelectedShop();scroller.scrollTop=0;}if(e.data?.type==='market-ready')$('#market-page').dataset.ready='true';});
 function show(page){active=page;if(page==='market'&&!$('#market-frame').getAttribute('src'))$('#market-frame').src='market-feed/?screen=home&embedded=1&v=20261125-10'+(document.documentElement.classList.contains('phone-preview')?'&preview=phone':'');sync();syncScroll();}
 sync();return{sync,show};
}
