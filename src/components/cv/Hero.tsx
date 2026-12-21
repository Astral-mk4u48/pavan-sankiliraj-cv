"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/data/portfolio";

type CopyState = "idle" | "copied" | "fallback";

const HERO_METADATA = [
  { label: "Location", value: SITE_CONFIG.location },
  { label: "Status", value: "Building astral-node & DRSEF Rover" },
  { label: "School", value: "Coppell High School 9" },
] as const;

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
    <section id="top" className="py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <h1 className="text-[clamp(2.75rem,6.5vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink">
            {SITE_CONFIG.name}
          </h1>
          <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ink-secondary sm:text-xl">
            {SITE_CONFIG.bio}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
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

        <dl className="mt-14 grid gap-4 border-t border-rule pt-6 sm:grid-cols-3 sm:gap-6">
          {HERO_METADATA.map((item) => (
            <div key={item.label} className="border-l border-rule pl-4">
              <dt className="font-mono text-xs text-ink-muted">{item.label}</dt>
              <dd className="mt-1 text-sm font-medium text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
