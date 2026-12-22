import CvDialog from './CvDialog';
import { LivePipeline, PointCloudMesh, TiltCard, type FxKind } from './LiveSections';
import { DhakaClock, ReactiveChips, ScrollTimeline, SemesterBlocks, SignalWave, TypeOnce, WaveDivider } from './LiveExtras';
import SiteMotion, { ScrollProgress } from './SiteMotion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const assetPathPrefix = '/assets';
const github = 'https://github.com/MD-SAADAT-RAHMAN';
const linkedin = 'https://www.linkedin.com/in/md-saadat-rahman/';
const email = 'saadatahman@gmail.com';

type Mode = 'mesh' | 'arcade';
type Filter = 'All' | 'Systems & GPU' | 'Web & Security' | 'IoT & Networks';
const filters: Filter[] = ['All', 'Systems & GPU', 'Web & Security', 'IoT & Networks'];
const navigation = ['About', 'Research', 'Projects', 'Experience', 'Contact'] as const;
const sectionId = (name: string) => name.toLowerCase();

const projects = [
  { figure: '01', color: '#ffc287', category: 'IoT & Networks', title: 'Universal Charging Safety Interlock & Fault Detector', description: 'An Arduino-based interlock that monitors charging conditions and responds to detected faults.', tags: 'Arduino · IoT · C++', grid: 'd6563e83a8efe58d', diagram: 'efa4defcea8f07bc' },
  { figure: '02', color: '#92e7be', category: 'IoT & Networks', title: 'Smart Bangladesh Digital City Network', description: 'A simulated city network designed and tested in Cisco Packet Tracer.', tags: 'Networking · Cisco Packet Tracer', grid: '60b61ac2fa42adbb', diagram: '059c8b187383100a' },
  { figure: '03', color: '#8ea5ff', category: 'Web & Security', title: 'Apartment Rental System — FlatRent', description: 'A full-stack apartment rental system built with the MERN stack.', tags: 'MongoDB · Express · React · Node.js', grid: 'bbd24a0063a6210a', diagram: 'b2df7f08be59144c' },
  { figure: '04', color: '#dba8fd', category: 'Web & Security', title: 'NeoSec Cybersecurity Platform', description: 'A platform focused on network security.', tags: 'Network security', grid: '044550f9e6853b4e', diagram: '976b1865c090c354' },
  { figure: '05', color: '#75e7ff', category: 'Systems & GPU', title: 'MiniVSFS — Very Simple File System', description: 'A compact file-system implementation written in C for Linux.', tags: 'C · Linux OS', grid: 'dd9d5ce6522e0a22', diagram: 'c7678e626549a178' },
];

const fxByFigure: Record<string, FxKind> = { '01': 'circuit', '02': 'network', '03': 'search', '04': 'sonar', '05': 'blocks' };

const skills = [
  { title: 'Languages', chips: ['Python', 'C', 'C++', 'JavaScript'], usedIn: 'Thesis · MiniVSFS · Interlock · FlatRent' },
  { title: 'ML / AI', chips: ['PyTorch', 'CUDA', '3D reconstruction', 'Computer vision'], usedIn: 'CUDA reconstruction thesis' },
  { title: 'Web development', chips: ['React', 'Node.js', 'Express', 'MongoDB'], usedIn: 'FlatRent · NeoSec' },
  { title: 'Tools & infrastructure', chips: ['Linux', 'Git', 'Cisco Packet Tracer', 'Arduino'], usedIn: 'MiniVSFS · Digital City · Interlock' },
];

const wrap = 'mx-auto w-full max-w-[1200px] px-5';
const card = 'rounded-[16px] border border-edge bg-panel';
const monoLabel = 'font-mono text-[11px] leading-[16px] tracking-[0.05em]';
const monoSmall = 'font-mono text-[10px] leading-[14px] tracking-[0.02em]';
const uiLabel = 'font-ui text-[13px] leading-[18px] font-semibold';
const chip = `${monoSmall} rounded-full border border-edge bg-chip px-[9px] py-[5px]`;
const sectionHeading = 'font-display text-[clamp(40px,6vw,56px)] leading-[1.02] font-bold tracking-[-0.04em] text-fg';
const cardHeading = 'font-display text-[21px] leading-[25px] font-bold tracking-[-0.02em] text-fg';

/** Gemini-style flowing wave mesh — reacts to pointer movement and scroll position. */
function LiveMesh({ mode }: { mode: Mode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cols = 36, rows = 12;
    const pts = Array.from({ length: cols * rows }, () => ({ x: 0, y: 0 }));
    const pointer = { x: 0.5, y: 0.5, s: 0 };
    const target = { x: 0.5, y: 0.5, s: 0 };
    const line = '117,231,255';
    const dot = '142,165,255';
    let w = 1, h = 1, scroll = 0, raf = 0, visible = true;

    /** Arcade HUD: retro perspective floor grid rushing toward the viewer, steered by the pointer. */
    const drawArcade = (t: number, still: boolean) => {
      const horizon = h * 0.38 - scroll * 90;
      const vx = w * (0.5 + (pointer.x - 0.5) * 0.35 * pointer.s);
      const floor = h - horizon;
      const glowY = Math.max(horizon, 0);
      const sky = ctx.createLinearGradient(0, glowY - 120, 0, glowY + 40);
      sky.addColorStop(0, 'rgba(184,243,74,0)');
      sky.addColorStop(1, 'rgba(184,243,74,0.10)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, glowY - 120, w, 160);
      // Horizontal lines scroll toward the viewer.
      const rowsA = 18;
      const shift = still ? 0 : (t * 0.35) % 1;
      for (let i = 0; i < rowsA; i++) {
        const z = (i + shift) / rowsA;
        const y = horizon + floor * z * z;
        const lift = Math.exp(-(((y / h) - pointer.y) ** 2) * 40) * pointer.s * 18;
        ctx.beginPath();
        ctx.moveTo(0, y - lift);
        ctx.lineTo(w, y - lift);
        ctx.strokeStyle = `rgba(184,243,74,${0.06 + z * 0.32})`;
        ctx.lineWidth = 0.6 + z * 1.1;
        ctx.stroke();
      }
      // Vertical lines converge on a vanishing point that follows the pointer.
      ctx.beginPath();
      for (let k = -16; k <= 16; k++) {
        ctx.moveTo(vx + k * 6, horizon);
        ctx.lineTo(w / 2 + k * w * 0.09, h + 40);
      }
      ctx.strokeStyle = 'rgba(184,243,74,0.22)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      // Horizon line.
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(w, horizon);
      ctx.strokeStyle = 'rgba(255,194,135,0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Pointer reticle.
      if (pointer.s > 0.05) {
        const px = pointer.x * w, py = pointer.y * h, a = 0.5 * pointer.s;
        ctx.strokeStyle = `rgba(255,194,135,${a})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(px - 14, py - 14, 28, 28);
        ctx.beginPath();
        ctx.moveTo(px - 24, py); ctx.lineTo(px - 18, py);
        ctx.moveTo(px + 18, py); ctx.lineTo(px + 24, py);
        ctx.moveTo(px, py - 24); ctx.lineTo(px, py - 18);
        ctx.moveTo(px, py + 18); ctx.lineTo(px, py + 24);
        ctx.stroke();
      }
    };

    const draw = (ms: number) => {
      const still = reduced.matches;
      const t = still ? 0 : ms * 0.001;
      pointer.x += (target.x - pointer.x) * 0.08;
      pointer.y += (target.y - pointer.y) * 0.08;
      pointer.s += (target.s - pointer.s) * 0.06;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'arcade') { drawArcade(t, still); return; }
      for (let r = 0; r < rows; r++) {
        const z = r / (rows - 1);
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1);
          const x = 0.5 + (u - 0.5) * (2.2 - z * 1.4);
          const base = 0.5 + z * 0.3;
          const dx = (x - pointer.x) * 4, dy = (base - pointer.y) * 4.5;
          const pull = still ? 0 : Math.exp(-(dx * dx + dy * dy)) * pointer.s;
          const wave = Math.sin(u * 11 + z * 2.6 - t * 1.1 + scroll * 5) * (26 - z * 10)
            + Math.cos(u * 19 - z * 4 + t * 0.6 + scroll * 3) * 10;
          const p = pts[r * cols + c];
          p.x = x * w + (pointer.x - 0.5) * 30 * pull;
          p.y = base * h + wave - 70 * pull - scroll * (120 - 70 * z);
        }
      }
      for (let r = 0; r < rows; r++) {
        const fade = 0.05 + (r / rows) * 0.16;
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = pts[r * cols + c];
          if (c === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
          if (r < rows - 1) {
            const d = pts[(r + 1) * cols + c];
            ctx.lineTo(d.x, d.y);
            ctx.moveTo(p.x, p.y);
          }
        }
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = `rgba(${line},${fade})`;
        ctx.stroke();
        ctx.beginPath();
        for (let c = 0; c < cols; c += 2) {
          const p = pts[r * cols + c];
          ctx.moveTo(p.x + 1.4, p.y);
          ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(${dot},${fade * 2})`;
        ctx.fill();
      }
    };
    const loop = (ms: number) => { draw(ms); raf = requestAnimationFrame(loop); };
    const sync = () => { cancelAnimationFrame(raf); if (visible && !reduced.matches) raf = requestAnimationFrame(loop); else draw(0); };
    const resize = () => {
      w = host.clientWidth; h = host.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };
    const move = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      target.x = (e.clientX - b.left) / w; target.y = (e.clientY - b.top) / h;
      target.s = e.pointerType === 'touch' ? 0 : 1;
    };
    const leave = () => { target.s = 0; };
    const onScroll = () => { scroll = Math.min(1, Math.max(0, -host.getBoundingClientRect().top / Math.max(h, 1))); };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    ro.observe(host); io.observe(host);
    resize(); onScroll(); sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    reduced.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('scroll', onScroll);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      reduced.removeEventListener('change', sync);
    };
  }, [mode]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />;
}

function SectionHeading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return <div data-reveal className="flex flex-col gap-2">
    <p className={`${monoLabel} text-cyan`}>{kicker}</p>
    <h2 className={sectionHeading}>{title}</h2>
    {children}
  </div>;
}

/** Counts a number up from zero once; shows the final value immediately for reduced motion. */
function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(to); return; }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 1200);
      setValue(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{value.toFixed(decimals)}</>;
}

const stats: { label: string; value: ReactNode; sub: string }[] = [
  { label: 'CGPA', value: <><CountUp to={3.91} decimals={2} /><span className="font-sans text-[13px] font-normal tracking-normal text-muted"> / 4.00</span></>, sub: 'BRAC University' },
  { label: 'HONORS', value: <><CountUp to={8} />× VC List</>, sub: 'Plus Dean’s List & scholarship' },
  { label: 'RESEARCH', value: 'CAMFM GPU', sub: 'CUDA mesh formation' },
  { label: 'TEACHING', value: 'CSE TA', sub: 'Aug 2025 – Jan 2026' },
];

function StatsStrip() {
  return <dl data-reveal-group className="grid w-full max-w-[760px] grid-cols-2 gap-3 sm:grid-cols-4">
    {stats.map(s => <div
      key={s.label}
      onPointerMove={e => {
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--gx', `${e.clientX - b.left}px`);
        e.currentTarget.style.setProperty('--gy', `${e.clientY - b.top}px`);
      }}
      className="group relative overflow-hidden rounded-[12px] border border-edge/80 bg-panel/45 px-4 py-3 backdrop-blur-[3px] transition-colors duration-150 hover:border-cyan/60 hover:bg-panel/60"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100" style={{ background: 'radial-gradient(140px circle at var(--gx) var(--gy), #75e7ff1f, transparent 70%)' }} />
      <dt className={`${monoSmall} relative text-muted`}>{s.label}</dt>
      <dd className="relative mt-1 font-display text-[21px] leading-[25px] font-bold tracking-[-0.02em] whitespace-nowrap text-fg tabular-nums">{s.value}</dd>
      <dd className={`${monoSmall} relative mt-1 text-copy`}>{s.sub}</dd>
    </div>)}
  </dl>;
}

function Hero({ mode, onCv }: { mode: Mode; onCv: () => void }) {
  const secondary = `${uiLabel} rounded-[10px] border border-edge bg-panel px-3 py-[11px] text-fg transition-colors hover:border-cyan`;
  return <section id="about" aria-label="About" className="relative isolate scroll-mt-[81px] overflow-hidden">
    <LiveMesh mode={mode} />
    {mode === 'arcade' && <div aria-hidden="true" className="arcade-scanlines pointer-events-none absolute inset-0 -z-10" />}
    <div className={`${wrap} flex flex-col gap-10 pt-[72px] pb-12`}>
      <div className="flex flex-col items-start gap-10">
        <div data-reveal-group className="flex w-full flex-col items-start gap-5">
          <div className="flex items-center gap-2">
            <img alt="" className="block size-[7px]" src={`${assetPathPrefix}/3d9a0acd57445523.svg`} />
            <p className={`${monoLabel} text-cyan`}>DEVELOPER & RESEARCHER</p>
          </div>
          <h1 className="font-display text-[clamp(36px,9.5vw,112px)] leading-[0.95] font-bold tracking-[-0.055em] whitespace-nowrap">
            <span className="text-fg">Saadat</span>{' '}
            <span className="text-cyan">Rahman.</span>
          </h1>
          <p className="max-w-[600px] font-sans text-[18px] leading-[30px] tracking-[-0.01em] text-copy">CSE graduate & researcher working across CUDA, 3D meshes, systems, and full-stack development.</p>
          <div className="flex flex-wrap items-start gap-2">
            <button data-magnetic type="button" onClick={onCv} className={`${uiLabel} rounded-[10px] bg-cyan px-4 py-[11px] whitespace-pre text-ink transition-opacity hover:opacity-90`}>View CV  ↗</button>
            <a href={github} target="_blank" rel="noreferrer" data-magnetic className={secondary}>GitHub</a>
            <a href={`mailto:${email}`} data-magnetic className={secondary}>Email</a>
            <a href={linkedin} target="_blank" rel="noreferrer" data-magnetic className={secondary}>LinkedIn</a>
          </div>
        </div>
        <StatsStrip />
      </div>
      <nav data-reveal aria-label="Portfolio index" className={`${monoSmall} flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-t border-edge pt-[18px]`}>
        <a href="#research" className="text-muted hover:text-fg">01 / RESEARCH</a>
        <a href="#projects" className="text-muted hover:text-fg">02 / PROJECTS</a>
        <a href="#experience" className="text-muted hover:text-fg">03 / EXPERIENCE</a>
        <a href="#research" className="text-cyan whitespace-pre hover:text-fg">↓  EXPLORE</a>
      </nav>
    </div>
  </section>;
}

function Research() {
  const specs = [['01 / INPUT', 'Single view', 'One monocular image'], ['02 / COMPUTE', 'PyTorch + CUDA', 'GPU-accelerated pipeline'], ['03 / COMPARISON', 'VRN vs. Pixel2Mesh', 'Volume and mesh approaches']];
  return <section id="research" aria-label="Research" className="relative scroll-mt-[81px] bg-band py-[72px]">
    <WaveDivider />
    <div className={`${wrap} flex flex-col gap-8`}>
      <SectionHeading kicker="01 / RESEARCH" title="Research spotlight" />
      <div data-reveal-group className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className={`${card} flex min-w-0 flex-1 flex-col items-start gap-4 p-6 sm:p-8`}>
          <p className={`${monoLabel} text-cyan whitespace-pre-wrap`}>UNDERGRADUATE THESIS  /  BRAC UNIVERSITY</p>
          <h3 className="font-display text-[clamp(28px,4vw,38px)] leading-[1.08] font-bold tracking-[-0.03em] text-fg">CUDA-Accelerated Architecture for Real-Time Monocular 3D Reconstruction</h3>
          <p className="font-sans text-[15px] leading-[24px] text-copy">A PyTorch and CUDA pipeline for reconstructing 3D geometry from a single image. The work examines CAMFM and compares VRN with Pixel2Mesh across volumetric and mesh-based reconstruction.</p>
          <ul className="flex flex-wrap gap-2">{['PyTorch', 'CUDA', '3D meshes'].map(t => <li key={t} className={`${chip} text-cyan`}>{t}</li>)}</ul>
        </div>
        <div className={`${card} flex w-full flex-col gap-3 self-stretch p-6 lg:w-[388px] lg:shrink-0`}>
          <div className="flex items-start justify-between">
            <p className={`${monoLabel} text-cyan`}>PIPELINE / MONOCULAR</p>
            <p className={`${monoSmall} text-muted`}>FIG. 02</p>
          </div>
          <LivePipeline uiLabel={uiLabel} monoSmall={monoSmall} />
        </div>
      </div>
      <div data-reveal><PointCloudMesh monoLabel={monoLabel} monoSmall={monoSmall} /></div>
      <div data-reveal-group className="grid gap-3 sm:grid-cols-3">
        {specs.map(([k, title, sub]) => <div key={k} className={`${card} flex flex-col gap-[5px] p-5`}>
          <p className={`${monoSmall} text-periwinkle`}>{k}</p>
          <p className={cardHeading}>{title}</p>
          <p className="font-sans text-[13px] leading-[21px] text-muted">{sub}</p>
        </div>)}
      </div>
    </div>
  </section>;
}

function Projects() {
  const [filter, setFilter] = useState<Filter>('All');
  const shown = projects.filter(p => filter === 'All' || p.category === filter);
  return <section id="projects" aria-label="Projects" className="relative scroll-mt-[81px] py-[88px]">
    <WaveDivider />
    <div className={`${wrap} flex flex-col gap-6`}>
      <SectionHeading kicker="02 / BUILD LOG" title="Selected projects">
        <p className="font-sans text-[15px] leading-[24px] text-copy">Five builds across embedded systems, networking, full-stack web, and Linux.</p>
      </SectionHeading>
      <div data-reveal className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {filters.map(f => <button data-magnetic key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`${uiLabel} rounded-full border px-[14px] py-2 transition-colors duration-150 ${filter === f ? 'border-cyan bg-cyan text-ink' : 'border-edge bg-panel text-copy hover:text-fg'}`}>{f}</button>)}
      </div>
      <p className="sr-only" role="status">{shown.length} projects shown</p>
      <div data-reveal-group className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(p => <TiltCard
          key={p.title}
          color={p.color}
          kind={fxByFigure[p.figure]}
          className={`${card} group relative flex flex-col overflow-hidden hover:border-[var(--accent)] focus-within:border-[var(--accent)]`}
          schematic={<>
            <img alt="" className="absolute top-0 left-0 block h-[134px] w-[500px] max-w-none" src={`${assetPathPrefix}/${p.grid}.svg`} />
            <img alt="" className="absolute top-1/2 left-1/2 block h-[100px] w-[200px] max-w-none -translate-x-1/2 -translate-y-1/2 transition-[transform,opacity] duration-200 ease-out group-hover:scale-105 group-hover:opacity-60" src={`${assetPathPrefix}/${p.diagram}.svg`} />
            <p className={`${monoSmall} absolute top-3 left-[14px] z-10`} style={{ color: p.color }}>P / {p.figure}</p>
          </>}
        >
          <div className="flex min-h-[199px] flex-col items-start gap-2 px-[19px] py-[17px]">
            <p className={monoSmall} style={{ color: p.color }}>{p.category.toUpperCase()}</p>
            <h3 className={cardHeading}>{p.title}</h3>
            <p className="font-sans text-[13px] leading-[21px] text-copy">{p.description}</p>
            <p className={`${monoSmall} text-muted`}>{p.tags}</p>
          </div>
        </TiltCard>)}
      </div>
    </div>
  </section>;
}

function Experience() {
  return <section id="experience" aria-label="Experience" className="relative scroll-mt-[81px] bg-band py-[72px]">
    <WaveDivider />
    <div className={`${wrap} flex flex-col gap-6`}>
      <SectionHeading kicker="03 / BACKGROUND" title="Experience & education" />
      <ScrollTimeline items={[
        <div data-reveal className={`${card} flex flex-col gap-[10px] p-6`}>
          <p className={`${monoSmall} text-periwinkle whitespace-pre-wrap`}>WORK  /  Aug 2025 – Jan 2026</p>
          <h3 className="font-display text-[25px] leading-[28px] font-bold tracking-[-0.025em] text-fg">Student Tutor / Teaching Assistant</h3>
          <p className="font-sans text-[15px] leading-[24px] text-copy">Dept. of CSE, BRAC University</p>
        </div>,
        <div data-reveal className={`${card} flex flex-col gap-[10px] p-6`}>
          <p className={`${monoSmall} text-periwinkle whitespace-pre-wrap`}>EDUCATION  /  Sep 2022 – 2026</p>
          <h3 className="font-display text-[25px] leading-[28px] font-bold tracking-[-0.025em] text-fg">B.Sc. in CSE</h3>
          <p className="font-sans text-[15px] leading-[24px] text-copy">BRAC University</p>
          <p className="font-mono text-[13px] leading-[18px] tracking-[0.01em] text-cyan">CGPA 3.91 / 4.00</p>
        </div>,
        <div data-reveal className={`${card} flex flex-col gap-3 p-6`}>
          <h3 className={`${monoLabel} text-cyan`}>ACADEMIC HONORS</h3>
          <ul className="grid gap-4 sm:grid-cols-3">
            <li className="flex flex-col gap-1.5"><span className={`${uiLabel} text-fg`}>Vice Chancellor’s List</span><SemesterBlocks count={8} label="8 semesters" /><span className={`${monoSmall} text-muted`}>8 semesters</span></li>
            <li className="flex flex-col gap-1.5"><span className={`${uiLabel} text-fg`}>Dean’s List</span><SemesterBlocks count={1} label="1 semester" /><span className={`${monoSmall} text-muted`}>1 semester</span></li>
            <li className={`${uiLabel} text-fg`}>Merit-Based Scholarship</li>
          </ul>
        </div>,
      ]} />
    </div>
  </section>;
}

function Skills() {
  return <section id="skills" aria-label="Skills" className="relative scroll-mt-[81px] py-[72px]">
    <WaveDivider />
    <div className={`${wrap} flex flex-col gap-6`}>
      <SectionHeading kicker="04 / TOOLKIT" title="Skills & tools" />
      <div data-reveal-group className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {skills.map((s, i) => <div key={s.title} className={`${card} group flex min-h-[195px] flex-col gap-3 p-5 transition-colors duration-200 hover:border-cyan/60`}>
          <p className={`${monoSmall} text-cyan`}>// 0{i + 1}</p>
          <h3 className={cardHeading}>{s.title}</h3>
          <ReactiveChips chips={s.chips} className={`${chip} text-copy group-hover:border-cyan/50 group-hover:text-fg`} />
          <p className={`${monoSmall} mt-auto border-t border-edge pt-3 text-muted transition-colors duration-200 group-hover:text-cyan`}><span className="text-muted">USED IN →</span> {s.usedIn}</p>
        </div>)}
      </div>
    </div>
  </section>;
}

function Contact({ onCv }: { onCv: () => void }) {
  const tile = `${card} flex flex-col items-start gap-2 p-[18px] text-left transition-colors hover:border-cyan`;
  const tiles = [
    { k: '02 / GITHUB', color: '#8ea5ff', v: 'MD-SAADAT-RAHMAN', href: github, external: true },
    { k: '03 / LINKEDIN', color: '#dba8fd', v: 'md-saadat-rahman', href: linkedin, external: true },
    { k: '04 / PHONE', color: '#92e7be', v: '+880 18 3020 3080', href: 'tel:+8801830203080', external: false },
  ];
  return <section id="contact" aria-label="Contact" className="relative scroll-mt-[81px] bg-band py-[72px]">
    <WaveDivider />
    <div className={`${wrap} flex flex-col gap-6`}>
      <SectionHeading kicker="05 / CONTACT" title="Let’s connect.">
        <p className="font-sans text-[15px] leading-[24px] text-copy">Reach out about research, engineering, or a project you’d like to build.</p>
      </SectionHeading>
      <div data-reveal-group className="flex flex-col gap-3 lg:flex-row">
        <a href={`mailto:${email}`} className="relative isolate flex min-h-[180px] min-w-0 flex-1 flex-col items-start justify-between gap-6 overflow-hidden rounded-[16px] border border-edge bg-tint p-6 transition-colors hover:border-cyan">
          <SignalWave />
          <div className="flex w-full flex-wrap items-start justify-between gap-2">
            <p className={`${monoLabel} text-cyan`}>01 / EMAIL</p>
            <DhakaClock className={`${monoSmall} text-copy`} />
          </div>
          <TypeOnce text={email} className="font-display text-[25px] leading-[28px] font-bold tracking-[-0.025em] break-all text-fg" />
          <p className={`${uiLabel} text-cyan whitespace-pre`}>Send an email  ↗</p>
        </a>
        <div className="grid gap-3 sm:grid-cols-2 lg:w-[576px] lg:shrink-0">
          {tiles.map(t => <a key={t.k} href={t.href} target={t.external ? '_blank' : undefined} rel={t.external ? 'noreferrer' : undefined} className={tile}>
            <p className={monoSmall} style={{ color: t.color }}>{t.k}</p>
            <p className={`${cardHeading} break-all`}>{t.v}</p>
          </a>)}
          <button type="button" onClick={onCv} className={tile}>
            <p className={`${monoSmall} text-cyan`}>05 / RÉSUMÉ</p>
            <p className={`${cardHeading} whitespace-pre-wrap`}>Preview CV  ↗</p>
          </button>
        </div>
      </div>
    </div>
  </section>;
}

export default function App() {
  const [mode, setMode] = useState<Mode>('mesh');
  // Arcade HUD swaps the site's accent variables (Figma variable mode) via html[data-mode].
  useEffect(() => { document.documentElement.dataset.mode = mode; }, [mode]);
  const [active, setActive] = useState<string>('About');
  const cv = useRef<HTMLDialogElement>(null);
  const openCv = () => cv.current?.showModal();

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        let current = 'About';
        for (const name of navigation) {
          const el = document.getElementById(sectionId(name));
          if (el && el.getBoundingClientRect().top <= 160) current = name;
        }
        if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'Contact';
        setActive(current);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  return <>
    <SiteMotion />
    <header className="sticky top-0 z-30 border-b border-edge bg-base">
      <div className={`${wrap} flex flex-wrap items-center gap-3 py-4 lg:grid lg:grid-cols-[1fr_auto_1fr]`}>
        <a href="#about" className="flex items-center gap-2 lg:justify-self-start" aria-label="Saadat Rahman, back to top">
          <span className={`${monoLabel} rounded-[7px] border border-edge bg-tint px-2 py-1.5 text-cyan`}>SR</span>
          <span className={`${monoLabel} text-fg`}>SAADAT RAHMAN</span>
        </a>
        <nav aria-label="Sections" className="order-last flex w-full flex-wrap items-center gap-1 lg:order-none lg:w-auto lg:justify-self-center">
          {navigation.map(item => {
            const on = active === item;
            return <a key={item} href={`#${sectionId(item)}`} aria-current={on ? 'location' : undefined} className={`${uiLabel} relative rounded-[7px] border px-[9px] py-2 transition-colors duration-[120ms] ease-out ${on ? 'border-cyan bg-tint text-cyan drop-shadow-[0_0_4px_#3bb8e32b]' : 'border-transparent text-copy hover:bg-panel hover:text-fg'}`}>
              {item}
              {on && <span aria-hidden="true" className="absolute bottom-[1px] left-1/2 h-[2px] w-[25px] -translate-x-1/2 rounded-[1px] bg-cyan" />}
            </a>;
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:justify-self-end">
          <button data-magnetic type="button" aria-pressed={mode === 'arcade'} aria-label={`Mesh style: ${mode === 'mesh' ? 'Studio' : 'Arcade HUD'}`} onClick={() => setMode(m => (m === 'mesh' ? 'arcade' : 'mesh'))} className="flex items-center gap-[7px] rounded-[10px] border border-edge bg-panel px-[9px] py-2 whitespace-nowrap text-cyan transition-colors duration-[120ms] hover:border-cyan">
            <span className="glyph font-mono text-[13px] leading-[18px] tracking-[0.01em]">{mode === 'mesh' ? '◈' : '◆'}</span>
            <span className={monoLabel}>{mode === 'mesh' ? 'STUDIO' : 'ARCADE HUD'}</span>
          </button>
          <button data-magnetic type="button" onClick={openCv} className={`${uiLabel} rounded-[10px] border border-cyan bg-cyan px-3 py-2 whitespace-pre text-ink shadow-[0_0_14px_-4px_var(--color-cyan)] hover:opacity-90`}>CV  ↗</button>
        </div>
      </div>
      <ScrollProgress />
    </header>
    <main>
      <Hero mode={mode} onCv={openCv} />
      <Research />
      <Projects />
      <Experience />
      <Skills />
      <Contact onCv={openCv} />
    </main>
    <footer className="py-7">
      <div className={`${wrap} flex items-start justify-between`}>
        <p className={`${monoLabel} text-muted`}>SAADAT RAHMAN</p>
        <a href="#about" className={`${monoSmall} text-cyan whitespace-pre hover:text-fg`}>↑  BACK TO TOP</a>
      </div>
    </footer>
    <CvDialog dialog={cv} />
  </>;
}
