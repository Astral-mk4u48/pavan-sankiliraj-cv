"use client";

import Link from "next/link";

interface ResumeToolbarProps {
  lastUpdated: string;
}

export function ResumeToolbar({ lastUpdated }: ResumeToolbarProps) {
  return (
    <div
      className="resume-no-print sticky top-0 z-20 border-b border-neutral-200 bg-white print:hidden"
      style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
    >
      <div className="mx-auto flex h-14 max-w-[8.5in] items-center justify-between gap-3 px-4 sm:px-0">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[36px] items-center whitespace-nowrap rounded border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
          >
            &larr; Back to Portfolio
          </Link>
          <span className="hidden text-xs text-neutral-500 sm:inline">
            Updated {lastUpdated}
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[36px] cursor-pointer items-center whitespace-nowrap rounded bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
        >
          Print / Save as PDF
        </button>
      </div>
    </div>
  );
}
