'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * One looping clock for a live hero scene. The scene draws itself from `t` (ms into the loop), so the
 * server render, the reduced-motion view and every frame come from the same function.
 * - `still` is the moment shown before JavaScript runs and when the visitor turned animation off:
 *   pick a moment where the whole story is visible.
 * - The clock only runs while the scene is on screen, the pointer is not on it and it is not paused. Inside a
 *   `data-nohover` container (the module card, which opens under the cursor) the pointer does not pause it.
 */
export function useSceneClock(total: number, still: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(still);
  const [stopped, setStopped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stoppedRef = useRef(false);
  const hover = useRef(false);
  const visible = useRef(true);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReduced(true);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    setT(0);
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; }, { threshold: 0.1 });
    if (ref.current) io.observe(ref.current);
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(now - last, 100));
      last = now;
      if (visible.current && !hover.current && !stoppedRef.current) {
        acc = (acc + dt) % total;
        setT(acc);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [total]);

  // The scene is drawn on a 640 px canvas and scaled to the column, so its composition is the same at every
  // desktop width instead of squeezing at 500 px and stretching at 900. Phones get their own layout from CSS.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const on = window.innerWidth > 560;
      el.classList.toggle('lz', on);
      if (on) el.style.setProperty('--lz', String(Math.min(el.clientWidth / 640, 1.15)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toggle = () => { stoppedRef.current = !stoppedRef.current; setStopped(stoppedRef.current); };
  const bind = { onMouseEnter: () => { hover.current = !ref.current?.closest('[data-nohover]'); }, onMouseLeave: () => { hover.current = false; } };
  return { ref, t, stopped: stopped || reduced, reduced, toggle, bind };
}

/** 0→1 progress of `t` between `a` and `b`, clamped. */
export const span = (t: number, a: number, b: number) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
/** Smooth start and stop. */
export const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
