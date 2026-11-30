// Browser geometry only. Pinch zoom must not resize/reflow the application.
export function phoneViewport({layoutHeight, visualHeight=layoutHeight, offsetTop=0, scale=1, editing=false}={}) {
  if (!Number.isFinite(layoutHeight) || layoutHeight <= 0 || Math.abs(scale-1) > .02) return null;
  const height = Math.min(layoutHeight, Number.isFinite(visualHeight) && visualHeight > 0 ? visualHeight : layoutHeight);
  return {
    height,
    top: Math.max(0, Number.isFinite(offsetTop) ? offsetTop : 0),
    keyboard: editing && layoutHeight-height > 120,
  };
}
