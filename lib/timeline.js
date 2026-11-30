export function createTimeline({tracks, duration, easing, root = document}) {
  const animations = tracks.map(([selector, property, points]) => {
    const element = root.querySelector(selector);
    if (!element) throw new Error(`Missing animation target: ${selector}`);
    const full = [...points];
    if (full.at(-1)[0] < duration) full.push([duration, full.at(-1)[1]]);
    const animation = element.animate(full.map(([time, value]) => ({
      offset: time / duration, [property]: value, easing,
    })), {duration, fill: 'both'});
    animation.pause();
    animation.currentTime = 0;
    return animation;
  });
  return {
    render(time) { for (const animation of animations) animation.currentTime = time; },
    dispose() { for (const animation of animations) animation.cancel(); },
  };
}
