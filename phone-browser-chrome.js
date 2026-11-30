// The system safe area follows the visible header, not the store's product theme.
export function phoneChromeMode({phone=false,shop=false,darkRoot=false,header='full',searching=false,covered=false}={}) {
  if (!phone || !shop || searching || covered) return 'light';
  if (header === 'compact') return 'viewport';
  return darkRoot && header === 'full' ? 'dark' : 'light';
}

export function setupPhoneBrowserChrome() {
  const html=document.documentElement,phone=document.querySelector('#phone');
  const theme=document.querySelector('meta[name="theme-color"]');
  const update=()=>{
    const root=[...phone.querySelectorAll('.fabrika-app:not([hidden])')].find(node=>!node.inert);
    const mode=phoneChromeMode({
      phone:html.classList.contains('phone-preview'),shop:!!root,
      darkRoot:root?.dataset.shopRootHeader==='true',header:root?.dataset.header,
      searching:root?.dataset.searching==='true',covered:phone.classList.contains('km-open'),
    });
    if(html.dataset.phoneChrome!==mode)html.dataset.phoneChrome=mode;
    const color=mode==='dark'?'#191817':'#ffffff';
    if(theme.content!==color)theme.content=color;
  };
  new MutationObserver(records=>{
    if(records.some(({target})=>target===phone||target.matches('.fabrika-app')))update();
  }).observe(phone,{subtree:true,attributes:true,attributeFilter:['hidden','inert','class','data-header','data-shop-root-header','data-searching']});
  new MutationObserver(update).observe(html,{attributes:true,attributeFilter:['class']});
  update();
}
