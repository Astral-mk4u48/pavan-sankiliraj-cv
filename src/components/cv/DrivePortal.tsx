"use client";

import { SITE_CONFIG } from "@/data/portfolio";

interface DrivePortalProps {
  onDrive: (trigger: HTMLButtonElement | null) => void;
  onPrefetch: () => void;
}

export function DrivePortal({ onDrive, onPrefetch }: DrivePortalProps) {
  return (
    <section id="contact" className="border-t border-rule py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
          Contact
        </h2>

        <dl className="mt-8 grid max-w-xl gap-4 sm:grid-cols-2">
          <div>
            <dt className="font-mono text-xs text-ink-muted">Email</dt>
            <dd className="mt-1">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex min-h-10 items-center whitespace-nowrap text-base font-medium text-accent transition-colors hover:text-accent-hover"
              >
                {SITE_CONFIG.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-ink-muted">GitHub</dt>
            <dd className="mt-1">
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center whitespace-nowrap text-base font-medium text-accent transition-colors hover:text-accent-hover"
              >
                github.com/Astral-mk4u48
              </a>
            </dd>
          </div>
        </dl>

        <div className="mt-12 border-t border-rule pt-12">
          <div className="rounded-lg border border-rule bg-surface p-8 shadow-[0_1px_2px_var(--shadow-tint),0_8px_24px_var(--shadow-tint)] sm:p-10">
            <h3 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
              {SITE_CONFIG.portalHeadline}
            </h3>
            <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-ink-secondary">
              {SITE_CONFIG.portalSubtext}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <button
                type="button"
                onClick={(event) => onDrive(event.currentTarget)}
                onPointerEnter={onPrefetch}
                onFocus={onPrefetch}
                className="inline-flex min-h-[48px] cursor-pointer items-center whitespace-nowrap rounded-md bg-accent px-6 text-sm font-medium text-white shadow-[0_1px_2px_var(--shadow-tint),0_4px_12px_var(--shadow-tint)] transition-colors hover:bg-accent-hover"
              >
                {SITE_CONFIG.portalButtonLabel}
              </button>
              <p className="font-mono text-xs text-ink-muted">
                <kbd className="rounded border border-rule bg-page px-1.5 py-0.5 text-ink">
                  W
                </kbd>{" "}
                <kbd className="rounded border border-rule bg-page px-1.5 py-0.5 text-ink">
                  A
                </kbd>{" "}
                <kbd className="rounded border border-rule bg-page px-1.5 py-0.5 text-ink">
                  S
                </kbd>{" "}
                <kbd className="rounded border border-rule bg-page px-1.5 py-0.5 text-ink">
                  D
                </kbd>{" "}
                to drive,{" "}
                <kbd className="rounded border border-rule bg-page px-1.5 py-0.5 text-ink">
                  Esc
                </kbd>{" "}
                to return
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
