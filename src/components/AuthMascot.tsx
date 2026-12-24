"use client";
import { useState, useEffect, useRef } from "react";

// Mascote da tela de auth: uma "lupa" com olhos que seguem o cursor e piscam.
// Fecha os olhos quando o usuário está digitando a senha (privacidade).
function Eye({ blink, hide }: { blink: boolean; hide: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    function move(e: MouseEvent) {
      if (!ref.current || hide) return;
      const r = ref.current.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const d = Math.min(Math.hypot(dx, dy), 5);
      const a = Math.atan2(dy, dx);
      setPos({ x: Math.cos(a) * d, y: Math.sin(a) * d });
    }
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [hide]);
  return (
    <div ref={ref} className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-white transition-all"
      style={{ height: blink || hide ? 3 : 28 }}>
      {!blink && !hide && <div className="h-3 w-3 rounded-full bg-slate-900" style={{ transform: `translate(${pos.x}px,${pos.y}px)` }} />}
    </div>
  );
}

export function AuthMascot({ hideEyes = false }: { hideEyes?: boolean }) {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    let t: any;
    const loop = () => {
      t = setTimeout(() => { setBlink(true); setTimeout(() => { setBlink(false); loop(); }, 150); }, Math.random() * 4000 + 3000);
    };
    loop();
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="relative animate-float">
      <div className="glass-strong grid h-44 w-44 place-items-center rounded-full border-2 border-acc/30">
        <div className="grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-acc/20 to-acc2/20">
          <div className="flex gap-4">
            <Eye blink={blink} hide={hideEyes} />
            <Eye blink={blink} hide={hideEyes} />
          </div>
        </div>
      </div>
      {/* cabo da lupa */}
      <div className="absolute -bottom-6 -right-4 h-16 w-4 rotate-45 rounded-full bg-gradient-to-b from-acc to-acc2" />
    </div>
  );
}
