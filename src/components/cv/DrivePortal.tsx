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
          <div className="grid gap-8 rounded-lg border border-rule bg-surface p-8 shadow-[0_1px_2px_var(--shadow-tint),0_8px_24px_var(--shadow-tint)] sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
                {SITE_CONFIG.portalHeadline}
              </h3>
              <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-ink-secondary">
                {SITE_CONFIG.portalSubtext}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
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

            <div className="lg:col-span-5">
              <div
                aria-hidden="true"
                className="overflow-hidden rounded-md border border-[#2A2F42] bg-[#14161B]"
              >
                <svg
                  viewBox="0 0 360 210"
                  className="block h-auto w-full"
                  role="presentation"
                >
                  <rect width="360" height="210" fill="#14161B" />
                  <g stroke="#202536" strokeWidth="1">
                    <line x1="0" y1="35" x2="360" y2="35" />
                    <line x1="0" y1="70" x2="360" y2="70" />
                    <line x1="0" y1="105" x2="360" y2="105" />
                    <line x1="0" y1="140" x2="360" y2="140" />
                    <line x1="0" y1="175" x2="360" y2="175" />
                    <line x1="60" y1="0" x2="60" y2="210" />
                    <line x1="120" y1="0" x2="120" y2="210" />
                    <line x1="180" y1="0" x2="180" y2="210" />
                    <line x1="240" y1="0" x2="240" y2="210" />
                    <line x1="300" y1="0" x2="300" y2="210" />
                  </g>
                  <line
                    x1="180"
                    y1="26"
                    x2="180"
                    y2="184"
                    stroke="#2D344B"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                  <line
                    x1="56"
                    y1="105"
                    x2="304"
                    y2="105"
                    stroke="#2D344B"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                  <circle
                    cx="180"
                    cy="105"
                    r="28"
                    fill="#191D29"
                    stroke="#DC2626"
                    strokeWidth="2"
                  />
                  <circle
                    cx="180"
                    cy="105"
                    r="35"
                    fill="none"
                    stroke="#00DD72"
                    strokeWidth="1"
                  />
                  <rect
                    x="171"
                    y="93"
                    width="18"
                    height="24"
                    rx="3"
                    fill="#14161B"
                    stroke="#DC2626"
                    strokeWidth="2"
                  />
                  <rect x="174" y="96" width="12" height="5" rx="1" fill="#FFB347" />
                  <circle cx="180" cy="34" r="5" fill="#00DD72" />
                  <circle cx="180" cy="176" r="5" fill="#00DD72" />
                  <circle cx="70" cy="105" r="5" fill="#00DD72" />
                  <circle cx="290" cy="105" r="5" fill="#DC2626" />
                  <text
                    x="180"
                    y="22"
                    textAnchor="middle"
                    fill="#9CA3AF"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    PROJECTS
                  </text>
                  <text
                    x="180"
                    y="198"
                    textAnchor="middle"
                    fill="#9CA3AF"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    CONTACT
                  </text>
                  <text
                    x="70"
                    y="92"
                    textAnchor="middle"
                    fill="#00DD72"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    astral-node
                  </text>
                  <text
                    x="290"
                    y="92"
                    textAnchor="middle"
                    fill="#DC2626"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    SANDBOX
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
