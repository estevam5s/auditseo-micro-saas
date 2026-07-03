import { scoreColor, scoreGrade, sevColor } from "@/lib/format";

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="AuditSEO" width={size} height={size} />
      <span className="text-lg">
        Audit<span className="gradient-text">SEO</span>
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
