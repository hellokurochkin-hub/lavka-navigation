import {meterTarget} from './delivery-state.js';
import {money} from './model.js?v=30';
import {MOTION, animateFrom, animateTo, cancelMotion, reducedMotion} from './motion.js?v=43';
import {animateProgress,setProgress,cancelProgress,animateSegmentExit,cancelSegmentExit} from './lottie-meter.js?v=44';
import {setMeterCopy} from './meter-copy.js';

// One component for Figma .lavka-delivery-progress / 14375:184938.
// Surface changes layout only; pricing, state and motion are shared.
const nodes={shop:{steps:'14375:184939',two:'14375:185323',last:'14375:185381',free:'14375:185483',fixed:'14375:188144'},cart:{steps:'14375:184937',two:'14375:185562',last:'14375:185620',free:'14375:185677',fixed:'14375:188181'}};
const amount=value=>`<span class="dm-money"><span>${money(value).replace(/ ₽$/,'')}</span><span class="dm-currency">₽</span></span>`;
const hint=d=>d.nextFee===0?`ещё ${amount(d.remaining)} до бесплатной`:`ещё ${amount(d.remaining)}, и будет ${amount(d.nextFee)}`;
// Caption overrides from Figma 14442:51424; cart keeps its own summary layout.
const shopCaption=d=>d.nextFee===0?`Ещё ${amount(d.remaining)} до бесплатной доставки`:`Ещё ${amount(d.remaining)} и доставка будет ${amount(d.nextFee)}`;
const courier=(size,surface='shop')=>`<span class="dm-courier dm-courier-${size}"><img class="theme-light-asset" src="${size===12&&surface==='cart'?'assets/lavka-cart-2026-11-26/courier.svg':`assets/figma/final/${size===12?'4e2fb':'783a1'}.svg?v=23`}" width="${size}" height="${size}" alt=""><img class="theme-dark-asset" src="assets/figma/final/${size===12?'f4034':'42ace'}.svg?v=23" width="${size}" height="${size}" alt=""></span>`;
const compact=t=>t.variant==='free'||t.variant==='fixed';
export {meterTarget,cartMeterTarget} from './delivery-state.js';
export function createDeliveryMeter(root,{surface='shop',deliveryTime=null}={}) {
  root.classList.add('delivery-meter');root.dataset.surface=surface;
  root.innerHTML=`<span class="dm-paid" aria-hidden="true"><span class="dm-summary">${courier(12,surface)}<span class="dm-summary-copy"></span></span><span class="dm-shell">${courier(14)}<span class="dm-bar"><span class="dm-price"></span><span class="dm-track"><span class="dm-fill"></span></span><span class="dm-next"></span><span class="dm-dot"></span><span class="dm-track dm-tail"></span><span class="dm-end">${amount(0)}</span></span></span><span class="dm-caption"><span class="dm-caption-copy"></span></span></span><span class="dm-badge" aria-hidden="true">${courier(14)}<span class="dm-badge-text"></span></span>`;
  const $=s=>root.querySelector(s),paid=$('.dm-paid'),badge=$('.dm-badge'),fill=$('.dm-fill'),track=fill.parentElement;
  const price=$('.dm-price'),next=$('.dm-next'),dot=$('.dm-dot'),tail=$('.dm-tail'),end=$('.dm-end'),summaryCopy=$('.dm-summary-copy'),caption=$('.dm-caption'),captionCopy=$('.dm-caption-copy');
  let goal=meterTarget(0),shown=goal,running=false,phase='idle',revision=0;
  const setPhase=value=>{phase=value;root.dataset.motionPhase=value;};
  const geometry=el=>({x:el.offsetLeft,y:el.offsetTop,width:el.offsetWidth,height:el.offsetHeight});
  function apply(target,progress=null,{animateText=false}={}) {
    shown=target;root.dataset.meterStage=String(target.stage);root.dataset.variant=target.variant;root.dataset.nodeId=nodes[surface][target.variant];root.classList.toggle('is-free',target.variant==='free');
    if(root.tagName==='BUTTON')root.disabled=target.variant==='fixed';
    const feeHTML=amount(target.delivery.fee),nextHTML=amount(target.delivery.nextFee??0),copies=[];
    if(price.innerHTML!==feeHTML)price.innerHTML=feeHTML;
    if(next.innerHTML!==nextHTML)next.innerHTML=nextHTML;
    if(!compact(target)){
      copies.push(setMeterCopy(summaryCopy,`<span class="dm-title">Доставка ${feeHTML}</span><span class="dm-separator"> · </span><span class="dm-hint">${hint(target.delivery)}</span>`,{animate:animateText}));
      copies.push(setMeterCopy(captionCopy,shopCaption(target.delivery),{animate:animateText}));
    }
    $('.dm-badge-text').innerHTML=target.variant==='free'?`Бесплатная доставка · ${deliveryTime||'от 15 мин'}`:`Доставка ${amount(target.delivery.fee)} · от 15–30 мин`;
    if(progress!==null)setProgress(fill,progress);
    const d=target.delivery,plainHint=d.nextFee===0?`Ещё ${money(d.remaining)} до бесплатной доставки`:`Ещё ${money(d.remaining)} и доставка будет ${money(d.nextFee)}`;
    root.setAttribute('aria-label',compact(target)?$('.dm-badge-text').textContent:`Доставка ${money(d.fee)} · ${plainHint}`);
    return copies;
  }
  function settle(target) {
    for(const el of [root,...root.querySelectorAll('*')])cancelMotion(el);
    for(const el of [summaryCopy,captionCopy])setMeterCopy(el,el.innerHTML);
    cancelProgress(fill);
    root.querySelectorAll('.dm-ghost').forEach(el=>{cancelSegmentExit(el);el.remove();});apply(target,target.fill);root.style.height='';
    paid.style.opacity=compact(target)?'0':'1';badge.style.opacity=compact(target)?'1':'0';
    for(const el of [paid,badge,track,price,next,dot,tail,end,summaryCopy,caption])el.style.transform='none';
    setPhase('idle');
  }
  function ghost(el) {
    const b=geometry(el),copy=el.cloneNode(true);copy.classList.add('dm-ghost');
    Object.assign(copy.style,{position:'absolute',left:b.x+'px',top:b.y+'px',width:b.width+'px',height:b.height+'px',display:getComputedStyle(el).display,opacity:getComputedStyle(el).opacity,transform:'none',pointerEvents:'none'});
    el.parentElement.append(copy);return copy;
  }
  async function fillTo(value){setPhase('fill');await animateProgress(fill,value);}
  async function changePaid(target) {
    setPhase('shift');
    const forward=target.stage>shown.stage,changing=target.stage!==shown.stage,parts=[price,next,dot,tail,end];
    const before=new Map([track,...parts].map(el=>[el,geometry(el)]));
    const copies=new Map(parts.filter(el=>el.offsetWidth&&el.textContent).map(el=>[el,{text:el.textContent,copy:ghost(el)}]));
    const oldFill=changing&&forward?document.createElement('span'):null;
    if(oldFill){oldFill.className='dm-ghost dm-lottie-exit';track.append(oldFill);}
    const motions=apply(target,changing?(forward?0:1):null,{animateText:true});
    for(const el of [track,...parts]) {
      const a=before.get(el),b=geometry(el),previous=copies.get(el),from={},to={};
      const moved=a.width&&b.width&&(a.x!==b.x||a.width!==b.width);
      if(moved){from.transform=`translateX(${a.x-b.x}px)${el===track?` scaleX(${a.width/b.width})`:''}`;to.transform='none';}
      if(previous){
        const {text,copy}=previous;
        if(text===el.textContent)copy.remove();
        else{
          motions.push(animateTo(copy,{opacity:'0'},MOTION.cartCopy).finally(()=>copy.remove()));
          from.opacity='0';to.opacity='1';
        }
      }
      // One animation must own both properties. Starting a separate fade would
      // cancel the layout animation and leave its captured translation inline.
      if(Object.keys(to).length)motions.push(animateFrom(el,from,to,moved?MOTION.cartLayout:MOTION.cartCopy));
    }
    if(oldFill)motions.push(animateSegmentExit(oldFill).finally(()=>oldFill.remove()));
    // Start the next fill during the layout change; never mount a prefilled line.
    motions.push(animateProgress(fill,target.fill,{reveal:changing&&!forward}));await Promise.all(motions);
  }
  async function changeCompact(target) {
    setPhase('morph');
    const wasCompact=compact(shown),willCompact=compact(target),before=root.offsetHeight;
    apply(target,willCompact?null:1);const after=root.offsetHeight;
    const motions=[animateFrom(root,{height:before+'px'},{height:after+'px'},MOTION.cartLayout),
      animateFrom(paid,{opacity:wasCompact?'0':'1'},{opacity:willCompact?'0':'1'},MOTION.cartLayout),
      animateFrom(badge,{opacity:wasCompact?'1':'0'},{opacity:willCompact?'1':'0'},MOTION.cartLayout)];
    if(!willCompact)motions.push(animateProgress(fill,target.fill));await Promise.all(motions);root.style.height='';
  }
  async function pump() {
    if(running)return;running=true;
    try {while(true) {
      const version=revision,current=goal;
      if(reducedMotion()||!root.getClientRects().length){settle(current);break;}
      if(compact(shown)||compact(current)) {
        if(!compact(shown)&&current.variant==='free')await fillTo(1);
        if(revision!==version)continue;await changeCompact(current);
      } else if(shown.stage!==current.stage) {
        await fillTo(current.stage>shown.stage?1:0);
        if(revision!==version)continue;await changePaid(current);
      } else await changePaid(current);
      if(revision===version)break;
    }} finally{running=false;setPhase('idle');}
  }
  settle(goal);
  return {update(snapshot,{immediate=false,fixedFee=snapshot.delivery?.fixedFee??null}={}) {
    if(root.dataset.ready&&goal.subtotal===snapshot.subtotal&&goal.fixedFee===fixedFee)return;
    goal=meterTarget(snapshot.subtotal,{fixedFee});revision++;root.dataset.ready='true';root.dataset.targetSubtotal=String(snapshot.subtotal);
    if(immediate||reducedMotion()){settle(goal);return;}
    if(phase==='fill'||phase==='shift'||phase==='morph')cancelProgress(fill);void pump();
  }};
}
const cartMeters=new WeakMap();
export function updateCartDelivery(root,snapshot,options) {
  if(!cartMeters.has(root))cartMeters.set(root,createDeliveryMeter(root,{surface:'cart'}));
  cartMeters.get(root).update(snapshot,options);
}
