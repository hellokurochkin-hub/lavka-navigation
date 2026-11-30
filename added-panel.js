import {animateFrom, cancelMotion, reducedMotion} from './motion.js?v=43';

// Animate the panel itself: its height moves the meter above it while the
// absolutely positioned tab bar stays still. Keep content mounted until exit.
export function createAddedPanel({dock,panel,meter}) {
  const caption=meter.querySelector('.dm-caption');
  let target=null,revision=0;
  function settle(open) {
    panel.hidden=!open;panel.inert=!open;
    panel.style.height=open?'':'0px';
    Object.assign(caption.style,{height:open?'0px':'14px',marginTop:open?'0px':'8px',opacity:open?'0':'1'});
    dock.dataset.panelMotion=open?'open':'closed';
  }
  function setOpen(open,{immediate=false}={}) {
    if(target===open&&!immediate)return;
    target=open;const version=++revision;
    const before=panel.hidden?0:parseFloat(getComputedStyle(panel).height);
    const oldCaption=getComputedStyle(caption);
    const fromCaption={height:oldCaption.height,marginTop:oldCaption.marginTop,opacity:oldCaption.opacity};
    cancelMotion(caption);
    // A simultaneous free → paid morph can still own the meter's height.
    // Transfer its visible caption space to this transition before releasing it,
    // so finishing that older morph cannot cause a delayed 22px jump.
    if(!['free','fixed'].includes(meter.dataset.variant)&&meter.style.height) {
      const style=getComputedStyle(meter);
      const base=parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+meter.querySelector('.dm-shell').offsetHeight;
      const space=Math.max(0,Math.min(22,parseFloat(style.height)-base));
      cancelMotion(meter);meter.style.height='';
      Object.assign(fromCaption,{height:(space*14/22)+'px',marginTop:(space*8/22)+'px'});
      Object.assign(caption.style,fromCaption);
    }
    cancelMotion(panel);
    dock.classList.toggle('has-product',open);
    if(immediate||reducedMotion()){settle(open);return;}
    panel.hidden=false;panel.inert=!open;panel.style.height=before+'px';
    const after=open?panel.scrollHeight:0;
    const duration=360;
    dock.dataset.panelMotion=open?'opening':'closing';
    void Promise.all([
      animateFrom(panel,{height:before+'px'},{height:after+'px'},duration),
      animateFrom(caption,fromCaption,{height:open?'0px':'14px',marginTop:open?'0px':'8px',opacity:open?'0':'1'},duration),
    ]).then(()=>{if(revision===version)settle(open);});
  }
  setOpen(false,{immediate:true});
  return {setOpen};
}
