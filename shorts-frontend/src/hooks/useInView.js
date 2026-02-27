import { useEffect, useRef, useState } from "react";

// Returns a [ref, isInView] tuple.
// Attach `ref` to any element; `isInView` becomes true when it's
// at least `threshold` (0–1) visible in the viewport.
function useInView(threshold = 0.7) {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isInView];
}

export default useInView;
