import {PRODUCT_DETAILS_ENABLED} from './prototype-features.js';
import {syncSnippetFavorite} from './shared/market-snippets/snippet-favorite.js';
import {favorites as defaultFavorites} from './favorites.js';
import {patchMarkup} from './dom-patch.js';
import {productById as defaultProductById,PRODUCTS as defaultProducts,DELIVERY_TIERS,money} from './model.js?v=31';
import {productDetails as defaultProductDetails} from './product-details.js?v=50';
import {createPageMotion} from './page-motion.js';
import {createPriceDetails} from './price-details.js?v=2';
import {animateFrom,animateTo,cancelMotion,MOTION} from './product-motion.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const icon=(file,w=24,h=w)=>`<img src="assets/km/${file}" width="${w}" height="${h}" alt="">`;
const backIcon=()=>`<img src="assets/figma/search-img20PxI20ArrowLeftAlt.svg" width="24" height="24" alt="">`;
const amount=n=>escape(money(n).replace(/ ₽$/,''));
const coffeePhotos=['assets/km/73bc3.png','assets/km/055c0.png','assets/km/bd0d9.png'];

export function createProductSheet({root,surface,cart,onChange,getScale,onNavigate,catalog=null}){
  const productById=catalog?.productById||defaultProductById, PRODUCTS=catalog?.products||defaultProducts, favorites=catalog?.favorites||defaultFavorites, productDetails=catalog?.details||defaultProductDetails;
  const isActive=()=>catalog?.isActive?.()??!document.querySelector('#phone').hasAttribute('data-store-active');
  let panel=null,shell=null,backdrop=null,product=null,previousFocus=null,openerProduct=null;
  const views=[];const sessionKey=root.id+'-'+Date.now();
  let presentation='sheet';
  let closing=false,generation=0,drag=null,dragged=false,photoIndex=0;

  const pageMotion=createPageMotion();let pendingDepth=null;
  const scale=()=>getScale()||1;
  const details=()=>productDetails(product);
  const reviewPhotos=()=>product.id==='coffee'?coffeePhotos:[];
  const controls=()=>{
    const count=cart.quantity(product.id);
    return count?`<div class="km-counter" data-node-id="55:18832" aria-label="Количество товара"><button type="button" data-km-minus aria-label="Убрать одну: ${escape(product.name)}">${icon('ccedc.svg',16)}</button><span aria-live="polite">${count}</span><button type="button" data-km-plus aria-label="Добавить: ${escape(product.name)}" ${count>=product.stock?'disabled':''}>${icon('0c190.svg',16)}</button></div>`:`<button class="km-buy" type="button" data-km-plus><span>В корзину</span><small>${catalog?escape(product.delivery || catalog.deliveryCTA || ''):product.delivery?`Доставим за ${escape(product.delivery.split(',')[0])}`:'Доставим от 15 мин'}</small></button>`;
  };
  const priceDetails=createPriceDetails({getHost:()=>root.querySelector('.km-overlay'),getScale:scale,cart,onChange,controls,requestClose:()=>{if(history.state?.kmPrice)history.back();else void priceDetails.close();}});
  function sync(){
    if(!panel)return;
    priceDetails.sync();
    const active=document.activeElement,action=active?.hasAttribute('data-km-plus')?'plus':active?.hasAttribute('data-km-minus')?'minus':null;
    if(panel.querySelector('.km-buy-wrap'))patchMarkup(panel.querySelector('.km-buy-wrap'),controls());
    panel.querySelectorAll('[data-km-favorite]').forEach(b=>{const selected=favorites.has(b.dataset.kmFavorite||product.id);b.setAttribute('aria-pressed',String(selected));if(b.classList.contains('km-card-heart'))syncSnippetFavorite(b,selected);});
    const favorite=panel.querySelector('.km-toolbar [data-km-favorite] img');
    if(favorite){
      const src=favorites.has(product.id)?'shared/market-snippets/assets/heart-active.svg':'assets/km/toolbar-heart.svg';
      if(favorite.getAttribute('src')!==src)favorite.setAttribute('src',src);
    }
    if(action)(panel.querySelector(`[data-km-${action}]:not(:disabled)`)||panel.querySelector('[data-km-plus]:not(:disabled),[data-km-minus]')||panel.querySelector('[data-km-close]'))?.focus({preventScroll:true});
  }
  const recommendations=()=>PRODUCTS.filter(p=>p.id!==product.id).map(p=>`<article class="km-card" data-node-id="76:23251"><button type="button" class="km-card-open" data-km-product="${p.id}" aria-label="Открыть карточку: ${escape(p.name)}"><span class="km-card-image"><img src="${p.image}" width="174" height="232" loading="lazy" alt="${escape(p.name)}"></span><span class="km-card-pagination" aria-hidden="true">${icon('067fc.svg',5)}${icon('df431.svg',3)}${icon('fabad.svg',3)}${icon('fabad.svg',3)}</span><span class="km-card-text"><span class="km-card-name">${escape(p.name)}</span><span class="km-card-price ${p.hasPay===false?'km-price-regular':''}"><span>${amount(p.price)}</span><small>₽</small><span class="km-card-pay">${icon('92424.svg',12)}<span>Пэй</span></span></span></span></button><button type="button" class="km-card-heart" data-km-favorite="${p.id}" aria-label="В избранное: ${escape(p.name)}" aria-pressed="${favorites.has(p.id)}">${icon('e3a50.svg',24)}</button></article>`).join('');
  function reviewMarkup(){
    // Shared demo rating block from 44:11460; only actual review photos are shown.
    return `<section class="km-reviews" data-node-id="44:11460"><div class="km-review-summary"><div><div class="km-score">${icon('a9977.svg',16)}${product.rating?.toFixed(1)||'5.0'}</div><div class="km-rating-stat"><span>${escape(product.ratingCount||100)} оценок</span><span>${product.reviewCount||75} отзывов</span></div></div><div class="km-rating-chart" aria-label="Распределение оценок">${[5,4,3,2,1].map((n,i)=>`<div><span class="km-stars">${Array.from({length:n},()=>icon('7d6d8.svg',8)).join('')}</span><span class="km-rating-line"><i style="width:${i?0:100}%"></i></span></div>`).join('')}</div><div class="km-review-photos" data-node-id="44:11587">${reviewPhotos().length?reviewPhotos().map((src,i)=>`<button type="button" class="km-review-thumb" data-km-photo="${i}" aria-label="Фото покупателя ${i+1}"><img src="${src}" width="62" height="62" alt="Фото покупателя ${i+1}"></button>`).join(''):'<span class="km-review-placeholder" role="img" aria-label="Нет фото покупателей"></span>'}</div></div><div class="km-review-buttons"><button type="button" class="km-outline" data-km-questions>Вопросы</button><button type="button" class="km-outline" data-km-reviews>Все отзывы</button></div></section>`;
  }
  function aboutMarkup(){
    const d=details(),hasNutrition=!!d.nutrition;
    const number=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
    const rows=hasNutrition?[['на 100 г',...d.nutrition.per100.map(n=>number.format(n))],['на порцию',...d.nutrition.perPortion.map(n=>number.format(n))]]:[];
    return `<section class="km-about" data-node-id="44:13335"><div class="km-tabs" role="tablist" aria-label="Информация о товаре">${hasNutrition?`<button type="button" role="tab" id="${panel.dataset.viewId}-tab-nutrition" data-km-tab="nutrition" aria-selected="${hasNutrition}" aria-controls="${panel.dataset.viewId}-nutrition" tabindex="${hasNutrition?0:-1}">КБЖУ</button>`:''}<button type="button" role="tab" id="${panel.dataset.viewId}-tab-description" data-km-tab="description" aria-selected="${!hasNutrition}" aria-controls="${panel.dataset.viewId}-description" tabindex="${hasNutrition?-1:0}">Описание</button></div><div id="${panel.dataset.viewId}-description" data-km-description role="tabpanel" aria-labelledby="${panel.dataset.viewId}-tab-description" ${hasNutrition?'hidden':''}><p class="km-about-copy">${escape(d.description)}</p></div>${hasNutrition?`<div id="${panel.dataset.viewId}-nutrition" data-km-nutrition role="tabpanel" aria-labelledby="${panel.dataset.viewId}-tab-nutrition" ${hasNutrition?'':'hidden'}><table class="km-nutrition"><colgroup><col style="width:90px"><col style="width:62px"><col style="width:48px"><col style="width:47px"><col></colgroup><thead><tr>${['Ценность','Ккал','Белки','Жиры','Углеводы'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</section>`;
  }
  function offerMarkup(){
    if(presentation==='sheet')return `<section class="km-offer-section" data-node-id="206:14087"><div class="km-offer km-offer-compact"><button class="km-offer-price" type="button" data-km-price aria-label="Детали цены товара"><span class="km-offer-value ${product.hasPay===false?'km-price-regular':''}"><b>${amount(product.price)}</b><small>₽</small><span class="km-offer-pay">${icon('53d2d.svg',16)}<span>Пэй</span></span></span>${icon('c1fe7.svg',8,20)}</button></div></section>`;
    const installment=Math.ceil(product.price/4);
    return `<section class="km-offer-section" data-node-id="124:2766"><div class="km-offer" data-node-id="124:2870"><button class="km-offer-price" type="button" data-km-price aria-label="Детали цены товара"><span class="km-offer-value ${product.hasPay===false?'km-price-regular':''}"><b>${amount(product.price)}</b><small>₽</small><span class="km-offer-pay">${icon('fb5f5.svg',16)}<span>Пэй</span></span></span>${icon('10c8c.svg',8,20)}</button><div class="km-offer-split">${icon('b5d72.svg',32)}<div class="km-offer-split-copy"><div class="km-offer-split-sum"><b>4</b>${icon('bea08.svg',12)}<b>${amount(installment)}</b><small>₽</small></div><p>в сплит, без переплат</p></div><div class="km-offer-terms" aria-label="4 платежа"><span class="selected">4</span><span>6</span><span>${icon('fefa3.svg',16)}</span></div></div><div class="km-offer-chart"><div class="km-offer-today"><span class="km-offer-track"></span><span>Сегодня 0 ₽</span></div><div class="km-offer-later"><div class="km-offer-tracks"><span class="km-offer-track"></span><span class="km-offer-track"></span><span class="km-offer-track"></span></div><span>4 платежа по ${amount(installment)} ₽ раз в 2 недели</span></div></div></div></section>`;
  }
  // Figma 203:7788 / 203:6937: _toolbar/button, s40 / Floating / Solo + Group.
  function navigationMarkup(nested){
    if(presentation==='page')return '<nav class="km-actions" aria-label="Действия с товаром" data-node-id="44:13522"></nav>';
    return `<nav class="km-toolbar" aria-label="Действия с товаром" data-figma-screen="${nested?'203:6937':'203:7788'}">
      ${nested?`<button type="button" class="km-toolbar-solo km-toolbar-back" data-node-id="204:8627" data-ds-variant="s40/Floating/Solo" data-km-back aria-label="Назад">${icon('toolbar-back.svg',20)}</button>`:''}
      <div class="km-toolbar-group" data-node-id="${nested?'204:8651':'204:8677'}" data-ds-variant="s40/Floating/Group">
        <button type="button" data-km-favorite aria-label="В избранное" aria-pressed="${favorites.has(product.id)}">${icon('toolbar-heart.svg',20)}</button>
        <button type="button" data-km-share aria-label="Поделиться"><img src="assets/km/toolbar-share.svg" width="20" height="20" alt=""></button>
      </div>
      <button type="button" class="km-toolbar-solo" data-node-id="${nested?'204:8660':'204:8676'}" data-ds-variant="s40/Floating/Solo" data-km-close aria-label="Закрыть карточку модели">${icon('toolbar-close.svg',20)}</button>
    </nav>`;
  }
  function renderProduct(){
    const d=details();
    panel.setAttribute('aria-labelledby',`${panel.dataset.viewId}-title`);
    panel.innerHTML=`<div class="km-scroll" data-native-scroll><section class="km-hero" data-node-id="44:13299"><img src="${product.image}" width="393" height="348" alt="${escape(product.name)}"></section><header class="km-title" data-node-id="76:26049"><h2 id="${panel.dataset.viewId}-title"><span class="km-brand">${escape(d.brand)}${d.brand?' › ':''}</span><span class="km-title-text">${escape(d.title)}</span>${d.subtitle?` <span class="km-subtitle">${escape(d.subtitle)}</span>`:''}</h2><div class="km-title-meta" data-node-id="76:26063"><span class="km-title-stars" aria-label="${product.rating||5} из 5">${Array.from({length:5},()=>icon('8ff4a.svg',14)).join('')}</span><span>${product.rating?.toFixed(1)||'5.0'}<span class="km-meta-space"> </span>(${escape(product.ratingCount||60)}) · ${escape(product.bought||'4.2К')} купили</span></div></header>${offerMarkup()}<section class="km-delivery-wrap" data-node-id="44:11449"><button type="button" class="km-delivery" data-km-delivery ><strong>${escape(catalog?.deliveryTitle||'Доставка Лавки')}</strong><p>${icon('7aab8.svg',10)}<b>${escape(product.delivery?.split(',')[0]||'15–30 мин')}</b>,&nbsp; курьер<span class="km-secondary">&nbsp;·&nbsp;Дом</span></p></button></section>${reviewMarkup()}${aboutMarkup()}<section class="km-recommendations"><h3>Рекомендуем</h3><div class="km-grid" data-node-id="76:22672">${recommendations()}</div></section></div><div class="km-drag-area sheet-grab" aria-hidden="true" data-km-drag></div>${navigationMarkup(views.length>0)}<footer class="km-dock" data-node-id="44:7115"><div class="km-buy-wrap">${controls()}</div><div class="home-indicator" aria-hidden="true"><span></span></div></footer>`;
    if(catalog){
      panel.querySelector('.km-delivery p').textContent=product.delivery;
    }
    decorateSearchProduct();
  }
  function decorateSearchProduct(){
    if(presentation!=='page')return;
    panel.classList.add('km-search-product');
    panel.insertAdjacentHTML('afterbegin',`<div class="km-search-status" aria-hidden="true"><img src="assets/figma/catalog-imgTime.svg" alt=""><span class="dynamic-island"></span><img src="assets/figma/catalog-imgLevels.svg" alt=""></div><header class="km-search-head" data-node-id="82:26154"><span class="km-lavka-logo">${icon('a3ddf.svg',17.6)}</span><div><strong>Яндекс Лавка</strong><small>Магазин</small></div></header>`);
    const actions=panel.querySelector('.km-actions');
    actions.innerHTML=`<button type="button" aria-label="Сравнить товар">${icon('6b0b5.svg')}</button><button type="button" data-km-favorite aria-label="В избранное" aria-pressed="${favorites.has(product.id)}">${icon('ca5b8.svg')}</button><button type="button" data-km-share aria-label="Поделиться"><img src="assets/km/toolbar-share.svg" width="20" height="20" alt=""></button>`;
    panel.insertAdjacentHTML('beforeend',`<nav class="km-search-back" data-node-id="82:26196"><button type="button" ${views.length?'data-km-back':'data-km-close'} aria-label="Назад">${icon('b6bd3.svg')}</button><button type="button" data-km-search aria-label="Поиск товаров">${icon('4d775.svg')}</button></nav>`);
    panel.querySelector('.km-dock').insertAdjacentHTML('beforeend',`<nav class="km-shop-tabs" data-node-id="82:26925" aria-label="Разделы Лавки"><button type="button" data-km-section="catalog" aria-label="Магазин">${icon('46c8c.svg')}</button><button type="button" aria-label="Избранное">${icon('c6ca7.svg')}</button><button type="button" data-km-section="cart" aria-label="Корзина">${icon('31b42.svg')}</button></nav>`);
    for(const [from,to] of [['fb5f5.svg','53d2d.svg'],['10c8c.svg','c1fe7.svg'],['b5d72.svg','497ae.svg'],['fefa3.svg','fd935.svg']])panel.querySelectorAll(`img[src="assets/km/${from}"]`).forEach(img=>img.src=`assets/km/${to}`);
  }
  const stampHistory=(restoreEntry=false)=>history[restoreEntry?'replaceState':'pushState']({...history.state,kmSession:sessionKey,kmDepth:views.length},'',`#${catalog?.routePrefix||(presentation==='page'?'lavka-product':'product')}/${product.id}${views.length>1?'/'+views.length:''}`);
  const focusSheet=()=> (panel.querySelector('[data-km-close]')||panel.querySelector('button'))?.focus({preventScroll:true});
  const dismiss=()=>void close();
  function setTopView(){
    views.forEach((view,i)=>{
      const top=i===views.length-1;view.node.inert=!top;
      if(top)view.node.removeAttribute('aria-hidden');else view.node.setAttribute('aria-hidden','true');
    });
    const title=panel.querySelector('h2[id]');
    if(title){shell.setAttribute('aria-labelledby',title.id);shell.removeAttribute('aria-label');}
    else{shell.removeAttribute('aria-labelledby');shell.setAttribute('aria-label',panel.getAttribute('aria-label'));}
  }
  function clear(){
    void priceDetails.close({immediate:true,focus:false});
    pageMotion.cancel();pendingDepth=null;root.classList.remove('km-navigating');
    ++generation;root.replaceChildren();surface.inert=false;panel=null;shell=null;backdrop=null;product=null;drag=null;views.length=0;closing=false;
    document.querySelector('#phone').classList.remove('km-open','km-search-page-open');
    const focus=previousFocus?.isConnected?previousFocus:(openerProduct?document.querySelector(`#product-grid [data-product="${openerProduct}"]`):null)||document.querySelector('[data-page="catalog"]');focus?.focus({preventScroll:true});
  }
  async function close({immediate=false,fromHistory=false}={}){
    if(!panel)return;
    if(immediate){const depth=views.length+(priceDetails.isOpen?1:0);clear();if(!fromHistory&&history.state?.kmSession===sessionKey)history.go(-depth);return;}
    if(closing)return;
    pageMotion.settle();
    if(!panel||closing)return;
    closing=true;shell.dataset.state='closing';const version=++generation,depth=views.length+(priceDetails.isOpen?1:0);
    if(!immediate)await Promise.all([animateTo(shell,{transform:presentation==='page'?'translateX(100%)':'translateY(100%)'},420,'cubic-bezier(.4,0,.7,.2)'),animateTo(backdrop,{opacity:'0'},420,'ease-in-out')]);
    if(version!==generation)return;
    clear();if(!fromHistory&&history.state?.kmSession===sessionKey)history.go(-depth);
  }
  function goBack(){if(history.state?.kmSession===sessionKey)history.back();else if(views.length>1)restore(views.length-1);else void close();}
  function restore(depth){
    if(pageMotion.returning){pendingDepth=depth;return;}
    if(depth<1){void close({fromHistory:true});return;}
    if(depth>=views.length)return;
    const outgoing=panel,removed=views.splice(depth),view=views.at(-1);
    panel=view.node;product=view.product;setTopView();sync();root.classList.add('km-navigating');
    for(const item of removed)if(item.node!==outgoing)item.node.remove();
    void pageMotion.play(outgoing,panel,{back:true,done:()=>{
      outgoing.remove();root.classList.remove('km-navigating');
      (view.returnFocus?.isConnected?view.returnFocus:panel.querySelector('[data-km-close]'))?.focus({preventScroll:true});
      if(pendingDepth!==null){const next=pendingDepth;pendingDepth=null;restore(next);}
    }});
  }
  function pushView(title,content,{id=null}={}){
    if(!panel||closing||pageMotion.running)return;
    const old=views.at(-1);old.returnFocus=document.activeElement;
    const view=document.createElement('section');view.className='km-view';
    view.dataset.viewId=`km-view-${views.length+1}`;view.dataset.state='opening';
    view.setAttribute('aria-label',title);
    panel=view;if(id)product=productById(id);
    shell.append(view);root.classList.add('km-navigating');
    if(id){
      renderProduct();sync();
    }else{
      view.classList.add('km-content-view');
      view.innerHTML=`<div class="km-drag-area sheet-grab" aria-hidden="true" data-km-drag></div><header class="km-page-heading"><button type="button" data-km-back aria-label="Назад">${backIcon()}</button><h2>${escape(title)}</h2><button type="button" data-km-close aria-label="Закрыть карточку модели">${icon('b1828.svg')}</button></header><div class="km-page-content" data-native-scroll>${content}</div><div class="home-indicator" aria-hidden="true"><span></span></div>`;
    }
    views.push({node:view,product,returnFocus:null});setTopView();stampHistory();focusSheet();
    void pageMotion.play(old.node,view,{done:()=>{old.node.hidden=true;root.classList.remove('km-navigating');focusSheet();}});
  }
  function photos(){pushView('Фото покупателей',`<div class="km-photo-strip" data-native-scroll data-scroll-axis="x">${reviewPhotos().map((src,i)=>`<img src="${src}" alt="Фото покупателя ${i+1}" ${i===photoIndex?'data-selected-photo':''}>`).join('')}</div>`);panel.querySelector('[data-selected-photo]').scrollIntoView({block:'nearest',inline:'start'});}
  function open(id,opener,{presentation:requestedPresentation='sheet',restoreEntry=false}={}){
    if(!catalog && !PRODUCT_DETAILS_ENABLED)return;
    const p=productById(id);if(!p)return;
    if(panel){pushView(p.name,'',{id});return;}
    presentation=requestedPresentation;
    const version=++generation;previousFocus=opener||document.activeElement;openerProduct=opener?.dataset.product||null;product=p;closing=false;
    root.innerHTML='<div class="km-overlay"><div class="km-backdrop"></div><section class="km-sheet" role="dialog" aria-modal="true" data-node-id="44:6745"><section class="km-view"></section></section></div>';
    root.querySelector('.km-overlay').dataset.presentation=presentation;
    shell=root.querySelector('.km-sheet');if(presentation==='page'){shell.setAttribute('role','region');shell.removeAttribute('aria-modal');}
    shell.dataset.state='opening';panel=shell.querySelector('.km-view');panel.dataset.viewId='km-view-1';panel.dataset.state='open';backdrop=root.querySelector('.km-backdrop');surface.inert=true;
    document.querySelector('#phone').classList.add('km-open');document.querySelector('#phone').classList.toggle('km-search-page-open',presentation==='page');renderProduct();sync();views.push({node:panel,product});setTopView();stampHistory(restoreEntry);
    const entered=shell;void animateFrom(entered,{transform:presentation==='page'?'translateX(100%)':'translateY(100%)'},{transform:'translate(0)'},560,'cubic-bezier(.22,1,.36,1)').then(done=>{if(done&&generation===version){entered.style.transform='none';entered.dataset.state='open';}});
    void animateFrom(backdrop,{opacity:'0'},{opacity:'1'},440,'ease-out');focusSheet();
  }
  function selectTab(name,focus=false){
    panel.querySelectorAll('[data-km-tab]').forEach(b=>{const selected=b.dataset.kmTab===name;b.setAttribute('aria-selected',selected);b.tabIndex=selected?0:-1;if(selected&&focus)b.focus();});
    panel.querySelector('[data-km-description]').hidden=name!=='description';const nutrition=panel.querySelector('[data-km-nutrition]');if(nutrition)nutrition.hidden=name!=='nutrition';
  }
  root.addEventListener('click',event=>{
    if(priceDetails.isOpen)return;
    if(!panel||closing||dragged){dragged=false;return;}
    if(event.target===backdrop){dismiss();return;}
    const t=event.target.closest('button');if(!t||!panel.contains(t))return;
    if(pageMotion.running&&!t.hasAttribute('data-km-back')&&!t.hasAttribute('data-km-close'))return;
    if(t.hasAttribute('data-km-menu')){panel.querySelector('.km-flow-menu').hidden=!panel.querySelector('.km-flow-menu').hidden;}
    else if(t.hasAttribute('data-km-section')){const view=t.dataset.kmSection;void close({fromHistory:true}).then(()=>onNavigate?.(view));}
    else if(t.hasAttribute('data-km-search')){void close();}
    else if(t.hasAttribute('data-km-price')){history.pushState({...history.state,kmPrice:true},'',location.href);priceDetails.open({item:product,surface:panel,trigger:t});}
    else if(t.hasAttribute('data-km-close'))dismiss();
    else if(t.hasAttribute('data-km-back'))goBack();
    else if(t.hasAttribute('data-km-plus')||t.hasAttribute('data-km-minus')){const delta=t.hasAttribute('data-km-plus')?1:-1;cart.setQuantity(product.id,Math.max(0,Math.min(product.stock,cart.quantity(product.id)+delta)));onChange(product.id);sync();}
    else if(t.dataset.kmProduct)pushView(productById(t.dataset.kmProduct).name,'',{id:t.dataset.kmProduct});
    else if(t.hasAttribute('data-km-favorite')){const id=t.dataset.kmFavorite||product.id;favorites.has(id)?favorites.delete(id):favorites.add(id);sync();document.dispatchEvent(new CustomEvent("favoriteschange"));}
    else if(t.dataset.kmTab)selectTab(t.dataset.kmTab);
    else if(t.hasAttribute('data-km-photo')){photoIndex=Number(t.dataset.kmPhoto);photos();}
    else if(t.hasAttribute('data-km-reviews'))pushView('Отзывы о товаре',`<div class="km-score">${icon('a9977.svg',16)}${product.rating?.toFixed(1)||'5.0'}</div><p class="km-secondary">100 оценок · 75 отзывов</p><div class="km-reviews-page-photos">${reviewPhotos().map((src,i)=>`<button type="button" class="km-card-open" data-km-photo="${i}"><img src="${src}" alt="Фото покупателя ${i+1}"></button>`).join('')}</div>`);
    else if(t.hasAttribute('data-km-questions'))pushView('Вопросы о товаре','');
    else if(t.hasAttribute('data-km-delivery')&&catalog)pushView(catalog.deliveryTitle,`<p>${escape(product.delivery||'Завтра, в пункт выдачи')}</p>`);
    else if(t.hasAttribute('data-km-delivery'))pushView('Доставка Лавки',`<p>15–30 мин, курьер</p><table class="delivery-table"><thead><tr><th>Корзина</th><th>Доставка</th></tr></thead><tbody>${DELIVERY_TIERS.map((x,i)=>`<tr><td>${i?'от':'до'} ${amount(i?x.from:DELIVERY_TIERS[1].from)} ₽</td><td>${x.fee?money(x.fee):'Бесплатно'}</td></tr>`).join('')}</tbody></table>`);
    else if(t.hasAttribute('data-km-share')){
      const url=new URL(location.href);url.hash='';url.searchParams.set('product',product.id);
      if(catalog){url.searchParams.delete('product');url.hash=catalog.routePrefix+'/'+product.id;}
      if(navigator.share)void navigator.share({title:product.name,url:url.href}).catch(()=>{});
      else void navigator.clipboard?.writeText(url.href).catch(()=>{});
    }
  });
  root.addEventListener('keydown',event=>{
    if(!panel||priceDetails.isOpen)return;
    if(event.key==='Escape'){event.preventDefault();views.length>1?goBack():void close();return;}
    if(event.target.hasAttribute('data-km-tab')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();selectTab(event.target.dataset.kmTab==='nutrition'||!details().nutrition?'description':'nutrition',true);return;}
    if(event.key==='Tab'){
      const items=[...panel.querySelectorAll('button:not(:disabled),a,input,[tabindex="0"]')].filter(n=>!n.closest('[hidden],[inert]')&&n.getClientRects().length);
      if(!items.length)return;
      if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0].focus();}
    }
  });
  root.addEventListener('pointerdown',event=>{
    if(presentation==='page'||priceDetails.isOpen||!panel||closing||pageMotion.running||!panel.contains(event.target)||event.button!==0||!event.isPrimary||event.target.closest('.km-actions,.km-dock,button'))return;
    const scroller=event.target.closest('.km-scroll,.km-page-content'),handle=event.target.closest('[data-km-drag]');
    if(!handle&&(!scroller||scroller.scrollTop>0))return;
    // Native touch scrolling belongs to the content. Drag-to-dismiss uses the top hit area.
    if(event.pointerType==='touch'&&!handle)return;
    const offset=new DOMMatrixReadOnly(getComputedStyle(shell).transform).m42;
    drag={id:event.pointerId,start:event.clientY,x:event.clientX,offset,handle:!!handle,moving:false};dragged=false;
    if(handle)event.stopPropagation();
  });
  root.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const dy=(event.clientY-drag.start)/scale(),dx=Math.abs(event.clientX-drag.x)/scale();
    if(!drag.moving){if(dy<0||dx>Math.max(8,dy)){drag=null;return;}if(dy<6)return;drag.moving=true;dragged=true;cancelMotion(shell);cancelMotion(backdrop);shell.setPointerCapture(event.pointerId);shell.dataset.state='dragging';}
    event.preventDefault();event.stopPropagation();
    const offset=Math.max(0,drag.offset+dy*.72);shell.style.transform=`translateY(${offset}px)`;backdrop.style.opacity=String(Math.max(.15,1-offset/shell.clientHeight));
  },{passive:false});
  const end=(event,cancelled=false)=>{
    if(!drag||drag.id!==event.pointerId)return;const d=drag;drag=null;if(!d.moving)return;
    event.preventDefault();if(shell.hasPointerCapture(event.pointerId))shell.releasePointerCapture(event.pointerId);
    const dy=(event.clientY-d.start)/scale();
    // Deliberate distance only: a short, fast pull cannot dismiss the card.
    if(!cancelled&&dy>Math.max(170,shell.clientHeight*.24))dismiss();
    else{const returning=shell;returning.dataset.state='returning';void animateTo(returning,{transform:'translateY(0)'},460,'cubic-bezier(.22,1,.36,1)').then(done=>{if(done&&returning.isConnected){returning.style.transform='none';returning.dataset.state='open';}});void animateTo(backdrop,{opacity:'1'},460,'cubic-bezier(.22,1,.36,1)');}
    setTimeout(()=>{dragged=false;},0);
  };
  root.addEventListener('pointerup',end);root.addEventListener('pointercancel',event=>end(event,true));
  addEventListener('popstate',event=>{
    if(!panel||!isActive())return;
    if(priceDetails.isOpen&&!event.state?.kmPrice){
      if(event.state?.kmSession===sessionKey&&event.state.kmDepth===views.length){void priceDetails.close();return;}
      void priceDetails.close({immediate:true,focus:false});
    }
    if(event.state?.kmPrice&&!priceDetails.isOpen&&event.state.kmSession===sessionKey&&event.state.kmDepth===views.length){priceDetails.open({item:product,surface:panel,trigger:panel.querySelector('[data-km-price]')});return;}
    if(event.state?.kmSession===sessionKey&&event.state.kmDepth<=views.length)restore(event.state.kmDepth);
    else restore(0);
  });
  addEventListener('hashchange',()=>{if(panel&&isActive()&&!(catalog?.routePrefix?location.hash.startsWith('#'+catalog.routePrefix+'/'):/^#(?:product|lavka-product)\//.test(location.hash)))restore(0);});
  return{open,close,sync,get isOpen(){return !!panel;},get productId(){return product?.id||null;}};
}
