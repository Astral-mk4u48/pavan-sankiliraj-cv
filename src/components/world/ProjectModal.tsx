"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SITE_CONFIG } from "@/data/portfolio";
import type { ActiveZone } from "./worldState";

interface ProjectModalProps {
  zone: ActiveZone;
  onClose: () => void;
}

export function ProjectModal({ zone, onClose }: ProjectModalProps) {
  return (
    <AnimatePresence>
      {zone ? (
        <motion.div
          key={zone.key}
          role="dialog"
          aria-modal="false"
          aria-label={
            zone.kind === "project"
              ? zone.project.title
              : zone.target === "email"
                ? "Email contact"
                : "GitHub profile"
          }
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 max-h-[42svh] overflow-auto rounded-t-xl border border-rule bg-surface p-5 shadow-[0_1px_2px_var(--shadow-tint),0_12px_32px_var(--shadow-tint)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-h-[70svh] sm:w-[380px] sm:rounded-lg sm:p-6"
        >
          {zone.kind === "project" ? (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold leading-snug text-ink">
                    {zone.project.title}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-ink-muted">
                    {zone.project.year}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-rule px-3 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  Close
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {zone.project.details}
              </p>

              <ul
                aria-label={`${zone.project.title} stack`}
                className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-ink-muted"
              >
                {zone.project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              {zone.project.liveUrl || zone.project.repoUrl ? (
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-rule pt-4">
                  {zone.project.liveUrl ? (
                    <a
                      href={zone.project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                    >
                      Live site
                    </a>
                  ) : null}
                  {zone.project.repoUrl ? (
                    <a
                      href={zone.project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-md border border-rule px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Source code
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : zone.target === "email" ? (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-ink">Email me</h2>
                  <p className="mt-1 font-mono text-xs text-ink-muted">
                    {SITE_CONFIG.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-rule px-3 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  Close
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Reach out about projects, robotics research, or engineering work.
              </p>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="mt-4 inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
              >
                Email me
              </a>
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-ink">GitHub</h2>
                  <p className="mt-1 font-mono text-xs text-ink-muted">
                    {SITE_CONFIG.handle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-rule px-3 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  Close
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Browse repositories, infrastructure tooling, and shipped web apps.
              </p>
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
              >
                View GitHub
              </a>
            </div>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
