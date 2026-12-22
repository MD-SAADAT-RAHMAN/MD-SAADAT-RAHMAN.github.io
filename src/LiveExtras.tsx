import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cssRgb, finePointer, prefersReduced, useCanvasLoop, useInView } from './LiveSections';

/* ------------------------------------------------------------------ 3. Experience */

/** Vertical timeline whose line draws itself as you scroll; each item's dot lights when the line reaches it. */
export function ScrollTimeline({ items }: { items: ReactNode[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const still = prefersReduced();
    let raf = 0;
    const update = () => {
      raf = 0;
      const b = el.getBoundingClientRect();
      const line = window.innerHeight * 0.62;
      const progress = still ? 1 : Math.min(1, Math.max(0, (line - b.top) / b.height));
      fill.current?.style.setProperty('transform', `scaleY(${progress})`);
      const reach = progress * b.height;
      // Dot position within the timeline = its item's offset + the dot's offset inside the item.
      dots.current.forEach(d => d?.toggleAttribute('data-lit', !!d && (d.parentElement?.offsetTop ?? 0) + d.offsetTop <= reach));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={wrap} className="relative flex flex-col gap-4 pl-8 sm:pl-10">
    <div aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-edge sm:left-[11px]">
      <div ref={fill} className="h-full origin-top scale-y-0 bg-linear-to-b from-cyan to-periwinkle shadow-[0_0_8px_var(--color-cyan)]" />
    </div>
    {items.map((item, i) => <div key={i} className="relative">
      <span
        ref={el => { dots.current[i] = el; }}
        aria-hidden="true"
        className="timeline-dot absolute top-6 -left-[30px] size-[11px] rounded-full border-2 border-edge bg-base transition-[background-color,border-color,box-shadow] duration-300 sm:-left-[34px]"
      />
      {item}
    </div>)}
  </div>;
}

/** Semester blocks that fill one by one once the honors card is revealed. */
export function SemesterBlocks({ count, label }: { count: number; label: string }) {
  return <span className="flex items-center gap-[3px]" role="img" aria-label={label}>
    {Array.from({ length: count }, (_, i) => <span key={i} className="semester-block block h-[10px] w-[14px] rounded-[2px] bg-cyan" style={{ '--i': i } as CSSProperties} />)}
  </span>;
}

/* ------------------------------------------------------------------ 4. Skills */

/** Skill chips drift gently and push away from the cursor. */
export function ReactiveChips({ chips, className }: { chips: string[]; className: string }) {
  const list = useRef<HTMLUListElement>(null);
  const move = (x: number, y: number) => {
    list.current?.querySelectorAll<HTMLElement>('li').forEach(li => {
      const b = li.getBoundingClientRect();
      const dx = b.left + b.width / 2 - x, dy = b.top + b.height / 2 - y;
      const d = Math.hypot(dx, dy), push = Math.max(0, 1 - d / 90) * 10;
      li.style.translate = d > 0 ? `${(dx / d) * push}px ${(dy / d) * push}px` : '';
    });
  };
  const reset = () => list.current?.querySelectorAll<HTMLElement>('li').forEach(li => { li.style.translate = ''; });
  return <ul
    ref={list}
    className="flex flex-wrap gap-[6px_5px]"
    onPointerMove={e => { if (finePointer() && !prefersReduced()) move(e.clientX, e.clientY); }}
    onPointerLeave={reset}
  >
    {chips.map((c, i) => <li key={c} className={`${className} skill-chip transition-[translate,border-color,color] duration-200 ease-out`} style={{ animationDelay: `${-i * 1.3}s` }}>{c}</li>)}
  </ul>;
}

/* ------------------------------------------------------------------ 5. Contact */

/** Types the text out once when scrolled into view, with a blinking caret. Full text is always exposed to assistive tech. */
export function TypeOnce({ text, className }: { text: string; className: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const [n, setN] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    if (prefersReduced()) { setN(text.length); return; }
    let i = 0;
    const id = window.setInterval(() => { i += 1; setN(i); if (i >= text.length) window.clearInterval(id); }, 45);
    return () => window.clearInterval(id);
  }, [inView, text]);
  const done = n >= text.length;
  return <span ref={ref} className={className}>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">
      {text.slice(0, n)}
      <span className="invisible">{text.slice(n)}</span>
      <span className={`type-caret ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] bg-cyan ${done ? 'type-caret--idle' : ''}`} />
    </span>
  </span>;
}

/** Live Dhaka local time with a pulsing status dot. */
export function DhakaClock({ className }: { className: string }) {
  const fmt = useRef(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
  const [now, setNow] = useState(() => fmt.current.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setNow(fmt.current.format(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <p className={`${className} flex items-center gap-2`}>
    <span aria-hidden="true" className="relative flex size-2">
      <span className="absolute inset-0 animate-ping rounded-full bg-[#92e7be] opacity-60" />
      <span className="relative size-2 rounded-full bg-[#92e7be]" />
    </span>
    <span>DHAKA · <time className="tabular-nums">{now}</time> GMT+6</span>
  </p>;
}

/** Faint travelling signal wave drawn behind a card. */
export function SignalWave() {
  const [wrap, inView] = useInView<HTMLDivElement>();
  const still = typeof window !== 'undefined' && prefersReduced();
  const canvas = useCanvasLoop(inView && !still, (ctx, w, h, t) => {
    const rgb = cssRgb('--color-cyan', '117,231,255');
    const time = t < 0 ? 0 : t;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const env = Math.sin((x / w) * Math.PI);
        const y = h * 0.62 + Math.sin(x * 0.018 - time * (1.4 + k * 0.4) + k) * (14 + k * 6) * env;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${rgb},${0.16 - k * 0.04})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    const px = ((time * 0.25) % 1) * w;
    const py = h * 0.62 + Math.sin(px * 0.018 - time * 1.4) * 14 * Math.sin((px / w) * Math.PI);
    const g = ctx.createRadialGradient(px, py, 0, px, py, 26);
    g.addColorStop(0, `rgba(${rgb},0.45)`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(px - 26, py - 26, 52, 52);
  });
  return <div ref={wrap} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
    <canvas ref={canvas} className="absolute inset-0 size-full" />
  </div>;
}

/* ------------------------------------------------------------------ 6. Dividers */

/** Thin animated mesh-wave line sitting on the top edge of a section. */
export function WaveDivider() {
  const [wrap, inView] = useInView<HTMLDivElement>();
  const still = typeof window !== 'undefined' && prefersReduced();
  const canvas = useCanvasLoop(inView && !still, (ctx, w, h, t) => {
    const rgb = cssRgb('--color-cyan', '117,231,255');
    const peri = cssRgb('--color-periwinkle', '142,165,255');
    const time = t < 0 ? 0 : t;
    const line = (amp: number, speed: number, color: string, alpha: number) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y = h / 2 + Math.sin(x * 0.012 + time * speed) * amp + Math.sin(x * 0.031 - time * speed * 0.7) * amp * 0.4;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(0.5, `rgba(${color},${alpha})`); g.addColorStop(1, `rgba(${color},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.stroke();
    };
    line(5, 0.9, rgb, 0.45);
    line(3, -0.6, peri, 0.25);
    const px = ((time * 0.12) % 1) * w;
    const g = ctx.createRadialGradient(px, h / 2, 0, px, h / 2, 40);
    g.addColorStop(0, `rgba(${rgb},0.35)`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(px - 40, 0, 80, h);
  });
  return <div ref={wrap} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 -translate-y-1/2">
    <canvas ref={canvas} className="absolute inset-0 size-full" />
  </div>;
}
