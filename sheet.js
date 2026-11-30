import {MOTION, animateFrom, animateTo, cancelMotion} from './motion.js?v=43';

export function createSheet({root, surface, getScale}) {
  let previousFocus, panel, closing = false, dragStart = null, dragged = false;
  function clear(){
    cancelMotion(panel);cancelMotion(root.querySelector('.sheet-backdrop'));
    root.replaceChildren();surface.inert=false;panel=null;closing=false;dragStart=null;
    previousFocus?.isConnected&&previousFocus.focus({preventScroll:true});
  }
  async function close({immediate=false}={}) {
    if(!panel)return;
    if(immediate){clear();return;}
    if(closing)return;
    closing=true;const current=panel;
    await Promise.all([
      animateTo(panel,{transform:'translateY(100%)'},MOTION.sheetClose),
      animateTo(root.querySelector('.sheet-backdrop'),{opacity:'0'},MOTION.sheetClose),
    ]);
    if(panel===current)clear();
  }
  function open({title, subtitle, content, button}) {
    if (panel) return;
    previousFocus = document.activeElement;
    root.innerHTML = `<div class="sheet-overlay"><div class="sheet-backdrop"></div><section class="delivery-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-node-id="14367:144687"><button type="button" class="sheet-grab" aria-label="Закрыть условия доставки"><span></span></button><header class="sheet-heading"><h2 id="sheet-title"></h2></header><div class="sheet-content" data-native-scroll></div><div class="sheet-actions"><button type="button" class="yellow-button" id="sheet-confirm"></button></div><div class="home-indicator" aria-hidden="true"><span></span></div></section></div>`;
    panel = root.querySelector('.delivery-sheet');
    panel.querySelector('h2').textContent=title;
    panel.querySelector('.sheet-content').innerHTML=content;
    panel.querySelector('#sheet-confirm').textContent=button;
    surface.inert=true;
    root.querySelector('.sheet-backdrop').addEventListener('click',close);
    panel.querySelector('#sheet-confirm').addEventListener('click',close);
    const grab=panel.querySelector('.sheet-grab');
    grab.addEventListener('click',()=>{if(!dragged)close();});
    grab.addEventListener('pointerdown',event=>{if(closing)return;cancelMotion(panel);const offset=new DOMMatrixReadOnly(getComputedStyle(panel).transform).m42;dragStart=event.clientY-offset*getScale();dragged=false;grab.setPointerCapture(event.pointerId);});
    grab.addEventListener('pointermove',event=>{if(dragStart!==null&&panel){const distance=(event.clientY-dragStart)/getScale();dragged=dragged||Math.abs(distance)>3;panel.style.transform=`translateY(${Math.max(0,distance)}px)`;}});
    grab.addEventListener('pointerup',event=>{if(dragStart===null)return;const distance=(event.clientY-dragStart)/getScale();dragStart=null;if(distance>55)close();else{void animateTo(panel,{transform:'translateY(0px)'},260);}});
    grab.addEventListener('pointercancel',()=>{dragStart=null;if(panel&&!closing)void animateTo(panel,{transform:'translateY(0px)'},260);});
    panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();}if(event.key==='Tab'){const buttons=[...panel.querySelectorAll('button')];if(event.shiftKey&&document.activeElement===buttons[0]){event.preventDefault();buttons.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===buttons.at(-1)){event.preventDefault();buttons[0].focus();}}});
    const openedPanel=panel;
    void animateFrom(openedPanel,{transform:'translateY(100%)'},{transform:'translateY(0px)'},MOTION.sheetOpen)
      .then(finished=>{if(finished)openedPanel.style.transform='none';});
    void animateFrom(root.querySelector('.sheet-backdrop'),{opacity:'0'},{opacity:'1'},MOTION.sheetOpen);
    panel.querySelector('#sheet-confirm').focus({preventScroll:true});
  }
  return {open,close,get isOpen(){return !!panel;}};
}
