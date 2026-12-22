/**
 * Whether this is an old or basic phone that should show finished pictures instead of the live 3D model.
 * Errs towards 3D: a device that turns out to be too slow is moved to the pictures anyway.
 */
export function isModestDevice(): boolean {
  if (!window.matchMedia("(pointer: coarse)").matches) return false;
  // iPhone X and older cannot go past iOS 16.
  const ios = /(?:iPhone|iPad).* OS (\d+)_/.exec(navigator.userAgent);
  if (ios) return Number(ios[1]) <= 16;
  const { deviceMemory } = navigator as Navigator & { deviceMemory?: number };
  return (deviceMemory ?? 8) <= 3 || navigator.hardwareConcurrency <= 4;
}
