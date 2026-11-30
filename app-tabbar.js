// Local browser composition of Figma sample_bottom 8034:7239; not a native DS import.
const tabs=[['home','Главная',24],['grocery','Лавка',24],['pay','Пэй',49],['favorite','Избранное',24],['basket','Корзина',24],['profile','Профиль',24]];
export function renderAppTabbar(assetPath='assets/tabbar') {
 return `<nav class="app-tabbar" aria-label="Разделы Маркета" data-visible="false" aria-hidden="true" inert data-node-id="8034:7239"><div class="app-tabbar-row">${tabs.map(([id,label,width])=>`<button type="button" data-tab="${id}" aria-label="${label}"${id==='home'?' aria-current="page"':''}><span class="app-tab-glyph" style="width:${width}px;--tab-glyph:url('${assetPath}/${id}.svg')"><img src="${assetPath}/${id}.svg" width="${width}" height="24" alt=""></span></button>`).join('')}</div><div class="app-tabbar-safe-area" aria-hidden="true"></div></nav>`;
}
