if(new URL(location.href).searchParams.has('embedded')){
 addEventListener('message',event=>{if(event.origin===location.origin&&event.source===parent&&event.data?.type==='prototype-glass')document.documentElement.dataset.glassTabbar=String(event.data.enabled===true);});
 document.addEventListener('click',e=>{const b=e.target.closest('.home-shortcuts button,[data-tab="grocery"]');if(b&&(b.textContent.trim()==='Лавка'||b.dataset.tab==='grocery'))parent.postMessage({type:'open-selected-shop'},location.origin);});
 const ready=()=>{if(document.documentElement.dataset.prototypeState==='ready')parent.postMessage({type:'market-ready'},location.origin);};
 new MutationObserver(ready).observe(document.documentElement,{attributes:true,attributeFilter:['data-prototype-state']});ready();
}
