"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const BOOT_NODES = ["PWR", "MEM", "BUS", "NET", "RDY"] as const;

export function BootSequence() {
  const [visible, setVisible] = useState(true);
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    const alreadySeen =
      document.documentElement.dataset.bootSeen === "1" ||
      sessionStorage.getItem("astral-boot-seen") === "1" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (alreadySeen) {
      document.documentElement.dataset.bootSeen = "1";
      const raf = window.requestAnimationFrame(() => setVisible(false));
      return () => window.cancelAnimationFrame(raf);
    }

    const timers: number[] = [];
    BOOT_NODES.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setActiveCount(idx + 1);
        }, 120 + idx * 145),
      );
    });

    timers.push(
      window.setTimeout(() => {
        try {
          sessionStorage.setItem("astral-boot-seen", "1");
        } catch {
          // Storage can be blocked in private contexts.
        }
        document.documentElement.dataset.bootSeen = "1";
        setVisible(false);
      }, 920),
    );

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="astral-boot"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="astral-boot-overlay fixed inset-0 z-[90] flex flex-col items-center justify-center bg-canvas px-6"
        >
          <div className="w-full max-w-sm border border-hairline bg-surface p-5">
            <div className="flex items-center justify-between font-mono text-[11px] text-ink-secondary">
              <span>astral-node</span>
              <span>rev.4</span>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {BOOT_NODES.map((node, index) => {
                const lit = index < activeCount;
                return (
                  <div
                    key={node}
                    className="flex flex-col items-center gap-2 border border-hairline bg-canvas px-1.5 py-2.5"
                  >
                    <span
                      className={`h-2.5 w-full transition-colors duration-100 ${
                        lit ? "bg-accent" : "bg-hairline"
                      }`}
                    />
                    <span className="font-mono text-[10px] text-ink-secondary">
                      {node}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 h-px w-full bg-hairline">
              <div
                className="h-full bg-accent transition-all duration-150"
                style={{ width: `${(activeCount / BOOT_NODES.length) * 100}%` }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
