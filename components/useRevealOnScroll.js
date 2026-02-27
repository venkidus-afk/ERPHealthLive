'use client';
import { useEffect } from 'react';

export function useRevealOnScroll(selector = '.cr-reveal', threshold = 0.14) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(selector));
    if (!els.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target;
          if (e.isIntersecting) el.classList.add('is-visible');
          else el.classList.remove('is-visible'); // re-animate when you come back
        }
      },
      { threshold }
    );

    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [selector, threshold]);
}