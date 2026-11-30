// The existing Lavka favorites metadata composition, reused for the ON stores.
// Figma 2169:139291, grid-app-k+ / grid_full. Fallback values are design fixtures.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count=n=>Number(n)>=1000?new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n):esc(n);
const icon=name=>`<img src="assets/navigation/favorites-${name}.svg" width="12" height="12" alt="">`;
export function renderFavoriteMeta(p){
 const rating=p.rating??4.5,ratings=p.ratingCount??56000,bought=p.bought??10000;
 const [date,...delivery]=(p.favoriteDelivery||p.delivery||'Завтра, по клику · ПВЗ').split(',');
 return `<div class="fb-favorite-meta"><p class="favorite-meta">${icon('37131')}<b>${esc(rating)}</b><span>(${count(ratings)}) · ${count(bought)} купили</span></p><p class="favorite-delivery">${icon('74405')}<span><b>${esc(date)}</b><span>${delivery.length?', '+esc(delivery.join(',').trim()):''}</span></span></p></div>`;
}
