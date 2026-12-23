import Link from "next/link";
import { SITE_CONFIG } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="border-t border-hairline pb-20 pt-8 sm:pb-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="font-mono text-xs text-ink-secondary">
          {SITE_CONFIG.name}
        </p>

        <div className="flex flex-wrap items-center gap-5 font-mono text-xs">
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="inline-flex min-h-10 items-center text-ink-secondary transition-colors hover:text-ink"
          >
            {SITE_CONFIG.email}
          </a>
          <span className="inline-flex min-h-10 items-center text-ink-secondary">
            Discord: m4ku48
          </span>
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center text-ink-secondary transition-colors hover:text-ink"
          >
            GitHub
          </a>
          <Link
            href="/resume"
            className="inline-flex min-h-10 items-center text-ink-secondary transition-colors hover:text-ink"
          >
            Resume
          </Link>
          <a
            href="/drive"
            className="inline-flex min-h-10 items-center text-ink-secondary transition-colors hover:text-ink"
          >
            /drive
          </a>
        </div>
      </div>
    </footer>
  );
}
