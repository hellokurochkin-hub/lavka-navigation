import {DELIVERY_TIERS,deliveryFor} from './model.js?v=30';
export function meterTarget(subtotal,{fixedFee=null}={}) {
  const delivery=fixedFee===null?deliveryFor(subtotal):{fee:fixedFee,nextFee:null,remaining:0,progress:1};
  const stage=DELIVERY_TIERS.findLastIndex(tier=>subtotal>=tier.from),steps=DELIVERY_TIERS.length-1-stage;
  const variant=fixedFee!==null?'fixed':steps===0?'free':steps===1?'last':steps===2?'two':'steps';
  return {stage,fill:delivery.progress,delivery,subtotal,variant,fixedFee};
}
export const cartMeterTarget=meterTarget;
