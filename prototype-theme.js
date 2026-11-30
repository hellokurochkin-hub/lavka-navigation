// Original theme-specific Figma assets. Never invert product imagery.
const darkAssets={
 'catalog-imgTime':'fc84b','catalog-imgLevels':'2cfa7','catalog-img16PxI16SearchThin':'fc8ea',
 'catalog-img24PxI24ShopFilled':'35752','cart-img24PxI24ShopFilled':'0ecc3',
 'catalog-img24PxI24HeartFilled':'f7c31','catalog-img24PxI24NavBasketFilled':'59349',
 'cart-img24PxI24NavBasketFilled':'cf451','catalog-imgActive':'349a1',
 'added-img16PxI16Minus':'9dd86','added-img16PxI16Plus':'5611b',
 'cart-img12PxI12CardFilled':'4b01f','update-104040-img12PxI12ChevronRight':'331bf',
 'cart-img24PxI24Bin':'39c91','update-104080-img24PxI24RefShareProject':'bfe27',
 'cart-img12PxI12ChevronDown':'0c88b','cart-img':'c3cc7',
 'update-104078-imgIconSplit':'3b841','update-104078-imgIcon':'2a052','update-104078-imgIconSettings16':'b768a',
};
const pairs=Object.entries(darkAssets).map(([light,dark])=>[`assets/figma/${light}.svg`,`assets/figma/final/${dark}.svg?v=23`]);
export function syncThemeAssets() {
 const phone=document.querySelector('#phone'),dark=phone.dataset.theme==='dark';
 for(const img of phone.querySelectorAll('img')) {
   const path=img.getAttribute('src'),pair=pairs.find(p=>p.includes(path));
   if(pair&&path!==pair[dark?1:0])img.setAttribute('src',pair[dark?1:0]);
 }
}
export function setupTheme() {
 // Theme selection is temporarily disabled, including previously saved dark mode.
 document.querySelector('#phone').dataset.theme='light';
 document.querySelector('meta[name="theme-color"]').content='#ffffff';
 syncThemeAssets();
}
