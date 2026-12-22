"use client";

interface TopBarProps {
  theme: "light" | "dark";
  cadMode: boolean;
  terminalOpen: boolean;
  onToggleTheme: () => void;
  onToggleCad: () => void;
  onToggleTerminal: () => void;
  onLaunchDrive: () => void;
}

export function TopBar({
  theme,
  cadMode,
  terminalOpen,
  onToggleTheme,
  onToggleCad,
  onToggleTerminal,
  onLaunchDrive,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-hairline bg-canvas">
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[auto_1fr_auto] items-center gap-2 px-4 sm:gap-4 sm:px-8">
        <a
          href="#top"
          className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap font-display text-sm font-extrabold tracking-tight text-ink transition-colors hover:text-accent sm:text-base"
        >
          PAVAN
        </a>

        <nav
          aria-label="Primary"
          className="flex min-w-0 items-center justify-center gap-0.5 sm:gap-2"
        >
          <a
            href="#bio"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink lg:inline-flex"
          >
            Bio
          </a>
          <a
            href="#builds"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink lg:inline-flex"
          >
            Builds
          </a>
          <a
            href="#skills"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink lg:inline-flex"
          >
            Skills
          </a>
          <a
            href="#honors"
            className="hidden min-h-10 items-center whitespace-nowrap px-2 text-sm text-ink-secondary transition-colors hover:text-ink lg:inline-flex"
          >
            Honors
          </a>
          <button
            type="button"
            aria-expanded={terminalOpen}
            onClick={onToggleTerminal}
            className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap px-2 text-xs text-ink-secondary transition-colors hover:text-ink sm:text-sm"
          >
            Terminal
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div
            role="group"
            aria-label="Display mode and CAD overlay switch"
            className="inline-flex items-center border border-hairline bg-surface p-0.5"
          >
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              title={`Theme: ${theme === "light" ? "Designer Gray" : "Nocturnal Obsidian"}`}
              className="inline-flex min-h-[34px] min-w-[44px] cursor-pointer items-center justify-center whitespace-nowrap px-2 font-mono text-[11px] text-ink transition-colors hover:bg-elevated"
            >
              {theme === "light" ? "Gray" : "Dark"}
            </button>
            <span aria-hidden="true" className="h-4 w-px bg-hairline" />
            <button
              type="button"
              aria-pressed={cadMode}
              onClick={onToggleCad}
              aria-label="Toggle CAD drafting overlay"
              className={`inline-flex min-h-[34px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap px-2 font-mono text-[11px] transition-colors ${
                cadMode
                  ? "bg-elevated text-ink"
                  : "text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 ${cadMode ? "bg-accent" : "bg-hairline"}`}
              />
              <span>CAD</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onLaunchDrive}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center whitespace-nowrap bg-accent px-3 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:px-4 sm:text-sm"
          >
            Launch /drive
          </button>
        </div>
      </div>
    </header>
  );
}
