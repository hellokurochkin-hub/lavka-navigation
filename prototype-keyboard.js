// Desktop presentation only. Real touch devices keep the browser/OS keyboard.
export function setupPrototypeKeyboard(screen=document.querySelector('.viewport')){
 if(!screen||screen.querySelector('.prototype-keyboard'))return;
 const sheet=document.createElement('section');
 sheet.className='prototype-keyboard';sheet.hidden=true;
 sheet.setAttribute('aria-label','Экранная клавиатура — имитация iOS');
 screen.append(sheet);
 const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./prototype-keyboard.css',import.meta.url);if(![...document.querySelectorAll('link[rel=stylesheet]')].some(link=>link.href===css.href))document.head.append(css);
 const root=document.documentElement,fine=matchMedia('(pointer:fine)');
 let field=null,language='ru',shift=false,numeric=false,symbols=false;
 const layouts={ru:['йцукенгшщзх','фывапролджэ','ячсмитьбю'],en:['qwertyuiop','asdfghjkl','zxcvbnm'],number:['1234567890','-/:;()₽&@"','.,?!\''],symbols:['[]{}#%^*+=','_\\|~<>€£$•','.,?!\'']};
 for(const input of screen.querySelectorAll('input[type=search]')){
  input.setAttribute('inputmode','search');input.setAttribute('enterkeyhint','search');input.setAttribute('autocapitalize','off');input.spellcheck=false;
 }
 const editable=target=>target?.closest?.('textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range]):not([type=hidden])');
 const allowed=()=>fine.matches&&!root.classList.contains('phone-preview');
 const close=()=>{sheet.hidden=true;screen.classList.remove('prototype-keyboard-open');field=null;};
 function key(label,value=label,kind='letter'){
  const button=document.createElement('button');button.type='button';button.className=`keyboard-key keyboard-key--${kind}`;
  button.textContent=label;button.dataset.key=value;return button;
 }
 function draw(){
  const rows=(numeric?(symbols?layouts.symbols:layouts.number):layouts[language]).map((letters,index)=>{
   const row=document.createElement('div');row.className=`keyboard-row keyboard-row--${index+1}`;
   if(index===2)row.append(key(numeric?(symbols?'123':'#+='):'⇧',numeric?'symbols':'shift','utility'));
   for(const letter of letters)row.append(key(shift&&!numeric?letter.toUpperCase():letter));
   if(index===2)row.append(key('⌫','backspace','utility'));
   return row;
  });
  const bottom=document.createElement('div');bottom.className='keyboard-row keyboard-row--bottom';
  bottom.append(key(numeric?(language==='ru'?'АБВ':'ABC'):'123','numbers','utility'),key(language==='ru'?'пробел':'space','space','space'),key(field?.type==='search'?'Найти':'Готово','enter','enter'));
  const footer=document.createElement('div');footer.className='keyboard-footer';
  footer.append(key(language==='ru'?'RU / EN':'EN / RU','language','language'),key('⌄','dismiss','dismiss'));
  const indicator=document.createElement('span');indicator.className='keyboard-home-indicator';indicator.setAttribute('aria-hidden','true');
  sheet.replaceChildren(...rows,bottom,footer,indicator);
  sheet.querySelector('[data-key=backspace]').setAttribute('aria-label','Удалить символ');
  sheet.querySelector('[data-key=dismiss]').setAttribute('aria-label','Скрыть клавиатуру');
  const shiftKey=sheet.querySelector('[data-key=shift]');if(shiftKey){shiftKey.setAttribute('aria-label','Заглавные буквы');shiftKey.setAttribute('aria-pressed',String(shift));}
 }
 function replaceSelection(text,backspace=false){
  if(!field)return;
  const start=field.selectionStart??field.value.length,end=field.selectionEnd??start;
  const from=backspace&&start===end?Math.max(0,start-1):start;
  field.value=field.value.slice(0,from)+text+field.value.slice(end);
  try{field.setSelectionRange(from+text.length,from+text.length);}catch{/* Some native input types have no selection API. */}
  field.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:backspace?'deleteContentBackward':'insertText',data:text||null}));
 }
 screen.addEventListener('focusin',event=>{
  const input=editable(event.target);
  if(!allowed()||!input||input.disabled||input.readOnly||input.closest('[inert],[hidden]'))return;
  field=input;shift=false;numeric=/^(number|tel)$/.test(input.type);draw();sheet.hidden=false;screen.classList.add('prototype-keyboard-open');
 });
 screen.addEventListener('focusout',()=>queueMicrotask(()=>{if(field&&document.activeElement!==field&&!sheet.contains(document.activeElement))close();}));
 sheet.addEventListener('pointerdown',event=>event.preventDefault());
 sheet.addEventListener('click',event=>{
  const button=event.target.closest('[data-key]');if(!button||!field)return;
  switch(button.dataset.key){
   case 'shift':shift=!shift;draw();break;
   case 'numbers':numeric=!numeric;symbols=false;draw();break;
   case 'symbols':symbols=!symbols;draw();break;
   case 'language':language=language==='ru'?'en':'ru';numeric=false;draw();break;
   case 'backspace':replaceSelection('',true);break;
   case 'space':replaceSelection(' ');break;
   case 'dismiss':field.blur();close();break;
   case 'enter':{const input=field;input.dispatchEvent(new Event('change',{bubbles:true}));input.blur();close();input.form?.requestSubmit();break;}
   default:replaceSelection(button.dataset.key);if(shift){shift=false;draw();}
  }
 });
 document.addEventListener('pointerdown',event=>{if(field&&!sheet.contains(event.target)&&event.target!==field&&!editable(event.target)){field.blur();close();}},{capture:true,passive:true});
 screen.addEventListener('keydown',event=>{if(event.key==='Escape'&&field){field.blur();close();}});
 fine.addEventListener('change',()=>{if(!allowed())close();});
 new MutationObserver(()=>{if(!allowed())close();}).observe(root,{attributes:true,attributeFilter:['class']});
}
