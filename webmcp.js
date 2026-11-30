export function registerPrototypeTools(actions) {
  const context = document.modelContext;
  if (!context?.registerTool) return;
  const lifetime = new AbortController();
  addEventListener('pagehide',event=>{if(!event.persisted)lifetime.abort();});
  const result = () => ({page:actions.getPage(),...actions.cart.snapshot()});
  const wrap = callback => async input => {if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('Expected an input object');return {content:[{type:'text',text:JSON.stringify(await callback(input))}]};};
  const definitions = [
    {name:'read_catalog_and_cart',description:'Read products matching a query and the current prototype cart.',inputSchema:{type:'object',properties:{query:{type:'string'}},additionalProperties:false},annotations:{readOnlyHint:true},execute:wrap(input=>{if(input.query!==undefined&&typeof input.query!=='string')throw new TypeError('query must be a string');return {products:actions.searchProducts(input.query??''),...result()};})},
    {name:'set_cart_quantity',description:'Set the quantity of an existing prototype product; zero removes it. No real order is placed.',inputSchema:{type:'object',properties:{productId:{type:'string'},quantity:{type:'integer',minimum:0,maximum:99}},required:['productId','quantity'],additionalProperties:false},annotations:{readOnlyHint:false},execute:wrap(input=>{actions.cart.setQuantity(input.productId,input.quantity);actions.setLatest(input.quantity?input.productId:null);actions.render();return result();})},
    {name:'open_prototype_view',description:'Open the catalog, cart or delivery terms inside this prototype.',inputSchema:{type:'object',properties:{view:{type:'string',enum:['catalog','cart','delivery']}},required:['view'],additionalProperties:false},annotations:{readOnlyHint:false},execute:wrap(async input=>{if(!['catalog','cart','delivery'].includes(input.view))throw new TypeError('Unknown view');if(input.view==='delivery')actions.openDelivery();else{await actions.closeDelivery();actions.setPage(input.view);await new Promise(resolve=>requestAnimationFrame(resolve));}return result();})},
  ];
  for(const tool of definitions){try{Promise.resolve(context.registerTool(tool,{signal:lifetime.signal})).catch(error=>console.warn('WebMCP registration unavailable',error));}catch(error){console.warn('WebMCP registration unavailable',error);}}
}
