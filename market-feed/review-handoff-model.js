export const clamp = (value,min=0,max=1)=>Math.max(min,Math.min(max,value));
export const HANDOFF_PEEK=60;
// Distance, not velocity: the gesture is deliberately longer than a page swipe.
export const handoffThreshold = height=>Math.max(300,height*.42);
// Inverse resistance keeps a new grab continuous while the previous pull settles.
export const handoffDistance=(lift,height)=>Math.max(0,lift)/Math.max(.001,.55-Math.max(0,lift)/(height*.55));
export function handoffProgress(distance,height){
 const raw=Math.max(0,distance),progress=clamp(raw/handoffThreshold(height));
 return {progress,armed:raw>=handoffThreshold(height),lift:raw*.55/(1+raw/(height*.55)),blur:6*(1-progress)};
}
export const canHandoff = ({enabled,collection,index,count})=>enabled&&collection!=='general'&&count>0&&index===count-1;
