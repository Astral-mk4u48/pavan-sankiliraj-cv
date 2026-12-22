"use client";

import Image from "next/image";

interface DrivePortalProps {
  onLaunchDrive: () => void;
}

export function DrivePortal({ onLaunchDrive }: DrivePortalProps) {
  return (
    <section
      id="drive-portal"
      className="border-t border-hairline py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="grid gap-6 border border-hairline bg-surface p-5 sm:p-7 md:grid-cols-12 md:items-center md:gap-8">
          <div className="md:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Interactive 3D Sandbox
            </h2>
            <p className="mt-2.5 max-w-[40ch] text-sm leading-relaxed text-ink-secondary">
              Optional WebGL studio isolated on{" "}
              <code className="font-mono text-xs text-ink">/drive</code>. Drive
              the rover past projects and astral-node with Three.js and Rapier
              physics.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLaunchDrive}
                className="inline-flex min-h-[40px] cursor-pointer items-center whitespace-nowrap border border-ink bg-canvas px-4 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-canvas sm:text-sm"
              >
                Enter /drive
              </button>
              <span className="font-mono text-[11px] text-ink-secondary">
                WASD drive · Esc exit
              </span>
            </div>
          </div>

          <div className="md:col-span-7">
            <button
              type="button"
              onClick={onLaunchDrive}
              aria-label="Open the Interactive 3D Sandbox at /drive"
              className="group relative block w-full cursor-pointer overflow-hidden border border-hairline bg-canvas text-left transition-colors hover:border-ink"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <Image
                  src="/images/drive-preview.jpg"
                  alt="Screenshot of the 3D portfolio world showing the rover parked behind the red and white PAVAN SANKILIRAJ letters and cherry blossoms"
                  fill
                  sizes="(min-width: 768px) 55vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between border-t border-hairline bg-elevated px-3.5 py-2 font-mono text-[11px] text-ink-secondary">
                <span>/drive · Three.js + Rapier</span>
                <span className="text-ink">Open &gt;</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
