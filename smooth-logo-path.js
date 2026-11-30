// Equal-corner subset of figma-squircle (MIT, Tien Pham).
// See references/figma-squircle-LICENSE.txt. Figma clamps smoothing when radius fills half the box.
export function smoothLogoPath(size, radius, smoothing = 0.6) {
  return smoothRectPath(size,size,radius,smoothing);
}
export function smoothRectPath(width,height,radius,smoothing=0.6) {
  const size=Math.min(width,height);
  const r = Math.max(0, Math.min(radius, size / 2));
  if (!r) return `M 0 0 H ${width} V ${height} H 0 Z`;
  const s = Math.min(Math.max(0, smoothing), 1, size / (2 * r) - 1);
  const p = (1 + s) * r;
  const arc = Math.sin(Math.PI / 4 * (1 - s)) * r * Math.SQRT2;
  const c = r * Math.tan(Math.PI / 8 * s) * Math.cos(Math.PI / 4 * s);
  const d = c * Math.tan(Math.PI / 4 * s);
  const b = (p - arc - c - d) / 3, a = 2 * b;
  return `M ${width-p} 0 c ${a} 0 ${a+b} 0 ${a+b+c} ${d} a ${r} ${r} 0 0 1 ${arc} ${arc} c ${d} ${c} ${d} ${b+c} ${d} ${a+b+c}
    L ${width} ${height-p} c 0 ${a} 0 ${a+b} ${-d} ${a+b+c} a ${r} ${r} 0 0 1 ${-arc} ${arc} c ${-c} ${d} ${-b-c} ${d} ${-a-b-c} ${d}
    L ${p} ${height} c ${-a} 0 ${-a-b} 0 ${-a-b-c} ${-d} a ${r} ${r} 0 0 1 ${-arc} ${-arc} c ${-d} ${-c} ${-d} ${-b-c} ${-d} ${-a-b-c}
    L 0 ${p} c 0 ${-a} 0 ${-a-b} ${d} ${-a-b-c} a ${r} ${r} 0 0 1 ${arc} ${-arc} c ${c} ${-d} ${b+c} ${-d} ${a+b+c} ${-d} Z`.replace(/\s+/g, ' ');
}
