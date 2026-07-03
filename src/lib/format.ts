// Utils neutros (sem server-only) — importáveis por client components.
export const money = (n: number) =>
  "R$ " + (n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const scoreColor = (s: number) =>
  s >= 90 ? "#34d399" : s >= 75 ? "#a3e635" : s >= 50 ? "#fbbf24" : s >= 30 ? "#fb923c" : "#f87171";

export const scoreGrade = (s: number) =>
  s >= 90 ? "A" : s >= 75 ? "B" : s >= 50 ? "C" : s >= 30 ? "D" : "F";

export const sevColor: Record<string, string> = {
  critical: "#f87171", high: "#fb923c", medium: "#fbbf24", low: "#38bdf8", info: "#94a3b8",
  fail: "#f87171", warn: "#fbbf24", pass: "#34d399",
};
