"use client";

import Image from "next/image";
import { SITE_CONFIG } from "@/data/portfolio";

interface DrivePortalProps {
  onLaunchDrive: () => void;
}

export function DrivePortal({ onLaunchDrive }: DrivePortalProps) {
  return (
    <section
      id="drive-portal"
      data-cad-section="06 // DRIVE_PORTAL"
      className="border-t border-hairline py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="grid gap-10 border border-hairline bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {SITE_CONFIG.portalHeadline}
            </h2>
            <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-ink-secondary">
              {SITE_CONFIG.portalSubtext}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onLaunchDrive}
                className="inline-flex min-h-[48px] cursor-pointer items-center whitespace-nowrap bg-accent px-6 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                {SITE_CONFIG.portalButtonLabel}
              </button>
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
            <button
              type="button"
              onClick={onLaunchDrive}
              aria-label="Enter the 3D portfolio world at /drive"
              className="group relative block w-full cursor-pointer overflow-hidden border border-hairline bg-canvas text-left transition-colors hover:border-accent"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <Image
                  src="/images/drive-preview.jpg"
                  alt="Preview of the twilight low-poly 3D portfolio island featuring a crimson 4x4 rover crossing a wooden bridge lit by amber lanterns"
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between border-t border-hairline bg-elevated px-4 py-2.5 font-mono text-[11px]">
                <span className="text-ink-secondary">
                  ROUTE /drive · THREE.JS + RAPIER PHYSICS
                </span>
                <span className="text-accent">ENTER &gt;</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
