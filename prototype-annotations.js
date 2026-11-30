// Reused from the external scenario controls in «Обзоры на КМ».
export function setupPrototypeAnnotations() {
  const panel=document.querySelector('.scenario-panel');
  const device=document.querySelector('.device-space');
  if(!panel || !device)return;
  const fit=()=>{
    const root=document.documentElement;
    const sideBySide=!root.classList.contains('phone-preview') && innerWidth>700;
    const width=device.getBoundingClientRect().width;
    const naturalLeft=(root.clientWidth-width)/2;
    const shift=sideBySide?Math.max(0,24+panel.offsetWidth+80-naturalLeft):0;
    root.style.setProperty('--scenario-device-shift',`${shift}px`);
    root.style.setProperty('--scenario-panel-left',`${naturalLeft+shift-80-panel.offsetWidth}px`);
  };
  new ResizeObserver(fit).observe(device);
  addEventListener('resize',fit,{passive:true});
  fit();
}

const transitions=new WeakSet();
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
export function bindAnnotationSwitch(input,apply,{defaultChecked=false,stage=document.querySelector('.device-space'),content=stage?.querySelector('.device')}={}) {
  if(!input||!stage||!content)throw new Error('Annotation requires a switch, stage and presentation content');
  stage.classList.add('annotation-stage');
  let loader=stage.querySelector(':scope > .annotation-loader');
  if(!loader){
    loader=document.createElement('div');loader.className='annotation-loader';loader.hidden=true;
    loader.innerHTML='<span class="prototype-loading-dot" aria-hidden="true"></span><span class="annotation-loading-label">Обновление прототипа</span>';
    loader.setAttribute('role','status');stage.append(loader);
  }
  const isSelect=input.tagName==='SELECT',read=()=>isSelect?input.value:input.checked,write=value=>{if(isSelect)input.value=value;else input.checked=value;};
  let committed=defaultChecked;
  write(defaultChecked);
  const ready=Promise.resolve(apply(defaultChecked));
  async function update(){
    if(transitions.has(stage)){write(committed);return;}
    transitions.add(stage);
    const requested=read(),controls=[...document.querySelectorAll('.scenario-panel input,.scenario-panel select')];
    const disabled=controls.map(control=>control.disabled),wasInert=content.inert;
    controls.forEach(control=>control.disabled=true);content.inert=true;
    content.classList.add('annotation-content');stage.dataset.annotationState='loading';
    stage.setAttribute('aria-busy','true');loader.hidden=false;
    let started;
    let failure;
    try{
      try{
        await paint();started=performance.now();await ready;await apply(requested);committed=requested;
      }catch(error){
        failure=error;write(committed);
        try{await apply(committed);}catch{/* Always restore access to the presentation. */}
      }
      await wait(Math.max(0,1000-(performance.now()-started)));
      loader.hidden=true;stage.dataset.annotationState='revealing';
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        let animation;
        try{
          animation=content.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
          await animation.finished;
        }catch(error){
          // A cancelled reveal does not undo an already applied mode.
          if(error.name!=='AbortError')failure??=error;
        }finally{animation?.cancel();}
      }
    }catch(error){
      failure??=error;
    }finally{
      loader.hidden=true;content.inert=wasInert;
      stage.removeAttribute('aria-busy');stage.dataset.annotationState='idle';
      controls.forEach((control,index)=>control.disabled=disabled[index]);transitions.delete(stage);
    }
    let errorText=document.querySelector('.scenario-error');
    if(failure){
      if(!errorText){errorText=document.createElement('p');errorText.className='scenario-description scenario-error';errorText.setAttribute('role','status');input.closest('.scenario-panel').append(errorText);}
      errorText.textContent='Не удалось переключить. Попробуйте ещё раз.';
    }else errorText?.remove();
    input.dispatchEvent(new CustomEvent('annotationsettled',{detail:{checked:committed,failed:!!failure}}));
  }
  input.addEventListener('change',()=>{void update();});
  return {ready};
}
