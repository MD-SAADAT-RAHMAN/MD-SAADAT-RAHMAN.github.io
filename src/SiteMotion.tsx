import { useEffect, useRef } from 'react';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Thin cyan bar along the bottom of the sticky header showing page scroll progress. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty('transform', `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); cancelAnimationFrame(raf); };
  }, []);
  return <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px]">
    <div ref={bar} className="h-full origin-left scale-x-0 bg-linear-to-r from-cyan via-periwinkle to-cyan shadow-[0_0_8px_var(--color-cyan)]" />
  </div>;
}

/**
 * Site-wide motion: scroll-triggered reveals for [data-reveal] / [data-reveal-group],
 * a soft cursor glow, and magnetic pull on [data-magnetic] controls.
 * Disabled entirely when the visitor prefers reduced motion.
 */
export default function SiteMotion() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const root = document.documentElement;
    root.classList.add('motion-ready');
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal], [data-reveal-group]').forEach(el => io.observe(el));
    return () => { io.disconnect(); root.classList.remove('motion-ready'); };
  }, []);

  useEffect(() => {
    if (reducedMotion() || !finePointer()) return;
    const el = glow.current;
    const GLOW_RADIUS = 160;
    const target = { x: 0, y: 0 };
    let raf = 0, magnet: HTMLElement | null = null;

    // Position exactly on the latest pointer coordinates once per frame (no easing, so no trailing).
    const frame = () => {
      raf = 0;
      if (el) el.style.transform = `translate3d(${target.x - GLOW_RADIUS}px, ${target.y - GLOW_RADIUS}px, 0)`;
    };
    const release = () => {
      if (!magnet) return;
      magnet.style.transform = '';
      magnet = null;
    };
    const move = (e: PointerEvent) => {
      target.x = e.clientX; target.y = e.clientY;
      if (el) el.style.opacity = '1';
      if (!raf) raf = requestAnimationFrame(frame);

      const next = (e.target as Element | null)?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (next !== magnet) release();
      if (!next) return;
      magnet = next;
      const b = next.getBoundingClientRect();
      const dx = (e.clientX - (b.left + b.width / 2)) * 0.28;
      const dy = (e.clientY - (b.top + b.height / 2)) * 0.38;
      next.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const leave = () => { release(); if (el) el.style.opacity = '0'; };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    return () => {
      cancelAnimationFrame(raf);
      release();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
    };
  }, []);

  return <div
    ref={glow}
    aria-hidden="true"
    className="pointer-events-none fixed top-0 left-0 z-40 size-[320px] rounded-full opacity-0 mix-blend-screen transition-opacity duration-300 motion-reduce:hidden"
    style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--color-cyan) 8%, transparent) 0%, color-mix(in srgb, var(--color-periwinkle) 4%, transparent) 35%, transparent 68%)' }}
  />;
}
