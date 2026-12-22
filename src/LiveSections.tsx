import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Reads a CSS colour variable (#rrggbb) as "r,g,b" so canvases follow the Studio / Arcade HUD accents. */
export function cssRgb(name: string, fallback: string) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

function hexRgb(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

/** Sizes a canvas to its parent at device pixel ratio and runs `draw` each frame while `running`. */
export function useCanvasLoop(running: boolean, draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    const host = canvas?.parentElement;
    if (!canvas || !ctx || !host) return;
    let w = 1, h = 1, raf = 0;
    const resize = () => {
      w = host.clientWidth; h = host.clientHeight;
      const r = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
      ctx.setTransform(r, 0, 0, r, 0, 0);
      if (!running) { ctx.clearRect(0, 0, w, h); drawRef.current(ctx, w, h, -1); }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    if (running) {
      const loop = (ms: number) => { ctx.clearRect(0, 0, w, h); drawRef.current(ctx, w, h, ms / 1000); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [running]);
  return ref;
}

/* ------------------------------------------------------------------ Research */

const steps = [['01', 'Single image', 'Monocular input'], ['02', 'CAMFM', 'Feature processing'], ['03', '3D reconstruction', 'VRN vs. Pixel2Mesh']];

/** Pipeline steps light up in sequence with a pulse travelling between them and live telemetry. */
export function LivePipeline({ uiLabel, monoSmall }: { uiLabel: string; monoSmall: string }) {
  const [ref, inView] = useInView<HTMLOListElement>();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!inView || prefersReduced()) return;
    const id = window.setInterval(() => setTick(t => t + 1), 120);
    return () => window.clearInterval(id);
  }, [inView]);
  const active = Math.floor(tick / 10) % 3;
  const progress = (tick % 10) / 10;
  const metric = [
    `frame ${String(142 + Math.floor(tick / 3)).padStart(4, '0')}`,
    `${(59 + Math.sin(tick / 4) * 2).toFixed(1)} fps`,
    `${Math.round(progress * 6890).toLocaleString('en-US')} verts`,
  ];
  return <ol ref={ref} className="flex flex-col" aria-label="Reconstruction pipeline">
    {steps.map(([n, title, sub], i) => <li key={n} className="flex flex-col">
      <div className={`flex items-center gap-3 rounded-[10px] border px-3 py-[9px] transition-[border-color,background-color,box-shadow] duration-300 ${active === i ? 'border-cyan bg-tint shadow-[0_0_18px_-6px_var(--color-cyan)]' : 'border-edge bg-chip'}`}>
        <span className="font-mono text-[13px] leading-[18px] tracking-[0.01em] text-cyan">{n}</span>
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]"><span className={`${uiLabel} text-fg`}>{title}</span><span className={`${monoSmall} text-muted`}>{sub}</span></span>
        <span aria-hidden="true" className={`${monoSmall} shrink-0 tabular-nums transition-colors duration-300 ${active === i ? 'text-cyan' : 'text-muted/60'}`}>{active === i ? metric[i] : 'idle'}</span>
      </div>
      {i < steps.length - 1 && <div aria-hidden="true" className="relative mx-auto h-3 w-px bg-edge">
        {active === i && <span className="absolute left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_8px_var(--color-cyan)]" style={{ top: `${progress * 100}%` }} />}
      </div>}
    </li>)}
  </ol>;
}

/** Scattered points gather into a rotating torus, wire up into a mesh, then scatter again. */
export function PointCloudMesh({ monoLabel, monoSmall }: { monoLabel: string; monoSmall: string }) {
  const [wrapRef, inView] = useInView<HTMLDivElement>();
  const phaseRef = useRef<HTMLSpanElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const still = typeof window !== 'undefined' && prefersReduced();
  const data = useRef<{ U: number; V: number; scatter: [number, number, number][] } | null>(null);
  if (!data.current) {
    const U = 26, V = 12;
    const scatter = Array.from({ length: U * V }, () => [(Math.random() - 0.5) * 3.4, (Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 3.4] as [number, number, number]);
    data.current = { U, V, scatter };
  }
  const canvasRef = useCanvasLoop(inView && !still, (ctx, w, h, t) => {
    const { U, V, scatter } = data.current!;
    const cyan = cssRgb('--color-cyan', '117,231,255');
    const peri = cssRgb('--color-periwinkle', '142,165,255');
    const period = 8;
    const p = t < 0 ? 4 : t % period;
    const ease = (x: number) => x * x * (3 - 2 * x);
    const m = p < 1.4 ? 0 : p < 3.4 ? ease((p - 1.4) / 2) : p < 6.6 ? 1 : 1 - ease((p - 6.6) / 1.4);
    const edges = Math.max(0, (m - 0.8) / 0.2);
    if (phaseRef.current) phaseRef.current.textContent = m === 0 ? 'SCATTER' : m < 1 && p < 4 ? 'GATHER' : edges >= 1 ? 'MESH · CAMFM' : 'RELEASE';
    const a = (t < 0 ? 0.6 : t * 0.35) + pointer.current.x * 0.6;
    const b = 0.55 + pointer.current.y * 0.35;
    const R = 1, r = 0.42, scale = Math.min(w / 4.2, h / 2.3), cx = w / 2, cy = h / 2;
    const pts = new Array<[number, number, number]>(U * V);
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
      const u = (i / U) * Math.PI * 2, v = (j / V) * Math.PI * 2;
      const k = i * V + j, s = scatter[k];
      let x = (R + r * Math.cos(v)) * Math.cos(u), y = r * Math.sin(v), z = (R + r * Math.cos(v)) * Math.sin(u);
      x = s[0] + (x - s[0]) * m; y = s[1] + (y - s[1]) * m; z = s[2] + (z - s[2]) * m;
      const x1 = x * Math.cos(a) - z * Math.sin(a), z1 = x * Math.sin(a) + z * Math.cos(a);
      const y2 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
      const f = 3.2 / (3.2 + z2);
      pts[k] = [cx + x1 * scale * f, cy + y2 * scale * f, z2];
    }
    if (edges > 0) {
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = `rgba(${cyan},${0.28 * edges})`;
      ctx.beginPath();
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
        const q = pts[i * V + j], ru = pts[((i + 1) % U) * V + j], rv = pts[i * V + ((j + 1) % V)];
        ctx.moveTo(q[0], q[1]); ctx.lineTo(ru[0], ru[1]);
        ctx.moveTo(q[0], q[1]); ctx.lineTo(rv[0], rv[1]);
      }
      ctx.stroke();
    }
    for (const [x, y, z] of pts) {
      const depth = Math.max(0.25, Math.min(1, 0.8 - z * 0.35));
      ctx.fillStyle = `rgba(${m > 0.5 ? cyan : peri},${0.35 + depth * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + depth * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return <div ref={wrapRef} className="overflow-hidden rounded-[16px] border border-edge bg-panel">
    <div className="flex flex-wrap items-start justify-between gap-2 px-5 pt-4">
      <p className={`${monoLabel} text-cyan`}>POINT CLOUD → MESH</p>
      <p className={`${monoSmall} text-muted`}>FIG. 03 · <span ref={phaseRef} className="text-cyan">{still ? 'MESH · CAMFM' : 'SCATTER'}</span></p>
    </div>
    <div
      className="relative h-[200px] w-full"
      onPointerMove={e => {
        const b = e.currentTarget.getBoundingClientRect();
        pointer.current = { x: (e.clientX - b.left) / b.width - 0.5, y: (e.clientY - b.top) / b.height - 0.5 };
      }}
      onPointerLeave={() => { pointer.current = { x: 0, y: 0 }; }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
    <p className="sr-only">Animation of a scattered point cloud gathering into a rotating 3D mesh, illustrating monocular reconstruction.</p>
  </div>;
}

/* ------------------------------------------------------------------ Projects */

export type FxKind = 'circuit' | 'network' | 'search' | 'sonar' | 'blocks';

function drawFx(kind: FxKind, ctx: CanvasRenderingContext2D, w: number, h: number, t: number, rgb: string) {
  const red = '255,107,107';
  if (kind === 'circuit') {
    const y = h * 0.72, cycle = t % 2.4, x = Math.min(1, cycle / 1.6) * w;
    ctx.strokeStyle = `rgba(${rgb},0.25)`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    const grad = ctx.createLinearGradient(x - 70, 0, x, 0);
    grad.addColorStop(0, `rgba(${rgb},0)`); grad.addColorStop(1, `rgba(${rgb},0.95)`);
    ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Math.max(0, x - 70), y); ctx.lineTo(x, y); ctx.stroke();
    if (cycle > 1.6) {
      const k = (cycle - 1.6) / 0.8, on = Math.floor(k * 6) % 2 === 0;
      ctx.strokeStyle = `rgba(${red},${on ? 0.9 : 0.25})`; ctx.lineWidth = 1.5;
      ctx.strokeRect(w - 74, y - 15, 60, 22);
      ctx.fillStyle = `rgba(${red},${on ? 0.95 : 0.4})`; ctx.font = '500 9px "IBM Plex Mono:Medium", monospace';
      ctx.fillText('FAULT·CUT', w - 69, y);
    }
  } else if (kind === 'network') {
    const nodes = [[0.12, 0.35], [0.3, 0.75], [0.5, 0.28], [0.7, 0.72], [0.88, 0.38], [0.5, 0.82], [0.9, 0.82]].map(([a, b]) => [a * w, b * h]);
    const links = [[0, 2], [0, 1], [1, 5], [2, 3], [2, 4], [3, 5], [3, 6], [4, 6]];
    ctx.strokeStyle = `rgba(${rgb},0.22)`; ctx.lineWidth = 1; ctx.beginPath();
    for (const [a, b] of links) { ctx.moveTo(nodes[a][0], nodes[a][1]); ctx.lineTo(nodes[b][0], nodes[b][1]); }
    ctx.stroke();
    links.forEach(([a, b], i) => {
      const k = (t * 0.7 + i * 0.37) % 1, from = i % 2 ? nodes[b] : nodes[a], to = i % 2 ? nodes[a] : nodes[b];
      ctx.fillStyle = `rgba(${rgb},0.95)`; ctx.beginPath();
      ctx.arc(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, 2.2, 0, Math.PI * 2); ctx.fill();
    });
    for (const [x, y] of nodes) { ctx.fillStyle = `rgba(${rgb},0.5)`; ctx.fillRect(x - 3, y - 3, 6, 6); }
  } else if (kind === 'search') {
    const x = ((t * 0.45) % 1) * (w + 60) - 30;
    for (let i = 0; i < 6; i++) {
      const cx = w * (0.1 + i * 0.16), lit = Math.abs(cx + 18 - x) < 30;
      ctx.strokeStyle = `rgba(${rgb},${lit ? 0.9 : 0.2})`; ctx.lineWidth = 1;
      ctx.strokeRect(cx, h * 0.62, 36, 26);
      if (lit) { ctx.fillStyle = `rgba(${rgb},0.15)`; ctx.fillRect(cx, h * 0.62, 36, 26); }
    }
    const g = ctx.createLinearGradient(x - 30, 0, x + 30, 0);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.5, `rgba(${rgb},0.22)`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - 30, 0, 60, h);
    ctx.fillStyle = `rgba(${rgb},0.9)`; ctx.fillRect(x, 0, 1, h);
  } else if (kind === 'sonar') {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46, ang = (t * 1.6) % (Math.PI * 2);
    ctx.strokeStyle = `rgba(${rgb},0.18)`;
    for (const k of [0.4, 0.7, 1]) { ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, Math.PI * 2); ctx.stroke(); }
    const sweep = ctx.createConicGradient(ang - 0.9, cx, cy);
    sweep.addColorStop(0, `rgba(${rgb},0)`); sweep.addColorStop(0.14, `rgba(${rgb},0.35)`); sweep.addColorStop(0.15, `rgba(${rgb},0)`);
    ctx.fillStyle = sweep; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    const ta = 0.8, tx = cx + Math.cos(ta) * R * 0.62, ty = cy + Math.sin(ta) * R * 0.62;
    const since = (ang - ta + Math.PI * 2) % (Math.PI * 2), hot = since < 2.2;
    ctx.fillStyle = `rgba(${hot ? red : rgb},${hot ? 0.95 : 0.35})`; ctx.beginPath(); ctx.arc(tx, ty, 3.5, 0, Math.PI * 2); ctx.fill();
    if (hot) {
      ctx.strokeStyle = `rgba(${red},0.9)`; ctx.beginPath();
      ctx.moveTo(tx - 7, ty - 7); ctx.lineTo(tx + 7, ty + 7); ctx.moveTo(tx + 7, ty - 7); ctx.lineTo(tx - 7, ty + 7); ctx.stroke();
      ctx.fillStyle = `rgba(${red},0.95)`; ctx.font = '500 9px "IBM Plex Mono:Medium", monospace'; ctx.fillText('BLOCKED', tx + 10, ty + 3);
    }
  } else {
    const cols = 16, rows = 3, size = Math.min((w - 40) / cols - 3, 14), total = cols * rows;
    const filled = Math.floor((t * 9) % (total + 12));
    const x0 = (w - cols * (size + 3)) / 2, y0 = h - rows * (size + 3) - 14;
    for (let i = 0; i < total; i++) {
      const x = x0 + (i % cols) * (size + 3), y = y0 + Math.floor(i / cols) * (size + 3);
      const reserved = i === 0 || i === 1 || i === 17;
      ctx.strokeStyle = `rgba(${rgb},0.25)`; ctx.strokeRect(x, y, size, size);
      if (reserved) { ctx.fillStyle = 'rgba(133,151,174,0.45)'; ctx.fillRect(x + 1, y + 1, size - 2, size - 2); }
      else if (i < filled) { ctx.fillStyle = `rgba(${rgb},${i === filled - 1 ? 1 : 0.55})`; ctx.fillRect(x + 1, y + 1, size - 2, size - 2); }
    }
  }
}

function SchematicFx({ kind, color, active }: { kind: FxKind; color: string; active: boolean }) {
  const rgb = hexRgb(color);
  const ref = useCanvasLoop(active, (ctx, w, h, t) => { if (t >= 0) drawFx(kind, ctx, w, h, t, rgb); });
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-200 ${active ? 'opacity-100' : 'opacity-0'}`} />;
}

/** Project card that tilts toward the pointer with a moving sheen and animates its schematic while hovered. */
export function TiltCard({ className, color, kind, schematic, children }: { className: string; color: string; kind: FxKind; schematic: ReactNode; children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const motion = typeof window !== 'undefined' && !prefersReduced();
  return <article
    className={className}
    style={{
      '--accent': color,
      transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      transition: 'transform 160ms ease-out, border-color 140ms ease-out',
    } as CSSProperties}
    onPointerEnter={() => setActive(true)}
    onPointerLeave={() => { setActive(false); setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 }); }}
    onPointerMove={e => {
      if (!motion || !finePointer()) return;
      const b = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      setTilt({ rx: (0.5 - py) * 7, ry: (px - 0.5) * 9, gx: px * 100, gy: py * 100 });
    }}
    onFocus={() => setActive(true)}
    onBlur={() => setActive(false)}
  >
    <div className="relative h-[134px] w-full overflow-hidden bg-band" aria-hidden="true">
      {schematic}
      {motion && <SchematicFx kind={kind} color={color} active={active} />}
    </div>
    {children}
    {motion && <span aria-hidden="true" className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200 ${active ? 'opacity-100' : 'opacity-0'}`} style={{ background: `radial-gradient(260px circle at ${tilt.gx}% ${tilt.gy}%, ${color}1a, transparent 65%)` }} />}
  </article>;
}
