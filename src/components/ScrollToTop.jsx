import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const HASH_WAIT_MS = 2000;

// عند تغيير الصفحة بنرجع لفوق، إلا لو الرابط فيه #قسم (مثلاً /guide#faq) فبنستنى
// القسم يظهر (الصفحات بتتحمل lazy) وبعدين بننزل عليه.
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }

    const id = decodeURIComponent(hash.slice(1));
    const startedAt = performance.now();
    let frameId;

    function tryScroll() {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ block: 'start' });
        return;
      }
      if (performance.now() - startedAt < HASH_WAIT_MS) {
        frameId = requestAnimationFrame(tryScroll);
      }
    }

    frameId = requestAnimationFrame(tryScroll);
    return () => cancelAnimationFrame(frameId);
  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
