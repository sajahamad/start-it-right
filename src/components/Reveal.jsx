import { useEffect, useRef, useState } from 'react';
import { canObserveIntersections, prefersReducedMotion } from '../utils/motion.js';

// لو "تقليل الحركة" مفعّل أو المتصفح ما بيدعم IntersectionObserver، المحتوى بيظهر فوراً
function shouldShowImmediately() {
  return prefersReducedMotion() || !canObserveIntersections();
}

function Reveal({ children, delay = 0, className = '' }) {
  const [isVisible, setIsVisible] = useState(shouldShowImmediately);
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || isVisible) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default Reveal;
