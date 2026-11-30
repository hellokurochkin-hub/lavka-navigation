// Figma jWFyXDasOq6sDIRj1gDzor / 2581:41122. Search data stays scoped to this shop/tab.
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const highlight=(text,value)=>{
 const at=text.toLocaleLowerCase().indexOf(value.toLocaleLowerCase());
 return at<0?esc(text):esc(text.slice(0,at))+'<strong>'+esc(text.slice(at,at+value.length))+'</strong>'+esc(text.slice(at+value.length));
};
const keyboards=new WeakSet();
function adaptKeyboard(phone){
 const keyboard=phone?.querySelector('.prototype-keyboard');if(!keyboard||keyboards.has(keyboard))return;
 keyboards.add(keyboard);
 const field=()=>phone.querySelector('.fabrika-app:not([hidden])[data-searching=true] .fb-search input');
 const sync=()=>{if(keyboard.hidden||keyboard.querySelector('.fb-keyboard-accessory')||!field())return;const row=document.createElement('div');row.className='fb-keyboard-accessory';const word=document.createElement('span');word.textContent=field().value;row.append(word);keyboard.prepend(row);};
 new MutationObserver(sync).observe(keyboard,{childList:true});
 phone.addEventListener('input',()=>{const word=keyboard.querySelector('.fb-keyboard-accessory span');if(word&&field())word.textContent=field().value;});
}
export function createShopSuggest({root,profile,getTab,refresh}){
 adaptKeyboard(root.closest('#phone'));
 const key='shop-suggest:'+profile.id;
 let histories={};try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&typeof saved==='object'&&!Array.isArray(saved))histories=saved;}catch{}
 const history=()=>Array.isArray(histories[getTab()])?histories[getTab()].filter(x=>typeof x==='string'):[];
 const save=list=>{histories[getTab()]=list;try{localStorage.setItem(key,JSON.stringify(histories));}catch{}};
 return {
  open(){},
  record(value){if(value)save([value,...history().filter(x=>x!==value)].slice(0,18));},
  markup({value,items,chips,adModal}){
   const text=value.trim(),rows=text?items:[...new Set([...history(),...items])].slice(0,5);
   return `<div class="fb-suggest-chips" data-native-scroll data-scroll-axis="x">${chips.map(t=>`<button type="button" data-fb-suggest="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="fb-suggest-results">${rows.map(t=>`<button type="button" data-fb-suggest="${esc(t)}">${highlight(t,text)}</button>`).join('')}${rows.length?'':`<button type="button" data-fb-suggest="${esc(text)}">Искать «${esc(text)}»</button>`}</div>`;
  }
 };
}
