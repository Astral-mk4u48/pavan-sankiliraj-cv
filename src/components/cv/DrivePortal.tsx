import Link from "next/link";
import { SITE_CONFIG } from "@/data/portfolio";

export function DrivePortal() {
  return (
    <section
      id="drive-portal"
      data-cad-label="PORTAL_DRIVE"
      className="border-t border-hairline py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="grid gap-10 border border-hairline bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {SITE_CONFIG.portalHeadline}
            </h2>
            <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-ink-secondary">
              {SITE_CONFIG.portalSubtext}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/drive"
                className="inline-flex min-h-[48px] items-center whitespace-nowrap bg-accent px-6 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                {SITE_CONFIG.portalButtonLabel}
              </Link>
              <p className="font-mono text-xs text-ink-secondary">
                <kbd className="border border-hairline bg-canvas px-1.5 py-0.5 text-ink">
                  W
                </kbd>{" "}
                <kbd className="border border-hairline bg-canvas px-1.5 py-0.5 text-ink">
                  A
                </kbd>{" "}
                <kbd className="border border-hairline bg-canvas px-1.5 py-0.5 text-ink">
                  S
                </kbd>{" "}
                <kbd className="border border-hairline bg-canvas px-1.5 py-0.5 text-ink">
                  D
                </kbd>{" "}
                drive ·{" "}
                <kbd className="border border-hairline bg-canvas px-1.5 py-0.5 text-ink">
                  Esc
                </kbd>{" "}
                exit
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Link
              href="/drive"
              aria-label="Enter the 3D portfolio world at /drive"
              className="group block overflow-hidden border border-hairline bg-canvas transition-colors hover:border-accent"
            >
              <svg
                viewBox="0 0 640 280"
                className="block h-auto w-full"
                role="img"
                aria-label="Schematic preview of the 3D portfolio island layout showing Spawn, Projects, astral-node Lab, Circuit, Overlook, and Contact Plaza"
              >
                <rect width="640" height="280" fill="var(--pcb-substrate)" />
                <g stroke="var(--pcb-silkscreen)" strokeOpacity="0.1" strokeWidth="1">
                  <line x1="0" y1="56" x2="640" y2="56" />
                  <line x1="0" y1="112" x2="640" y2="112" />
                  <line x1="0" y1="168" x2="640" y2="168" />
                  <line x1="0" y1="224" x2="640" y2="224" />
                  <line x1="80" y1="0" x2="80" y2="280" />
                  <line x1="160" y1="0" x2="160" y2="280" />
                  <line x1="240" y1="0" x2="240" y2="280" />
                  <line x1="320" y1="0" x2="320" y2="280" />
                  <line x1="400" y1="0" x2="400" y2="280" />
                  <line x1="480" y1="0" x2="480" y2="280" />
                  <line x1="560" y1="0" x2="560" y2="280" />
                </g>

                {/* Island loop road */}
                <path
                  d="M 110 140 C 110 56, 530 56, 530 140 C 530 224, 110 224, 110 140 Z"
                  fill="none"
                  stroke="var(--pcb-silkscreen)"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
                <line
                  x1="320"
                  y1="44"
                  x2="320"
                  y2="236"
                  stroke="var(--pcb-copper)"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
                <line
                  x1="96"
                  y1="140"
                  x2="544"
                  y2="140"
                  stroke="var(--pcb-copper)"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />

                {/* Central spawn ring & rover */}
                <circle
                  cx="320"
                  cy="140"
                  r="34"
                  fill="none"
                  stroke="var(--pcb-crimson)"
                  strokeWidth="2"
                />
                <circle
                  cx="320"
                  cy="140"
                  r="48"
                  fill="none"
                  stroke="var(--pcb-silkscreen)"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                />
                <rect
                  x="309"
                  y="124"
                  width="22"
                  height="32"
                  rx="2"
                  fill="var(--pcb-substrate)"
                  stroke="var(--pcb-silkscreen)"
                  strokeWidth="2"
                />
                <rect x="313" y="128" width="14" height="5" fill="var(--pcb-crimson)" />

                {/* Zone markers */}
                <circle cx="320" cy="48" r="6" fill="var(--pcb-copper)" />
                <circle cx="320" cy="232" r="6" fill="var(--pcb-copper)" />
                <circle cx="112" cy="140" r="6" fill="var(--pcb-crimson)" />
                <circle cx="528" cy="140" r="6" fill="var(--pcb-copper)" />
                <circle cx="185" cy="78" r="5" fill="var(--pcb-silkscreen)" />
                <circle cx="458" cy="202" r="5" fill="var(--pcb-silkscreen)" />

                <g
                  fontFamily="var(--font-jetbrains), monospace"
                  fontSize="11"
                  fill="var(--pcb-silkscreen)"
                >
                  <text x="320" y="32" textAnchor="middle">
                    PROJECTS
                  </text>
                  <text x="320" y="256" textAnchor="middle">
                    CONTACT_PLAZA
                  </text>
                  <text x="112" y="122" textAnchor="middle" fill="var(--pcb-crimson)">
                    ASTRAL-NODE
                  </text>
                  <text x="528" y="122" textAnchor="middle">
                    CIRCUIT
                  </text>
                  <text x="185" y="64" textAnchor="middle" opacity="0.75">
                    OVERLOOK
                  </text>
                  <text x="458" y="222" textAnchor="middle" opacity="0.75">
                    PROVING
                  </text>
                  <text x="20" y="262" opacity="0.6">
                    ROUTE /drive · THREE.JS + RAPIER
                  </text>
                  <text x="620" y="262" textAnchor="end" fill="var(--pcb-crimson)">
                    ENTER &gt;
                  </text>
                </g>
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
