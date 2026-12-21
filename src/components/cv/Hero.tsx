"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/data/portfolio";

type CopyState = "idle" | "copied" | "fallback";

export function Hero() {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopyState("copied");
      timerRef.current = window.setTimeout(() => {
        setCopyState("idle");
      }, 2000);
    } catch {
      // Clipboard API can be denied on insecure origins or restricted browsers.
      setCopyState("fallback");
    }
  }

  return (
    <section id="top" className="py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <h1 className="text-[clamp(2.5rem,6vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-ink">
          {SITE_CONFIG.name}
        </h1>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-ink-secondary sm:text-xl">
          Freshman at Coppell High School 9 building full-stack web applications,
          self-hosted Linux infrastructure, and hardware-software systems in{" "}
          {SITE_CONFIG.location}.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md bg-accent px-5 text-sm font-medium text-white shadow-[0_1px_2px_var(--shadow-tint),0_4px_12px_var(--shadow-tint)] transition-colors hover:bg-accent-hover"
          >
            Email me
          </a>
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center whitespace-nowrap px-1 text-sm font-medium text-ink-secondary transition-colors hover:text-accent"
          >
            View GitHub
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-live="polite"
            className="inline-flex min-h-10 min-w-[96px] cursor-pointer items-center justify-start whitespace-nowrap px-1 text-sm font-medium text-ink-secondary transition-colors hover:text-accent"
          >
            {copyState === "copied" ? "Copied" : "Copy email"}
          </button>
        </div>

        {copyState === "fallback" ? (
          <p className="mt-2 font-mono text-xs text-ink-muted" aria-live="polite">
            {SITE_CONFIG.email}
          </p>
        ) : null}
      </div>
    </section>
  );
}
