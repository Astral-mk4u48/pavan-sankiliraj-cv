"use client";

import { useEffect, useState } from "react";

interface CadOverlayProps {
  active: boolean;
}

export function CadOverlay({ active }: CadOverlayProps) {
  const [metrics, setMetrics] = useState({ w: 0, h: 0, y: 0 });

  useEffect(() => {
    if (!active) return;

    const update = () => {
      setMetrics({
        w: window.innerWidth,
        h: window.innerHeight,
        y: Math.round(window.scrollY),
      });
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="astral-cad-grid pointer-events-none fixed inset-0 z-20"
    >
      <div className="fixed right-4 top-16 border border-hairline bg-surface px-2.5 py-1 font-mono text-[10px] text-ink-secondary">
        + CAD // {metrics.w}×{metrics.h} · Y:{metrics.y}
      </div>
    </div>
  );
}
