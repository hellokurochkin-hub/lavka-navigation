const normalize = value => value.toLowerCase().replace(/ё/g,'е').trim();
export function searchSuggestions(query, products, categories = []) {
  const key = normalize(query);
  const options = [...categories.map(c => c.query), ...products.map(p => p.name)];
  const matches = options.filter(value => !key || normalize(value).includes(key) || (/чехл/.test(key) && /чехол/.test(normalize(value))));
  return [...new Set(matches)].slice(0, 5);
}

// Shop-root actions persist as the dark header collapses into floating controls.
// Search results step back within a shop; an ad landing closes through the dock.
// Suggest is a separate input page: Back dismisses it, Share stays on the right.
export function shopHeaderActions(shopRoot, {glass=false,bottomClose=false,adModal=false,searching=false,promotionLanding=false,listing=false,navbarExit=false}={}) {
 if(navbarExit)return {back:true,action:'share'};
 if(searching)return {back:true,action:'share'};
 if(adModal)return {back:false,action:'close'};
 if(promotionLanding&&!searching)return {back:false,action:'share'};
 return {back:listing&&!shopRoot, action: shopRoot && !(glass && bottomClose) ? 'close' : 'share'};
}

export function isPromotedShopVisit(state,storeID) {
 return Boolean(state?.promotionSource?.storeID && state.promotionSource.storeID!==storeID);
}

// The dock Cross exits the entire shop from any page, including search results.
// Back belongs to the upper navigation; transient layers dismiss first.
export function shopCloseAction(view,{searching=false,layerOpen=false,promoted=false}={}) {
 if(searching||layerOpen)return 'back';
 if(promoted)return 'previous-shop';
 return 'market';
}

// Navbar hypothesis: tab roots close the shop; nested destinations step back.
// An advertising landing is the first level of the newly opened shop.
export function shopNavbarBackAction(view,{searching=false,layerOpen=false,promoted=false,promotionLanding=false}={}) {
 if(searching||layerOpen||(view==='listing'&&!promotionLanding))return 'back';
 return promoted?'previous-shop':'market';
}

// Search opens a white listing page; its owning tab and product scope are independent.
export function shopSearchPage() { return 'listing'; }

// Each store owns this memory. Tab switches resume its last page, not its root.
export function createShopTabState() {
 const routes=new Map();
 return {
  save({view,query='',tab='catalog',sorted=false}) {
   const owner=shopSearchTab(view,tab);
   routes.set(owner,{view,query,tab:owner,sorted});
  },
  read(tab) { return {...(routes.get(tab)||{view:tab,query:'',tab,sorted:false})}; },
  clear() { routes.clear(); }
 };
}
export function shopSearchTab(view, owner='catalog') {
 const tab=view==='listing'?owner:view;
 return ['favorites','cart','discounts','reviews'].includes(tab)?tab:'catalog';
}
export function shopSearchPlaceholder() { return 'Найти в магазине'; }
export function shopRouteHash(store,view,query='',tab='catalog') {
 const params=new URLSearchParams();
 if(view==='listing') {
  if(query)params.set('q',query);
  if(shopSearchTab(view,tab)!=='catalog')params.set('tab',shopSearchTab(view,tab));
 }
 return '#'+store+'/'+view+(params.size?'?'+params:'');
}
export function parseShopRoute(hash,store) {
 const [path,search='']=hash.split('?');
 if(!path.startsWith('#'+store+'/'))return null;
 let view=path.slice(store.length+2);
 if(!['catalog','listing','favorites','cart','discounts','reviews'].includes(view))return null;
 const params=new URLSearchParams(search),query=params.get('q')||'';
 // Upgrade links created by the former in-place section search.
 const tab=shopSearchTab(view,params.get('tab'));
 if(query)view='listing';
 return {view,query:view==='listing'?query:'',tab};
}
export function searchScopeProducts(view, products, {favorites=new Set(),cartIDs=new Set(),reviewIDs=new Set()}={}) {
 if(view==='favorites')return products.filter(p=>favorites.has(p.id));
 if(view==='cart')return products.filter(p=>cartIDs.has(p.id));
 if(view==='reviews')return products.filter(p=>reviewIDs.has(p.id));
 if(view==='discounts')return products.filter(p=>p.promoPercent>0||p.regularPrice>p.price);
 return products;
}
export function searchShopProducts(query, products) {
 const words=normalize(query).split(/\s+/).filter(Boolean);
 return products.filter(p=>{
  const text=normalize([p.name,p.brand,p.category,p.keywords].filter(Boolean).join(' '));
  return words.every(word=>text.includes(word)||(/чехл/.test(word)&&/чехол/.test(text)));
 });
}
