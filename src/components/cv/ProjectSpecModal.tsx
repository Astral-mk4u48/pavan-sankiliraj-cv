"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BuildDossierItem } from "@/lib/github";

interface ProjectSpecModalProps {
  project: BuildDossierItem | null;
  onClose: () => void;
  onLaunchDrive: () => void;
}

export function ProjectSpecModal({
  project,
  onClose,
  onLaunchDrive,
}: ProjectSpecModalProps) {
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/90 p-4"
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
            className="max-h-[86svh] w-full max-w-2xl overflow-y-auto border border-ink bg-surface p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-5">
              <div>
                <p className="font-mono text-xs text-ink-secondary">
                  {project.status} · {project.domain} · {project.year}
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
                  {project.summary}
                </p>
                {project.readmeSummary &&
                project.readmeSummary !== project.summary ? (
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    {project.readmeSummary}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4 border-l-2 border-accent pl-4">
                <div>
                  <h3 className="font-mono text-[11px] text-ink-secondary">
                    Problem
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {project.problem}
                  </p>
                </div>
                <div>
                  <h3 className="font-mono text-[11px] text-ink-secondary">
                    Architecture
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {project.architecture}
                  </p>
                </div>
                <div>
                  <h3 className="font-mono text-[11px] text-accent">Outcome</h3>
                  <p className="mt-1 text-sm text-ink">{project.outcome}</p>
                </div>
              </div>

              <div>
                <h3 className="font-mono text-xs text-ink-secondary">
                  Specifications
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
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLaunchDrive();
                  }}
                  className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  Launch {project.internalRoute}
                </button>
              ) : null}
              {project.liveUrl && !project.internalRoute ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center whitespace-nowrap border border-ink bg-ink px-4 text-sm font-medium text-canvas transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink"
                >
                  Live Demo
                </a>
              ) : null}
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center whitespace-nowrap border border-hairline bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:border-ink"
                >
                  GitHub
                </a>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
