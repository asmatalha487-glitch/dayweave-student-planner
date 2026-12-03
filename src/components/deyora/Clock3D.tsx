import type { CSSProperties } from "react";
import { useEffect, useState } from "react";

/** Floating, layered 3D clock built from CSS transforms; hands show the real time. */
export function Clock3D() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = now ? now.getSeconds() : 0;
  const m = now ? now.getMinutes() + s / 60 : 10;
  const h = now ? (now.getHours() % 12) + m / 60 : 10;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px] [perspective:1200px]" aria-hidden>
      <div className="absolute inset-[4%] rounded-full border border-dashed border-primary/40 animate-spin-slow" />
      <div className="absolute inset-0 animate-float [transform-style:preserve-3d]">
        {/* depth layers */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="absolute inset-[12%] rounded-full bg-mint" style={{ transform: `translateZ(${-i * 4}px)`, opacity: 0.5 + i * 0.08 }} />
        ))}
        <div className="absolute inset-[12%] rounded-full bg-card shadow-glow" style={{ transform: "translateZ(2px)" }}>
          <div className="absolute inset-[6%] rounded-full bg-linear-to-br from-card to-aqua" />
          {Array.from({ length: 60 }).map((_, i) => (
            <div key={i} className="absolute left-1/2 top-1/2 h-1/2 w-0 origin-top" style={{ transform: `rotate(${i * 6 + 180}deg)` }}>
              <div className={`mx-auto -translate-x-1/2 rounded-full ${i % 5 === 0 ? "mt-[14%] h-3 w-1 bg-forest" : "mt-[15%] h-1.5 w-0.5 bg-muted-foreground/40"}`} />
            </div>
          ))}
          <Hand deg={h * 30} cls="h-[24%] w-2 bg-forest" />
          <Hand deg={m * 6} cls="h-[33%] w-1.5 bg-forest/80" />
          <Hand deg={s * 6} cls="h-[38%] w-0.5 bg-primary" smooth={false} />
          <div className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-4 ring-card" />
        </div>
        {/* orbiting chips */}
        <Chip className="left-[-2%] top-[18%]" style={{ transform: "translateZ(60px)" }} label="Math · 3:00" />
        <Chip className="right-[-4%] top-[55%]" style={{ transform: "translateZ(80px)" }} label="✦ Re-planned" accent />
        <Chip className="bottom-[6%] left-[10%]" style={{ transform: "translateZ(40px)" }} label="Focus 25:00" />
      </div>
    </div>
  );
}

function Hand({ deg, cls, smooth = true }: { deg: number; cls: string; smooth?: boolean }) {
  return (
    <div
      className={`absolute bottom-1/2 left-1/2 origin-bottom rounded-full ${cls} ${smooth ? "transition-transform duration-1000" : ""}`}
      style={{ transform: `translateX(-50%) rotate(${deg}deg)` }}
    />
  );
}

function Chip({ label, className, style, accent }: { label: string; className: string; style: CSSProperties; accent?: boolean }) {
  return (
    <div className={`glass absolute rounded-2xl px-3.5 py-2 text-xs font-medium ${accent ? "text-primary-foreground bg-mint/80" : "text-forest"} ${className}`} style={style}>
      {label}
    </div>
  );
}
