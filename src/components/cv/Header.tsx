"use client";

import { SITE_CONFIG } from "@/data/portfolio";

interface HeaderProps {
  onDrive: (trigger: HTMLButtonElement | null) => void;
  onPrefetch: () => void;
}

export function Header({ onDrive, onPrefetch }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-rule bg-surface">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-3 px-5 sm:px-8">
        <a
          href="#top"
          className="inline-flex min-h-10 items-center whitespace-nowrap font-semibold text-ink hover:text-accent"
        >
          {SITE_CONFIG.name}
        </a>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          <a
            href="#projects"
            className="inline-flex min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary hover:text-ink"
          >
            Projects
          </a>
          <a
            href="#experience"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary hover:text-ink sm:inline-flex"
          >
            Experience
          </a>
          <a
            href="#recognition"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary hover:text-ink sm:inline-flex"
          >
            Recognition
          </a>
          <a
            href="#contact"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary hover:text-ink sm:inline-flex"
          >
            Contact
          </a>
          <button
            type="button"
            onClick={(event) => onDrive(event.currentTarget)}
            onPointerEnter={onPrefetch}
            onFocus={onPrefetch}
            className="ml-1 inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-rule bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            Drive
          </button>
        </nav>
      </div>
    </header>
  );
}
