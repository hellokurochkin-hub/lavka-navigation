// Local web adapter of Сниппеты К+ → grid-app-k+ / themes=grid_full.
// Figma: 7hlczqvz9K5VYf9SvSxuiz, instance4096:56259, component1466:46871.
// This is not an import of native Market UIKit.
const assets='search/assets/snippets/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,size)=>`<img src="${assets}${name}.svg" width="${size}" height="${size}" alt="">`;
const number=n=>Math.round(n).toLocaleString('ru-RU');
const count=n=>Number(n)>=1000?new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n):esc(n);
export function renderGridAppK(p,index=0,{variant="grid_full"}={}){
 const isFeed=variant==="grid_feed";
 const [deliveryDate,...deliveryParts]=(p.delivery||'').split(',');
 const deliveryMeta=deliveryParts.join(',').replace(/По клику/i,'по клику');
 return `<article class="search-card market-snippet${isFeed?' market-snippet--feed':''}" data-product="${esc(p.id)}" data-figma-file="${isFeed?'ATlyEj1mHFxS7H5KfnHA3D':'7hlczqvz9K5VYf9SvSxuiz'}" data-figma-component="${isFeed?'8002:1315':'1466:46871'}" data-figma-variant="${variant}" data-corner-radius="18">
  <div class="snippet-gallery">
   <div class="product-media">
    <a class="product-link" data-corner-radius="13" href="${esc(p.sourceUrl)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} — на Маркете"><img src="${esc(p.image)}" alt="${esc(p.title)}" width="174" height="232" ${index>5?'loading="lazy"':''}></a>
    <button type="button" class="favorite" data-favorite="${esc(p.id)}" aria-label="В избранное: ${esc(p.title)}" aria-pressed="false">${icon('53526',24)}</button>
    ${isFeed?'':`<button type="button" class="basket" data-add="${esc(p.id)}" aria-label="Добавить: ${esc(p.title)}"><span class="snippet-basket-shape" data-corner-radius="13" data-figma-shape='{"corners":[13,13,13,13],"smoothing":0.6,"paintLayer":true}' aria-hidden="true"><span class="snippet-basket-fill" data-corner-radius="11" data-figma-shape='{"corners":[11,11,11,11],"smoothing":0.6,"paintLayer":true}'></span></span>${icon('9137c',24)}<span class="quantity count-badge" hidden></span></button>`}
   </div>
   <div class="pagination" aria-hidden="true">${icon('067fc',5)}${icon('df431',3)}${icon('fabad',3)}${icon('fabad',3)}</div>
  </div>
  <div class="product-copy">
   ${isFeed?`<div class="snippet-description"><p class="product-title">${esc(p.title)}</p></div>`:''}
   <div class="snippet-offer">
    <div class="product-price"><strong class="money"><span class="money-value">${number(p.price)}</span><span class="currency">₽</span></strong><span class="pay">${icon('3f46e',12)}<span>Пэй</span></span></div>
    ${isFeed?'':`<div class="snippet-split"><span class="split-value"><b>4</b>${icon('f0801',8)}<b>${number(Math.ceil(p.price/4))}</b><strong>₽</strong></span><span class="split-label">в сплит</span><span class="sr-only">Сценарный расчёт</span></div>`}
   </div>
   ${isFeed?'':`<div class="snippet-description"><p class="product-title">${esc(p.title)}</p></div>`}
   <div class="snippet-meta">
    ${!isFeed&&p.rating?`<div class="rating">${icon('300bd',12)}<b>${p.rating.toFixed(1)}</b><span class="rating-count">(${count(p.ratingCount)})</span>${p.bought?`<span class="rating-dot">·</span><span>${count(p.bought)} купили</span>`:''}</div>`:''}
    ${!isFeed&&p.delivery?`<div class="delivery">${icon('537d9',12)}<b>${esc(deliveryDate)}</b>${deliveryMeta?`<span>, ${esc(deliveryMeta)}</span>`:''}</div>`:''}
    ${p.isLavka?`<div class="lavka-seller" data-node-id="I1466:46885;1466:46847;6985:32490"><img src="${assets}d3acc.svg" width="16" height="16" alt=""><span>Яндекс Лавка</span></div>`:''}
   </div>
  </div>
 </article>`;
}
