"use client";

import Link from "next/link";

interface ResumeToolbarProps {
  lastUpdated: string;
}

export function ResumeToolbar({ lastUpdated }: ResumeToolbarProps) {
  return (
    <div
      className="resume-no-print sticky top-0 z-20 border-b border-[#CFCBC2] bg-[#EFECE6] print:hidden"
      style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
    >
      <div className="mx-auto flex h-14 max-w-[8.5in] items-center justify-between gap-3 px-4 sm:px-0">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[36px] items-center whitespace-nowrap border border-[#CFCBC2] bg-[#FFFFFF] px-3 text-xs font-medium text-[#111214] transition-colors hover:border-[#111214]"
          >
            &larr; Back to Portfolio
          </Link>
          <span
            className="hidden text-[11px] text-[#52545C] sm:inline"
            style={{ fontFamily: "var(--font-jetbrains), monospace" }}
          >
            UPDATED {lastUpdated}
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[36px] cursor-pointer items-center whitespace-nowrap bg-[#D92338] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B81B2D]"
        >
          Print / Save as PDF
        </button>
      </div>
    </div>
  );
}
