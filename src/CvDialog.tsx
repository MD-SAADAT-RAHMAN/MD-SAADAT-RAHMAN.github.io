import type { ReactNode, RefObject } from 'react';

const cvPdf = '/Saadat-Rahman-CV.pdf';
const gh = 'https://github.com/MD-SAADAT-RAHMAN';
const cvFileId = '1qPeNymbgaVd7xyRPrYGTgNmgr9TI91kN';
const cvOpenUrl = `https://drive.google.com/file/d/${cvFileId}/view?usp=sharing`;
const cvDownloadUrl = `https://drive.google.com/uc?export=download&id=${cvFileId}`;

const projects = [
  { name: 'Universal Charging Safety Interlock & Fault Detector', stack: 'Arduino, IoT, C++', repo: `${gh}/CSE360-Project--Universal-Charging-Safety-Interlock--Auto-Cutoff--and-Welded-Relay-Fault-Detector`, points: ['Sensor-fusion Battery Management System (Arduino Uno, MQ-2, DS18B20) detecting thermal runaway and VOC emissions in local EV batteries.', 'Non-blocking FSM via millis() timers and an EMA filter over 300ms telemetry to prevent false alarms.', 'Custom I2C and 1-Wire architecture for high-precision voltage monitoring (INA226) and automated fail-safe power cutoff.'] },
  { name: 'Smart Bangladesh Digital City Network', stack: 'Networking, Cisco Packet Tracer', repo: `${gh}/CSE421-Project--Smart-Bangladesh-Digital-City-Network`, points: ['Secure multi-department enterprise network for six government branches using VLSM subnetting.', 'Hybrid RIPv2 dynamic routing with floating static routes for automated failover.', 'Centralized DNS, inter-domain email and DHCP with relay agents across 1,200+ simulated hosts.'] },
  { name: 'Apartment Rental System (FlatRent)', stack: 'MERN Stack, Software Engineering', repo: `${gh}/CSE470_FlatRent`, points: ['Full-stack rental platform with advanced search filters, availability tracking and an admin booking panel.', 'User dashboards, favorites lists and a rating/review system.'] },
  { name: 'NeoSec Cybersecurity Platform', stack: 'Network Security', repo: `${gh}/CSE471_neosec`, points: ['Secure authentication and real-time security operations.', 'Automated threat blocking and activity logging for VPN and firewall management.'] },
  { name: 'MiniVSFS — Very Simple File System', stack: 'C, Linux OS', repo: `${gh}/CSE321-Project--MiniVSFS`, points: ['Byte-exact file system image generator (mkfs_builder) and file insertion tool (mkfs_adder) mimicking VSFS.', 'First-fit block allocation, checksums, epoch timestamps, superblocks, bitmaps and inode tables.'] },
];

const skills = [
  ['Languages', ['Python', 'C', 'C++', 'HTML', 'CSS', 'JavaScript', 'PHP', 'SQL', 'Assembly']],
  ['ML / AI', ['Scikit-learn', 'NLP (TF-IDF)', 'Text Classification', 'RNN', 'LSTM', 'GRU']],
  ['Web', ['MongoDB', 'Express', 'React', 'Node.js', 'TypeScript', 'Tailwind CSS', 'JWT']],
  ['Tools', ['Git/GitHub', 'Docker', 'Linux (Ubuntu)', 'Arduino IDE', 'Intel Quartus', 'Proteus 8', 'Cisco Packet Tracer', 'Postman']],
] as const;

const label = 'font-mono text-[11px] leading-[16px] tracking-[0.05em] text-[#095466]';
const meta = 'font-mono text-[10px] leading-[14px] tracking-[0.02em] text-[#425469]';
const body = 'font-sans text-[12.5px] leading-[19px] text-[#2a3342]';
const strong = 'font-ui font-semibold text-[13px] leading-[18px] text-[#131824]';
const contact = 'underline decoration-[#09546655] underline-offset-2 hover:text-[#095466]';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="flex flex-col gap-2.5">
    <h3 className={`${label} border-b border-[#09546633] pb-1.5`}>{title}</h3>
    {children}
  </section>;
}

function Entry({ title, when, sub, children }: { title: ReactNode; when?: string; sub?: ReactNode; children?: ReactNode }) {
  return <div className="flex flex-col gap-1">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <p className={strong}>{title}</p>
      {when && <p className={`${meta} whitespace-nowrap`}>{when}</p>}
    </div>
    {sub && <p className={meta}>{sub}</p>}
    {children}
  </div>;
}

function Bullets({ items }: { items: readonly string[] }) {
  return <ul className={`${body} mt-0.5 flex list-disc flex-col gap-0.5 pl-4 marker:text-[#09546699]`}>
    {items.map(i => <li key={i}>{i}</li>)}
  </ul>;
}

const toolBase = 'inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-[7px] font-ui text-[13px] leading-[18px] font-semibold whitespace-pre transition-colors';
const tool = `${toolBase} border-edge bg-panel text-fg hover:border-cyan`;
const toolPrimary = `${toolBase} border-cyan bg-cyan text-ink hover:opacity-90`;

export default function CvDialog({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  return <dialog
    ref={dialog}
    aria-labelledby="cv-title"
    onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
    className="cv-dialog fixed inset-0 m-auto h-[calc(100dvh-2rem)] max-h-none w-[calc(100%-1.5rem)] max-w-[880px] overflow-auto overscroll-contain rounded-[16px] border border-edge bg-panel p-0 text-fg backdrop:bg-[#05080dd9] backdrop:backdrop-blur-sm"
  >
    <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-edge bg-panel/95 px-4 py-3 backdrop-blur">
      <p className="font-mono text-[11px] leading-[16px] tracking-[0.05em] text-cyan">CURRICULUM VITAE</p>
      <div className="flex flex-wrap gap-2">
        <a href={cvDownloadUrl} target="_blank" rel="noreferrer" className={toolPrimary}>Download PDF  ↓</a>
        <a href={cvOpenUrl} target="_blank" rel="noreferrer" className={tool}>Open PDF  ↗</a>
        <button type="button" onClick={() => window.print()} className={tool}>Print</button>
        <form method="dialog"><button autoFocus type="submit" className={tool} aria-label="Close CV preview">Close  ×</button></form>
      </div>
    </div>

    <div className="cv-frame p-3 sm:p-6">
      <article className="cv-sheet mx-auto flex flex-col gap-6 rounded-[6px] bg-[#f9f8f2] p-6 text-[#131824] shadow-[0_20px_60px_#00000066] sm:p-10">
        <header className="flex flex-col gap-3 border-b-2 border-[#095466] pb-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="cv-title" className="font-display text-[clamp(32px,5vw,44px)] leading-[0.95] font-bold tracking-[-0.04em]">Saadat Rahman</h2>
              <p className={`${label} mt-2`}>CSE UNDERGRADUATE RESEARCHER · CUDA · 3D VISION · SYSTEMS</p>
            </div>
            <p className={meta}>Uttara, Dhaka, Bangladesh</p>
          </div>
          <ul className={`${meta} flex flex-wrap gap-x-4 gap-y-1 text-[#131824]`}>
            <li><a className={contact} href="mailto:saadatahman@gmail.com">saadatahman@gmail.com</a></li>
            <li><a className={contact} href={gh} target="_blank" rel="noreferrer">github.com/MD-SAADAT-RAHMAN</a></li>
            <li><a className={contact} href="https://www.linkedin.com/in/md-saadat-rahman/" target="_blank" rel="noreferrer">linkedin.com/in/md-saadat-rahman</a></li>
          </ul>
        </header>

        <div className="cv-cols grid gap-8 md:grid-cols-[1fr_260px]">
          <div className="flex min-w-0 flex-col gap-6">
            <Block title="RESEARCH EXPERIENCE">
              <Entry title="CUDA-Accelerated Architecture for Real-Time Monocular 3D Reconstruction" when="Sep 2025 – Present" sub="Undergraduate Thesis · Under Review, CVPR 2027 · CVIS Research Lab, BRACU">
                <Bullets items={[
                  'Engineered an end-to-end PyTorch and CUDA inference pipeline for high-performance 3D computer vision.',
                  'Accelerated GPU throughput and reduced texture I/O latency to achieve state-of-the-art accuracy benchmarks.',
                  'Developed the CUDA-Accelerated Mesh Formation Method (CAMFM) and benchmarked VRN vs. Pixel2Mesh to optimize reconstruction speed without compromising quality.',
                ]} />
              </Entry>
            </Block>
            <Block title="WORK EXPERIENCE">
              <Entry title="Student Tutor / Teaching Assistant" when="Aug 2025 – Jan 2026" sub="Department of CSE, BRAC University">
                <Bullets items={[
                  'Conducted weekly consultation hours, mentoring students on theory, logic and core principles.',
                  'Provided troubleshooting and debugging support for lab experiments.',
                  'Evaluated coursework and gave constructive feedback.',
                ]} />
              </Entry>
            </Block>
            <Block title="PROJECTS">
              {projects.map(p => <Entry key={p.name} title={<a href={p.repo} target="_blank" rel="noreferrer" className="whitespace-pre-wrap hover:text-[#095466] hover:underline">{p.name}  ↗</a>} sub={p.stack}><Bullets items={p.points} /></Entry>)}
            </Block>
          </div>

          <aside className="flex min-w-0 flex-col gap-6">
            <Block title="EDUCATION">
              <Entry title="BRAC University" when="2022 – 2026" sub="B.Sc. in CSE"><p className="font-mono text-[12px] font-medium text-[#095466]">CGPA 3.91 / 4.00</p></Entry>
              <Entry title="B. A. F. Shaheen College" when="2019 – 2022" sub="HSC, Science · GPA 5.00 / 5.00" />
              <Entry title="Milestone School and College" when="2017 – 2019" sub="SSC, Science · GPA 4.94 / 5.00" />
            </Block>
            <Block title="AWARDS">
              <ul className={`${body} flex flex-col gap-1.5`}>
                <li><span className={strong}>Vice Chancellor’s List</span> · 8 semesters</li>
                <li><span className={strong}>Dean’s List</span> · 1 semester</li>
                <li><span className={strong}>Merit-Based Scholarship</span> · academic results</li>
              </ul>
            </Block>
            <Block title="TECHNICAL SKILLS">
              {skills.map(([group, items]) => <div key={group} className="flex flex-col gap-1.5">
                <p className={meta}>{group}</p>
                <ul className="flex flex-wrap gap-1">{items.map(s => <li key={s} className="rounded-full border border-[#09546633] bg-[#0954660d] px-2 py-0.5 font-mono text-[10px] leading-[14px] text-[#131824]">{s}</li>)}</ul>
              </div>)}
            </Block>
            <Block title="REFERENCES">
              <ul className={`${body} flex flex-col gap-2`}>
                <li><span className={strong}>Dr. Md. Ashraful Alam</span><br />Associate Professor & Director, CVIS Research Lab</li>
                <li><span className={strong}>Sahib Kowsar Suhit</span><br />Lecturer, Dept. of CSE</li>
                <li><span className={strong}>Soumya Swagata Biswas</span><br />Lecturer, Dept. of CSE</li>
              </ul>
              <p className={meta}>BRAC University · contact details in the PDF</p>
            </Block>
          </aside>
        </div>
      </article>
    </div>
  </dialog>;
}
