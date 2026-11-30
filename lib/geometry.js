export function fitScale({availableWidth, availableHeight, width, height}) {
  if (!(width > 0 && height > 0)) throw new RangeError('Device size must be positive');
  return Math.max(0, Math.min(1, availableWidth / width, availableHeight / height));
}
