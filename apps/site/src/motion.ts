// Small motion helpers. Every continuous animation on the page runs only while its section is on
// screen (`useInView`) and never under `prefers-reduced-motion` (`useReducedMotion`); CSS holds
// the animations themselves. Style values are set through the CSSOM (`style.setProperty`),
// which the page's Content-Security-Policy allows, never through style attributes in markup.
import { useEffect, useState, type RefObject } from 'react';

const REDUCED = '(prefers-reduced-motion: reduce)';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => typeof matchMedia === 'function' && matchMedia(REDUCED).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return undefined;
    const query = matchMedia(REDUCED);
    const update = (): void => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** True while any part of `ref` is within `margin` of the viewport. True when the browser has no IntersectionObserver. */
export function useInView(ref: RefObject<Element | null>, margin = '0px'): boolean {
  const [inView, setInView] = useState(typeof IntersectionObserver !== 'function');
  useEffect(() => {
    const el = ref.current;
    if (el === null || typeof IntersectionObserver !== 'function') return undefined;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) setInView(entry.isIntersecting);
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/** True once `ref` has come within the viewport; stays true. */
export function useSeen(ref: RefObject<Element | null>, threshold = 0.25): boolean {
  const [seen, setSeen] = useState(typeof IntersectionObserver !== 'function');
  useEffect(() => {
    const el = ref.current;
    if (el === null || seen || typeof IntersectionObserver !== 'function') return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}

/**
 * Writes the scroll progress of `ref` through the viewport (0 when its top reaches the bottom of
 * the viewport, 1 when its bottom reaches `endAt` of the viewport height) into the CSS custom
 * property `--progress` on the element, at most once per frame, only while it is on screen.
 * Returns the progress rounded to `steps` steps, for state that changes markup.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, steps: number, endAt = 0.55): number {
  const [step, setStep] = useState(0);
  const inView = useInView(ref, '20% 0px');
  useEffect(() => {
    const el = ref.current;
    if (el === null || !inView) return undefined;
    let frame = 0;
    const measure = (): void => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.85;
      const end = vh * endAt - rect.height;
      const raw = (start - rect.top) / (start - end);
      const p = Math.min(1, Math.max(0, raw));
      el.style.setProperty('--progress', p.toFixed(4));
      setStep(Math.round(p * steps));
    };
    const onScroll = (): void => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [ref, inView, steps, endAt]);
  return step;
}
