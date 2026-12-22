"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { ProjectItem, ProjectStatus } from "@/data/portfolio";

interface ProjectSpecModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

const STATUS_TAG: Record<ProjectStatus, string> = {
  Live: "[LIVE]",
  Hardware: "[HW]",
  Archived: "[ARCHIVED]",
  "In Build": "[BUILD]",
};

export function ProjectSpecModal({ project, onClose }: ProjectSpecModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="spec-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="spec-modal-title"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86svh] w-full max-w-2xl overflow-y-auto border border-hairline bg-surface p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-5">
              <div>
                <p className="font-mono text-xs text-ink-secondary">
                  {STATUS_TAG[project.status]} · {project.category} · {project.year}
                </p>
                <h2
                  id="spec-modal-title"
                  className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink"
                >
                  {project.title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] cursor-pointer items-center whitespace-nowrap border border-hairline bg-canvas px-3 font-mono text-xs text-ink transition-colors hover:border-ink"
              >
                Esc
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <h3 className="font-mono text-xs text-ink-secondary">Summary</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {project.details}
                </p>
              </div>

              <div>
                <h3 className="font-mono text-xs text-ink-secondary">
                  Architecture Notes
                </h3>
                <p className="mt-2 border-l-2 border-accent pl-4 text-sm leading-relaxed text-ink-secondary">
                  {project.architectureNotes}
                </p>
              </div>

              <div>
                <h3 className="font-mono text-xs text-ink-secondary">
                  Hardware &amp; System Specs
                </h3>
                <dl className="mt-2 grid border-l border-t border-hairline sm:grid-cols-2">
                  {project.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="border-b border-r border-hairline bg-canvas px-3.5 py-2.5 font-mono text-xs"
                    >
                      <dt className="text-ink-secondary">{spec.label}</dt>
                      <dd className="mt-1 text-ink">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="font-mono text-xs text-ink-secondary">Stack</h3>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-ink">
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
              {project.internalRoute ? (
                <Link
                  href={project.internalRoute}
                  onClick={onClose}
                  className="inline-flex min-h-[42px] items-center whitespace-nowrap bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  Launch {project.internalRoute}
                </Link>
              ) : null}
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center whitespace-nowrap border border-ink bg-ink px-4 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:border-accent hover:text-accent-ink"
                >
                  Open live site
                </a>
              ) : null}
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center whitespace-nowrap border border-hairline bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:border-ink"
                >
                  View GitHub source
                </a>
              ) : null}
              {!project.liveUrl && !project.repoUrl && !project.internalRoute ? (
                <p className="font-mono text-xs text-ink-secondary">
                  Status: {project.status} — no public live URL active.
                </p>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
