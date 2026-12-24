import { scoreColor, scoreGrade, sevColor } from "@/lib/format";

/** Logo da AuditSEO: círculo laranja (a lente) ao lado de uma página com o lado recortado.
 *  tone="dark" (padrão): para fundo escuro. tone="light": para fundo claro. */
export function Logo({ size = 32, tone = "dark" }: { size?: number; tone?: "dark" | "light" }) {
  const page = tone === "dark" ? "#FFFFFF" : "#1F2537";
  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight">
      <svg width={size} height={size} viewBox="40 40 180 176" aria-hidden="true">
        <circle cx="94" cy="128" r="50" fill="#F04A16" />
        <path fill={page} d="M 123.4 78 H 186 A 26 26 0 0 1 212 104 V 152 A 26 26 0 0 1 186 178 H 123.4 A 58 58 0 0 0 123.4 78 Z" />
      </svg>
      <span className="text-lg" style={{ fontFamily: "Poppins, var(--font-sans), sans-serif", color: tone === "dark" ? "#fff" : "#1F2537" }}>
        Audit<span style={{ color: "#F04A16" }}>SEO</span>
      </span>
    </span>
  );
}

export function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (score / 100) * c;
  const color = scoreColor(score);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(148,163,184,0.15)" strokeWidth="10" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="10" fill="none"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round" style={{ transition: "stroke-dashoffset .8s ease" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="text-3xl font-extrabold" style={{ color }}>{score}</div>
          <div className="text-xs text-mut">nota {scoreGrade(score)}</div>
        </div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const label: Record<string, string> = { pass: "OK", warn: "Atenção", fail: "Falha" };
  const c = sevColor[status] || "#94a3b8";
  return (
    <span className="rounded-md px-2 py-0.5 text-[11px] font-semibold" style={{ background: c + "22", color: c }}>
      {label[status] || status}
    </span>
  );
}

export function SevBadge({ sev }: { sev: string }) {
  const c = sevColor[sev] || "#94a3b8";
  return <span className="inline-block h-2 w-2 rounded-full" style={{ background: c }} title={sev} />;
}
