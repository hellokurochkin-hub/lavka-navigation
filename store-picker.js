// External prototype control; keeps the existing store/loader binding intact.
export function setupStorePicker(select) {
 const container=select.closest('.scenario-store'),trigger=container.querySelector('.scenario-store-trigger'),menu=container.querySelector('[role=listbox]');
 const options=[];
 const appendOption=(option,parent)=>{
  if(option.hidden)return;
  const button=document.createElement('button');button.type='button';button.role='option';button.dataset.value=option.value;button.tabIndex=-1;
  const label=document.createElement('span');label.textContent=option.textContent;
  const check=document.createElement('img');check.src='assets/figma/cart-img20PxI20Check.svg';check.width=20;check.height=20;check.alt='';
  button.append(label,check);parent.append(button);options.push(button);
 };
 for(const child of select.children){
  if(child.tagName==='OPTGROUP'){
   const group=document.createElement('div');group.role='group';group.className='scenario-store-group';group.setAttribute('aria-label',child.label);
   for(const option of child.children)appendOption(option,group);
   menu.append(group);
  }else if(child.tagName==='OPTION')appendOption(child,menu);
 }
 const sync=()=>{const label=select.selectedOptions[0]?.textContent||'Выберите магазин';const selected=options.find(option=>option.dataset.value===select.value)||options.find(option=>option.querySelector('span').textContent===label);trigger.querySelector('span').textContent=label;trigger.setAttribute('aria-label','Магазин: '+label);trigger.disabled=select.disabled;for(const option of options)option.setAttribute('aria-selected',String(option===selected));};
 const close=(focus=false)=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();};
 const open=()=>{if(select.disabled)return;sync();menu.hidden=false;trigger.setAttribute('aria-expanded','true');(options.find(o=>o.getAttribute('aria-selected')==='true')||options[0])?.focus();};
 trigger.addEventListener('click',()=>menu.hidden?open():close());
 trigger.addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();open();}});
 menu.addEventListener('click',event=>{const option=event.target.closest('[role=option]');if(!option||select.disabled)return;close(true);if(select.value!==option.dataset.value){select.value=option.dataset.value;select.dispatchEvent(new Event('change'));sync();}});
 menu.addEventListener('keydown',event=>{const index=options.indexOf(document.activeElement);if(event.key==='Escape'){event.preventDefault();close(true);}else if(event.key==='Tab')close();else if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;options[next].focus();}});
 document.addEventListener('pointerdown',event=>{if(!container.contains(event.target))close();});
 select.addEventListener('change',sync);select.addEventListener('annotationsettled',sync);
 new MutationObserver(()=>{sync();if(select.disabled)close();}).observe(select,{attributes:true,attributeFilter:['disabled']});
 sync();
}
