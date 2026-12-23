"use client";

import Link from "next/link";

interface TopBarProps {
  onLaunchDrive: () => void;
}

export function TopBar({ onLaunchDrive }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-hairline bg-canvas">
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[auto_1fr_auto] items-center gap-3 px-4 sm:gap-4 sm:px-8">
        <a
          href="#top"
          className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap font-display text-sm font-extrabold tracking-tight text-ink transition-colors hover:text-accent sm:text-base"
        >
          PAVAN
        </a>

        <nav
          aria-label="Primary"
          className="flex min-w-0 items-center justify-center gap-1 sm:gap-3"
        >
          <a
            href="#bio"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink md:inline-flex"
          >
            Bio
          </a>
          <a
            href="#builds"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink md:inline-flex"
          >
            Builds
          </a>
          <a
            href="#skills"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink md:inline-flex"
          >
            Skills
          </a>
          <a
            href="#honors"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink md:inline-flex"
          >
            Honors
          </a>
          <Link
            href="/resume"
            className="inline-flex min-h-10 items-center whitespace-nowrap px-2 text-xs text-ink-secondary transition-colors hover:text-ink sm:text-sm"
          >
            Resume
          </Link>
          <button
            type="button"
            onClick={onLaunchDrive}
            className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap px-2 text-xs text-ink-secondary transition-colors hover:text-ink sm:text-sm"
          >
            3D World
          </button>
        </nav>

        <a
          href="#contact"
          className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:text-sm"
        >
          Contact
        </a>
      </div>
    </header>
  );
}
