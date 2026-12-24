// Ilustrações planas da home (SVG puro, sem imagens externas).
import type { LucideIcon } from "lucide-react";

const NAVY = "#1F2537";
const ORANGE = "#F04A16";

/* Rede de pontos e linhas (fundo). Pontos fixos para não mudar entre servidor e navegador. */
export function NetworkBg({ className = "", stroke = "rgba(255,255,255,.07)", dot = "rgba(255,255,255,.09)", seed = 7, count = 34 }: {
  className?: string; stroke?: string; dot?: string; seed?: number; count?: number;
}) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts = Array.from({ length: count }, () => ({ x: rnd() * 1200, y: rnd() * 700, r: 2 + rnd() * 10 }));
  const lines: [number, number][] = [];
  pts.forEach((p, i) => {
    pts.forEach((q, j) => {
      if (j > i && Math.hypot(p.x - q.x, p.y - q.y) < 260) lines.push([i, j]);
    });
  });
  return (
    <svg aria-hidden viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      {lines.map(([a, b], k) => (
        <line key={k} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke={stroke} strokeWidth="1" />
      ))}
      {pts.map((p, k) => <circle key={k} cx={p.x} cy={p.y} r={p.r} fill={dot} />)}
    </svg>
  );
}

/* Ícone redondo com sombra longa, como os do modelo. */
export function RoundIcon({ icon: Icon, color, size = 72 }: { icon: LucideIcon; color: string; size?: number }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full" style={{ width: size, height: size, background: color }}>
      <span aria-hidden className="absolute left-1/2 top-1/2 h-[140%] w-[70%] origin-top-left -rotate-45 bg-black/10" />
      <Icon className="relative text-white" style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={1.8} />
    </span>
  );
}

/* Hero: quadro com gráfico, prancheta, lupa e teclado sobre círculos azuis. */
export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 380" className={className} role="img" aria-label="Ilustração de um relatório de SEO">
      <circle cx="300" cy="130" r="92" fill="#7FA3C6" />
      <circle cx="120" cy="230" r="86" fill="#7FA3C6" />
      {/* quadro */}
      <rect x="92" y="58" width="220" height="12" rx="2" fill="#5A5560" />
      <rect x="104" y="70" width="196" height="150" fill="#F4F2EE" />
      <rect x="120" y="88" width="60" height="5" rx="2" fill="#B9B3AD" />
      <rect x="120" y="100" width="90" height="4" rx="2" fill="#D3CEC8" />
      <polyline points="130,196 160,160 186,180 222,128 252,150 284,96" fill="none" stroke="#F3C64B" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points="130,206 166,176 196,196 232,150" fill="none" stroke="#8C4A52" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M272 88 L296 86 L292 110 Z" fill="#F3C64B" />
      <rect x="196" y="220" width="8" height="34" fill="#5A5560" />
      {/* olho com gráfico de pizza */}
      <path d="M58 236 Q118 176 178 236 Q118 292 58 236 Z" fill="#fff" />
      <circle cx="118" cy="236" r="30" fill="#8C4A52" />
      <path d="M118 236 L118 206 A30 30 0 0 1 146 226 Z" fill="#F3C64B" />
      <circle cx="118" cy="236" r="9" fill="#fff" opacity=".9" />
      {/* prancheta */}
      <rect x="262" y="176" width="92" height="124" rx="6" fill="#9C5A5F" />
      <rect x="272" y="190" width="72" height="100" fill="#F4F2EE" />
      <rect x="292" y="170" width="32" height="14" rx="4" fill="#5A5560" />
      {[204, 218, 232, 246, 260, 274].map((y) => (
        <g key={y}><rect x="280" y={y} width="7" height="5" fill={y < 240 ? ORANGE : "#B9B3AD"} /><rect x="292" y={y} width="44" height="4" rx="2" fill="#C9C3BC" /></g>
      ))}
      {/* teclado e fio */}
      <rect x="84" y="300" width="130" height="44" rx="4" fill="#E9E7E3" />
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={i} x={92 + (i % 8) * 15} y={308 + Math.floor(i / 8) * 11} width="11" height="7" rx="1.5" fill="#CFCBC6" />
      ))}
      <path d="M214 322 C 240 322, 236 352, 254 352 S 268 300, 290 300" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/* Faixa escura: monitor com engrenagens e lupa. */
export function GearsArt({ className = "" }: { className?: string }) {
  const gear = (cx: number, cy: number, r: number, color: string, hole: string) => {
    const teeth = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <rect key={i} x={cx - r * 0.16} y={cy - r * 1.22} width={r * 0.32} height={r * 0.4} rx="2" fill={color} transform={`rotate(${(a * 180) / Math.PI} ${cx} ${cy})`} />;
    });
    return <g>{teeth}<circle cx={cx} cy={cy} r={r} fill={color} /><circle cx={cx} cy={cy} r={r * 0.42} fill={hole} /></g>;
  };
  return (
    <svg viewBox="0 0 420 320" className={className} role="img" aria-label="Ilustração de um computador processando a auditoria">
      <rect x="30" y="30" width="150" height="54" rx="4" fill="#5C5A60" />
      <rect x="42" y="44" width="80" height="8" rx="2" fill="#D8D5D1" />
      <rect x="42" y="60" width="110" height="6" rx="2" fill="#A9A6A2" />
      <path d="M100 84 v24 c0 10 -26 8 -26 22 s26 12 26 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <rect x="50" y="154" width="100" height="44" rx="4" fill="#EEECE8" />
      {Array.from({ length: 18 }).map((_, i) => (
        <rect key={i} x={57 + (i % 6) * 15} y={161 + Math.floor(i / 6) * 11} width="11" height="7" rx="1.5" fill="#CFCBC6" />
      ))}
      <rect x="170" y="40" width="220" height="190" rx="10" fill="#F2F0EC" />
      <rect x="184" y="54" width="192" height="138" fill="#fff" />
      <rect x="170" y="192" width="220" height="38" fill="#E2DFDA" />
      <rect x="262" y="230" width="36" height="40" fill="#D8D5D1" />
      <rect x="236" y="268" width="88" height="10" rx="2" fill="#fff" />
      {gear(268, 132, 44, "#4A4850", "#F2A27A")}
      <circle cx="268" cy="132" r="14" fill="#fff" />
      {gear(344, 84, 24, "#E9926A", "#fff")}
      <circle cx="118" cy="262" r="26" fill="#8DB3D8" stroke="#5E6B7A" strokeWidth="6" />
      <path d="M108 262 l8 -8 m-2 16 l8 -8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <rect x="138" y="282" width="30" height="9" rx="4" transform="rotate(38 138 282)" fill="#5E6B7A" />
    </svg>
  );
}

/* Emblema dos títulos de seção: engrenagem clara com medalha. */
export function EmblemArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 110" className={className} aria-hidden>
      <g fill="#EFEFEF">
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x="94" y="2" width="16" height="22" rx="3" transform={`rotate(${i * 36} 102 62)`} />
        ))}
        <circle cx="102" cy="62" r="46" />
      </g>
      <circle cx="102" cy="62" r="26" fill="none" stroke="#E2E2E2" strokeWidth="5" />
      <path d="M76 62 h52 M102 36 v52 M84 46 q18 16 36 0 M84 78 q18 -16 36 0" fill="none" stroke="#E2E2E2" strokeWidth="4" />
      <path d="M38 64 l-10 30 l12 -6 l8 12 l8 -30 Z M64 64 l10 30 l-12 -6 l-8 12 l-8 -30 Z" fill={ORANGE} opacity=".85" />
      <circle cx="51" cy="46" r="24" fill="#F3C64B" />
      <circle cx="51" cy="46" r="17" fill="#F7D774" />
      <text x="51" y="54" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="22" fill="#fff">1</text>
    </svg>
  );
}

/* Arte branca dos blocos coloridos de serviço: ícone grande com detalhes em volta. */
export function BlockArt({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="relative grid h-36 w-36 place-items-center">
      <span aria-hidden className="absolute inset-3 rounded-full border-2 border-dashed border-white/35" />
      <span aria-hidden className="absolute left-1 top-3 text-lg font-bold leading-none text-white/70">×</span>
      <span aria-hidden className="absolute bottom-4 right-1 text-lg font-bold leading-none text-white/70">×</span>
      <span aria-hidden className="absolute right-5 top-2 h-2.5 w-2.5 rounded-full bg-white/80" />
      <span aria-hidden className="absolute bottom-3 left-6 h-2 w-2 rounded-full" style={{ background: NAVY, opacity: 0.45 }} />
      <span className="grid h-24 w-24 place-items-center rounded-full bg-white">
        <Icon className="h-12 w-12" style={{ color: NAVY }} strokeWidth={1.6} />
      </span>
    </span>
  );
}

/* Monitor com a tela do AuditSEO em miniatura. */
export function MonitorArt({ className = "" }: { className?: string }) {
  const blocks = ["#F04A16", "#F5841F", "#F2B51D", "#B5CF3B", "#8CC152", "#5FD39A", "#1E5B52", "#3D9AD1"];
  return (
    <div className={className} role="img" aria-label="Tela do AuditSEO num monitor">
      <div className="rounded-[18px] bg-[#111] p-3 shadow-2xl sm:p-4">
        <div className="overflow-hidden rounded-[6px] bg-white px-4 pb-6 pt-5 sm:px-8">
          <div className="mx-auto h-2 w-24 rounded bg-[#2B2F3A]" />
          <div className="mx-auto mt-2 h-[3px] w-8 rounded" style={{ background: ORANGE }} />
          <div className="mx-auto mt-3 h-1.5 w-56 max-w-full rounded bg-[#E3E3E3]" />
          <div className="mx-auto mt-1.5 h-1.5 w-40 max-w-full rounded bg-[#E3E3E3]" />
          <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
            {blocks.map((c) => (
              <div key={c}>
                <div className="aspect-[4/3] rounded-[2px]" style={{ background: c }} />
                <div className="mx-auto mt-1.5 h-1 w-3/4 rounded bg-[#D6D6D6]" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto h-16 w-24 bg-gradient-to-b from-[#C9C9C9] to-[#9D9D9D] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
      <div className="mx-auto h-2.5 w-44 rounded-full bg-[#B7B7B7]" />
    </div>
  );
}

/* Relatório de exemplo (dados ilustrativos, marcados como exemplo). */
export function ReportArt({ className = "" }: { className?: string }) {
  const score = 78;
  const bars = [
    ["SEO on-page", 92, "#5DBB4C"], ["Performance", 71, "#F2B51D"], ["Links", 64, "#F5841F"],
    ["Segurança", 88, "#5DBB4C"], ["Imagens", 52, "#F04A16"],
  ] as const;
  return (
    <div className={`relative overflow-hidden bg-[#1F2537] ${className}`}>
      <NetworkBg seed={21} count={26} />
      <div className="relative flex h-full flex-col justify-center gap-8 px-8 py-14 sm:px-14">
        <div className="flex items-center gap-6">
          <div className="relative grid h-32 w-32 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#F2B51D ${score * 3.6}deg, rgba(255,255,255,.12) 0deg)` }}>
            <div className="grid h-[104px] w-[104px] place-items-center rounded-full bg-[#1F2537] text-center">
              <div>
                <div className="font-[Poppins] text-4xl font-bold text-white">{score}</div>
                <div className="text-[11px] uppercase tracking-[0.12em] text-white/55">SEO Score</div>
              </div>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F04A16]">Relatório de exemplo</p>
            <p className="mt-1 font-[Poppins] text-xl font-semibold text-white">seusite.com.br</p>
            <p className="mt-1 text-sm text-white/60">20 categorias · 256 verificações</p>
          </div>
        </div>
        <ul className="space-y-3.5">
          {bars.map(([n, v, c]) => (
            <li key={n}>
              <div className="flex justify-between text-[13px] text-white/75"><span>{n}</span><span>{v}</span></div>
              <div className="mt-1.5 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full" style={{ width: `${v}%`, background: c }} /></div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
