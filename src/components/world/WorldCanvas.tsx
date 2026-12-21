"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SITE_CONFIG, SKILL_GROUPS } from "@/data/portfolio";

interface WorldCanvasProps {
  onExit: () => void;
}

export default function WorldCanvas({ onExit }: WorldCanvasProps) {
  const [hasWebGL2] = useState(() => {
    if (typeof document === "undefined") return false;
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.repeat) {
        onExit();
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (
        typeof event.data === "object" &&
        event.data !== null &&
        "type" in event.data &&
        (event.data as { type?: unknown }).type === "folio-exit-cv"
      ) {
        onExit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("message", handleMessage);
    };
  }, [onExit]);

  if (!hasWebGL2) {
    return (
      <div className="flex h-[100svh] w-full items-center justify-center bg-world px-5">
        <div className="max-w-md rounded-lg border border-rule bg-surface p-8 shadow-[0_1px_2px_var(--shadow-tint),0_8px_24px_var(--shadow-tint)]">
          <h2 className="text-xl font-semibold text-ink">
            The 3D studio needs WebGL2
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            WebGL2 is unavailable on this device. Everything in my portfolio is
            available on the Editorial CV.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            Exit to CV
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-[#11131A]">
      <iframe
        src="/world/index.html"
        title={`${SITE_CONFIG.name} 3D Studio`}
        allow="autoplay; fullscreen; gamepad"
        onLoad={() => setIsLoaded(true)}
        className="block h-[100svh] w-full border-0"
      />

      {/* Top-left bridge controls (kept left so folio-2025 top-right menu stays unobstructed) */}
      <div className="fixed left-4 top-4 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A2F42] bg-[#12141B] px-4 text-sm font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.45)] transition-colors hover:border-[#DC2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
        >
          Exit to CV
        </button>

        <button
          type="button"
          aria-expanded={drawerOpen}
          aria-controls="world-about-drawer"
          onClick={() => setDrawerOpen((open) => !open)}
          className={`inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md border bg-[#12141B] px-3.5 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72] ${
            drawerOpen
              ? "border-[#00DD72] text-[#00DD72]"
              : "border-[#2A2F42] hover:border-[#00DD72]"
          }`}
        >
          {drawerOpen ? "Close info" : "About & Stack"}
        </button>
      </div>

      {/* Collapsible left-docked portfolio summary drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.aside
            id="world-about-drawer"
            key="world-about-drawer"
            aria-label="About Pavan Sankiliraj"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-4 top-[4.25rem] z-40 flex max-h-[calc(100svh-5.25rem)] w-[calc(100vw-2rem)] max-w-[320px] flex-col overflow-auto rounded-lg border border-[#2A2F42] bg-[#12141B] text-white shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
          >
            <div className="border-b border-[#2A2F42] p-4">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#DC2626] px-4 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
              >
                Back to Editorial CV
              </button>
              <p className="mt-2 text-center font-mono text-[11px] text-[#9CA3AF]">
                or press Esc anytime
              </p>
            </div>

            <div className="space-y-4 p-4 text-sm">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {SITE_CONFIG.name}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-[#00DD72]">
                  {SITE_CONFIG.education}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#D1D5DB]">
                  {SITE_CONFIG.bio}
                </p>
              </div>

              <div className="space-y-2.5 border-t border-[#2A2F42] pt-3">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.label}>
                    <p className="font-mono text-[11px] text-[#9CA3AF]">
                      {group.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#E5E7EB]">
                      {group.items.join(", ")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-[#2A2F42] pt-3">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md bg-[#DC2626] px-3 text-xs font-medium text-white hover:bg-[#B91C1C]"
                >
                  Email me
                </a>
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md border border-[#2A2F42] bg-[#181B25] px-3 text-xs font-medium text-white hover:border-[#00DD72]"
                >
                  GitHub
                </a>
              </div>
            </div>

            <div className="border-t border-[#2A2F42] px-4 py-3 text-[11px] leading-snug text-[#9CA3AF]">
              3D engine &amp; base assets adapted from{" "}
              <a
                href="https://github.com/brunosimon/folio-2025"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D1D5DB] underline decoration-[#00DD72] underline-offset-2 hover:text-white"
              >
                Bruno Simon (folio-2025, MIT License)
              </a>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {!isLoaded ? (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#11131A]">
          <p className="font-mono text-sm text-[#9CA3AF]">
            Loading 3D studio...
          </p>
        </div>
      ) : null}
    </div>
  );
}
