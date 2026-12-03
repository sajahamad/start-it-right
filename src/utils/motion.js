export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

export function canObserveIntersections() {
  return typeof window !== 'undefined' && 'IntersectionObserver' in window;
}
