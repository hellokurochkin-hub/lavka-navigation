import './prototype-reset.js';
import {shareShop} from './shop-share.js';
import {STAND_STORE_IDS} from './store-profiles.js?v=20261118-1';
import {PRODUCT_DETAILS_ENABLED} from './prototype-features.js';
import {setupNavigationExperiment} from './navigation-experiment.js?v=20261130-3';
import {setupNavigation, favorites} from './navigation.js?v=20261130-2';
import {createProductSheet} from './product-sheet.js?v=20261125-4';
import {setupProductEntry} from './product-entry.js';
import {revealPrototype} from './prototype-loading.js?v=5';
import {patchMarkup} from './dom-patch.js';
import {setupTheme,syncThemeAssets} from './prototype-theme.js?v=43';
import {cartView} from './cart-view.js?v=20261126-5';
import {setupMobilePreview} from './mobile-preview.js?v=20261130-1';
import {CATALOG_ORDER, productById, createCart, searchProducts, money, DELIVERY_TIERS} from './model.js?v=30';
import {setupPresentation,fitPresentationDevice} from './presentation.js?v=10';
import {createSheet} from './sheet.js?v=33';
import {registerPrototypeTools} from './webmcp.js';
import {createDeliveryMeter, updateCartDelivery} from './delivery-meter.js?v=44';
import {createAddedPanel} from './added-panel.js?v=43';
const $=selector=>document.querySelector(selector);
setupMobilePreview();
setupPresentation();
setupTheme();
// Browser chrome belongs to the phone presentation, not the product light theme.
if(document.documentElement.classList.contains('phone-preview'))document.querySelector('meta[name="theme-color"]').content='#191817';
const cart=createCart();
const deliveryMeter=createDeliveryMeter($('#delivery-progress'));
const addedPanel=createAddedPanel({dock:$('#bottom-dock'),panel:$('#added-product'),meter:$('#delivery-progress')});
let latestProduct=null;
let productSheet;
let navigation;
let navigationExperiment;
let ignoreCatalogScrollUntil=0;
let page='catalog';
let toastTimer;
let showUnavailable=true;
const sheet=createSheet({root:$('#modal-root'),surface:$('#app-surface'),getScale:()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--device-scale'))||1});
const priceMarkup=amount=>`<span class="money-value">${money(amount).replace(/ ₽$/, '')}</span><span class="money-currency">₽</span>`;
const icon=(name,size=24,extra='',width=size)=>`<img src="assets/figma/${name}.svg" width="${width}" height="${size}" alt="" ${extra}>`;
const fitDevice=fitPresentationDevice;
addEventListener('resize',fitDevice,{passive:true});fitDevice();
function productCard(product,index){const count=cart.quantity(product.id);return `<article class="product-card" data-product="${product.id}" data-card="${index}"><div class="product-image"><img src="${product.image}" loading="lazy" decoding="async" width="174" height="232" alt="${product.name}"><button class="card-heart" type="button" data-favorite="${product.id}" aria-label="В избранное: ${product.name}" aria-pressed="${favorites.has(product.id)}">${icon('catalog-img24PxG24HeartAlt2')}</button><button class="add-button" type="button" data-add="${product.id}" aria-label="Добавить: ${product.name}"><img src="shared/market-snippets/assets/9137c.svg" width="24" height="24" alt=""><span class="count-badge" ${count?'':'hidden'}>${count}</span></button></div><div class="pagination" aria-hidden="true">${icon('catalog-imgActive',5)}${icon('catalog-imgDot',3)}${icon('catalog-imgDot1',3)}${icon('catalog-imgDot1',3)}</div><div class="product-text"><div class="product-price"><strong class="money">${priceMarkup(product.price)}</strong><span>${icon('catalog-img12PxI12CardFilled',12)}<span class="pay-label">Пэй</span></span></div><p class="product-name">${product.name}</p></div></article>`;}
const catalogCards=new Map(),badgeMotions=new WeakMap();
function updateCountBadge(badge,count){
  const previous=Number(badge.textContent)||0;
  if(previous===count)return;
  badge.textContent=count;badge.hidden=!count;
  badgeMotions.get(badge)?.cancel();
  if(count>previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const animation=badge.animate([{transform:'scale(.9)',opacity:.65},{transform:'scale(1.16)',opacity:1,offset:.45},{transform:'scale(1)',opacity:1}],{duration:220,easing:'ease-out'});
    badgeMotions.set(badge,animation);
    animation.finished.catch(()=>{}).finally(()=>{if(badgeMotions.get(badge)===animation)badgeMotions.delete(badge);});
  }
}
function renderCatalog(){
  const query=$('#search').value,grid=$('#product-grid');
  const products=(query.trim()?searchProducts(query):CATALOG_ORDER.map(productById)).filter(product=>cart.quantity(product.id)<product.stock);
  const visible=new Set(products.map(product=>product.id));
  for(const card of [...grid.children])if(!visible.has(card.dataset.product))card.remove();
  products.forEach((product,index)=>{
    let card=catalogCards.get(product.id);
    if(!card){const template=document.createElement('template');template.innerHTML=productCard(product,CATALOG_ORDER.indexOf(product.id));card=template.content.firstElementChild;catalogCards.set(product.id,card);}
    if(grid.children[index]!==card)grid.insertBefore(card,grid.children[index]||null);
    updateCountBadge(card.querySelector('.count-badge'),cart.quantity(product.id));
  });
  $('#empty-search').hidden=products.length>0;syncThemeAssets();
}
function stepper(product,quantity){return `<div class="stepper"><button type="button" data-decrease="${product.id}" aria-label="Убрать одну: ${product.name}">${icon('added-img16PxI16Minus',16)}</button><span aria-label="Количество">${quantity}</span><button type="button" data-add="${product.id}" aria-label="Добавить: ${product.name}" ${quantity>=product.stock?'disabled':''}>${icon('added-img16PxI16Plus',16)}</button></div>`;}
function renderDock({immediate=false}={}){
  const snapshot=cart.snapshot();
  deliveryMeter.update(snapshot,{immediate:!$('#delivery-progress').dataset.ready});
  updateCountBadge($('#cart-count'),snapshot.count);
  const product=productById(latestProduct),quantity=cart.quantity(latestProduct),panel=$('#added-product');
  const open=!!product&&!!quantity&&page==='catalog';
  if(open)patchMarkup(panel,`<div class="added-summary" data-node-id="14184:48211"><span class="added-image"><img src="${product.thumbnail||product.image}" width="40" height="40" alt=""></span><div class="added-body"><p>${product.summary||product.name}</p></div></div><div class="added-controls"><button class="buy-now" type="button" data-page="cart">Купить сейчас</button>${stepper(product,quantity)}</div>`);
  // The catalog keeps the same scroll extent during entry/exit, including at its end.
  addedPanel.setOpen(open,{immediate:immediate||page!=='catalog'});
}
function render(){ignoreCatalogScrollUntil=performance.now()+120;const active=document.activeElement;const action=active?.dataset.add?'add':active?.dataset.decrease?'decrease':null;const id=action?active.dataset[action]:null;const card=active?.closest('[data-card]')?.dataset.card;renderCatalog();renderDock();if(page==='cart')renderCart();productSheet?.sync();navigation?.sync();if(action){const selector=card!==undefined?`[data-card="${card}"] [data-${action}="${id}"]`:`#${page==='cart'?'cart-page':'added-product'} [data-${action}="${id}"]`;$(selector)?.focus({preventScroll:true});}}
document.addEventListener('click',event=>{const add=event.target.closest('[data-add]'),decrease=event.target.closest('[data-decrease]');if(add){const product=productById(add.dataset.add);if(cart.quantity(product.id)<product.stock)cart.setQuantity(product.id,cart.quantity(product.id)+1);latestProduct=product.id;render();$('#prototype-status').textContent=`${product.name}. В корзине ${cart.quantity(product.id)}.`;}else if(decrease){const id=decrease.dataset.decrease;cart.setQuantity(id,Math.max(0,cart.quantity(id)-1));render();}else if(event.target.closest('#dismiss-added')){latestProduct=null;renderDock();}});
$('#close-search').addEventListener('click',()=>{$('#search').value='';$('#search-form').hidden=true;$('#phone').classList.remove('search-open');renderCatalog();});
$('#search-form').addEventListener('submit',event=>{event.preventDefault();$('#search').blur();});$('#search').addEventListener('input',renderCatalog);render();
// Font diagnostics must not postpone navigation or sheet event handlers.

function announce(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>{$('#toast').hidden=true;},2400);}
function setPage(next){if(!['catalog','favorites','cart','market'].includes(next))throw new RangeError('Unknown page');page=next;$('#catalog-page').hidden=page!=='catalog';$('#cart-page').hidden=page!=='cart';$('#favorites-page').hidden=page!=='favorites';$('#market-page').hidden=page!=='market';$('#app-surface').hidden=page==='market';$('#app-surface').inert=page==='market';$('#store-header').hidden=page!=='catalog';$('#search-form').hidden=page!=='catalog'||!$('#phone').classList.contains('search-open');$('#phone').classList.toggle('cart-open',page==='cart');$('#phone').classList.toggle('favorites-open',page==='favorites');$('#phone').dataset.page=page;$('#delivery-progress').hidden=page!=='catalog';document.querySelectorAll('.tab[data-page]').forEach(button=>{const selected=button.dataset.page===page;button.classList.toggle('active',selected);if(selected)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');button.querySelector('img').src=button.dataset.page==='favorites'?'assets/figma/catalog-img24PxI24HeartFilled.svg':button.dataset.page==='cart'?`assets/figma/${selected?'cart-img24PxI24NavBasketFilled':'catalog-img24PxI24NavBasketFilled'}.svg`:`assets/figma/${selected?'catalog-img24PxI24ShopFilled':'cart-img24PxI24ShopFilled'}.svg`;});renderDock();renderCart();navigation?.show(page);navigationExperiment?.onLegacyPage(page);$('#prototype-status').textContent=({cart:'Корзина',favorites:'Избранное Лавки',market:'Главная Маркета',catalog:'Каталог товаров'})[page];}
function dismissAddedProduct({immediate=false}={}){if(!latestProduct)return;latestProduct=null;renderDock({immediate});}
// Dismiss on deliberate scrolling, not on scroll anchoring while a card/panel renders.
const catalogScroller=$('#catalog-page');let catalogDrag=null;
catalogScroller.addEventListener('scroll',()=>{if(performance.now()>=ignoreCatalogScrollUntil&&page==='catalog'&&!$('#added-product').hidden)dismissAddedProduct();},{passive:true});
catalogScroller.addEventListener('wheel',event=>{if(event.deltaX||event.deltaY)dismissAddedProduct();},{passive:true});
catalogScroller.addEventListener('touchmove',dismissAddedProduct,{passive:true});
catalogScroller.addEventListener('pointerdown',event=>{ignoreCatalogScrollUntil=0;catalogDrag={id:event.pointerId,x:event.clientX,y:event.clientY};},{passive:true});
catalogScroller.addEventListener('pointermove',event=>{if(catalogDrag?.id===event.pointerId&&Math.hypot(event.clientX-catalogDrag.x,event.clientY-catalogDrag.y)>6)dismissAddedProduct();},{passive:true});
for(const type of ['pointerup','pointercancel'])addEventListener(type,()=>{catalogDrag=null;},{passive:true});
catalogScroller.addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key))dismissAddedProduct();});
function exitLavka(){
  document.activeElement?.blur();
  void productSheet?.close({immediate:true,fromHistory:true});
  void sheet.close({immediate:true});
  history.replaceState(null,'',`${location.pathname}${location.search}#market`);
  setPage('market');
}
function navigate(next){if(next==='market'){exitLavka();return;}productSheet?.close({immediate:true});if(next==='catalog')dismissAddedProduct({immediate:true});sheet.close();setPage(next);if(location.hash!==`#${next}`)location.hash=next;}
function renderCart(){
  const retainedDelivery=$('#cart-page .cart-delivery');
  const scrollTop=$('#cart-page .cart-scroll')?.scrollTop||0;
  const snapshot=cart.snapshot();
  patchMarkup($('#cart-page'),cartView(snapshot,{stepper,showUnavailable}));
  if(snapshot.items.length){const next=$('#cart-page .cart-delivery');if(retainedDelivery&&next!==retainedDelivery)next.replaceWith(retainedDelivery);updateCartDelivery(retainedDelivery||next,snapshot);}
  $('#cart-page .cart-scroll').scrollTop=scrollTop;syncThemeAssets();
}
function openDelivery(){sheet.open({title:'Больше заказ — дешевле доставка',content:`<table class="delivery-table"><thead><tr><th scope="col">Корзина</th><th scope="col">Доставка</th></tr></thead><tbody>${DELIVERY_TIERS.map((tier,i)=>`<tr><td>${i?'от':'до'} <span class="money">${priceMarkup(i?tier.from:DELIVERY_TIERS[1].from).replaceAll("\u00a0","\u2006")}</span></td><td>${tier.fee===0?'Бесплатно':`<span class="money">${priceMarkup(tier.fee)}</span>`}</td></tr>`).join('')}</tbody></table>`,button:'Понятно'});}
document.addEventListener('submit',event=>{if(event.target.id==='promo-form'){event.preventDefault();announce('Промокоды не применяются в этом прототипе.');}});
document.addEventListener('click',event=>{const tab=event.target.closest('button[data-page]'),selection=event.target.closest('[data-select]');if(tab){navigate(tab.dataset.page);}else if(event.target.closest('#delivery-progress,[data-delivery]')){openDelivery();}else if(selection){cart.toggleSelected(selection.dataset.select);render();}else if(event.target.closest('#select-all')){cart.selectAll(!cart.snapshot().items.every(item=>item.selected));render();}else if(event.target.closest('#clear-cart')){cart.clear();latestProduct=null;render();}else if(event.target.closest('#checkout')){announce('Оформление заказа не входит в этот прототип.');}else if(event.target.closest('#dismiss-unavailable')){showUnavailable=false;renderCart();}else if(event.target.closest('#share-cart')){void shareShop({id:'lavka',name:'Яндекс Лавка'},location.href).then(result=>{if(result==='copied')announce('Ссылка скопирована');}).catch(()=>announce('Не удалось поделиться ссылкой'));}else if(event.target.closest('#charity-promo')){announce('Подключение округления не входит в этот прототип.');}else if(event.target.closest('#apply-promo')){announce('Промокоды не применяются в этом прототипе.');}});
addEventListener('hashchange',()=>{if(STAND_STORE_IDS.some(id=>location.hash.startsWith('#'+id+'/')))return;if(/^#(?:product|lavka-product|market-product)\//.test(location.hash))return;sheet.close();setPage(['#cart','#favorites','#market'].includes(location.hash)?location.hash.slice(1):'catalog');});
setPage(['#cart','#favorites','#market'].includes(location.hash)?location.hash.slice(1):'catalog');
productSheet=createProductSheet({root:$('#product-modal-root'),surface:$('#app-surface'),cart,getScale:()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--device-scale'))||1,onChange:id=>{latestProduct=id;render();},onNavigate:view=>navigate(view)});
navigation=setupNavigation({cart,navigate,productSheet,productCard,renderCatalog,returnToSelectedShop:()=>{navigate('catalog');navigationExperiment?.fabrika.navigate('catalog');}});navigation.show(page);
if(PRODUCT_DETAILS_ENABLED)setupProductEntry({productSheet,productById,openMarketProduct:()=>{}});
navigationExperiment=setupNavigationExperiment({exit:exitLavka,navigate,getPage:()=>page,showShop:()=>setPage('catalog')});
const legacyTools={cart,searchProducts,setPage:navigate,render,openDelivery,closeDelivery:()=>sheet.close(),setLatest:id=>{latestProduct=id;},setSearch:query=>{$('#search-form').hidden=false;$('#phone').classList.add('search-open');$('#search').value=query;renderCatalog();},getPage:()=>page};
registerPrototypeTools(new Proxy(legacyTools,{get(target,key){const fb=navigationExperiment.fabrika;if(!fb.enabled)return target[key];return ({cart:fb.cart,searchProducts:fb.searchProducts,setPage:fb.navigate,render:fb.sync,getPage:fb.getPage,setSearch:fb.setSearch,setLatest:()=>{},openDelivery:fb.openDelivery,closeDelivery:fb.closeDelivery})[key]??target[key];}}));

void revealPrototype({ready:navigationExperiment.ready,fonts:['400 13px "YS Text"','500 13px "YS Text"','700 13px "YS Text"','500 13px "YS Text Variable"'],imageUrls:document.documentElement.classList.contains('phone-preview')?[]:['assets/device/iphone-16-black-3x.png']}).then(ready=>{if(ready)document.body.dataset.ready='true';});
